/*
 * Vallox Dashboard for Home Assistant
 * https://github.com/silviuk/vallox-dashboard
 *
 * Lovelace section, view and dashboard strategies that build a modern,
 * tile-based UI for Vallox ventilation units. Supported integrations:
 *   - vallox2mqtt (Vallox Digit SE / ValloPlus SE over RS485, kotope/valloxesp)
 *   - vallox (Home Assistant core, Vallox MV units over the network)
 * Built-in cards plus original inline SVG graphics. MIT licensed.
 */
const VALLOX_DASHBOARD_VERSION = "1.2.11";

const TEXT = {
  en: {
    ventilation: "Ventilation", fan: "Fan", fan_speed: "Fan speed", profile: "Profile",
    profile_duration: "Profile time left", boost_switch: "Boost / fireplace", switch_type: "Switch function",
    air_temperatures: "Air temperatures", outdoor: "Outdoor air", supply: "Supply air", extract: "Extract air",
    exhaust: "Exhaust air", supply_cell: "Supply air (after cell)", efficiency: "Heat recovery",
    efficiency_est: "Heat recovery (estimate)",
    efficiency_note: "estimated from extract and exhaust air: (extract − exhaust) ÷ (extract − outdoor)",
    efficiency_na: "Heat recovery: not enough temperature difference for an estimate right now.",
    status: "Status", motor_in: "Supply fan", motor_out: "Extract fan", front_heating: "Pre-heating",
    post_heating: "Post-heating", summer_mode: "Summer mode", bypass_locked: "Bypass locked",
    cell_state: "Cell state", supply_fan_rpm: "Supply fan speed", extract_fan_rpm: "Extract fan speed",
    service: "Filter & service", service_counter: "Service counter", service_needed: "Service needed",
    service_alert: "The unit reports that service (filter change) is due.",
    filter_time: "Filter change due", filter_date: "Filter changed on",
    indoor_air: "Indoor air", humidity: "Humidity", humidity_2: "Humidity 2", co2: "CO₂",
    setpoints: "Supply air targets", target_home: "Home", target_away: "Away", target_boost: "Boost",
    temps_48h: "Air temperatures (48 h)", air_24h: "Indoor air (24 h)", activity_24h: "Activity (24 h)",
    history: "Ventilation history",
    alarms: "Alarms", filter_warning: "Filter warning", error_relay: "Error relay",
    cell_freeze_alarm: "Heat exchanger defrost", fault_code: "Fault code", no_fault: "No fault",
    protection: "Protection",
    alarm_alert: "The unit reports an alarm. Check the alarm tiles below.",
    boost_remaining: "Built-in boost time left", unit_setpoints: "Unit setpoints (read-only)",
    bypass_setpoint: "Bypass setpoint", preheat_setpoint: "Preheat setpoint", defrost_setpoint: "Defrost setpoint",
    defrost_hysteresis: "Defrost hysteresis", post_heating_target: "Post-heating target", maximum_fan_speed: "Maximum fan level",
    temperature_flow: "Temperature flow", shower_boost: "Shower boost", shower_timer: "Shower boost time left",
    shower_cancel: "Cancel shower boost", level: "Level", minutes: "min",
    auto_humidity: "Auto humidity boost", auto_humidity_enabled: "Enable humidity boost",
    auto_humidity_threshold: "Humidity threshold", auto_humidity_rise: "Humidity rise",
    auto_humidity_level: "Humidity boost level", auto_humidity_minutes: "Humidity boost duration",
    auto_humidity_cooldown: "Humidity boost cooldown",
    no_unit: "No Vallox ventilation unit found. Install the vallox2mqtt or the core Vallox integration, or set entities in the strategy config.",
    unknown_section: "Unknown vallox-dashboard section",
  },
  de: {
    ventilation: "Lüftung", fan: "Lüfter", fan_speed: "Lüfterstufe", profile: "Profil",
    profile_duration: "Profil-Restzeit", boost_switch: "Boost / Kamin", switch_type: "Schalterfunktion",
    air_temperatures: "Lufttemperaturen", outdoor: "Außenluft", supply: "Zuluft", extract: "Abluft",
    exhaust: "Fortluft", supply_cell: "Zuluft (nach Tauscher)", efficiency: "Wärmerückgewinnung",
    efficiency_est: "Wärmerückgewinnung (Schätzung)",
    efficiency_note: "geschätzt aus Ab- und Fortluft: (Abluft − Fortluft) ÷ (Abluft − Außenluft)",
    efficiency_na: "Wärmerückgewinnung: Temperaturdifferenz derzeit zu klein für eine Schätzung.",
    status: "Status", motor_in: "Zuluftventilator", motor_out: "Abluftventilator", front_heating: "Vorheizung",
    post_heating: "Nachheizung", summer_mode: "Sommerbetrieb", bypass_locked: "Bypass gesperrt",
    cell_state: "Tauscherstatus", supply_fan_rpm: "Zuluft-Drehzahl", extract_fan_rpm: "Abluft-Drehzahl",
    service: "Filter & Wartung", service_counter: "Wartungszähler", service_needed: "Wartung fällig",
    service_alert: "Das Gerät meldet, dass eine Wartung (Filterwechsel) fällig ist.",
    filter_time: "Filterwechsel fällig", filter_date: "Filter gewechselt am",
    indoor_air: "Raumluft", humidity: "Luftfeuchte", humidity_2: "Luftfeuchte 2", co2: "CO₂",
    setpoints: "Zuluft-Sollwerte", target_home: "Zuhause", target_away: "Abwesend", target_boost: "Boost",
    temps_48h: "Lufttemperaturen (48 h)", air_24h: "Raumluft (24 h)", activity_24h: "Aktivität (24 h)",
    history: "Lüftungsverlauf",
    alarms: "Alarme", filter_warning: "Filterwarnung", error_relay: "Störmelderelais",
    cell_freeze_alarm: "Wärmetauscher-Abtauung", fault_code: "Fehlercode", no_fault: "Kein Fehler",
    protection: "Schutzfunktion",
    alarm_alert: "Das Gerät meldet einen Alarm. Bitte die Alarmkacheln unten prüfen.",
    boost_remaining: "Geräte-Boost Restzeit", unit_setpoints: "Geräte-Sollwerte (nur Anzeige)",
    bypass_setpoint: "Bypass-Sollwert", preheat_setpoint: "Vorheiz-Sollwert", defrost_setpoint: "Abtau-Sollwert",
    defrost_hysteresis: "Abtau-Hysterese", post_heating_target: "Nachheiz-Sollwert", maximum_fan_speed: "Maximale Lüfterstufe",
    temperature_flow: "Temperaturfluss", shower_boost: "Dusch-Boost", shower_timer: "Dusch-Boost Restzeit",
    shower_cancel: "Dusch-Boost abbrechen", level: "Stufe", minutes: "Min.",
    auto_humidity: "Automatischer Feuchte-Boost", auto_humidity_enabled: "Feuchte-Boost aktivieren",
    auto_humidity_threshold: "Feuchteschwelle", auto_humidity_rise: "Feuchteanstieg",
    auto_humidity_level: "Feuchte-Boost Lüfterstufe", auto_humidity_minutes: "Feuchte-Boost Dauer",
    auto_humidity_cooldown: "Feuchte-Boost Sperrzeit",
    no_unit: "Kein Vallox-Lüftungsgerät gefunden. Installiere vallox2mqtt oder die Vallox-Core-Integration oder gib die Entitäten in der Strategie-Konfiguration an.",
    unknown_section: "Unbekannter vallox-dashboard-Abschnitt",
  },
};

const SECTIONS = ["overview", "history"];
const PLATFORMS = ["vallox2mqtt", "vallox"];

// Core Vallox integration: "<domain>.<translation_key>" -> role.
const CORE_KEYS = {
  "sensor.outdoor_air": "outdoor", "sensor.supply_air": "supply", "sensor.extract_air": "extract",
  "sensor.exhaust_air": "exhaust", "sensor.supply_cell_air": "supply_cell", "sensor.efficiency": "efficiency",
  "sensor.fan_speed": "fan_speed", "sensor.extract_fan_speed": "extract_fan_rpm",
  "sensor.supply_fan_speed": "supply_fan_rpm", "sensor.current_profile": "profile",
  "sensor.profile_duration": "profile_duration", "sensor.remaining_time_for_filter": "filter_time",
  "sensor.cell_state": "cell_state", "binary_sensor.post_heater": "post_heating",
  "switch.bypass_locked": "bypass_locked", "date.filter_change_date": "filter_date",
  "number.supply_air_target_home": "target_home", "number.supply_air_target_away": "target_away",
  "number.supply_air_target_boost": "target_boost",
};

// vallox2mqtt has no translation keys; match the entity id / name instead.
const MQTT_PATTERNS = [
  ["sensor", /outside_temp/, "outdoor"], ["sensor", /incoming_temp/, "supply"],
  ["sensor", /inside_temp/, "extract"], ["sensor", /exhaust_temp/, "exhaust"],
  ["sensor", /(^|_)rh_?1$|humidity_?1$/, "humidity"], ["sensor", /(^|_)rh_?2$|humidity_?2$/, "humidity_2"],
  ["sensor", /co2$/, "co2"], ["sensor", /service_counter/, "service_counter"],
  ["sensor", /switch_type/, "switch_type"],
  ["sensor", /fault_code$/, "fault_code"], ["sensor", /boost_remaining$/, "boost_remaining"],
  ["sensor", /bypass_setpoint$/, "bypass_setpoint"], ["sensor", /preheat_setpoint$/, "preheat_setpoint"],
  ["sensor", /defrost_setpoint$/, "defrost_setpoint"], ["sensor", /defrost_hysteresis$/, "defrost_hysteresis"],
  ["sensor", /post_heating_target$/, "post_heating_target"], ["sensor", /maximum_fan_speed$/, "maximum_fan_speed"],
  ["binary_sensor", /filter_warning$/, "filter_warning"], ["binary_sensor", /error_relay$/, "error_relay"],
  ["binary_sensor", /cell_freeze_alarm$/, "cell_freeze_alarm"],
  ["binary_sensor", /service_needed/, "service_needed"], ["binary_sensor", /motor_in$/, "motor_in"],
  ["binary_sensor", /motor_out$/, "motor_out"], ["binary_sensor", /summer_mode/, "summer_mode"],
  ["binary_sensor", /front_heating/, "front_heating"], ["binary_sensor", /post_heating/, "post_heating"],
  ["binary_sensor", /.*/, "status"], ["climate", /.*/, "climate"], ["switch", /.*/, "boost_switch"],
];

// Package helpers are not integration entities. Resolve only these known defaults;
// other installations can override them with entities (including null to suppress).
const PACKAGE_ENTITIES = {
  shower_boost: "script.vallox_shower_boost", shower_timer: "timer.vallox_shower_boost",
  shower_active: "input_boolean.vallox_shower_boost_active", shower_cancel: "script.vallox_shower_boost_cancel",
  auto_humidity_enabled: "input_boolean.vallox_auto_humidity_boost",
  auto_humidity_threshold: "input_number.vallox_auto_humidity_threshold",
  auto_humidity_rise: "input_number.vallox_auto_humidity_rise",
  auto_humidity_level: "input_number.vallox_auto_humidity_boost_level",
  auto_humidity_minutes: "input_number.vallox_auto_humidity_boost_minutes",
  auto_humidity_cooldown: "timer.vallox_auto_humidity_cooldown",
};
const ALARM_ROLES = ["filter_warning", "error_relay", "fault_code"];
const SETPOINT_ROLES = ["bypass_setpoint", "preheat_setpoint", "defrost_setpoint", "defrost_hysteresis", "post_heating_target", "maximum_fan_speed"];
const SHOWER_PRESETS = [{ minutes: 15, level: 6 }, { minutes: 15, level: 7 }, { minutes: 30, level: 6 }, { minutes: 30, level: 7 }];

function texts(hass) {
  const lang = ((hass.locale && hass.locale.language) || hass.language || "en").split("-")[0];
  return TEXT[lang] || TEXT.en;
}

const slug = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

function roleOf(ent, st) {
  const domain = ent.entity_id.split(".")[0];
  if (ent.platform === "vallox") {
    const role = CORE_KEYS[`${domain}.${ent.translation_key}`];
    if (role) return role;
    if (domain === "fan") return "fan";
    const dc = st.attributes && st.attributes.device_class;
    if (domain === "sensor" && dc === "humidity") return "humidity";
    if (domain === "sensor" && dc === "carbon_dioxide") return "co2";
    return null;
  }
  const object = ent.entity_id.split(".")[1];
  const name = slug(st.attributes && st.attributes.friendly_name);
  for (const [d, re, role] of MQTT_PATTERNS) {
    if (d === domain && (re.test(object) || re.test(name))) return role;
  }
  return null;
}

/** Find Vallox units: [{deviceId, platform, name, e: {role: entity_id}, all: []}]. */
function findUnits(hass) {
  const units = new Map();
  for (const ent of Object.values(hass.entities || {})) {
    if (!PLATFORMS.includes(ent.platform)) continue;
    const st = hass.states[ent.entity_id];
    if (!st) continue; // disabled or not loaded
    const id = `${ent.platform}:${ent.device_id || "_none"}`;
    if (!units.has(id)) {
      const dev = (hass.devices || {})[ent.device_id] || {};
      units.set(id, {
        deviceId: ent.device_id || null, platform: ent.platform,
        name: dev.name_by_user || dev.name || "Vallox", e: {}, all: [],
      });
    }
    const unit = units.get(id);
    unit.all.push(ent.entity_id);
    const role = roleOf(ent, st);
    if (role && !unit.e[role]) unit.e[role] = ent.entity_id;
  }
  return [...units.values()].sort((a, b) =>
    PLATFORMS.indexOf(a.platform) - PLATFORMS.indexOf(b.platform) || a.name.localeCompare(b.name));
}

function pickUnits(hass, config) {
  config = config || {};
  let units = findUnits(hass);
  if (config.device_id) units = units.filter((u) => u.deviceId === config.device_id);
  units = units.map((u, i) => {
    const e = { ...u.e };
    // The default package controls one unit: attach it only to the first selected unit.
    if (i === 0) for (const [role, id] of Object.entries(PACKAGE_ENTITIES)) if (exists(hass, id)) e[role] = id;
    return { ...u, e };
  });
  if (config.entities) {
    // Manual mapping (or overrides): {outdoor: "sensor.x", climate: "climate.y", ...}
    const base = units[0] || { deviceId: null, platform: "manual", name: "Vallox", e: {}, all: [] };
    const e = { ...base.e };
    if (!units.length) for (const [role, id] of Object.entries(PACKAGE_ENTITIES)) if (exists(hass, id)) e[role] = id;
    for (const [role, id] of Object.entries(config.entities)) if (id) e[role] = id; else delete e[role];
    units = [{ ...base, e }];
  }
  if (config.name && units.length) units = units.map((u) => ({ ...u, name: config.name }));
  return units;
}

const HALF = { grid_options: { columns: 6 } };
const THIRD = { grid_options: { columns: 4 } };
const FULL = { grid_options: { columns: 12 } };

function exists(hass, entity) { return !!(entity && hass.states[entity]); }

function tile(hass, entity, name, extra = {}) {
  if (!exists(hass, entity)) return null;
  const card = { type: "tile", entity, ...HALF, ...extra };
  if (name) card.name = name;
  return card;
}

function heading(text, icon, badges = [], style = "title") {
  const card = { type: "heading", heading: text, heading_style: style };
  if (icon) card.icon = icon;
  const b = badges.filter(Boolean);
  if (b.length) card.badges = b;
  return card;
}

function badge(hass, entity, extra = {}) {
  if (!exists(hass, entity)) return null;
  return { type: "entity", entity, show_state: true, show_icon: true, ...extra };
}

function history(title, hours, entries) {
  const entities = entries.filter((x) => x && x.entity);
  if (!entities.length) return null;
  return { type: "history-graph", title, hours_to_show: hours, entities };
}

const isOn = (entity) => [{ condition: "state", entity, state: "on" }];

function section(cards) {
  const list = cards.filter(Boolean);
  if (list.filter((c) => c.type !== "heading").length === 0) return null;
  return { type: "grid", cards: list };
}

/** Sub-heading followed by its cards; dropped when no card is left. */
function group(title, icon, cards) {
  const list = cards.filter(Boolean);
  return list.length ? [heading(title, icon, [], "subtitle"), ...list] : [];
}

function efficiencyCard(hass, e, t) {
  if (exists(hass, e.efficiency)) {
    return tile(hass, e.efficiency, t.efficiency, { icon: "mdi:heat-wave", color: "green", ...FULL });
  }
  if (![e.outdoor, e.extract, e.exhaust].every((x) => exists(hass, x))) return null;
  return {
    type: "markdown", ...FULL,
    content: `{% set o = states('${e.outdoor}') | float(none) %}
{% set i = states('${e.extract}') | float(none) %}
{% set x = states('${e.exhaust}') | float(none) %}
{% if o is not none and i is not none and x is not none and (i - o) >= 4 %}
{% set eff = ((i - x) / (i - o) * 100) | round(0) | int %}
<ha-icon icon="mdi:heat-wave"></ha-icon> **${t.efficiency_est}: {{ [0, [eff, 100] | min] | max }} %**
<small>${t.efficiency_note}</small>
{% else %}
<ha-icon icon="mdi:heat-wave"></ha-icon> ${t.efficiency_na}
{% endif %}`,
  };
}

function alarmBanner(hass, e, t) {
  const roles = ALARM_ROLES.filter((r) => exists(hass, e[r]));
  if (!roles.length) return null;
  return {
    type: "markdown", text_only: true, ...FULL,
    visibility: [{ condition: "or", conditions: roles.map((r) => r === "fault_code"
      ? { condition: "numeric_state", entity: e[r], above: 0 }
      : isOn(e[r])[0]) }],
    content: `<ha-alert alert-type="error">${t.alarm_alert}</ha-alert>`,
  };
}

function alarmCards(hass, e, t) {
  return group(t.alarms, "mdi:alert", ALARM_ROLES.flatMap((r) => {
    if (r !== "fault_code") return [tile(hass, e[r], t[r], { icon: "mdi:alert-circle-outline", color: "red" })];
    if (!exists(hass, e[r])) return [];
    const id = e[r], icon = "mdi:alert-circle-outline";
    // Numeric sensors stay "active" at 0, so a fixed color: red would always look like a fault.
    // Two complementary tiles: neutral for 0 / unknown / unavailable / empty, red only when > 0.
    return [
      tile(hass, id, t[r], { icon, ...FULL, visibility: [{ condition: "or", conditions: [
        { condition: "state", entity: id, state: ["unknown", "unavailable", "none", ""] },
        { condition: "numeric_state", entity: id, below: 1 },
      ] }] }),
      tile(hass, id, t[r], { icon, color: "red", ...FULL, visibility: [
        { condition: "numeric_state", entity: id, above: 0 },
      ] }),
    ];
  }));
}

function protectionCards(hass, e, t) {
  // Heat-exchanger defrost is a protection mode (supply fan pauses to protect the
  // cell), not a fault, so it stays out of the Alarms group and is never red.
  return group(t.protection, "mdi:snowflake-thermometer", [
    tile(hass, e.cell_freeze_alarm, t.cell_freeze_alarm, {
      icon: "mdi:snowflake-thermometer", color: "light-blue",
    }),
  ]);
}

function temperatureFlow(hass, e, t) {
  if (![e.outdoor, e.supply, e.extract, e.exhaust].every((id) => exists(hass, id))) return null;
  const temperature = (r) => `**${t[r]}** {{ states('${e[r]}') }} {{ state_attr('${e[r]}', 'unit_of_measurement') or '' }}`;
  const recovery = exists(hass, e.efficiency)
    ? `**${t.efficiency}: {{ states('${e.efficiency}') }} %**`
    : efficiencyCard(hass, e, t).content;
  return {
    type: "markdown", ...FULL,
    content: `### ${t.temperature_flow}\n${temperature("outdoor")} → ${temperature("supply")}\n\n${recovery}\n\n${temperature("extract")} → ${temperature("exhaust")}`,
  };
}

function showerCards(hass, e, t, config) {
  if (!exists(hass, e.shower_boost)) return [];
  const presets = Array.isArray(config.shower_boost_presets) ? config.shower_boost_presets : SHOWER_PRESETS;
  const cards = presets.filter((p) => p && Number.isInteger(p.level) && p.level >= 1 && p.level <= 8
    && Number.isInteger(p.minutes) && p.minutes > 0 && p.minutes <= 120).map((p) => ({
    type: "button", entity: e.shower_boost, name: `${p.minutes} ${t.minutes} · ${t.level} ${p.level}`,
    icon: "mdi:shower-head", show_state: false, ...HALF,
    tap_action: { action: "perform-action", perform_action: e.shower_boost, data: { level: p.level, minutes: p.minutes } },
    hold_action: { action: "none" },
  }));
  if ([e.shower_timer, e.shower_active, e.shower_cancel].every((id) => exists(hass, id))) {
    cards.push(tile(hass, e.shower_timer, t.shower_timer, { visibility: isOn(e.shower_active), icon: "mdi:timer-sand" }));
    cards.push({
      type: "button", entity: e.shower_cancel, name: t.shower_cancel, icon: "mdi:cancel", ...HALF,
      visibility: isOn(e.shower_active),
      tap_action: { action: "perform-action", perform_action: e.shower_cancel }, hold_action: { action: "none" },
    });
  }
  return group(t.shower_boost, "mdi:shower-head", cards);
}

function humidityCards(hass, e, t) {
  if (!exists(hass, e.auto_humidity_enabled)) return [];
  return group(t.auto_humidity, "mdi:water-percent", [
    tile(hass, e.auto_humidity_enabled, t.auto_humidity_enabled),
    ...["auto_humidity_threshold", "auto_humidity_rise", "auto_humidity_level", "auto_humidity_minutes"].map((r) =>
      tile(hass, e[r], t[r], { features: [{ type: "numeric-input", style: "buttons" }] })),
    tile(hass, e.auto_humidity_cooldown, t.auto_humidity_cooldown, { icon: "mdi:timer-lock-outline" }),
  ]);
}

function controlCards(hass, u, t, config) {
  const e = u.e;
  const cards = [];
  if (exists(hass, e.fan)) {
    const a = hass.states[e.fan].attributes || {};
    const features = [];
    if (Array.isArray(a.preset_modes) && a.preset_modes.length) {
      features.push({ type: "fan-preset-modes", style: "icons", preset_modes: a.preset_modes });
    }
    features.push({ type: "fan-speed" });
    cards.push(tile(hass, e.fan, t.ventilation, {
      ...FULL, icon: "mdi:fan", color: "blue", state_content: ["preset_mode", "percentage"], features,
    }));
  }
  if (exists(hass, e.climate)) {
    const a = hass.states[e.climate].attributes || {};
    const features = [];
    if (Array.isArray(a.fan_modes) && a.fan_modes.length) {
      features.push({ type: "climate-fan-modes", style: "dropdown", fan_modes: a.fan_modes });
    }
    if (Array.isArray(a.hvac_modes) && a.hvac_modes.length > 1) {
      features.push({ type: "climate-hvac-modes", hvac_modes: a.hvac_modes });
    }
    cards.push(tile(hass, e.climate, t.ventilation, {
      ...FULL, icon: "mdi:fan", color: "blue", state_content: ["fan_mode", "hvac_action"], features,
    }));
  }
  cards.push(tile(hass, e.profile, t.profile, { icon: "mdi:tune-vertical", color: "amber" }));
  cards.push(tile(hass, e.profile_duration, t.profile_duration, { icon: "mdi:timer-sand" }));
  cards.push(tile(hass, e.fan_speed, t.fan_speed, { icon: "mdi:speedometer" }));
  cards.push(tile(hass, e.boost_switch, t.boost_switch, { icon: "mdi:rocket-launch", color: "amber" }));
  if (!config.show || config.show.boost_remaining !== false) {
    cards.push(tile(hass, e.boost_remaining, t.boost_remaining, { icon: "mdi:timer-sand" }));
  }
  cards.push(tile(hass, e.switch_type, t.switch_type, { icon: "mdi:gesture-tap-button" }));
  return cards;
}

// Original MIT artwork: abstract geometry, no embedded or traced reference artwork.
const GRAPHIC_TEXT = {
  en: { controller: "Digital controller", exchanger: "Heat exchanger", power: "Power",
    heating: "Heating mode", filter: "Service", alarm: "Alarm", previous: "Previous readout",
    next: "Next readout", increase: "Increase fan level", decrease: "Decrease fan level",
    readout: "Readout", bypass: "Bypass", filter_f7: "Outdoor filter · F7", active: "Active",
    action_error: "Action failed", core_fan: "Fan speed", defrost: "Defrost",
    boost: "Boost", heat_action: "Heating", shower_action: "Shower", minutes: "min",
    recovery_label: ["Heat", "recovery"], bypass_open: "Bypass open", bypass_closed: "Bypass closed",
    post_heater_missing: "No post-heater is fitted" },
  de: { controller: "Digitalregler", exchanger: "Wärmetauscher", power: "Betrieb",
    heating: "Heizbetrieb", filter: "Wartung", alarm: "Alarm", previous: "Vorherige Anzeige",
    next: "Nächste Anzeige", increase: "Lüfterstufe erhöhen", decrease: "Lüfterstufe senken",
    readout: "Anzeige", bypass: "Bypass", filter_f7: "Außenfilter · F7", active: "Aktiv",
    action_error: "Aktion fehlgeschlagen", core_fan: "Lüfterleistung", defrost: "Abtauung",
    boost: "Boost", heat_action: "Heizen", shower_action: "Duschen", minutes: "Min",
    recovery_label: ["Wärmerück-", "gewinnung"], bypass_open: "Bypass offen", bypass_closed: "Bypass geschlossen",
    post_heater_missing: "Kein Nachheizregister eingebaut" },
};
const escapeGraphic = (value) => String(value).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const graphicNumber = (value) => value !== null && value !== undefined && String(value).trim() !== ""
  && Number.isFinite(Number(value)) ? Number(value) : null;
const graphicAvailable = (state) => !!state && !["unknown", "unavailable"].includes(state.state);

function graphicModel(hass, config = {}, readout = 0) {
  const unit = pickUnits(hass, config)[0] || { name: config.name || "Vallox", e: {} };
  const e = Object.fromEntries(Object.entries(unit.e).filter(([, id]) => exists(hass, id)));
  const state = (r) => hass.states[e[r]];
  const value = (r) => graphicAvailable(state(r)) ? state(r).state : null;
  const number = (r) => graphicNumber(value(r));
  const on = (r) => value(r) === "on";
  const flag = (r) => value(r) === null ? null : on(r);
  const anyFlag = (roles) => roles.some(on) ? true : roles.some((r) => e[r] && value(r) === null) ? null : false;
  const a = state("climate")?.attributes || {};
  const t = texts(hass);
  const lang = t === TEXT.de ? "de" : "en";
  const g = GRAPHIC_TEXT[lang];
  let max = Math.max(1, Math.min(8, Math.floor(number("maximum_fan_speed") ?? 8)));
  const modes = (Array.isArray(a.fan_modes) ? a.fan_modes : []).filter((v) =>
    typeof v === "string" && /^[1-8]$/.test(v) && Number(v) <= max).sort((x, y) => Number(x) - Number(y));
  if (modes.length) max = Number(modes[modes.length - 1]);
  const level = graphicAvailable(state("climate")) ? graphicNumber(a.fan_mode) : number("fan_speed");
  const powerRole = e.status ? "status" : e.climate ? "climate" : e.fan ? "fan" : null;
  const power = powerRole && value(powerRole) !== null ? !["off", "0"].includes(value(powerRole)) : null;
  const alarm = ALARM_ROLES.some((r) => r === "fault_code" ? number(r) > 0 : on(r));
  let efficiency = number("efficiency");
  if (!e.efficiency && ["outdoor", "extract", "exhaust"].every((r) => number(r) !== null)
      && number("extract") - number("outdoor") >= 4) {
    efficiency = Math.max(0, Math.min(100, (number("extract") - number("exhaust")) /
      (number("extract") - number("outdoor")) * 100));
  }
  const formatted = (r, suffix = "") => number(r) === null ? "—" : `${Math.round(number(r) * 10) / 10}${suffix}`;
  const readouts = ["outdoor", "supply", "extract", "exhaust"].filter((r) => e[r])
    .map((r) => [t[r], formatted(r, " °C")]);
  if (e.efficiency || [e.outdoor, e.extract, e.exhaust].every(Boolean)) {
    readouts.push([e.efficiency ? t.efficiency : t.efficiency_est, efficiency === null ? "—" : `${Math.round(efficiency)} %`]);
  }
  if (e.boost_remaining && config.show?.boost_remaining !== false) readouts.push([t.boost_remaining, formatted("boost_remaining", ` ${t.minutes}`)]);
  if (e.fault_code && config.show?.alarms !== false) {
    const code = number("fault_code");
    const fault = code !== null && code > 0;
    readouts.push([t.fault_code, fault ? formatted("fault_code") : (code === 0 ? t.no_fault : "—"), fault ? "warning" : ""]);
  }
  const selected = readouts.length ? ((readout % readouts.length) + readouts.length) % readouts.length : 0;
  const presets = Array.isArray(config.shower_boost_presets) ? config.shower_boost_presets : SHOWER_PRESETS;
  const preset = presets.find((p) => p && Number.isInteger(p.level) && p.level >= 1 && p.level <= 8
    && Number.isInteger(p.minutes) && p.minutes > 0 && p.minutes <= 120);
  const boost = on("boost_switch") || number("boost_remaining") > 0;
  const usableClimate = graphicAvailable(state("climate"));
  const animation = config.animation === "on" || config.animation === "off" ? config.animation : "auto";
  const reduceMotion = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const heatingSlot = graphicHeatingSlot(config, e, hass);
  return { unit, e, t, g, config, value, number, on, flag, anyFlag, formatted, max, modes, level, power, alarm, efficiency,
    readouts, selected, preset, heatingSlot, boost, hass, animation,
    animate: animation === "on" || (animation === "auto" && !reduceMotion),
    heating: value("climate") === "heat",
    shower: on("shower_active") || value("shower_timer") === "active",
    fanPercentage: graphicAvailable(state("fan")) && graphicNumber(state("fan")?.attributes?.percentage) !== null
      ? `${graphicNumber(state("fan").attributes.percentage)} %` : null,
    canFan: usableClimate && level !== null && modes.length > 0,
    canHeat: usableClimate && ["heat", "fan_only"].includes(value("climate"))
      && ["heat", "fan_only"].every((v) => a.hvac_modes?.includes(v)),
    running: (r) => power === true && (e[r] ? on(r) : (level > 0 || value("fan") === "on")),
    duration: `${Math.max(0.35, 2.8 / Math.max(1, level || 1))}s`,
  };
}

const GRAPHIC_CSS = `
  :host { display:block; font-family:var(--primary-font-family, inherit); color:var(--primary-text-color,#212121);
    --line:var(--divider-color,#e0e0e0); --muted:var(--secondary-text-color,#727272);
    --surface:var(--ha-card-background,var(--card-background-color,#fff));
    --active:var(--state-active-color,#e69b28); --cold:#369ac7; --warm:#df8054; --speed:1.4s; }
  ha-card { display:block; box-sizing:border-box; background:var(--surface); border-radius:20px; overflow:hidden;
    border:1px solid var(--line); box-shadow:none; container-type:inline-size;
    width:100%; max-width:600px; margin-inline:auto; }
  svg { display:block; width:100%; height:auto; font-family:inherit; }
  text { fill:currentColor; font-size:20px; } .muted { fill:var(--muted); font-size:20px; }
  .duct { fill:var(--surface); stroke:var(--line); stroke-width:2; }
  .body,.button { fill:var(--surface); stroke:var(--line); stroke-width:2; }
  .button.on { fill:var(--active); fill-opacity:.28; stroke:var(--active); }
  .strip { fill:var(--line); opacity:.35; } .lcd { fill:var(--line); fill-opacity:.22; stroke:var(--line); }
  .big { font-size:64px; font-weight:600; letter-spacing:-3px; }
  .title { font-size:24px; font-weight:600; } .value { font-size:28px; font-weight:600; }
  .control-symbol { stroke:currentColor; stroke-width:4; stroke-linecap:round; fill:none; pointer-events:none; }
  .direction { stroke:currentColor; stroke-width:2; fill:none; }
  .led { fill:var(--line); stroke:var(--muted); } .lit { fill:var(--active); stroke:var(--active); }
  .led.lit.info { fill:var(--info-color,#2196f3); stroke:var(--info-color,#2196f3); }
  .warning { fill:var(--error-color,#db625a); } .button { cursor:pointer; }
  [role=button]:focus .button { stroke:var(--primary-color,#369ac7); stroke-width:3; }
  [aria-disabled=true] { cursor:default; } [aria-disabled=true]:not([aria-pressed=true]) { opacity:.65; }
  [role=button] text { pointer-events:none; }
  .pipe { fill:none; stroke-width:13; stroke-linecap:round; stroke-linejoin:round; opacity:.18; }
  .flow { fill:none; stroke-width:3; stroke-dasharray:5 13; stroke-linecap:round; stroke-dashoffset:0;
    animation:flow var(--speed) linear infinite; }
  .cold { stroke:var(--cold); } .warm { stroke:var(--warm); }
  .stopped { animation:none!important; opacity:.28; } .static-cue { animation:none!important; }
  .spin { transform-box:fill-box; transform-origin:center; animation:spin var(--speed) linear infinite; }
  .heater { stroke:var(--line); fill:none; stroke-width:4; } .hot { stroke:var(--active); }
  .cell { fill:var(--surface); stroke:var(--line); stroke-width:2; }
  .fin { stroke:var(--line); stroke-width:2; opacity:.7; } .badge { fill:var(--line); fill-opacity:.35; }
  .plate { fill:none; stroke:var(--muted); stroke-width:1; opacity:.18; }
  .cell-outline { fill:none; stroke:var(--muted); stroke-width:2; }
  .component { fill:var(--muted); font-size:16px; }
  :host([data-scheme="dark"]) .component { fill:var(--primary-text-color,#e1e1e1); }
  :host([data-scheme="dark"]) .fin { stroke:var(--secondary-text-color,#b0b0b0); opacity:.95; }
  .recovery-label { fill:var(--muted); font-size:20px; }
  .error { padding:0 20px 12px; color:var(--error-color,#db625a); font-size:12px; }
  .error:empty { display:none; }
  @keyframes flow { from { stroke-dashoffset:0; } to { stroke-dashoffset:-36; } }
  @keyframes spin { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
  @media(prefers-reduced-motion:reduce) {
    :host(:not([data-animation="on"])) .flow, :host(:not([data-animation="on"])) .spin { animation:none!important; }
  }
  :host([data-animation="off"]) .flow, :host([data-animation="off"]) .spin { animation:none!important; }
  :host([data-animation="on"]) .flow { animation:flow var(--speed) linear infinite !important; }
  :host([data-animation="on"]) .spin { animation:spin var(--speed) linear infinite !important; }
  :host([data-animation="on"]) .stopped, :host([data-animation="on"]) .static-cue { animation:none!important; }
`;
const graphicParseColor = (value) => {
  if (value == null) return null;
  const s = String(value).trim();
  let m = s.match(/^#([0-9a-f]{3,8})$/i);
  if (m) {
    const h = m[1];
    const hex = (h.length <= 4 ? [...h].map((c) => c + c).join("") : h).slice(0, 6);
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  }
  m = s.match(/^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/i);
  if (!m) return null;
  const alpha = m[4] == null ? 1 : (String(m[4]).endsWith("%") ? parseFloat(m[4]) / 100 : Number(m[4]));
  if (alpha === 0) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3])];
};
const graphicLuminance = (rgb) => {
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const graphicSurfaceScheme = (color) => {
  const rgb = Array.isArray(color) ? color : graphicParseColor(color);
  return rgb && graphicLuminance(rgb) <= 0.4 ? "dark" : "light";
};
const svgText = (x, y, text, cls = "", anchor = "start") =>
  `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${escapeGraphic(text)}</text>`;
function graphicButton(x, y, w, h, label, action, disabled = false, glyph = label, pressed = null, title = "") {
  return `<g role="button" tabindex="${disabled ? -1 : 0}" aria-label="${escapeGraphic(label)}" aria-disabled="${disabled}"${
    pressed === null ? "" : ` aria-pressed="${pressed}"`} data-action="${action}">
    ${title ? `<title>${escapeGraphic(title)}</title>` : ""}<rect class="button${pressed ? " on" : ""}" x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/>
    ${["increase", "decrease"].includes(action)
      ? `<path class="control-symbol" d="M${x + w / 2 - 16} ${y + h / 2}h32${action === "increase" ? `M${x + w / 2} ${y + h / 2 - 16}v32` : ""}"/>`
      : svgText(x + w / 2, y + h / 2 + 7, glyph, "", "middle")}</g>`;
}
function graphicSvg(title, content, duration, height = 500) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 ${height}" role="group"
    aria-label="${escapeGraphic(title)}" style="--speed:${duration}"><title>${escapeGraphic(title)}</title>${content}</svg>`;
}
function renderControllerSvg(m) {
  const { e, t, g } = m;
  const leds = [
    [m.power !== null || e.status || e.climate || e.fan, g.power, m.power],
    [e.post_heating && graphicExchangerOptions(m.config.exchanger).post_heater, t.post_heating, m.flag("post_heating")],
    [e.front_heating, t.front_heating, m.flag("front_heating")],
    // Heat-exchanger defrost is a protection mode: same LED style, neutral light-blue, never an alarm.
    [e.cell_freeze_alarm, g.defrost, m.flag("cell_freeze_alarm"), "info"],
    [e.summer_mode, t.summer_mode, m.flag("summer_mode")],
    [e.service_needed || e.filter_warning, g.filter, m.anyFlag(["service_needed", "filter_warning"])],
    [m.config.show?.alarms !== false && ALARM_ROLES.some((r) => e[r]), g.alarm,
      m.alarm ? true : ALARM_ROLES.some((r) => e[r] && m.value(r) === null) ? null : false],
    [e.co2, t.co2, m.number("co2") !== null ? true : null],
    [e.humidity || e.humidity_2, t.humidity, m.number("humidity") !== null || m.number("humidity_2") !== null ? true : null],
  ].filter(([present]) => present);
  const displayY = 106 + Math.ceil(leds.length / 3) * 34;
  const actionsY = displayY + 180 + 16;
  const height = actionsY + 82 + 48;
  let content = `<rect class="body" x="24" y="24" width="552" height="${height - 48}" rx="24"/>
    <path class="strip" d="M52 24H548Q576 24 576 52V88H24V52Q24 24 52 24Z"/>`
    + svgText(48, 63, m.unit.name, "title");
  content += leds.map(([, label, active, tone], i) => {
    const x = 56 + (i % 3) * 168, y = 116 + Math.floor(i / 3) * 34;
    return `<circle cx="${x}" cy="${y - 6}" r="6" class="led ${active ? "lit" + (tone ? " " + tone : "") : ""}"><title>${escapeGraphic(label)}</title></circle>`
      + svgText(x + 14, y, active === null ? `${label} —` : label, "muted");
  }).join("");
  content += `<g transform="translate(0 ${displayY - 174})"><rect class="lcd" x="48" y="174" width="504" height="180" rx="18"/>`
    + svgText(72, 202, e.climate ? t.fan_speed : g.core_fan, "muted")
    + svgText(300, 267, e.climate ? `${m.level ?? "—"} / ${m.max}` :
      (m.fanPercentage ?? m.formatted("fan_speed", " %")), "big", "middle");
  const readout = m.readouts[m.selected];
  if (readout) content += svgText(72, 310, readout[0], "muted") + svgText(72, 338, readout[1], "value" + (readout[2] ? " " + readout[2] : ""));
  if (m.readouts.length > 1) content += graphicButton(400, 286, 60, 60, g.previous, "previous", false, "▲")
    + graphicButton(472, 286, 60, 60, g.next, "next", false, "▼");
  if (m.canFan) content += graphicButton(72, 210, 76, 66, g.decrease, "decrease", !m.modes.some((v) => Number(v) < m.level), "−")
    + graphicButton(452, 210, 76, 66, g.increase, "increase", !m.modes.some((v) => Number(v) > m.level), "+");
  content += '</g>';
  const actions = [];
  if (e.boost_switch) actions.push([m.boost ? `${g.boost} ${e.boost_remaining && m.config.show?.boost_remaining !== false ? m.formatted("boost_remaining", ` ${g.minutes}`) : g.active}` : g.boost, "boost",
    m.boost || !graphicAvailable(m.hass?.states[e.boost_switch]), m.boost]);
  const heatingSlot = m.heatingSlot;
  if (heatingSlot?.type === "heat" && m.canHeat) {
    actions.push([g.heat_action, "heat", false, m.heating, ""]);
  } else if (heatingSlot?.type === "shower") {
    const p = heatingSlot.preset;
    actions.push([`${g.shower_action} ${p.minutes} ${g.minutes}`, "shower_slot",
      !graphicAvailable(m.hass.states[e.shower_boost]), m.shower, ""]);
  }
  if (e.shower_boost && m.preset && m.config.show?.shower_boost !== false) actions.push([g.shower_action, "shower",
    !graphicAvailable(m.hass.states[e.shower_boost]), m.shower]);
  content += '<g class="actions">' + actions.map(([label, action, disabled, pressed, title]) =>
    graphicButton(48 + actions.findIndex((item) => item[1] === action) * 172, actionsY, 160, 82, label, action, disabled, label, pressed, title)).join("") + '</g>';
  return graphicSvg(g.controller, content, m.duration, height);
}

const EXCHANGER_LAYOUTS = ["standard", "outdoor_right"];
const EXCHANGER_SUPPLY_FANS = ["after_cell", "before_cell"];
// Normalise the optional `exchanger:` block. Strict mode (the card) throws on a
// bad value; the strategy keeps only valid values so a typo cannot break a dashboard.
function graphicExchangerOptions(raw, strict = false) {
  const out = { layout: "standard", supply_fan: "after_cell", post_heater: true };
  if (raw === undefined || raw === null) return out;
  if (typeof raw !== "object" || Array.isArray(raw)) {
    if (strict) throw new Error("exchanger: expected an object with layout, supply_fan and post_heater");
    return out;
  }
  if (raw.layout !== undefined) {
    if (EXCHANGER_LAYOUTS.includes(raw.layout)) out.layout = raw.layout;
    else if (strict) throw new Error("exchanger.layout: " + EXCHANGER_LAYOUTS.join(" | "));
  }
  if (raw.supply_fan !== undefined) {
    if (EXCHANGER_SUPPLY_FANS.includes(raw.supply_fan)) out.supply_fan = raw.supply_fan;
    else if (strict) throw new Error("exchanger.supply_fan: " + EXCHANGER_SUPPLY_FANS.join(" | "));
  }
  if (raw.post_heater !== undefined) {
    if (typeof raw.post_heater === "boolean") out.post_heater = raw.post_heater;
    else if (strict) throw new Error("exchanger.post_heater: true | false");
  }
  if (raw.post_heater_slot !== undefined) {
    const slot = graphicPostHeaterSlotOption(raw.post_heater_slot, strict);
    if (slot !== undefined) out.post_heater_slot = slot;
  }
  return out;
}
function validShowerPreset(p) {
  return !!(p && Number.isInteger(p.level) && p.level >= 1 && p.level <= 8
    && Number.isInteger(p.minutes) && p.minutes > 0 && p.minutes <= 120);
}
function showerPresetList(config) {
  const presets = Array.isArray(config?.shower_boost_presets) ? config.shower_boost_presets : SHOWER_PRESETS;
  return presets.filter(validShowerPreset);
}
// auto | hide | { minutes, level }. Invalid values throw in strict mode and are ignored otherwise.
function graphicPostHeaterSlotOption(raw, strict = false) {
  if (raw === undefined || raw === null || raw === "auto") return "auto";
  if (raw === "hide" || raw === "none" || raw === false) return "hide";
  if (raw && typeof raw === "object" && !Array.isArray(raw) && validShowerPreset(raw)) {
    return { minutes: raw.minutes, level: raw.level };
  }
  if (strict) throw new Error("exchanger.post_heater_slot: auto | hide | { minutes, level }");
  return undefined;
}
// When no post-heater is fitted, the Heating slot can show a shower-boost shortcut
// (default: first 30-minute preset, or 30 min at level 6). Hide the slot when the
// shower script is not configured, when show.shower_boost is false, or when the
// option is hide. Units with a post-heater keep the Heating button.
function graphicHeatingSlot(config, e, hass) {
  if (graphicExchangerOptions(config?.exchanger).post_heater) return { type: "heat" };
  const raw = config?.exchanger && typeof config.exchanger === "object" ? config.exchanger.post_heater_slot : undefined;
  const option = graphicPostHeaterSlotOption(raw, false);
  if (option === "hide") return null;
  if (config?.show?.shower_boost === false) return null;
  if (!e?.shower_boost || !hass?.states?.[e.shower_boost]) return null;
  const preset = (option && typeof option === "object") ? option
    : (showerPresetList(config).find((p) => p.minutes === 30) || { minutes: 30, level: 6 });
  if (!validShowerPreset(preset)) return null;
  return { type: "shower", preset };
}
function renderExchangerSvg(m) {
  const { e, t, g } = m, bypass = m.on("summer_mode");
  const opts = graphicExchangerOptions(m.config.exchanger), alt = opts.layout === "outdoor_right";
  const fanBefore = alt && opts.supply_fan === "before_cell";
  const cell = "M300 288L400 372V456L300 540L200 456V372Z";
  let content = svgText(32, 38, g.exchanger, "title") + svgText(32, 66, m.unit.name, "muted")
    + '<rect class="body unit-casing" x="36" y="194" width="528" height="426" rx="24"/>'
    + '<defs><linearGradient id="extract-gradient" gradientUnits="userSpaceOnUse" x1="350" y1="330" x2="250" y2="498"><stop stop-color="var(--warm)"/><stop offset="1" stop-color="var(--cold)"/></linearGradient>'
    + '<linearGradient id="supply-gradient" gradientUnits="userSpaceOnUse" x1="' + (alt ? 350 : 250) + '" y1="' + (alt ? 498 : 330) + '" x2="' + (alt ? 250 : 350) + '" y2="' + (alt ? 330 : 498) + '"><stop stop-color="var(--cold)"/><stop offset="1" stop-color="var(--warm)"/></linearGradient>'
    + (m.animate ? "" : '<marker id="flow-arrow-cold" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9Z" fill="var(--cold)"/></marker><marker id="flow-arrow-warm" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9Z" fill="var(--warm)"/></marker>')
    + '</defs>'
    + '<path data-component="cell" class="cell" d="' + cell + '"/>';
  const stream = (name, path, color, motor, inCell = false, extra = "") => {
    const running = m.running(motor);
    const cue = !m.animate && running && !inCell && (color === "cold" || color === "warm");
    return '<g style="' + (inCell ? 'stroke:url(#' + name + '-gradient)' : '') + '"><path class="pipe ' + color + '" d="' + path + '"/>'
      + '<path data-' + (inCell ? 'cell-stream' : 'stream') + '="' + name + '" ' + extra
      + ' class="flow ' + color + ' ' + (running ? (m.animate ? "" : "static-cue") : "stopped") + '"'
      + (cue ? ' marker-end="url(#flow-arrow-' + color + ')"' : "") + ' d="' + path + '"/></g>';
  };
  if (alt) {
    // Point-symmetric (180°) routing around the same upright cell. Ports 3 and 2 sit at x=250
    // and 350, directly above the upper-left and upper-right face midpoints, so those runs
    // are vertical. The outer lanes at x=80 and x=520 are mirrors. Lines cross only in the cell.
    content += stream("outdoor", bypass ? "M520 194V574" : "M520 194V498H350", "cold", "motor_in")
      + stream("extract", "M350 194V330", "warm", "motor_out")
      + stream("supply", bypass ? "M150 330H250V194" : "M250 330V194", bypass ? "cold" : "warm", "motor_in")
      + stream("exhaust", "M250 498H80V194", "cold", "motor_out")
      + stream("extract", "M350 330L250 498", "", "motor_out", true);
    if (bypass) content += stream("supply", "M520 574H150V330", "cold", "motor_in", false, 'data-bypass-route="supply"');
    else content += stream("supply", "M350 498L250 330", "", "motor_in", true);
  } else {
  // Separate exterior lanes; every component is centred on its own continuous stream.
  content += stream("outdoor", bypass ? "M210 194V300H170" : "M210 194V300L250 330", "cold", "motor_in")
    + stream("extract", "M370 194V300L350 330", "warm", "motor_out")
    + stream("supply", bypass ? "M480 574V240H510V194" : "M350 498H480V240H510V194", bypass ? "cold" : "warm", "motor_in")
    + stream("exhaust", "M250 498H80V194", "cold", "motor_out")
    + stream("extract", "M350 330L250 498", "", "motor_out", true);
  if (bypass) {
    // One right-angle crossing of the exhaust lane; keep parallel lanes well apart.
    content += stream("supply", "M170 300V574H480", "cold", "motor_in", false, 'data-bypass-route="supply"');
  } else content += stream("supply", "M250 330L350 498", "", "motor_in", true);
  }
  const ducts = alt ? [["exhaust",4,80,false],["supply",3,250,false],["extract",2,350,true],["outdoor",1,520,true]]
    : [["exhaust",4,80,false],["outdoor",1,210,true],["extract",2,370,true],["supply",3,510,false]];
  for (const [role, number, x, incoming] of ducts) {
    content += '<g data-duct="' + role + '" data-port="' + number + '"><path class="duct" d="M' + (x-22) + ' 174v26a22 8 0 0 0 44 0v-26"/>'
      + '<ellipse class="duct" cx="' + x + '" cy="174" rx="22" ry="8"/>' + svgText(x,199,number,"component","middle") + '</g>';
    if (e[role]) content += '<g data-temperature="' + role + '">'
      + svgText(x,104,t[role],"muted","middle") + svgText(x,135,m.formatted(role," °C"),"value","middle")
      + '<path class="direction" aria-label="' + (incoming ? '↓' : '↑') + '" d="M' + x + (incoming ? ' 143v17m-5 -5l5 5 5 -5' : ' 160v-17m-5 5l5 -5 5 5') + '"/></g>';
  }
  const filter = (name, x, y, streamName, labelLeft = false) => {
    let f = '<g data-filter="' + name + '" data-on-stream="' + streamName + '"><rect class="body" x="' + (x-30) + '" y="' + (y-16) + '" width="60" height="32" rx="3"/>';
    for (let i=-22;i<28;i+=10) f += '<path class="fin" d="M' + (x+i) + ' ' + (y-13) + 'l-5 13 5 13"/>';
    return f + (labelLeft ? svgText(x-40,y+6,name,"component","end") : svgText(x+40,y+6,name,"component")) + '</g>';
  };
  if (e.outdoor) content += alt ? filter("F7",520,240,"supply",true) : filter("F7",210,240,"supply");
  if (e.extract) content += filter("G3",alt ? 350 : 370,240,"extract");
  const fan = (role, x, y, streamName) => !e[role] ? "" : '<g data-fan="' + role + '" data-on-stream="' + streamName + '" transform="translate(' + x + ' ' + y + ')"><circle class="body" r="32" fill="var(--surface)"/>'
    + '<g data-motor="' + role + '" class="' + (m.running(role) ? (m.animate ? "spin" : "") : "stopped") + '"><path fill="var(--muted)" d="M0 0C-24-28 22-30 4-4C40-9 24 30 2 5C-10 40-38 6-5 0Z"/></g><circle r="4" fill="var(--surface)"/></g>';
  content += (alt ? fan("motor_in",...(fanBefore ? [520,414] : [250,250]),"supply") + fan("motor_out",80,414,"extract")
    : fan("motor_in",480,390,"supply") + fan("motor_out",110,498,"extract"))
    + '<path class="cell-outline" d="' + cell + '"/>';
  const heater = (role, x, y) => !e[role] ? "" : '<g data-on-stream="supply"><title>' + escapeGraphic(t[role]) + '</title><path data-heater="' + role + '" class="heater ' + (m.on(role) ? 'hot' : '') + '" d="M' + (x-24) + ' ' + y + 'l8 -12 8 24 8 -24 8 24 8 -24 8 12"/></g>';
  const postHeater = (x, y) => opts.post_heater ? heater("post_heating", x, y) : "";
  content += alt ? heater("front_heating",520,472) + postHeater(250,300)
    : heater("front_heating",210,284) + postHeater(480,280);
  if (!bypass && (e.efficiency || [e.outdoor,e.extract,e.exhaust].every(Boolean))) content += '<g aria-label="' + escapeGraphic(t.efficiency) + '"><rect class="cell" x="244" y="552" width="112" height="54" rx="10"/>'
    + g.recovery_label.map((label,i) => svgText(234,572+i*22,label,"recovery-label","end")).join("")
    + svgText(300,587,m.efficiency === null ? "—" : Math.round(m.efficiency)+" %","value","middle") + '</g>';
  if (e.summer_mode) content += '<g data-bypass="' + (bypass ? 'open' : 'closed') + '"><circle class="led" cx="410" cy="574" r="5"/><path class="heater ' + (bypass ? 'hot' : '') + '" d="' + (bypass ? 'M410 574l22 -20' : 'M410 574h28') + '"/></g>'
    + svgText(bypass ? 300 : 456,608,m.value("summer_mode") === null ? g.bypass + " —" : bypass ? g.bypass_open : g.bypass_closed,"muted","middle");
  if (m.config.show_status !== false) {
    if (e.climate || e.fan_speed || e.fan) content += '<g aria-label="' + escapeGraphic(t.fan_speed) + '">' + svgText(32,655,(e.climate ? (m.level ?? "—")+" / "+m.max : m.fanPercentage ?? m.formatted("fan_speed"," %")),"muted") + '</g>';
    if (m.boost && m.config.show?.boost_remaining !== false) content += svgText(568,655,g.boost+' · '+(e.boost_remaining ? m.formatted("boost_remaining",' '+t.minutes) : g.active),"muted","end");
  }
  if (m.alarm && m.config.show?.alarms !== false) content += '<circle class="warning" cx="546" cy="218" r="7"><title>' + escapeGraphic(g.alarm) + '</title></circle>';
  return graphicSvg(g.exchanger, content, m.duration, m.config.show_status !== false ? 676 : 650);
}

class ValloxGraphicCard extends HTMLElement {
  static getStubConfig() { return { view: "controller" }; }
  setConfig(config) {
    if (!config || (config.view && !["controller", "exchanger"].includes(config.view))) throw new Error("view: controller | exchanger");
    if (config.exchanger !== undefined) graphicExchangerOptions(config.exchanger, true);
    this._config = { ...config, view: config.view || "controller" };
    this._readout = 0;
    this._signature = null;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.shadowRoot.addEventListener("click", (event) => this._activate(event));
      this.shadowRoot.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); if (!event.repeat) this._activate(event); }
      });
    }
    if (this._hass) this.hass = this._hass;
  }
  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    const m = this._model();
    const signature = JSON.stringify([hass.locale, hass.language, m.unit.name, m.e,
      Object.values(m.e).map((id) => hass.states[id])]);
    if (signature === this._signature) return;
    this._signature = signature;
    this._render(m);
  }
  getCardSize() { return this._config?.view === "exchanger" ? 8 : 7; }
  getGridOptions() { return { columns: 12, min_columns: 12, rows: "auto" }; }
  _model() {
    const m = graphicModel(this._hass, this._config, this._readout);
    return m;
  }
  _watchMotion() {
    if (this._mq || typeof matchMedia !== "function") return;
    this._mq = matchMedia("(prefers-reduced-motion: reduce)");
    this._onMotion = () => { this._signature = null; if (this._hass) this.hass = this._hass; };
    if (this._mq.addEventListener) this._mq.addEventListener("change", this._onMotion);
    else this._mq.addListener(this._onMotion);
  }
  _render(m = this._model()) {
    this._watchMotion();
    if (typeof this.setAttribute === "function") this.setAttribute("data-animation", m.animation);
    if (this.style && typeof this.style.setProperty === "function") this.style.setProperty("--speed", m.duration);
    const focused = this.shadowRoot.activeElement?.getAttribute("data-action");
    this.shadowRoot.innerHTML = `<style>${GRAPHIC_CSS}</style><ha-card>${
      this._config.view === "controller" ? renderControllerSvg(m) : renderExchangerSvg(m)
    }<div class="error" role="status">${this._error ? escapeGraphic(m.g.action_error) : ""}</div></ha-card>`;
    if (focused) this.shadowRoot.querySelector(`[data-action="${focused}"]`)?.focus();
    this._syncScheme();
  }
  connectedCallback() { this._syncScheme(); }
  _syncScheme() {
    if (typeof this.setAttribute !== "function") return;
    let color = null;
    try {
      const card = this.shadowRoot?.querySelector?.("ha-card");
      if (card && typeof getComputedStyle === "function") color = getComputedStyle(card).backgroundColor;
    } catch (error) { /* offline tests and detached cards keep the light defaults */ }
    this.setAttribute("data-scheme", graphicSurfaceScheme(color));
  }
  _activate(event) {
    const target = event.target.closest?.("[data-action]");
    if (this._config.view !== "controller" || !target || target.getAttribute("aria-disabled") === "true") return;
    this._action(target.getAttribute("data-action"));
  }
  async _action(action) {
    const m = this._model(), e = m.e;
    if (["next", "previous"].includes(action)) {
      this._readout += action === "next" ? 1 : -1; this._render(); return;
    }
    let call;
    if (m.canFan && ["increase", "decrease"].includes(action)) {
      const candidates = m.modes.filter((v) => action === "increase" ? Number(v) > m.level : Number(v) < m.level);
      const mode = action === "increase" ? candidates[0] : candidates[candidates.length - 1];
      if (mode) call = ["climate", "set_fan_mode", { entity_id: e.climate, fan_mode: mode }];
    }
    if (action === "boost" && e.boost_switch && !m.boost && graphicAvailable(this._hass.states[e.boost_switch])) {
      call = ["switch", "turn_on", { entity_id: e.boost_switch }];
    }
    if (action === "heat" && m.canHeat && graphicExchangerOptions(m.config.exchanger).post_heater) call = ["climate", "set_hvac_mode",
      { entity_id: e.climate, hvac_mode: m.value("climate") === "heat" ? "fan_only" : "heat" }];
    if (action === "shower" && e.shower_boost && m.preset && m.config.show?.shower_boost !== false
        && graphicAvailable(this._hass.states[e.shower_boost])) {
      call = ["script", e.shower_boost.split(".")[1], { level: m.preset.level, minutes: m.preset.minutes }];
    }
    if (action === "shower_slot" && e.shower_boost && m.heatingSlot?.type === "shower"
        && graphicAvailable(this._hass.states[e.shower_boost])) {
      const p = m.heatingSlot.preset;
      call = ["script", e.shower_boost.split(".")[1], { level: p.level, minutes: p.minutes }];
    }
    if (call) {
      try { await this._hass.callService(...call); this._error = false; }
      catch { this._error = true; }
      this._render();
    }
  }
}

function graphicOverview(hass, u, t, config) {
  // Start from the established groups, removing only the duplicates below.
  const base = BUILDERS.overview(hass, u, t, { ...config, style: "tiles" });
  const show = config.show || {};
  const duplicate = ["climate", "fan_speed", "boost_switch", "boost_remaining", "outdoor", "supply", "extract", "exhaust",
    "efficiency", "motor_in", "motor_out", "front_heating", "post_heating", "summer_mode"];
  const ids = new Set(duplicate.map((r) => u.e[r]).filter(Boolean));
  let cards = base.cards.filter((c) => !(c.entity && ids.has(c.entity)) &&
    !(c.content && (c.content.includes(t.temperature_flow) || c.content.includes(t.efficiency))));
  // vallox2mqtt sets mdi:air-conditioner on binary_sensor.ventilation (the status
  // role). A heading badge for that entity is rendered by Home Assistant as "A/C"
  // at the top right. This is only a ventilation unit, so drop that badge here.
  // Outdoor temperature and service-needed badges stay. Tiles style is unchanged.
  if (cards[0]?.type === "heading" && u.e.status) {
    const badges = (cards[0].badges || []).filter((b) => b.entity !== u.e.status);
    cards[0] = { ...cards[0], badges };
    if (!cards[0].badges.length) delete cards[0].badges;
  }
  cards = cards.filter((c, i) => c.heading_style !== "subtitle" ||
    (cards[i + 1] && cards[i + 1].type !== "heading"));
  const graphics = ["controller", "exchanger"].filter((view) => show[view] !== false).map((view) => ({
    type: "custom:vallox-graphic-card", view, grid_options: { columns: 12, rows: "auto" },
    device_id: u.deviceId, name: u.name,
    ...(view === "exchanger" ? { show_status: show.controller === false } : {}),
    entities: { ...Object.fromEntries(Object.keys(PACKAGE_ENTITIES).map((r) => [r, null])), ...u.e }, show: { ...show },
    ...(config.shower_boost_presets ? { shower_boost_presets: config.shower_boost_presets } : {}),
    ...(config.animation === "on" || config.animation === "off" ? { animation: config.animation } : {}),
    ...(config.exchanger && typeof config.exchanger === "object"
      ? { exchanger: graphicExchangerOptions(config.exchanger) } : {}),
  }));
  // Pair consecutive half-width entity tiles within each row group. Other cards
  // end the group and must never acquire tile grid options (especially headings).
  let unpaired = -1;
  const finishRow = () => {
    if (unpaired !== -1) cards[unpaired] = { ...cards[unpaired], ...FULL };
    unpaired = -1;
  };
  cards.forEach((card, i) => {
    if (card.entity && card.grid_options?.columns === 6) {
      unpaired = unpaired === -1 ? i : -1;
    } else finishRow();
  });
  finishRow();
  return section([cards[0], ...graphics, ...cards.slice(1)]);
}

const BUILDERS = {
  overview(hass, u, t, config = {}) {
    config = config || {};
    if (config.style === "graphic") return graphicOverview(hass, u, t, config);
    const e = u.e;
    const show = config.show || {};
    // Preserve 1.0 output on older units. The flow can also be explicitly enabled.
    const flow = show.temperature_flow === true || (show.temperature_flow !== false
      && [...ALARM_ROLES, ...SETPOINT_ROLES, "boost_remaining"].some((r) => exists(hass, e[r])));
    return section([
      heading(u.name, "mdi:hvac", [
        badge(hass, e.status, { show_state: false }),
        badge(hass, e.outdoor),
        badge(hass, e.service_needed, { color: "red", visibility: e.service_needed ? isOn(e.service_needed) : undefined }),
      ]),
      exists(hass, e.service_needed) ? {
        type: "markdown", text_only: true, visibility: isOn(e.service_needed),
        content: `<ha-alert alert-type="warning">${t.service_alert}</ha-alert>`,
      } : null,
      show.alarms !== false ? alarmBanner(hass, e, t) : null,
      ...controlCards(hass, u, t, config),
      flow ? temperatureFlow(hass, e, t) : null,
      ...(show.shower_boost !== false ? showerCards(hass, e, t, config) : []),
      ...(show.auto_humidity !== false ? humidityCards(hass, e, t) : []),
      ...protectionCards(hass, e, t),
      ...(show.alarms !== false ? alarmCards(hass, e, t) : []),
      ...group(t.air_temperatures, "mdi:thermometer", [
        tile(hass, e.outdoor, t.outdoor, { icon: "mdi:home-import-outline", color: "teal" }),
        tile(hass, e.supply, t.supply, { icon: "mdi:arrow-right-bold-box-outline", color: "green" }),
        tile(hass, e.extract, t.extract, { icon: "mdi:home-thermometer-outline", color: "orange" }),
        tile(hass, e.exhaust, t.exhaust, { icon: "mdi:home-export-outline", color: "brown" }),
        tile(hass, e.supply_cell, t.supply_cell, { icon: "mdi:swap-horizontal" }),
        efficiencyCard(hass, e, t),
      ]),
      ...group(t.indoor_air, "mdi:air-filter", [
        tile(hass, e.humidity, t.humidity, { icon: "mdi:water-percent", color: "blue" }),
        tile(hass, e.humidity_2, t.humidity_2, { icon: "mdi:water-percent", color: "blue" }),
        tile(hass, e.co2, t.co2, { icon: "mdi:molecule-co2", color: "light-green" }),
      ]),
      ...group(t.setpoints, "mdi:thermometer-lines", [
        tile(hass, e.target_home, t.target_home, { ...THIRD, features: [{ type: "numeric-input", style: "buttons" }] }),
        tile(hass, e.target_away, t.target_away, { ...THIRD, features: [{ type: "numeric-input", style: "buttons" }] }),
        tile(hass, e.target_boost, t.target_boost, { ...THIRD, features: [{ type: "numeric-input", style: "buttons" }] }),
      ]),
      ...(show.unit_setpoints !== false ? group(t.unit_setpoints, "mdi:thermometer-lines",
        SETPOINT_ROLES.map((r) => tile(hass, e[r], t[r], { icon: "mdi:tune", tap_action: { action: "more-info" } }))) : []),
      ...group(t.status, "mdi:list-status", [
        tile(hass, e.motor_in, t.motor_in, { icon: "mdi:fan-chevron-down", color: "blue" }),
        tile(hass, e.motor_out, t.motor_out, { icon: "mdi:fan-chevron-up", color: "blue" }),
        tile(hass, e.supply_fan_rpm, t.supply_fan_rpm, { icon: "mdi:fan-chevron-down" }),
        tile(hass, e.extract_fan_rpm, t.extract_fan_rpm, { icon: "mdi:fan-chevron-up" }),
        tile(hass, e.front_heating, t.front_heating, { icon: "mdi:radiator", color: "red" }),
        tile(hass, e.post_heating, t.post_heating, { icon: "mdi:radiator", color: "red" }),
        tile(hass, e.summer_mode, t.summer_mode, { icon: "mdi:weather-sunny", color: "amber" }),
        tile(hass, e.cell_state, t.cell_state, { icon: "mdi:swap-horizontal-variant" }),
        tile(hass, e.bypass_locked, t.bypass_locked, { icon: "mdi:lock-outline" }),
      ]),
      ...group(t.service, "mdi:wrench-clock", [
        tile(hass, e.filter_time, t.filter_time, { icon: "mdi:air-filter" }),
        tile(hass, e.filter_date, t.filter_date, { icon: "mdi:calendar-check" }),
        tile(hass, e.service_counter, t.service_counter, { icon: "mdi:calendar-clock" }),
        tile(hass, e.service_needed, t.service_needed, { icon: "mdi:wrench-clock" }),
      ]),
    ]);
  },

  history(hass, u, t) {
    const e = u.e;
    const ok = (x) => exists(hass, x);
    return section([
      heading(t.history, "mdi:chart-line"),
      history(t.temps_48h, 48, [
        ok(e.outdoor) && { entity: e.outdoor, name: t.outdoor },
        ok(e.supply) && { entity: e.supply, name: t.supply },
        ok(e.extract) && { entity: e.extract, name: t.extract },
        ok(e.exhaust) && { entity: e.exhaust, name: t.exhaust },
      ]),
      history(t.air_24h, 24, [
        ok(e.humidity) && { entity: e.humidity, name: t.humidity },
        ok(e.humidity_2) && { entity: e.humidity_2, name: t.humidity_2 },
      ]),
      history(t.co2, 24, [ok(e.co2) && { entity: e.co2, name: t.co2 }]),
      history(t.activity_24h, 24, [
        ok(e.fan) && { entity: e.fan, name: t.fan },
        ok(e.profile) && { entity: e.profile, name: t.profile },
        ok(e.boost_switch) && { entity: e.boost_switch, name: t.boost_switch },
        ok(e.motor_in) && { entity: e.motor_in, name: t.motor_in },
        ok(e.motor_out) && { entity: e.motor_out, name: t.motor_out },
        ok(e.front_heating) && { entity: e.front_heating, name: t.front_heating },
        ok(e.post_heating) && { entity: e.post_heating, name: t.post_heating },
        ok(e.summer_mode) && { entity: e.summer_mode, name: t.summer_mode },
      ]),
    ]);
  },
};

function errorSection(message) {
  return { type: "grid", cards: [{ type: "markdown", content: `<ha-alert alert-type="warning">${message}</ha-alert>` }] };
}

/** Section strategy: one section; `section: overview | history | all` (default all). */
function buildSection(hass, config) {
  const t = texts(hass);
  const name = (config && config.section) || "all";
  if (name !== "all" && !BUILDERS[name]) return errorSection(`${t.unknown_section}: ${name}`);
  const unit = pickUnits(hass, config)[0];
  if (!unit) return errorSection(t.no_unit);
  if (name !== "all") return BUILDERS[name](hass, unit, t, config) || { type: "grid", cards: [] };
  const cards = [];
  for (const n of SECTIONS) {
    const s = BUILDERS[n](hass, unit, t, config);
    if (s) cards.push(...(n === "overview" ? s.cards : s.cards.filter((c) => c.type !== "heading")));
  }
  return { type: "grid", cards };
}

function buildView(hass, config) {
  const t = texts(hass);
  const units = pickUnits(hass, config);
  if (!units.length) return { type: "sections", sections: [errorSection(t.no_unit)] };
  const wanted = (config && config.sections) || SECTIONS;
  const sections = [];
  for (const unit of units) {
    for (const name of wanted) {
      const s = BUILDERS[name] && BUILDERS[name](hass, unit, t, config);
      if (s) sections.push(s);
    }
  }
  return { type: "sections", max_columns: (config && config.max_columns) || 3, sections };
}

class ValloxSectionStrategy extends HTMLElement {
  static registryDependencies = ["entities", "devices"];
  static async generate(config, hass) { return buildSection(hass, config); }
}

class ValloxViewStrategy extends HTMLElement {
  static registryDependencies = ["entities", "devices"];
  static async generate(config, hass) { return buildView(hass, config); }
}

class ValloxDashboardStrategy extends HTMLElement {
  static registryDependencies = ["entities", "devices"];
  static async generate(config, hass) {
    const t = texts(hass);
    return {
      title: t.ventilation,
      views: [{
        title: t.ventilation, path: "ventilation", icon: "mdi:hvac",
        strategy: { ...(config || {}), type: "custom:vallox-ventilation" },
      }],
    };
  }
}

// Registration.
//
// Home Assistant's frontend replaces window.customElements with a scoped
// custom element registry polyfill. A module that runs before that (legacy
// es5 build, or a cold-cache race) would define its elements into a registry
// Home Assistant no longer looks at, which ends in "Timeout waiting for
// strategy element". So register into whatever registry is current now and
// keep checking until Home Assistant's own registry is in place and has ours.
const ELEMENTS = [
  ["vallox-graphic-card", ValloxGraphicCard],
  ["ll-strategy-section-vallox-ventilation", ValloxSectionStrategy],
  ["ll-strategy-view-vallox-ventilation", ValloxViewStrategy],
  ["ll-strategy-dashboard-vallox-ventilation", ValloxDashboardStrategy],
];
const registerAll = () => {
  const registry = window.customElements;
  let ok = true;
  for (const [tag, cls] of ELEMENTS) {
    if (registry.get(tag)) continue;
    try {
      // A fresh subclass per registry: a constructor may only be defined once per registry.
      registry.define(tag, class extends cls {});
    } catch (err) {
      ok = false;
      console.warn(`vallox-dashboard: could not register ${tag}`, err);
    }
  }
  return ok && !!registry.get("home-assistant");
};
if (!registerAll()) {
  let tries = 0;
  const timer = setInterval(() => {
    if (registerAll() || ++tries >= 240) clearInterval(timer);
  }, 250);
  if (timer && typeof timer.unref === "function") timer.unref();
}

console.info(`%c VALLOX-DASHBOARD %c ${VALLOX_DASHBOARD_VERSION} `,
  "color:white;background:#0b6e4f;font-weight:700", "color:#0b6e4f;background:white");

// Exposed for tests / tooling.
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "vallox-graphic-card")) window.customCards.push({
  type: "vallox-graphic-card", name: "Vallox graphic", description: "Original digital controller / heat exchanger · Digitalregler / Wärmetauscher",
  preview: true,
});
window.valloxDashboard = { version: VALLOX_DASHBOARD_VERSION, buildSection, buildView, findUnits, SECTIONS,
  graphicModel, renderControllerSvg, renderExchangerSvg, graphicExchangerOptions, graphicHeatingSlot };
