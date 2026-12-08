import fs from "node:fs";
import crypto from "node:crypto";

export async function testGraphic({ api, defined, hass, roles, check, context, vm }) {
  const css = vm.runInContext("GRAPHIC_CSS", context);
  // Only these semantic accent declarations may contain non-neutral hex colours.
  const neutralCss = css
    .replace(/--(?:cold|warm):#[0-9a-f]{3,8}\b/gi, "")
    .replace(/var\(--(?:state-active-color|error-color|primary-color|info-color),#[0-9a-f]{3,8}\)/gi, "");
  const tinted = [...neutralCss.matchAll(/#([0-9a-f]{3,8})\b/gi)].filter(([, hex]) => {
    const rgb = hex.length <= 4 ? hex.slice(0, 3).split("") : hex.slice(0, 6).match(/../g);
    return !rgb.every(channel => channel.toLowerCase() === rgb[0].toLowerCase());
  });
  check(tinted.length === 0, "graphic CSS hex colours are neutral except semantic accents");
  check(css.includes("--cold:#369ac7; --warm:#df8054;")
    && css.includes("--active:var(--state-active-color,#e69b28)")
    && css.includes("var(--primary-color,#369ac7)"), "airflow, amber status and focus accent colours preserved");
  const darkComponent = css.match(/:host\(\[data-scheme="dark"\]\) \.component \{([^}]+)\}/);
  const darkFin = css.match(/:host\(\[data-scheme="dark"\]\) \.fin \{([^}]+)\}/);
  check(css.includes(".component { fill:var(--muted)")
    && css.includes(".fin { stroke:var(--line); stroke-width:2; opacity:.7; }")
    && !!darkComponent && darkComponent[1].includes("fill:var(--primary-text-color,#e1e1e1)")
    && !!darkFin && darkFin[1].includes("stroke:var(--secondary-text-color,#b0b0b0)")
    && darkFin[1].includes("opacity:.95"),
    "filter and duct labels use muted theme text in light mode and primary/secondary theme text in dark mode");
  const scheme = vm.runInContext("graphicSurfaceScheme", context);
  check(scheme("#ffffff") === "light" && scheme("rgb(255, 255, 255)") === "light"
    && scheme("#1c1c1c") === "dark" && scheme("rgb(28, 28, 28)") === "dark"
    && scheme("rgba(0, 0, 0, 0)") === "light" && scheme("") === "light" && scheme(null) === "light",
    "surface scheme is dark on the HA dark card background and stays light for white or unknown colours");
  const luminance = (hex) => {
    const h = hex.replace("#", "");
    const rgb = (h.length <= 3 ? [...h].map((c) => c + c) : [h.slice(0, 2), h.slice(2, 4), h.slice(4, 6)])
      .map((c) => parseInt(c, 16) / 255)
      .map((s) => (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4));
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };
  const contrast = (a, b) => {
    const [lo, hi] = [luminance(a), luminance(b)].sort((x, y) => x - y);
    return (hi + 0.05) / (lo + 0.05);
  };
  const darkLabel = darkComponent[1].match(/--primary-text-color,(#[0-9a-f]+)/i)[1];
  const darkFinFallback = darkFin[1].match(/--secondary-text-color,(#[0-9a-f]+)/i)[1];
  // Default HA card-background / text colours (frontend ha-style) and our dark fallbacks.
  check(contrast("#727272", "#ffffff") >= 4.5
    && contrast(darkLabel, "#1c1c1c") >= 4.5
    && contrast("#e1e1e1", "#1c1c1c") >= 4.5
    && contrast("#9b9b9b", "#1c1c1c") >= 4.5
    && contrast(darkFinFallback, "#1c1c1c") >= 4.5,
    "filter labels meet WCAG AA on HA light/dark card backgrounds and dark fallback colours");
  check(css.includes("max-width:600px") && css.includes("margin-inline:auto")
    && css.includes("width:100%")
    && css.includes("animation:flow var(--speed) linear infinite")
    && css.includes("animation:spin var(--speed) linear infinite")
    && !/@media\s*\([^)]*(?:min|max)-width[^)]*\)[^{]*\{[^}]*animation\s*:\s*none/.test(css),
    "graphics fill the card on phones, cap at 600 px on wide layouts, and keep airflow animation at every width");
  check(css.includes(':host(:not([data-animation="on"])) .flow')
    && css.includes(':host([data-animation="off"]) .flow')
    && css.includes(':host([data-animation="on"]) .flow')
    && css.includes("transform-box:fill-box") && css.includes(".static-cue") && css.includes(".button.on"),
    "animation auto/on/off CSS, fill-box fan origin, static flow cue and active button fill");
  const clone = () => structuredClone(hass);
  const model = (h = hass, config = {}) => api.graphicModel(h, config);
  const render = (view, h = hass, config = {}) => api[view === "controller" ? "renderControllerSvg" : "renderExchangerSvg"](model(h, config));
  for (const builder of [api.buildSection, api.buildView]) {
    const result = builder(hass, { style: "graphic" });
    const cards = result.cards || result.sections[0].cards;
    check(cards[1].view === "controller" && cards[2].view === "exchanger"
      && cards.slice(1, 3).every((c) => c.type === "custom:vallox-graphic-card"), builder.name + ": graphics lead overview");
    check(cards.slice(1,3).every(c => c.grid_options.columns === 12 && c.grid_options.rows === "auto"), builder.name + ": graphics fill all twelve phone columns with natural rows");
    check(cards.find(c => c.entity === roles.switch_type)?.grid_options.columns === 12, builder.name + ": remaining switch tile fills the row");
    check(cards[2].show_status === false && !render("exchanger", hass, cards[2]).includes('aria-label="Fan speed"'),
      builder.name + ": controller suppresses duplicate exchanger status");
    const alone = builder(hass, { style: "graphic", show: { controller: false } });
    const exchanger = (alone.cards || alone.sections[0].cards).find((c) => c.view === "exchanger");
    check(exchanger.show_status === true && render("exchanger", hass, exchanger).includes('aria-label="Fan speed"'),
      builder.name + ": exchanger alone shows fan status");
    const aloneCards = alone.cards || alone.sections[0].cards;
    check(aloneCards.some((c) => c.entity === roles.climate) && aloneCards.some((c) => c.entity === roles.boost_switch),
      builder.name + ": hiding the controller preserves climate and boost controls");
    const noExchanger = builder(hass, { style: "graphic", show: { exchanger: false } });
    check((noExchanger.cards || noExchanger.sections[0].cards).some((c) => c.entity === roles.motor_in),
      builder.name + ": hiding the exchanger preserves fan status tiles");
    check(JSON.stringify(builder(hass, { style: "graphic", show: { controller: false, exchanger: false } }))
      === JSON.stringify(builder(hass, { style: "tiles" })), builder.name + ": hiding both graphics restores the Tiles layout");
    check(!cards.some((c) => c.entity === roles.climate || c.entity === roles.outdoor || c.entity === roles.motor_in),
      builder.name + ": duplicate tiles removed");
    check(cards.some((c) => c.entity === roles.fault_code) && cards.some((c) => c.entity === roles.bypass_setpoint)
      && cards.some((c) => c.entity === roles.shower_boost), builder.name + ": alarm, setpoint and package groups retained");
    for (const view of ["controller", "exchanger"]) {
      const hidden = builder(hass, { style: "graphic", show: { [view]: false } });
      check(!JSON.stringify(hidden).includes('"view":"' + view + '"'), builder.name + ": show." + view);
    }
  }
  for (const builder of [api.buildSection, api.buildView]) {
    const layoutHass = clone();
    const layoutRoles = { humidity: "sensor.test_humidity", humidity_2: "sensor.test_humidity_2", co2: "sensor.test_co2" };
    for (const id of Object.values(layoutRoles)) layoutHass.states[id] = { state: "42", attributes: {} };
    const cardsFor = (config) => {
      const result = builder(layoutHass, { ...config, entities: { ...layoutRoles, ...config.entities } });
      return result.cards || result.sections[0].cards;
    };
    const withoutSwitch = { entities: { switch_type: null } };
    const baseHeadings = cardsFor(withoutSwitch).filter(c => c.type === "heading");
    const graphicHeadings = cardsFor({ ...withoutSwitch, style: "graphic" }).filter(c => c.type === "heading");
    check(graphicHeadings.length > 1 && graphicHeadings.filter(c => c.heading_style !== "title").every(c =>
      baseHeadings.some(base => JSON.stringify(base) === JSON.stringify(c))),
      builder.name + ": no switch_type role leaves non-title headings unchanged");
    const lone = cardsFor({ style: "graphic", entities: { humidity_2: null, co2: null } });
    check(lone.find(c => c.entity === layoutRoles.humidity)?.grid_options.columns === 12,
      builder.name + ": lone half tile in an unrelated group becomes full width");
    const odd = cardsFor({ style: "graphic" });
    check(odd.find(c => c.entity === layoutRoles.humidity)?.grid_options.columns === 6
      && odd.find(c => c.entity === layoutRoles.humidity_2)?.grid_options.columns === 6
      && odd.find(c => c.entity === layoutRoles.co2)?.grid_options.columns === 12,
      builder.name + ": paired half tiles unchanged and odd final tile widened");
  }
  const acText = /A\/C|air-?condition/i;
  const dictionaries = vm.runInContext("JSON.stringify([TEXT, GRAPHIC_TEXT])", context);
  check(!acText.test(dictionaries), "user-visible text dictionaries have no A/C or air-conditioning wording");
  for (const builder of [api.buildSection, api.buildView]) {
    const result = builder(hass, { style: "graphic" });
    const cards = result.cards || result.sections[0].cards;
    const title = cards.find((c) => c.type === "heading" && c.heading_style === "title");
    check(roles.status && (title?.badges || []).every((b) => b.entity !== roles.status),
      builder.name + ": graphic heading omits the status badge Home Assistant labels A/C");
    const visible = JSON.stringify(title) + render("controller") + render("exchanger")
      + render("controller", hass, { view: "controller" }) + render("exchanger", hass, { show_status: true });
    check(!acText.test(visible), builder.name + ": graphic heading and SVGs render no A/C text");
  }
  const dash = await defined["ll-strategy-dashboard-vallox-ventilation"].generate({ style: "graphic", show: { controller: false } }, hass);
  const activeBoost = clone(); activeBoost.states[roles.boost_remaining].state = "12";
  const controller = render("controller", activeBoost);
  check((controller.match(/<text[^>]*>L8 · 12 min<\/text>/g) || []).length === 1
    && controller.includes('aria-label="Boost · L8 · 12 min"')
    && controller.includes(">Boost</text>")
    && controller.includes('data-fan-display="8 (Boost)"')
    && controller.includes("(Boost)")
    && !controller.includes("3 / 8")
    && !controller.includes("Built-in boost time left"), "controller shows Boost · L8 · remaining and 8 (Boost) instead of stored 3 / 8");
  const deBoost = clone(); deBoost.locale = { language: "de" }; deBoost.states[roles.boost_remaining].state = "12";
  check(render("controller", deBoost).includes('data-fan-display="8 (Stoßlüftung)"')
    && render("controller", deBoost).includes("(Stoßlüftung)"),
    "German controller shows 8 (Stoßlüftung) while boost is active");
  const fireplaceBoost = clone();
  fireplaceBoost.states[roles.boost_remaining].state = "10";
  fireplaceBoost.states[roles.switch_type].state = "fireplace";
  check(render("controller", fireplaceBoost).includes('data-fan-display="Fireplace"')
    && !render("controller", fireplaceBoost).includes("8 (Boost)")
    && !render("controller", fireplaceBoost).includes("3 / 8"),
    "fireplace switch type shows Fireplace on the fan display, not a boost level");
  const fireplaceDe = clone(); fireplaceDe.locale = { language: "de" };
  fireplaceDe.states[roles.boost_remaining].state = "10";
  fireplaceDe.states[roles.switch_type].state = "kamin";
  check(render("controller", fireplaceDe).includes('data-fan-display="Kamin"'),
    "German fireplace switch type shows Kamin on the fan display");
  check(render("exchanger", activeBoost).includes("Boost · L8 · 12 min")
    && render("exchanger", activeBoost).includes('data-fan-display="8 (Boost)"')
    && render("exchanger", activeBoost).includes('aria-label="Fan speed"')
    && !render("exchanger", activeBoost, { show_status: false }).includes("Boost · L8 · 12 min")
    && !render("exchanger", activeBoost, { show_status: false }).includes('aria-label="Fan speed"'),
    "standalone status defaults on; show_status hides fan and boost badges");
  const startCopy = api.boostConfirmCopy(model(clone()), { starting: true });
  check(startCopy.title === "Start Boost?" && startCopy.confirmText === "Start" && startCopy.dismissText === "Cancel"
    && startCopy.text === "Fans go to level 8 for 45 minutes. The unit can't cancel Boost; stopping later only restores the previous fan level.",
    "start-boost confirmation copy");
  const stopCopy = api.boostConfirmCopy(model(activeBoost), { starting: false, prevLevel: "3" });
  check(stopCopy.title === "Stop Boost?" && stopCopy.confirmText === "Stop"
    && stopCopy.text === "This sets the fan back to level 3; the unit's own boost timer may keep running.",
    "stop-boost confirmation copy names the previous level");
  const startDe = api.boostConfirmCopy(model(deBoost), { starting: true });
  check(startDe.title === "Boost starten?" && startDe.confirmText === "Starten" && startDe.dismissText === "Abbrechen"
    && startDe.text.includes("Stufe 8") && startDe.text.includes("45 Minuten"),
    "German start-boost confirmation copy");
  const fireStart = api.boostConfirmCopy(model(fireplaceBoost), { starting: true });
  check(fireStart.title === "Start Fireplace?" && fireStart.text.includes("15 minutes") && !fireStart.text.includes("level 8"),
    "fireplace start confirmation does not claim a boost fan level");
  const dialogs = [];
  context.document = {
    body: { append: (dialog) => dialogs.push(dialog) },
    createElement() {
      return {
        handlers: {}, setAttribute() {}, append() {}, focus() {}, remove() { this.removed = true; },
        addEventListener(name, fn) { this.handlers[name] = fn; },
        removeEventListener(name) { delete this.handlers[name]; },
      };
    },
  };
  const firstDialog = api.showFallbackConfirmDialog({}, startCopy);
  const secondDialog = api.showFallbackConfirmDialog({}, startCopy);
  check(await firstDialog === false && dialogs[0].removed, "replacing a fallback dialog resolves the earlier confirmation");
  dialogs[1].handlers.cancel({ preventDefault() {} });
  check(await secondDialog === false && dialogs[1].removed, "fallback dialog cancel settles the active confirmation");
  delete context.document;
  const crossing = render("exchanger");
  const paths = [...crossing.matchAll(/data-cell-stream="([^"]+)"[^>]*d="([^"]+)"/g)];
  check(paths.length === 2 && crossing.includes('d="M350 330L250 498"') && crossing.includes('d="M250 330L350 498"'), "two streams cross opposite faces of the tall cell");
  check(crossing.includes('id="extract-gradient"') && crossing.includes('id="supply-gradient"') && crossing.includes('x="244" y="552" width="112" height="54"'), "recovery badge sits beside crossing gradients");
  check((crossing.match(/data-duct=/g)||[]).length === 4 && [...crossing.matchAll(/data-port="(\d)"/g)].map(p=>p[1]).join('') === '4123', "four round Modell R ports preserve manual numbering and order");
  check((crossing.match(/data-fan=/g)||[]).length === 2 && crossing.includes('translate(480 390)') && crossing.includes('translate(110 498)'), "supply fan upper right and extract fan lower left");
  check(crossing.includes('data-filter="F7"') && crossing.includes('data-filter="G3"') && crossing.includes('data-component="cell"') && crossing.includes('unit-casing'), "pleated filters, tall cell and upright casing");
  check(/data-filter="F7"[\s\S]*?class="component"[\s\S]*?>F7</.test(crossing)
    && /data-filter="G3"[\s\S]*?class="component"[\s\S]*?>G3</.test(crossing)
    && /data-port="1"[\s\S]*?class="component"/.test(crossing),
    "F7, G3 and duct numbers use the component text style");
  check(crossing.indexOf('class="cell-outline"') > crossing.lastIndexOf('data-stream='), "crisp cell outline above streams");
  check(!crossing.includes('data-bypass-route=') && !crossing.includes('class="plate"'), "closed bypass has no route; cell has no decorative hatching");
  for (const [part, name, stream] of [["filter","F7","supply"],["filter","G3","extract"],["fan","motor_in","supply"],["fan","motor_out","extract"]]) {
    check(crossing.includes('data-' + part + '="' + name + '" data-on-stream="' + stream + '"'), name + ": component belongs to its stream");
  }
  check(crossing.includes('M210 194V300L250 330') && crossing.includes('M370 194V300L350 330')
    && crossing.includes('M350 498H480V240H510V194') && crossing.includes('M250 498H80V194'), "four separate exterior lanes join cell faces through filters, heaters and fans");
  check(crossing.includes('M186 284l8 -12 8 24 8 -24 8 24 8 -24 8 12') && crossing.includes('M456 280l8 -12 8 24 8 -24 8 24 8 -24 8 12'), "1.2.1 zigzag heaters intersect the supply inlet/outlet lanes");
  for (const role of ["outdoor","extract","supply","exhaust"]) check(crossing.includes('data-temperature="' + role + '"'), role + ": temperature belongs to its numbered duct");
  const actionRects = [...controller.matchAll(/data-action="(boost|heat|shower)"[^]*?<rect[^>]*x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"/g)];
  check(actionRects.length === 3 && new Set(actionRects.map((r) => r[3])).size === 1 && actionRects.every((r) => Number(r[5]) * 294 / 600 >= 40)
    && new Set(actionRects.map((r) => r[2])).size === 3
    && !vm.runInContext("GRAPHIC_CSS", context).includes('.actions [data-action='),
    "three actions share one row with at least 40 px tap height at a 320 px viewport");
  check(controller.includes('class="body" x="24" y="24" width="552" height="486" rx="24"')
    && controller.includes('class="strip"') && controller.includes('class="lcd"')
    && [...controller.matchAll(/<rect class="button"[^>]*rx="([^"]+)"/g)].every(r => r[1] === "12")
    && !/housing|bezel|recessed-lcd|linearGradient/.test(controller)
    && !/housing|bezel|button-depth/.test(vm.runInContext("GRAPHIC_CSS", context)),
    "1.2.1 flat controller panel, LCD and rx 12 buttons without depth effects");
  check(crossing.includes('class="body unit-casing" x="36" y="194" width="528" height="426" rx="24"')
    && (crossing.match(/<circle class="body" r="32" fill="var\(--surface\)"/g) || []).length === 2
    && !crossing.includes('class="bezel"'), "upright exchanger uses 1.2.1 rounded casing and circular fan glyphs");
  check(controller.includes('viewBox="0 0 600 534"') && crossing.includes('viewBox="0 0 600 676"'), "SVGs retain natural proportions");
  check(dash.views[0].strategy.style === "graphic" && dash.views[0].strategy.show.controller === false, "dashboard propagates graphic config");
  const core = JSON.parse(fs.readFileSync(new URL("fixture_core.json", import.meta.url)));
  const coreCards = api.buildSection(core, { style: "graphic" }).cards;
  check(coreCards.some((c) => c.entity === "fan.vallox") && !render("controller", core).includes('data-action="increase"'),
    "core retains fan/profile tiles and hides discrete level actions");
  const multiple = clone();
  multiple.devices.second = { name: "Z second" };
  multiple.entities["climate.second"] = { entity_id: "climate.second", device_id: "second", platform: "vallox2mqtt" };
  multiple.states["climate.second"] = structuredClone(hass.states[roles.climate]);
  const secondCard = api.buildView(multiple, { style: "graphic" }).sections.flatMap((s) => s.cards)
    .find((c) => c.view === "controller" && c.device_id === "second");
  check(!api.graphicModel(multiple, secondCard).e.shower_boost, "second unit cannot acquire first unit's package through card rediscovery");
  for (const option of ["alarms", "boost_remaining", "shower_boost"]) {
    const output = render("controller", hass, { show: { [option]: false } });
    check(!output.includes(option === "alarms" ? "Fault code" : option === "boost_remaining" ? "Built-in boost time left" : 'data-action="shower"'),
      "graphic honors show." + option);
  }
  for (const view of ["controller", "exchanger"]) {
    const svg = render(view);
    check(svg.startsWith("<svg ") && svg.includes("</svg>") && !svg.includes("<image"), view + ": original inline SVG");
    const missing = render(view, hass, { entities: { co2: null, humidity: null, front_heating: null, motor_in: null, summer_mode: null } });
    check(!missing.includes("CO₂") && !missing.includes("Pre-heating") && !missing.includes('data-motor="motor_in"')
      && !missing.includes("Summer mode"), view + ": missing optional roles omitted");
    const escaped = render(view, hass, { name: '<img onerror="boom">&\'' });
    check(!escaped.includes("<img") && escaped.includes("&lt;img") && escaped.includes("&amp;") && escaped.includes("&quot;"), view + ": name escaped");
    const unavailable = clone(); unavailable.states[roles.outdoor].state = "unavailable";
    check(render(view, unavailable).includes("—") && !render(view, unavailable).includes("NaN"), view + ": unavailable numeric states use dash");
  }
  check(model().efficiency === 60, "guarded extract-side estimate");
  const lowDelta = clone(); lowDelta.states[roles.extract].state = "8";
  check(model(lowDelta).efficiency === null, "estimate suppressed below 4 K");
  const measured = clone(); measured.states["sensor.recovery"] = { state: "82", attributes: {} };
  check(model(measured, { entities: { efficiency: "sensor.recovery" } }).efficiency === 82, "measured efficiency wins");
  measured.states["sensor.recovery"].state = "unavailable";
  check(model(measured, { entities: { efficiency: "sensor.recovery" } }).efficiency === null, "unavailable measured efficiency stays dash");
  const stopped = clone(); stopped.states[roles.status].state = "off";
  check(!render("exchanger", stopped).includes('class="spin"') && !model(stopped).running("motor_in"), "power off stops fans and flows");
  stopped.states[roles.status].state = "on"; stopped.states[roles.motor_in].state = "off";
  check(!model(stopped).running("motor_in") && model(stopped).running("motor_out"), "each motor controls its own flow");
  const bypass = clone(); bypass.states[roles.summer_mode].state = "on"; bypass.states[roles.cell_freeze_alarm].state = "on";
  check(render("exchanger", bypass).includes('data-bypass="open"') && !render("exchanger", bypass).includes("Defrost protection"),
    "bypass open; the exchanger no longer carries a defrost text");
  const onlyDefrost = clone(); onlyDefrost.states[roles.cell_freeze_alarm].state = "on";
  const defrostEx = render("exchanger", onlyDefrost);
  const ledOf = (svg, label) => svg.match(new RegExp('<circle[^>]*><title>' + label + '</title></circle>'))?.[0] || "";
  const alarmLed = (svg) => ledOf(svg, "Alarm");
  const defrostLed = (svg) => ledOf(svg, "Defrost");
  const ctrlDefrost = render("controller", onlyDefrost);
  check(model(onlyDefrost).alarm === false && !defrostEx.includes('class="warning"')
    && !/Defrost protection|Cell freeze|Frostschutz/.test(defrostEx)
    && defrostEx.includes('data-defrost-label="supply"') && defrostEx.includes(">Defrost</text>")
    && model(onlyDefrost).config !== undefined
    && !alarmLed(ctrlDefrost).includes("lit") && !ctrlDefrost.includes('class="value warning"'),
    "defrost does not raise the alarm LED or the red warning mark and writes no text under the exchanger");
  check(defrostLed(ctrlDefrost).includes('class="led lit info"') && defrostLed(render("controller")).includes('class="led "')
    && !defrostLed(ctrlDefrost).includes("warning"),
    "defrost shows as an info-coloured LED when on and an unlit LED when off");
  const ledOrder = [...ctrlDefrost.matchAll(/<circle[^>]*class="led[^"]*"[^>]*><title>([^<]*)<\/title>/g)].map((x) => x[1]);
  check(ledOrder.indexOf("Defrost") === ledOrder.indexOf("Pre-heating") + 1 && ledOrder.indexOf("Pre-heating") >= 0,
    "the Defrost LED sits right after the Pre-heating LED");
  const deCtrl = render("controller", { ...onlyDefrost, locale: { language: "de" } });
  check(ledOf(deCtrl, "Abtauung").includes("lit info") && deCtrl.includes(">Abtauung</text>") && !/Alarm|Fehler|Fault|Frostalarm/.test(deCtrl.replace(/<title>Alarm<\/title>|>Alarm<\/text>/g, "")),
    "German controller labels the LED Abtauung without alarm wording");
  const noDefrost = clone(); delete noDefrost.states[roles.cell_freeze_alarm];
  check(!render("controller", noDefrost, { entities: { cell_freeze_alarm: null } }).includes("Defrost"),
    "no Defrost LED when the unit exposes no defrost sensor");
  // ---- Defrost stops the supply fan (manual §2.12) ----
  const preset500 = { exchanger: { layout: "outdoor_right", supply_fan: "before_cell", post_heater: false } };
  const fanGroup = (svg, role) => svg.match(new RegExp('<g data-fan="' + role + '"[^]*?</g>\\s*(?:<g transform[^]*?</g>)?'))?.[0] || "";
  const streamClasses = (svg, name) => [...svg.matchAll(new RegExp('data-(?:cell-)?stream="' + name + '"[^>]*class="([^"]*)"', "g"))].map((x) => x[1]);
  const dOn = render("exchanger", onlyDefrost, preset500);
  check(onlyDefrost.states[roles.motor_in].state === "on" && model(onlyDefrost, preset500).supplyPausedByDefrost
    && fanGroup(dOn, "motor_in").includes('data-motor="motor_in" class="stopped"')
    && fanGroup(dOn, "motor_in").includes('data-defrost-paused="supply"')
    && fanGroup(dOn, "motor_out").includes('data-motor="motor_out" class="spin"'),
    "defrost on: supply fan stopped although motor_in reads on; extract fan keeps spinning");
  check(["outdoor", "supply"].every((n) => streamClasses(dOn, n).length && streamClasses(dOn, n).every((c) => c.includes("stopped")))
    && ["extract", "exhaust"].every((n) => streamClasses(dOn, n).length && streamClasses(dOn, n).every((c) => !c.includes("stopped"))),
    "defrost on: supply-side airflow paused, extract-side airflow keeps moving");
  check(dOn.includes('data-defrost-label="supply"') && dOn.includes(">Defrost</text>"),
    "defrost on: small Defrost label next to the supply fan");
  const dOnDe = clone(); dOnDe.states[roles.cell_freeze_alarm].state = "on"; dOnDe.locale = { language: "de" };
  check(render("exchanger", dOnDe, preset500).includes(">Abtauung</text>"), "German defrost label reads Abtauung");
  const dOff = render("exchanger", hass, preset500);
  check(!dOff.includes("data-defrost-label") && !dOff.includes('data-defrost-paused')
    && fanGroup(dOff, "motor_in").includes('class="spin"'),
    "defrost off: no label and the supply fan spins");
  const optOut = { exchanger: { ...preset500.exchanger, defrost_stops_supply_fan: false } };
  const dOpt = render("exchanger", onlyDefrost, optOut);
  check(!model(onlyDefrost, optOut).supplyPausedByDefrost && !dOpt.includes("data-defrost-label")
    && fanGroup(dOpt, "motor_in").includes('class="spin"'),
    "exchanger.defrost_stops_supply_fan: false keeps the old behaviour from the motor sensors");
  let strictThrew = false;
  try { api.graphicExchangerOptions({ defrost_stops_supply_fan: "maybe" }, true); } catch { strictThrew = true; }
  check(strictThrew && api.graphicExchangerOptions({ defrost_stops_supply_fan: "maybe" }).defrost_stops_supply_fan === true
    && api.graphicExchangerOptions({ defrost_stops_supply_fan: "no" }).defrost_stops_supply_fan === false
    && api.graphicExchangerOptions({ defrost_stops_supply_fan: "yes" }).defrost_stops_supply_fan === true
    && api.resolveSetup({ model: "valloplus_500_se_r" }).exchanger.defrost_stops_supply_fan === true,
    "defrost_stops_supply_fan defaults to true, rejects non-booleans in strict mode");
  const bothOn = clone(); bothOn.states[roles.cell_freeze_alarm].state = "on"; bothOn.states[roles.front_heating].state = "on";
  const ctrlBoth = render("controller", bothOn);
  check(defrostLed(ctrlBoth).includes("lit info") && ledOf(ctrlBoth, "Pre-heating").includes("lit")
    && !ledOf(ctrlBoth, "Pre-heating").includes("info") && render("exchanger", bothOn, preset500).includes('data-heater="front_heating" class="heater hot"'),
    "defrost and pre-heating LEDs and the pre-heater symbol stay independent and unchanged");

  const wz = api.wizardSet({ model: "valloplus_500_se_r" }, "defrost_stops_supply_fan", "no");
  const wzBack = api.wizardSet(wz, "defrost_stops_supply_fan", "yes");
  check(wz.exchanger?.defrost_stops_supply_fan === false && api.wizardView(wz, hass).values.defrost_stops_supply_fan === "no"
    && wzBack.exchanger?.defrost_stops_supply_fan === undefined && api.wizardView(wzBack, hass).values.defrost_stops_supply_fan === "yes"
    && api.wizardSchema(2, api.wizardView({}, hass), api.WIZARD_TEXT.en).some((f) => f.name === "defrost_stops_supply_fan"),
    "wizard Heaters step offers defrost_stops_supply_fan and stores only the opt-out");

  const summer = render("exchanger", bypass);
  check(summer.includes('data-bypass-route="supply"') && !summer.includes('data-cell-stream="supply"') && summer.includes('data-cell-stream="extract"'), "summer routes supply around core while extract keeps recovering path");
  const bypassRoute = summer.match(/data-bypass-route="supply"[^>]*d="([^"]+)"/);
  check(summer.includes('d="M210 194V300H170"')
    && bypassRoute?.[1] === "M170 300V574H480"
    && summer.includes('d="M480 574V240H510V194"')
    && !summer.includes('d="M250 330L350 498"')
    && !summer.includes('d="M350 498H480V240H510V194"'),
    "bypass runs after F7/preheater beside the cell, across exhaust once at a right angle, through the bottom flap to supply fan and port 3");
  check(!summer.includes('aria-label="Heat recovery"') && !summer.includes('class="recovery-label"'),
    "open bypass hides recovery badge and labels for a clear bottom lane");
  check(summer.includes('d="M250 498H80V194"') && bypassRoute?.[1] === "M170 300V574H480"
    && 170 - 80 > 14 && 574 - 498 > 14,
    "bypass vertical crosses horizontal exhaust once at 90 degrees; parallel lanes have over 14 px clearance");
  check(crossing.includes('x="456" y="608" class="muted"') && summer.includes('x="300" y="608" class="muted"'),
    "bypass label stays inside casing above its 620 bottom edge, clear of recovery badge");
  const beforeBypassFix = api.renderExchangerSvg.toString()
    .replace('bypass ? "M210 194V300H170" : "M210 194V300L250 330"', '"M210 194V300L250 330"')
    .replace('bypass ? "M480 574V240H510V194" : "M350 498H480V240H510V194"', '"M350 498H480V240H510V194"')
    .replace('"M170 300V574H480"', '"M250 330L300 310L380 378V460L350 498"');
  check(vm.runInContext("(" + beforeBypassFix + ")", context)(model()) === crossing,
    "winter SVG remains byte-identical to before the bypass fix");

  // ---- Exchanger layout options (exchanger.layout / supply_fan / post_heater) ----
  const sha = (text) => crypto.createHash("sha256").update(text).digest("hex");
  check(sha(crossing) === "9c313c9dd92d0d177c1a8b5c1218ca0fb0a543fd7de66dd2300b8bb0982668a5",
    "default winter exchanger SVG is byte-identical to 1.2.8");
  check(sha(summer) === "01d3a6b90359cf159be7b8478c1beea5bc5fc21be5fad56f09f2985c0d0ec3f2"
    && summer.includes('data-defrost-label="supply"') && !summer.includes("Defrost protection"),
    "open-bypass exchanger SVG with defrost on labels the stopped supply fan, without a Defrost protection footer");
  check(sha(render("controller")) === "a629bc18669c35bc4385d51613e3672147a695f431d2cb0b9dd6684d0efa673c",
    "default controller SVG includes Defrost LED and Boost · L8 · 45 min label");
  const faultSvg = (h, n = 0) => {
    const m0 = model(h);
    const i = m0.readouts.findIndex((r) => r[0] === m0.t.fault_code);
    return api.renderControllerSvg(api.graphicModel(h, {}, i));
  };
  const zeroFault = faultSvg(hass);
  check(zeroFault.includes(">No fault</text>") && zeroFault.includes('class="value" text-anchor="start">No fault</text>')
    && !zeroFault.includes('class="value warning"') && !/class="value[^"]*warning/.test(zeroFault)
    && model().alarm === false && !render("exchanger").includes('class="warning"'),
    "controller shows No fault in the normal value colour when the code is 0; alarm LED stays off");
  const raised = clone(); raised.states[roles.fault_code].state = "5";
  const raisedSvg = faultSvg(raised);
  check(raisedSvg.includes('class="value warning" text-anchor="start">5</text>') && !raisedSvg.includes("No fault")
    && model(raised).alarm === true && render("exchanger", raised).includes('class="warning"'),
    "a non-zero fault code is error-coloured on the controller and lights the alarm mark");
  for (const empty of ["unavailable", "unknown", ""]) {
    const blank = clone(); blank.states[roles.fault_code].state = empty;
    const svg = faultSvg(blank);
    check(svg.includes('class="value" text-anchor="start">—</text>') && !svg.includes('class="value warning"')
      && model(blank).alarm === false,
      "unavailable/unknown/empty fault code stays a neutral dash, not an alarm (" + (empty || "empty") + ")");
  }
  const deZero = faultSvg({ ...hass, locale: { language: "de" } });
  check(deZero.includes(">Kein Fehler</text>") && deZero.includes('class="value" text-anchor="start">Kein Fehler</text>')
    && !deZero.includes('class="value warning"'),
    "German controller uses Kein Fehler in the normal value colour at code 0");
  check(render("exchanger", hass, { exchanger: { layout: "standard", supply_fan: "before_cell" } }) === crossing
    && render("exchanger", hass, { exchanger: {} }) === crossing && render("exchanger", hass, { exchanger: { post_heater: true } }) === crossing,
    "explicit standard layout, empty options and post_heater: true leave the default drawing unchanged; supply_fan is ignored in standard");
  const noPost = render("exchanger", hass, { exchanger: { post_heater: false } });
  check(!noPost.includes('data-heater="post_heating"') && noPost.includes('data-heater="front_heating"')
    && crossing.replace(/<g data-on-stream="supply"><title>[^<]*<\/title><path data-heater="post_heating"[^>]*\/><\/g>/, "") === noPost && roles.post_heating,
    "post_heater: false hides the post-heater zigzag even though the entity exists");
  const postOn = clone(); postOn.states[roles.post_heating].state = "on";
  check(render("exchanger", postOn, { exchanger: { post_heater: false } }) === noPost
    && render("exchanger", postOn).includes('data-heater="post_heating" class="heater hot"'),
    "post_heater: false ignores post-heating state; default still lights it");
  const postLed = (svg) => /<circle[^>]*class="led[^"]*"[^>]*><title>(?:Post-heating|Nachheizung)<\/title><\/circle>/.test(svg);
  const noPostCtrl = render("controller", postOn, { exchanger: { post_heater: false } });
  const heatBtn = (svg) => svg.match(/<g role="button"[^>]*data-action="heat"[^>]*>[\s\S]*?<\/g>/)?.[0] || "";
  const slotBtn = (svg) => svg.match(/<g role="button"[^>]*data-action="shower_slot"[^>]*>[\s\S]*?<\/g>/)?.[0] || "";
  check(!postLed(noPostCtrl) && postLed(render("controller", postOn)),
    "post_heater: false also drops the post-heating LED from the controller");
  check(!heatBtn(noPostCtrl) && slotBtn(noPostCtrl).includes('aria-label="Shower · L6 · 30 min"')
    && slotBtn(noPostCtrl).includes(">Shower</text>") && slotBtn(noPostCtrl).includes(">L6 · 30 min</text>")
    && slotBtn(noPostCtrl).includes("aria-disabled=\"false\"")
    && slotBtn(noPostCtrl).includes('aria-pressed="false"') && !slotBtn(noPostCtrl).includes('class="button on"')
    && heatBtn(render("controller")).includes('aria-label="Heating"') && heatBtn(render("controller")).includes("aria-disabled=\"false\""),
    "post_heater: false replaces Heating with Shower · L6 · 30 min; default stays Heating and enabled");
  const noPostDe = render("controller", { ...hass, locale: { language: "de" } }, { exchanger: { post_heater: false } });
  check(!heatBtn(noPostDe) && slotBtn(noPostDe).includes(">Duschen</text>") && slotBtn(noPostDe).includes(">L6 · 30 Min</text>")
    && slotBtn(noPostDe).includes('aria-label="Duschen · L6 · 30 Min"'),
    "post_heater: false uses German Shower · L6 · 30 Min label in the Heating slot");
  const heated = clone(); heated.states[roles.climate].state = "heat";
  check(!heatBtn(render("controller", heated, { exchanger: { post_heater: false } }))
    && slotBtn(render("controller", heated, { exchanger: { post_heater: false } })).includes('aria-pressed="false"')
    && heatBtn(render("controller", heated)).includes('aria-pressed="true"'),
    "the shower slot does not light up just because climate is in heat; default Heating still does");
  const showerOn = clone(); showerOn.states[roles.shower_active].state = "on";
  check(slotBtn(render("controller", showerOn, { exchanger: { post_heater: false } })).includes('aria-pressed="true"')
    && slotBtn(render("controller", showerOn, { exchanger: { post_heater: false } })).includes('class="button on"'),
    "Shower 30 min lights up while the shower boost is active");
  const hiddenSlot = render("controller", hass, { exchanger: { post_heater: false, post_heater_slot: "hide" } });
  check(!heatBtn(hiddenSlot) && !slotBtn(hiddenSlot), "post_heater_slot: hide leaves the Heating slot empty");
  const customSlot = render("controller", hass, { exchanger: { post_heater: false, post_heater_slot: { minutes: 20, level: 7 } } });
  check(slotBtn(customSlot).includes('aria-label="Shower · L7 · 20 min"') && slotBtn(customSlot).includes(">L7 · 20 min</text>"),
    "post_heater_slot can pick another duration and level");
  const noShower = clone(); delete noShower.states[roles.shower_boost];
  const noShowerSvg = render("controller", noShower, { exchanger: { post_heater: false } });
  check(!heatBtn(noShowerSvg) && !slotBtn(noShowerSvg), "without a shower script the Heating slot is hidden");
  const opts = api.graphicExchangerOptions;
  check(JSON.stringify(opts()) === '{"layout":"standard","supply_fan":"after_cell","post_heater":true,"defrost_stops_supply_fan":true}'
    && JSON.stringify(opts({ layout: "bogus", supply_fan: 3, post_heater: "no" })) === JSON.stringify(opts())
    && opts({ layout: "outdoor_right", supply_fan: "before_cell", post_heater: false }).post_heater === false,
    "exchanger options default to the current drawing and ignore invalid values outside strict mode");
  for (const bad of [{ layout: "x" }, { supply_fan: "x" }, { post_heater: "false" }, { post_heater_slot: "nope" }, { post_heater_slot: { minutes: 30 } }, "outdoor_right", [] ]) {
    let threw = false;
    try { new (defined["vallox-graphic-card"])().setConfig({ view: "exchanger", exchanger: bad }); } catch { threw = true; }
    check(threw, "card rejects invalid exchanger option " + JSON.stringify(bad));
  }
  check(JSON.stringify(opts({ post_heater: false, post_heater_slot: { minutes: 30, level: 6 } }).post_heater_slot) === '{"minutes":30,"level":6}'
    && opts({ post_heater_slot: "hide" }).post_heater_slot === "hide"
    && !("post_heater_slot" in opts()),
    "post_heater_slot is sanitised and omitted from the default exchanger options");
  const preset = { layout: "outdoor_right", supply_fan: "before_cell", post_heater: false };
  for (const builder of [api.buildSection, api.buildView]) {
    const result = builder(hass, { style: "graphic", exchanger: { ...preset, layout: "bogus" } });
    const gcards = (result.cards || result.sections[0].cards).filter((c) => c.type === "custom:vallox-graphic-card");
    check(gcards.length === 2 && gcards.every((c) => JSON.stringify(c.exchanger) === JSON.stringify({ ...opts(preset), layout: "standard" })),
      builder.name + ": strategy passes sanitised exchanger options to both graphic cards");
    const plain = (builder(hass, { style: "graphic" }).cards || builder(hass, { style: "graphic" }).sections[0].cards)
      .filter((c) => c.type === "custom:vallox-graphic-card");
    check(plain.every((c) => !("exchanger" in c)), builder.name + ": no exchanger key without the option");
  }

  // Geometry helpers: parse the M/H/V/L lane paths and count proper crossings.
  const segmentsOf = (d) => {
    const out = []; let x = 0, y = 0;
    for (const [, cmd, arg] of d.matchAll(/([MHVL])([^MHVL]*)/g)) {
      const n = arg.trim().split(/[ ,]+/).filter(Boolean).map(Number);
      if (cmd === "M") [x, y] = n;
      else { const nx = cmd === "H" ? n[0] : cmd === "V" ? x : n[0], ny = cmd === "V" ? n[0] : cmd === "H" ? y : n[1];
        out.push([x, y, nx, ny]); x = nx; y = ny; }
    }
    return out;
  };
  const cross = (a, b) => {
    const o = (px, py, qx, qy, rx, ry) => Math.sign((qx - px) * (ry - py) - (qy - py) * (rx - px));
    return o(a[0], a[1], a[2], a[3], b[0], b[1]) * o(a[0], a[1], a[2], a[3], b[2], b[3]) < 0
      && o(b[0], b[1], b[2], b[3], a[0], a[1]) * o(b[0], b[1], b[2], b[3], a[2], a[3]) < 0;
  };
  const lanes = (svg) => [...svg.matchAll(/<g style=""><path class="pipe[^"]*" d="([^"]+)"/g)].map((m) => m[1]);
  const crossings = (svg) => {
    const ps = lanes(svg).map(segmentsOf); let n = 0;
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++)
      for (const a of ps[i]) for (const b of ps[j]) if (cross(a, b)) n++;
    return n;
  };
  const onPath = (svg, stream, px, py) => segmentsOf(svg.match(new RegExp('data-stream="' + stream + '"[^>]*d="([^"]+)"'))[1])
    .some(([x1, y1, x2, y2]) => px >= Math.min(x1, x2) - 0.1 && px <= Math.max(x1, x2) + 0.1 && py >= Math.min(y1, y2) - 0.1 && py <= Math.max(y1, y2) + 0.1);

  const right = render("exchanger", hass, { exchanger: preset });
  check([...right.matchAll(/data-port="(\d)"/g)].map((p) => p[1]).join("") === "4321"
    && [...right.matchAll(/data-duct="(\w+)" data-port="\d"><path class="duct" d="M(\d+)/g)].map((p) => p[1] + (Number(p[2]) + 22)).join() === "exhaust80,supply250,extract350,outdoor520",
    "outdoor_right: ducts run exhaust, supply, extract, outdoor with outdoor rightmost");
  check(['exhaust', 'supply', 'extract', 'outdoor'].every((r) => right.includes('data-temperature="' + r + '"')) && /data-temperature="outdoor"[^]*?↓/.test(right)
    && /data-temperature="supply"[^]*?↑/.test(right) && /data-temperature="extract"[^]*?↓/.test(right) && /data-temperature="exhaust"[^]*?↑/.test(right),
    "outdoor_right: temperatures and flow arrows stay with their ducts");
  check(right.includes('d="M300 288L400 372V456L300 540L200 456V372Z"')
    && crossing.includes('d="M300 288L400 372V456L300 540L200 456V372Z"'),
    "outdoor_right keeps the default upright cell (vertices at top and bottom)");
  check(right.includes('d="M520 194V498H350"') && right.includes('d="M350 194V330"') && right.includes('d="M250 330V194"')
    && right.includes('d="M250 498H80V194"') && right.includes('d="M350 330L250 498"') && right.includes('d="M350 498L250 330"'),
    "outdoor_right: extract drops into the upper-right face, outdoor enters the lower-right face, both diagonals cross at the cell centre");
  check(crossings(right) === 0 && crossings(crossing) === 0, "outdoor_right and default winter lanes never cross outside the cell");
  check(right.includes('data-filter="F7" data-on-stream="supply"') && right.includes('data-filter="G3" data-on-stream="extract"')
    && onPath(right, "outdoor", 520, 240) && onPath(right, "extract", 350, 240),
    "outdoor_right: F7 stays on the outdoor/supply side and G3 on the extract lane");
  check(right.includes('data-fan="motor_in" data-on-stream="supply" transform="translate(520 414)"') && onPath(right, "outdoor", 520, 414)
    && right.includes('data-fan="motor_out" data-on-stream="extract" transform="translate(80 414)"') && onPath(right, "exhaust", 80, 414),
    "outdoor_right: supply fan sits before the cell, extract fan after the cell, mirrored on the outer lanes");
  check(onPath(right, "outdoor", 520, 472) && right.includes('data-heater="front_heating"')
    && !right.includes('data-heater="post_heating"'),
    "outdoor_right preset: pre-heater on the outdoor lane before the cell, no post-heater");
  const after = render("exchanger", hass, { exchanger: { layout: "outdoor_right", supply_fan: "after_cell" } });
  check(after.includes('translate(250 250)') && !after.includes('translate(520 414)') && after.includes('data-heater="post_heating"')
    && crossings(after) === 0, "outdoor_right with supply_fan: after_cell puts the fan on the supply lane and keeps the post-heater");
  check(right.includes('x="244" y="552" width="112" height="54"') && right.includes('aria-label="Heat recovery"')
    && right.includes('cx="410" cy="574"'), "outdoor_right: recovery badge and bypass flap sit in the default positions under the cell");
  const rightSummer = render("exchanger", bypass, { exchanger: preset });
  check(rightSummer.includes('data-bypass="open"') && rightSummer.includes('data-bypass-route="supply"')
    && rightSummer.includes('d="M520 194V574"') && rightSummer.includes('d="M520 574H150V330"') && rightSummer.includes('d="M150 330H250V194"')
    && rightSummer.includes('data-cell-stream="extract"') && !rightSummer.includes('data-cell-stream="supply"')
    && !rightSummer.includes('aria-label="Heat recovery"') && crossings(rightSummer) === 1,
    "outdoor_right bypass: lane runs under the cell and crosses the exhaust lane exactly once");
  const sx = segmentsOf("M520 574H150V330"), ex = segmentsOf("M250 498H80V194");
  check(sx.some((a) => ex.some((b) => cross(a, b) && (a[0] === a[2]) !== (b[0] === b[2]))), "bypass crossing is a right angle");
  const allOff = clone(); allOff.states[roles.status].state = "off";
  const rightStopped = render("exchanger", allOff, { exchanger: preset });
  check(!rightStopped.includes('class="spin"') && [...rightStopped.matchAll(/class="flow[^"]*"/g)].every((f) => f[0].includes("stopped")),
    "outdoor_right: stopped unit freezes flows and fans");
  check(right.includes("var(--surface)") && right.match(/viewBox="0 0 600 \d+"/) && render("exchanger", hass, { exchanger: preset, animation: "off" }).includes('id="flow-arrow-cold"'),
    "outdoor_right keeps theme variables, the 600 px viewBox and static flow arrows when animation is off");
  const de = render("exchanger", { ...hass, locale: { language: "de" } }, { exchanger: preset });
  check(de.includes("Wärmerück-") && de.includes("gewinnung"), "outdoor_right: German labels render");
  const sparse = render("exchanger", hass, { exchanger: preset, entities: { motor_in: null, motor_out: null, front_heating: null, summer_mode: null, efficiency: null } });
  check(sparse.includes('data-duct="outdoor"') && !sparse.includes('data-fan='), "outdoor_right: missing fan/heater/bypass roles are omitted without error");
  const texts = JSON.parse(vm.runInContext("JSON.stringify(GRAPHIC_TEXT)", context));
  check(JSON.stringify(Object.keys(texts.en).sort()) === JSON.stringify(Object.keys(texts.de).sort())
    && Object.values(texts.de).every(Boolean), "graphic EN/DE label parity");
  check(render("controller", { ...hass, locale: { language: "de" } }).includes("Digitalregler")
    && render("exchanger", { ...hass, locale: { language: "de" } }).includes("Wärmetauscher"), "graphic German labels");
  const groupFor = (svg, action) => [...svg.matchAll(/<g role="button"[^>]+>/g)].map((m) => m[0])
    .find((tag) => tag.includes(`data-action="${action}"`));
  const rectClass = (svg, action) => {
    const i = svg.search(new RegExp(`data-action="${action}"`));
    return i < 0 ? null : svg.slice(i, i + 280).match(/<rect class="([^"]+)"/)?.[1];
  };
  check(model().animation === "auto" && model().animate === true
    && render("exchanger").includes('class="spin"')
    && !render("exchanger").includes("static-cue")
    && !render("exchanger").includes("flow-arrow"),
    "animation auto without reduced motion keeps CSS airflow and fan spin");
  const offEx = render("exchanger", hass, { animation: "off" });
  check(model(hass, { animation: "off" }).animate === false
    && !offEx.includes('class="spin"') && offEx.includes("static-cue")
    && offEx.includes('marker-end="url(#flow-arrow-cold)"')
    && offEx.includes('marker-end="url(#flow-arrow-warm)"')
    && offEx.includes('id="flow-arrow-cold"'),
    "animation off stops motion and draws static flow-direction arrows");
  check(model(hass, { animation: "on" }).animate === true
    && render("exchanger", hass, { animation: "on" }).includes('class="spin"')
    && !render("exchanger", hass, { animation: "on" }).includes("static-cue"),
    "animation on keeps airflow and fans moving");
  check(model(hass, { animation: "maybe" }).animation === "auto"
    && model(hass, { animation: "maybe" }).animate === true,
    "invalid animation option falls back to auto");
  const previousMatchMedia = context.matchMedia;
  context.matchMedia = () => ({ matches: true, addEventListener() {}, addListener() {} });
  try {
    const reduced = render("exchanger", hass, { animation: "auto" });
    check(model(hass, { animation: "auto" }).animate === false
      && reduced.includes("static-cue") && !reduced.includes('class="spin"')
      && reduced.includes("flow-arrow"),
      "animation auto stops under prefers-reduced-motion and keeps static flow arrows");
    check(model(hass, { animation: "on" }).animate === true
      && render("exchanger", hass, { animation: "on" }).includes('class="spin"'),
      "animation on overrides reduced motion");
  } finally {
    if (previousMatchMedia) context.matchMedia = previousMatchMedia;
    else delete context.matchMedia;
  }
  const forwarded = api.buildSection(hass, { style: "graphic", animation: "on" })
    .cards.filter((c) => c.type === "custom:vallox-graphic-card");
  check(forwarded.length === 2 && forwarded.every((c) => c.animation === "on"),
    "strategy forwards animation: on to graphic cards");
  check(api.buildSection(hass, { style: "graphic" }).cards
    .filter((c) => c.type === "custom:vallox-graphic-card").every((c) => !("animation" in c)),
    "strategy omits default animation auto from card config");

  const idleButtons = clone();
  idleButtons.states[roles.boost_switch].state = "off";
  idleButtons.states[roles.boost_remaining].state = "0";
  idleButtons.states[roles.climate].state = "fan_only";
  idleButtons.states[roles.post_heating].state = "on";
  idleButtons.states[roles.shower_active].state = "off";
  idleButtons.states[roles.shower_timer].state = "idle";
  const idleSvg = render("controller", idleButtons);
  check(["boost", "heat", "shower"].every((action) => groupFor(idleSvg, action)?.includes('aria-pressed="false"')
      && rectClass(idleSvg, action) === "button")
    && model(idleButtons).heating === false && model(idleButtons).boost === false && model(idleButtons).shower === false,
    "idle boost, heating and shower buttons are not highlighted; post-heating does not latch Heating");

  const activeButtons = clone();
  activeButtons.states[roles.boost_switch].state = "on";
  activeButtons.states[roles.boost_remaining].state = "12";
  activeButtons.states[roles.climate].state = "heat";
  activeButtons.states[roles.shower_active].state = "on";
  activeButtons.states[roles.shower_timer].state = "active";
  const activeSvg = render("controller", activeButtons);
  check(["boost", "heat", "shower"].every((action) => groupFor(activeSvg, action)?.includes('aria-pressed="true"')
      && rectClass(activeSvg, action) === "button on")
    && model(activeButtons).heating && model(activeButtons).boost && model(activeButtons).shower,
    "active boost, heating and shower buttons are filled and aria-pressed");
  const timerOnly = clone();
  timerOnly.states[roles.shower_active].state = "off";
  timerOnly.states[roles.shower_timer].state = "active";
  check(model(timerOnly).shower && rectClass(render("controller", timerOnly), "shower") === "button on",
    "shower button follows the package timer when the active helper is off");

  const Card = defined["vallox-graphic-card"], card = new Card();
  check(card.getGridOptions().rows === "auto" && card.getGridOptions().min_columns === 12 && card.getCardSize() === 7, "natural grid rows and compact controller masonry estimate");
  card._config = { view: "exchanger" };
  check(card.getCardSize() === 8, "taller exchanger masonry estimate");
  let renders = 0, html = "", calls = [];
  const listeners = {};
  card.attachShadow = () => {
    card.shadowRoot = { addEventListener: (name, fn) => { listeners[name] = fn; }, querySelector: () => null,
      set innerHTML(value) { renders++; html = value; }, get innerHTML() { return html; } };
  };
  const live = clone(); live.callService = async (...args) => { calls.push(args); };
  card.setConfig({ view: "controller" }); card.hass = live;
  check(calls.length === 0 && html.includes("<ha-card>") && html.includes("<svg"), "card mounts shadow SVG without service calls");
  card.hass = { ...live, states: { ...live.states, "sensor.unrelated": { state: "5" } } };
  check(renders === 1, "unrelated entity changes do not render");
  const activate = (action, keyboard = false, disabled = false) => {
    const target = { closest() { return this; }, getAttribute: (name) => name === "aria-disabled" ? String(disabled) : action };
    listeners[keyboard ? "keydown" : "click"]({ target, key: "Enter", preventDefault() {} });
  };
  activate("next"); activate("previous", true);
  check(calls.length === 0 && card._readout === 0, "display selection is local (click and keyboard)");
  live.states[roles.climate].attributes.fan_mode = "3"; card.hass = live;
  activate("increase");
  check(JSON.stringify(calls.pop()) === JSON.stringify(["climate", "set_fan_mode", { entity_id: roles.climate, fan_mode: "4" }]), "fan + calls string mode 4");
  activate("decrease", true);
  check(calls.pop()?.[2].fan_mode === "2", "fan minus keyboard calls string mode 2");
  live.states[roles.climate].attributes.fan_mode = "1"; card.hass = live; await card._action("decrease");
  check(calls.length === 0, "fan clamps at 1");
  live.states[roles.maximum_fan_speed].state = "5"; live.states[roles.climate].attributes.fan_mode = "5"; card.hass = live;
  await card._action("increase"); check(calls.length === 0, "fan clamps at mapped maximum");
  live.states[roles.climate].attributes.fan_modes = ["1", "3", "5"]; live.states[roles.climate].attributes.fan_mode = "3"; card.hass = live;
  await card._action("increase"); check(calls.pop()?.[2].fan_mode === "5", "fan respects sparse advertised modes");
  live.states[roles.maximum_fan_speed].state = "8";
  live.states[roles.climate].attributes.fan_modes = ["1", "2", "3", "4", "5", "6", "7", "8"];
  live.states[roles.climate].attributes.fan_mode = "3"; card.hass = live;
  let confirmAnswer = true, lastDialog = null;
  context.window.cardHelpers = { showConfirmationDialog: async (_el, params) => { lastDialog = params; return confirmAnswer; } };
  confirmAnswer = false; lastDialog = null; await card._action("boost");
  check(calls.length === 0 && lastDialog?.title === "Start Boost?"
    && lastDialog.text.includes("level 8") && lastDialog.text.includes("45 minutes")
    && lastDialog.confirmText === "Start" && lastDialog.dismissText === "Cancel",
    "cancelling Start Boost shows the start dialog and does not turn the switch on");
  let resolveBoost;
  context.window.cardHelpers.showConfirmationDialog = () => new Promise((resolve) => { resolveBoost = resolve; });
  const pendingBoost = card._action("boost");
  live.states[roles.boost_switch].state = "on";
  card.hass = live;
  resolveBoost(true);
  await pendingBoost;
  check(calls.length === 0, "boost state changing during confirmation prevents a second start");
  live.states[roles.boost_switch].state = "off";
  card.hass = live;
  context.window.cardHelpers.showConfirmationDialog = async (_el, params) => { lastDialog = params; return confirmAnswer; };
  confirmAnswer = true; await card._action("boost");
  check(JSON.stringify(calls.pop()) === JSON.stringify(["switch", "turn_on", { entity_id: roles.boost_switch }])
    && lastDialog?.title === "Start Boost?", "idle boost turns the switch on after confirmation and remembers the fan level");
  live.states[roles.boost_switch].state = "on";
  live.states[roles.boost_remaining].state = "12";
  live.states[roles.climate].attributes.fan_mode = "3";
  card.hass = live;
  check(html.includes('data-fan-display="8 (Boost)"') && !html.includes("3 / 8"),
    "active boost LCD shows 8 (Boost) while the stored fan_mode stays 3");
  confirmAnswer = false; lastDialog = null; await card._action("boost");
  check(calls.length === 0 && lastDialog?.title === "Stop Boost?"
    && lastDialog.text === "This sets the fan back to level 3; the unit's own boost timer may keep running."
    && lastDialog.confirmText === "Stop",
    "cancelling Stop Boost shows the stop dialog and does not change the fan");
  confirmAnswer = true; await card._action("boost");
  check(JSON.stringify(calls.pop()) === JSON.stringify(["climate", "set_fan_mode", { entity_id: roles.climate, fan_mode: "3" }])
    && html.includes("L8 · 12 min") && html.includes("aria-disabled=\"false\"")
    && html.includes("aria-pressed=\"true\"") && html.includes('class="button on"')
    && html.includes("cannot cancel built-in boost") && lastDialog?.title === "Stop Boost?",
    "active boost stays enabled, shows remaining time, and a confirmed second press restores the previous fan level");
  // No remembered level (as after a reload): do not guess a fan speed or re-activate.
  card._boostPrevLevel = null; calls.length = 0; lastDialog = null;
  await card._action("boost");
  check(calls.length === 0 && lastDialog?.title === "Stop Boost?"
    && lastDialog.text.includes("previous fan level is unknown") && lastDialog.confirmText === "OK",
    "active boost without a remembered level still confirms, then does not call a service");
  live.states[roles.boost_switch].state = "off";
  live.states[roles.boost_remaining].state = "0";
  live.states[roles.climate].attributes.fan_mode = "3";
  live.states[roles.climate].state = "fan_only"; card.hass = live; await card._action("heat");
  check(calls.pop()?.[2].hvac_mode === "heat", "heat toggle from fan_only");
  live.states[roles.climate].state = "heat"; card.hass = live; await card._action("heat");
  check(calls.pop()?.[2].hvac_mode === "fan_only", "heat toggle back to fan_only");
  live.states[roles.climate].state = "fan_only";
  card.setConfig({ view: "controller", exchanger: { post_heater: false } }); card.hass = live;
  await card._action("heat");
  check(calls.length === 0 && !html.includes('data-action="heat"') && html.includes('data-action="shower_slot"')
    && html.includes("Shower") && html.includes("L6 · 30 min"),
    "post_heater: false blocks the heat service and shows Shower · L6 · 30 min in that slot");
  await card._action("shower_slot");
  check(JSON.stringify(calls.pop()) === JSON.stringify(["script", roles.shower_boost.split(".")[1], { level: 6, minutes: 30 }]),
    "Shower 30 min calls the package script with 30 minutes at level 6");
  live.states[roles.shower_active].state = "on";
  live.states[roles.shower_timer].state = "active";
  live.states[roles.shower_timer].attributes = { ...(live.states[roles.shower_timer].attributes || {}), duration: "0:30:00", remaining: "0:12:00" };
  card.hass = live; await card._action("shower_slot");
  check(JSON.stringify(calls.pop()) === JSON.stringify(["script", roles.shower_cancel.split(".")[1], {}])
    && html.includes("L6 · 12 min"),
    "pressing an active Shower button cancels via the package cancel script and shows remaining time");
  live.states[roles.shower_cancel].state = "unavailable";
  card.hass = live; await card._action("shower_slot"); await card._action("shower");
  check(calls.length === 0 && /aria-disabled="true"[^>]*data-action="shower_slot"/.test(html),
    "an active shower with no available cancel script cannot restart from either shortcut");
  live.states[roles.shower_cancel].state = "off";
  live.states[roles.shower_active].state = "off";
  live.states[roles.shower_timer].state = "idle";
  delete live.states[roles.shower_timer].attributes.remaining;
  card.hass = live;
  card.setConfig({ view: "controller", exchanger: { post_heater: false, post_heater_slot: { minutes: 20, level: 7 } } });
  card.hass = live; await card._action("shower_slot");
  check(JSON.stringify(calls.pop()) === JSON.stringify(["script", roles.shower_boost.split(".")[1], { level: 7, minutes: 20 }]),
    "post_heater_slot overrides the shower shortcut duration and level");
  card.setConfig({ view: "controller", exchanger: { post_heater: false, post_heater_slot: "hide" } });
  card.hass = live; await card._action("shower_slot");
  check(calls.length === 0 && !html.includes('data-action="shower_slot"') && !html.includes('data-action="heat"'),
    "post_heater_slot: hide calls nothing and leaves the slot empty");
  card.setConfig({ view: "controller" }); card.hass = live;
  live.states[roles.climate].attributes.hvac_modes = ["fan_only"]; card.hass = live; await card._action("heat");
  check(calls.length === 0, "unsupported heat mode cannot be called");
  lastDialog = null;
  await card._action("shower");
  check(JSON.stringify(calls.pop()) === JSON.stringify(["script", roles.shower_boost.split(".")[1], { level: 6, minutes: 15 }])
    && lastDialog === null, "shower calls first preset with no confirmation dialog");
  activate("increase", false, true); await card._action("power");
  check(calls.length === 0, "disabled controls and power LED never call services");
  live.states[roles.climate].state = "unavailable"; card.hass = live; await card._action("increase");
  check(calls.length === 0, "unavailable climate cannot write");
  card.setConfig({ view: "controller", shower_boost_presets: [{ level: 7, minutes: 20 }] });
  await card._action("shower");
  check(calls.pop()?.[2].minutes === 20, "direct card honors first custom shower preset");
  card.setConfig({ view: "controller", exchanger: { post_heater: false }, shower_boost_presets: [{ level: 6, minutes: 30 }] });
  check(html.includes('data-action="shower_slot"') && !html.includes('data-action="shower"'),
    "identical shower shortcuts render a single button");
  live.callService = async () => { throw new Error("offline"); };
  await card._action("shower");
  check(html.includes("Action failed"), "service rejection is caught and shown");
  let threw = false; try { card.setConfig({ view: "invalid" }); } catch { threw = true; }
  check(threw, "invalid graphic view rejected");
  card.setConfig({ view: "exchanger" }); activate("boost");
  check(calls.length === 0 && html.includes("Heat exchanger"), "exchanger has no writable actions");
  check(Card.getStubConfig().view === "controller" && card.getCardSize() > 0 && card.getGridOptions().columns === 12, "card sizing and stub");
}
