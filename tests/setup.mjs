import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const load = (name) => ({ ...JSON.parse(fs.readFileSync(path.join(dir, name), "utf8")), locale: { language: "en" } });
const clone = (o) => structuredClone(o);

// Installation wizard: setup keys, model presets, backends, hardware adaptation, wizard logic.
export async function testSetup({ api, defined, check, window }) {
  const mqtt = load("fixture_vallox2mqtt_1_2.json"), core = load("fixture_core.json"), old = load("fixture_vallox2mqtt.json");
  const json = (x) => JSON.stringify(x);
  const render = (view, h, config = {}) => api[view === "controller" ? "renderControllerSvg" : "renderExchangerSvg"](api.graphicModel(h, config));
  const roles = (h, config = {}) => api.graphicModel(h, config).e;

  // ---- Backward compatibility: no setup keys means exactly the old behaviour ----
  for (const [name, h] of [["vallox2mqtt 1.2", mqtt], ["core", core], ["vallox2mqtt 1.0", old]]) {
    check(json(api.buildView(h, {})) === json(api.buildView(h, { backend: "auto", model: "generic" })), name + ": backend auto and model generic change nothing");
    check(json(api.buildView(h, { style: "graphic" })) === json(api.buildView(h, { style: "graphic", heaters: {} })), name + ": empty heaters change nothing");
  }
  for (const raw of [undefined, {}, { layout: "outdoor_right" }, { layout: "outdoor_right", supply_fan: "before_cell", post_heater: false },
    { post_heater: false, post_heater_slot: "hide" }]) {
    const resolved = api.resolveSetup({ exchanger: raw }).exchanger, legacy = api.graphicExchangerOptions(raw);
    check(json(resolved) === json(legacy), "legacy exchanger block resolves unchanged: " + json(raw));
  }
  check(api.resolveSetup({}).heaters.post === null && api.resolveSetup({}).heaters.pre === null && api.resolveSetup({}).backend === "auto",
    "no setup keys: heaters unknown, backend auto");

  // ---- Model presets ----
  const R = api.resolveSetup({ model: "valloplus_500_se_r" }), L = api.resolveSetup({ model: "valloplus_500_se_l" });
  check(R.exchanger.layout === "outdoor_right" && R.exchanger.supply_fan === "before_cell" && R.exchanger.post_heater === false
    && R.heaters.pre === true && R.heaters.post === "none" && R.modelLabel === "ValloPlus 500 SE R", "500 SE R preset: mirrored exchanger, pre-heater, no post-heater");
  check(L.exchanger.layout === "standard" && L.exchanger.supply_fan === "after_cell" && L.exchanger.post_heater === false && L.modelLabel === "ValloPlus 500 SE L",
    "500 SE L preset: outdoor air on the left");
  const over = api.resolveSetup({ model: "valloplus_500_se_r", exchanger: { supply_fan: "after_cell" }, heaters: { post: "water", pre: false } });
  check(over.exchanger.layout === "outdoor_right" && over.exchanger.supply_fan === "after_cell" && over.exchanger.post_heater === true
    && over.heaters.post === "water" && over.heaters.pre === false, "explicit keys override the model preset");
  check(api.resolveSetup({ model: "valloplus_500_se_r", heaters: { post: "electric" }, exchanger: { post_heater: false } }).heaters.post === "none",
    "an explicit exchanger.post_heater: false still wins for the drawing and the type");
  check(api.resolveSetup({ model: "vallox_mv" }).exchanger.post_heater === true && api.resolveSetup({ model: "vallox_mv" }).heaters.post === null,
    "presets without heater data keep the legacy post-heater default");
  check(api.resolveSetup({ model: "nope" }).preset === null && api.resolveSetup({ model: "generic", model_name: " My unit " }).modelLabel === "My unit",
    "unknown model is ignored by the strategy; model_name labels a generic unit");
  check(api.resolveSetup({ backend: "bogus" }).backend === "auto" && api.resolveSetup({ heaters: { post: "gas", pre: "maybe" } }).heaters.post === null,
    "invalid setup values fall back to defaults instead of breaking a dashboard");
  const card = new defined["vallox-graphic-card"]();
  for (const bad of [{ model: "x" }, { backend: "x" }, { heaters: { post: "gas" } }, { heaters: { pre: "maybe" } }, { heaters: [] }]) {
    let thrown = false; try { card.setConfig(bad); } catch { thrown = true; }
    check(thrown, "the card rejects invalid setup: " + json(bad));
  }

  // ---- The dashboard adapts to the heaters ----
  const withHeaters = clone(mqtt);
  const find = (h, key) => Object.keys(h.states).find((id) => id.endsWith(key));
  check(!!find(withHeaters, "post_heating") && !!find(withHeaters, "front_heating") && !!find(withHeaters, "post_heating_target"),
    "fixture exposes post-heating, pre-heating and the post-heating target");
  const noPost = { model: "valloplus_500_se_r" };
  check(!roles(withHeaters, noPost).post_heating && !roles(withHeaters, noPost).post_heating_target && !!roles(withHeaters, noPost).front_heating,
    "post-heater none removes the post-heating roles and keeps pre-heating");
  const noPostText = json(api.buildView(withHeaters, { ...noPost, style: "graphic" }));
  const postId = find(withHeaters, "post_heating"), targetId = find(withHeaters, "post_heating_target");
  const legacyText = json(api.buildView(withHeaters, { style: "graphic" }));
  check(!noPostText.includes(`"${postId}"`) && !noPostText.includes(`"${targetId}"`) && legacyText.includes(`"${targetId}"`),
    "no post-heater: no tile, setpoint or history line references it (legacy config still shows them)");
  check(!json(api.buildView(withHeaters, { ...noPost })).includes(`"${postId}"`), "tiles style hides post-heating too");
  const noPre = { heaters: { pre: false } };
  check(!roles(withHeaters, noPre).front_heating && !roles(withHeaters, noPre).preheat_setpoint && !render("controller", withHeaters, noPre).includes("Pre-heating")
    && !render("exchanger", withHeaters, noPre).includes('data-heater="front_heating"') && render("exchanger", withHeaters, {}).includes('data-heater="front_heating"'),
    "pre-heater not fitted: no LED, no heater symbol, no setpoint");
  check(roles(withHeaters, { ...noPost, entities: { post_heating: postId } }).post_heating === postId,
    "an explicit entities override still wins over the heater setting");
  const ctrlNone = render("controller", withHeaters, noPost);
  check(!ctrlNone.includes('aria-label="Post-heating"') && !ctrlNone.includes(">Post-heating<") && ctrlNone.includes('data-action="shower_slot"')
    && !ctrlNone.includes('data-action="heat"'), "post-heater none: Post-heating LED gone and the button slot becomes the shower shortcut");
  const exNone = render("exchanger", withHeaters, noPost);
  check(!exNone.includes('data-heater="post_heating"') && exNone.includes("ValloPlus 500 SE R"), "post-heater none: no heater symbol; model label shown under the title");

  // Water wording and symbol only for a water coil.
  const water = { heaters: { post: "water" } };
  const exWater = render("exchanger", withHeaters, water), ctrlWater = render("controller", withHeaters, water);
  check(exWater.includes('class="drop"') && !render("exchanger", withHeaters, { heaters: { post: "electric" } }).includes('class="drop"')
    && !render("exchanger", withHeaters, {}).includes('class="drop"'), "water drop symbol only for a hot-water post-heater");
  check(ctrlWater.includes("Post-heating (water)") && ctrlWater.includes("Alarm (also water heater frost protection)")
    && !render("controller", withHeaters, { heaters: { post: "electric" } }).includes("water") && !render("controller", withHeaters, {}).includes("water"),
    "water frost wording appears only with a water post-heater");
  const deWater = render("controller", { ...withHeaters, locale: { language: "de" } }, water);
  check(deWater.includes("Nachheizung (Wasser)") && deWater.includes("Frostschutz Wasserregister"), "German water wording");
  const relayId = find(withHeaters, "error_relay");
  const relayName = (config) => { let name = null; const walk = (o) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === "object") { if (o.entity === relayId && o.name) name = o.name; Object.values(o).forEach(walk); } }; walk(api.buildView(withHeaters, config)); return name; };
  check(relayName(water) === "Error relay (incl. water heater frost protection)" && relayName({}) === "Error relay" && relayName({ heaters: { post: "electric" } }) === "Error relay",
    "classic error relay tile mentions water heater frost protection only for water");

  // ---- Backends ----
  const both = { entities: { ...mqtt.entities, ...core.entities }, states: { ...mqtt.states, ...core.states }, devices: { ...mqtt.devices, ...core.devices }, locale: { language: "en" } };
  const platforms = (config) => api.buildView(both, config).sections.length;
  check(api.findUnits(both).length === 2 && api.findUnits(both, "vallox2mqtt").length === 1 && api.findUnits(both, "vallox")[0].platform === "vallox"
    && api.findUnits(both, "manual").length === 0, "backend filter: auto sees both integrations, a named backend only its own, manual none");
  check(api.graphicModel(both, { backend: "vallox" }).unit.platform === "vallox" && api.graphicModel(both, { backend: "vallox2mqtt" }).unit.platform === "vallox2mqtt",
    "backend picks the unit the dashboard is drawn for");
  check(/No Vallox/.test(json(api.buildSection(both, { backend: "manual" }))) && !/No Vallox/.test(json(api.buildSection(both, { backend: "manual", entities: { outdoor: Object.keys(mqtt.states).find((id) => id.includes("outside_temp")) } }))),
    "manual backend needs an entity map and then works without discovery");
  check(platforms({}) >= 1, "strategy view still builds with two integrations installed");

  // kotope valloxesp 2.0.0: bypass setpoint is a number, plus fan balance numbers.
  const v2 = clone(mqtt);
  const bypassKey = Object.keys(v2.states).find((id) => id.endsWith("bypass_setpoint"));
  const rename = (id) => id.replace(/^sensor\./, "number.");
  for (const group of ["states", "entities"]) { const obj = v2[group]; obj[rename(bypassKey)] = { ...obj[bypassKey], entity_id: rename(bypassKey) }; delete obj[bypassKey]; }
  for (const key of ["motor_in_percent", "motor_out_percent"]) {
    const id = `number.ventilation_${key}`;
    v2.states[id] = { entity_id: id, state: "80", attributes: { friendly_name: "Ventilation " + key.replaceAll("_", " ") } };
    v2.entities[id] = { entity_id: id, platform: "vallox2mqtt", device_id: Object.values(mqtt.entities).find((x) => x.platform === "vallox2mqtt").device_id };
  }
  const r2 = api.findUnits(v2)[0].e;
  check(r2.bypass_setpoint === rename(bypassKey) && r2.motor_in_percent === "number.ventilation_motor_in_percent" && r2.motor_out_percent === "number.ventilation_motor_out_percent",
    "kotope 2.0.0 number entities are mapped (bypass setpoint, fan balance)");
  check(json(api.buildSection(v2, {})).includes("Supply fan balance"), "fan balance numbers show as unit setpoint tiles");
  const det = api.detectBackends(v2).find((d) => d.id === "vallox2mqtt").units[0], detOld = api.detectBackends(mqtt).find((d) => d.id === "vallox2mqtt").units[0];
  check(det.variant === "new" && detOld.variant === "old" && api.detectBackends(core).find((d) => d.id === "vallox").units[0].roles > 5,
    "detection tells valloxesp 2.x from 1.x / fork and counts mapped roles");
  const noDiag = clone(mqtt); delete noDiag.states[find(noDiag, "cell_freeze_alarm")];
  check(api.detectBackends(noDiag)[0].units[0].missingDiagnostics === true && api.detectBackends(mqtt)[0].units[0].missingDiagnostics === false,
    "detection flags valloxesp units whose diagnostic entities are disabled");

  const dup = clone(mqtt), dupDevice = Object.values(mqtt.entities).find((x) => x.platform === "vallox2mqtt").device_id;
  dup.states["sensor.something_else"] = { entity_id: "sensor.something_else", state: "1", attributes: {} };
  dup.entities["sensor.something_else"] = { entity_id: "sensor.something_else", platform: "template", device_id: dupDevice };
  dup.devices[dupDevice] = { ...dup.devices[dupDevice], name: "Vallox RS485 Ventilation" };
  check(api.detectBackends(dup).every((d) => d.id !== "device"), "a Vallox device already covered by a supported integration is not offered again as 'other'");

  // Any other integration: pick the device; best-effort names; manual overrides still apply.
  const esp = { entities: {}, states: {}, devices: { esp1: { name: "Vallox ESPHome", manufacturer: "esphome", model: "vallox-rs485" } }, locale: { language: "en" } };
  const add = (id, platform, state, attributes = {}) => { esp.states[id] = { entity_id: id, state, attributes }; esp.entities[id] = { entity_id: id, platform, device_id: "esp1" }; };
  add("sensor.vallox_outside_air_temperature", "esphome", "1", { device_class: "temperature" }); add("sensor.vallox_supply_air_temperature", "esphome", "19");
  add("sensor.vallox_extract_air_temperature", "esphome", "21"); add("sensor.vallox_exhaust_air_temperature", "esphome", "5"); add("fan.vallox_fan", "esphome", "on");
  add("switch.vallox_power", "esphome", "off");
  add("switch.vallox_boost", "esphome", "off");
  check(api.detectBackends(esp)[0].id === "device" && api.findUnits(esp).length === 0 && api.findUnits(esp, "device").length === 0, "other integrations are detected by device manufacturer or name but never guessed without a choice");
  const e1 = api.findUnits(esp, "device", "esp1")[0].e;
  check(e1.outdoor === "sensor.vallox_outside_air_temperature" && e1.supply === "sensor.vallox_supply_air_temperature" && e1.extract === "sensor.vallox_extract_air_temperature"
    && e1.exhaust === "sensor.vallox_exhaust_air_temperature" && e1.fan === "fan.vallox_fan", "device backend maps common names");
  check(e1.boost_switch === "switch.vallox_boost", "generic discovery does not mistake an unrelated switch for Boost");
  check(api.graphicModel(esp, { backend: "device", device_id: "esp1", entities: { supply: "sensor.vallox_extract_air_temperature" } }).e.supply === "sensor.vallox_extract_air_temperature",
    "manual override beats detection on the device backend");

  // Core Vallox: cell state drives the defrost and bypass indicators.
  const cellId = find(core, "cell_state");
  const withCell = (state) => { const h = clone(core); h.states[cellId].state = state; return h; };
  const mc = (state) => api.graphicModel(withCell(state), {});
  check(mc("defrosting").on("cell_freeze_alarm") && !mc("heat_recovery").on("cell_freeze_alarm") && mc("Defrosting").on("cell_freeze_alarm")
    && mc("bypass").on("summer_mode") && !mc("defrosting").on("summer_mode") && mc("unavailable").flag("cell_freeze_alarm") === null,
    "core Vallox: cell state defrosting and bypass light the Defrost LED and open the bypass");
  check(/class="led lit info"[^>]*><title>Defrost<\/title>/.test(render("controller", withCell("defrosting"))) && render("exchanger", withCell("bypass")).includes('data-bypass="open"'),
    "core Vallox: Defrost LED lit, exchanger bypass open");
  check(render("controller", core).includes('viewBox="0 0 600 402"') && !/data-action="(boost|heat|shower|shower_slot)"/.test(render("controller", core)),
    "a unit without boost, heating or shower control gets no empty button strip");
  check(api.graphicModel(mqtt, {}).e.cell_freeze_alarm === find(mqtt, "cell_freeze_alarm"), "a native defrost sensor is never replaced by the derived one");

  // ---- Wizard logic ----
  const view0 = api.wizardView({}, mqtt);
  check(view0.values.model === "generic" && view0.values.backend === "auto" && view0.values.post === "auto" && view0.values.pre === "auto" && view0.values.style === "tiles",
    "wizard shows the legacy defaults for an empty config");
  let cfg = api.wizardSet({}, "model", "valloplus_500_se_r");
  check(json(cfg) === json({ model: "valloplus_500_se_r" }), "choosing a model stores only the model");
  const v = api.wizardView(cfg, mqtt);
  check(v.values.layout === "outdoor_right" && v.values.post === "none" && v.values.pre === "yes" && v.source.post === "from_model", "wizard shows model defaults and their source");
  cfg = api.wizardSet(cfg, "post", "water");
  check(json(cfg.heaters) === json({ post: "water" }) && api.wizardView(cfg, mqtt).source.post === "yours", "an override is stored and marked as yours");
  cfg = api.wizardSet(cfg, "post", "none");
  check(!("heaters" in cfg), "setting a value back to the model default removes the override");
  cfg = api.wizardSet(cfg, "post", "auto");
  check(cfg.heaters.post === "auto" && api.resolveSetup(cfg).heaters.post === null, "'not sure' is stored explicitly");
  cfg = api.wizardSet(api.wizardSet(cfg, "pre", "no"), "layout", "standard");
  check(cfg.heaters.pre === false && cfg.exchanger.layout === "standard", "pre-heater and layout overrides");
  cfg = api.wizardSet(cfg, "layout", "outdoor_right");
  check(!cfg.exchanger, "layout equal to the model default is not stored");
  check(api.wizardSet({ backend: "device", device_id: "x" }, "backend", "auto").device_id === undefined && api.wizardSet({}, "backend", "vallox").backend === "vallox",
    "backend choice clears a stale device and drops the default");
  check(api.wizardSet({ exchanger: { post_heater: false } }, "post", "electric").exchanger === undefined, "choosing a post-heater type replaces a legacy exchanger.post_heater flag");
  check(api.wizardSet({}, "style", "graphic").style === "graphic" && api.wizardSet({ style: "graphic" }, "style", "tiles").style === undefined, "style choice");
  const det0 = api.wizardView({}, mqtt).detectedRoles;
  const outdoor = det0.outdoor;
  check(json(api.wizardSetEntity({}, "outdoor", outdoor, det0)) === "{}" && api.wizardSetEntity({}, "outdoor", "sensor.other", det0).entities.outdoor === "sensor.other"
    && api.wizardSetEntity({}, "outdoor", "", det0).entities.outdoor === null && json(api.wizardSetEntity({}, "co2", "", { ...det0, co2: undefined })) === "{}",
    "entity override: same as detected stores nothing, new value overrides, cleared hides, cleared undetected stores nothing");
  check(api.wizardView({ entities: { outdoor: "sensor.other" } }, mqtt).entities.outdoor === "sensor.other" && !("outdoor" in api.wizardView({ entities: { outdoor: null } }, mqtt).entities),
    "wizard shows overridden and hidden entities");
  const W = api.WIZARD_TEXT;
  const sameKeys = (a, b) => json(Object.keys(a).sort()) === json(Object.keys(b).sort());
  check(sameKeys(W.en, W.de) && sameKeys(W.en.labels, W.de.labels) && sameKeys(W.en.helpers, W.de.helpers) && sameKeys(W.en.entity_labels, W.de.entity_labels)
    && Object.keys(W.en.options).every((k) => sameKeys(W.en.options[k], W.de.options[k])) && W.en.steps.length === 5 && W.de.steps.length === 5 && W.en.intro.length === 5 && W.de.intro.length === 5,
    "wizard texts have the same keys in English and German");
  for (const step of [0, 1, 2, 3, 4]) {
    const view = api.wizardView({ model: "valloplus_500_se_r", backend: "device" }, mqtt);
    const schema = api.wizardSchema(step, view, W.en), labels = step === 3 ? W.en.entity_labels : W.en.labels;
    check(schema.length > 0 && schema.every((s) => s.name && s.selector && labels[s.name]), "wizard step " + (step + 1) + " schema: every field has a selector and a label");
  }
  const entityFields = api.wizardSchema(3, api.wizardView({}, mqtt), W.en);
  check(entityFields.some((f) => f.name === "advanced_write_lock" && f.selector.entity.domain.includes("switch"))
    && entityFields.filter((f) => f.name.endsWith("_setting")).length === 4,
    "wizard can map the write lock and all four advanced number entities");
  check(api.wizardSchema(4, api.wizardView({}, mqtt), W.en).every((s) => s.name !== "supply_fan") && api.wizardSchema(4, api.wizardView({ model: "valloplus_500_se_r" }, mqtt), W.en).some((s) => s.name === "supply_fan")
    && api.wizardSchema(0, api.wizardView({ backend: "device" }, mqtt), W.en).some((s) => s.name === "device_id") && api.wizardSchema(1, api.wizardView({ model: "valloplus_500_se_r" }, mqtt), W.en).every((s) => s.name !== "model_name"),
    "conditional fields: supply fan only for outdoor-right, device only for the device backend, model label only for generic");
  check(api.toYaml({ type: "custom:vallox-ventilation", model: "valloplus_500_se_r", heaters: { post: "none", pre: true }, name: "Lüftung 1", entities: { a: null } })
    === 'type: custom:vallox-ventilation\nmodel: valloplus_500_se_r\nheaters:\n  post: none\n  pre: true\nname: "Lüftung 1"\nentities:\n  a: null', "YAML preview is valid YAML for the wizard config");
  const form = api.valloxCardForm({ locale: { language: "de" } });
  check(form.schema.some((s) => s.name === "model") && form.schema.some((s) => s.name === "heaters") && form.computeLabel({ name: "model" }) === "Modell"
    && defined["vallox-graphic-card"].getConfigForm({ locale: { language: "en" } }).schema.length === form.schema.length, "card editor form (German labels)");

  // ---- Registration with Home Assistant ----
  const strategies = window.customStrategies || [];
  check(["dashboard", "section"].every((kind) => strategies.some((c) => c.type === "vallox-ventilation" && c.strategyType === kind && c.name && c.description))
    && strategies.filter((c) => c.type === "vallox-ventilation").length === 2, "strategies registered for the HA add-dashboard and add-section dialogs");
  check(defined["vallox-dashboard-editor"] && defined["ll-strategy-dashboard-vallox-ventilation"].configRequired === true
    && typeof defined["ll-strategy-dashboard-vallox-ventilation"].getConfigElement === "function"
    && typeof defined["ll-strategy-section-vallox-ventilation"].getConfigElement === "function"
    && defined["ll-strategy-dashboard-vallox-ventilation"].getCreateSuggestions().title === "Ventilation", "wizard editor and strategy hooks registered");
}
