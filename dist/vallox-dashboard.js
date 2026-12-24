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
const VALLOX_DASHBOARD_VERSION = "1.9.0";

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
    error_relay_water: "Error relay (incl. water heater frost protection)",
    motor_in_percent: "Supply fan balance", motor_out_percent: "Extract fan balance",
    cell_freeze_alarm: "Heat exchanger defrost", fault_code: "Fault code", no_fault: "No fault",
    protection: "Protection",
    alarm_alert: "The unit reports an alarm. Check the alarm tiles below.",
    boost_remaining: "Built-in boost time left", unit_setpoints: "Unit setpoints (read-only)",
    bypass_setpoint: "Bypass setpoint", preheat_setpoint: "Preheat setpoint", defrost_setpoint: "Defrost setpoint",
    defrost_hysteresis: "Defrost hysteresis", post_heating_target: "Post-heating target", maximum_fan_speed: "Maximum fan level",
    editable_unit_setpoints: "Unit setpoints", advanced_write_lock: "Enable advanced writes",
    advanced_write_hint: "Tap the switch twice within 10 seconds to unlock edits for five minutes.",
    slider_reference: "ValloPlus 500 SE settings", slider_minimum: "Min", slider_maximum: "Max",
    slider_default: "Factory / reference", fan_balance_reference: "Fan balance uses the integration’s 0–100% range. The panel manual shows 100% as the reference without specifying a minimum.",
    frost_slider_note: "Keep the preheat threshold at least 1 °C above the defrost threshold.",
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
    error_relay_water: "Störmelderelais (inkl. Frostschutz Wasserregister)",
    motor_in_percent: "Zuluft-Abgleich", motor_out_percent: "Abluft-Abgleich",
    cell_freeze_alarm: "Wärmetauscher-Abtauung", fault_code: "Fehlercode", no_fault: "Kein Fehler",
    protection: "Schutzfunktion",
    alarm_alert: "Das Gerät meldet einen Alarm. Bitte die Alarmkacheln unten prüfen.",
    boost_remaining: "Geräte-Boost Restzeit", unit_setpoints: "Geräte-Sollwerte (nur Anzeige)",
    bypass_setpoint: "Bypass-Sollwert", preheat_setpoint: "Vorheiz-Sollwert", defrost_setpoint: "Abtau-Sollwert",
    defrost_hysteresis: "Abtau-Hysterese", post_heating_target: "Nachheiz-Sollwert", maximum_fan_speed: "Maximale Lüfterstufe",
    editable_unit_setpoints: "Geräte-Sollwerte", advanced_write_lock: "Erweiterte Änderungen erlauben",
    advanced_write_hint: "Schalter innerhalb von 10 Sekunden zweimal antippen, um Änderungen fünf Minuten lang zu erlauben.",
    slider_reference: "ValloPlus 500 SE Einstellungen", slider_minimum: "Min.", slider_maximum: "Max.",
    slider_default: "Werk / Referenz", fan_balance_reference: "Der Ventilatorabgleich nutzt den Integrationsbereich von 0 bis 100 %. Die Bedienungsanleitung zeigt 100 % als Referenz und nennt keine Untergrenze.",
    frost_slider_note: "Den Vorheiz-Grenzwert mindestens 1 °C höher als den Abtau-Grenzwert einstellen.",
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
  ["sensor", /post_heating_target$/, "post_heating_target"], ["sensor", /(maximum|max)_fan_speed$/, "maximum_fan_speed"],
  // kotope valloxesp 2.0.0 turns the bypass setpoint into a writable number and adds the fan balance numbers.
  ["number", /bypass_setpoint$/, "bypass_setpoint_setting"], ["number", /motor_in_percent$/, "motor_in_percent"],
  ["number", /motor_out_percent$/, "motor_out_percent"],
  ["number", /(maximum|max)_fan_(speed|level)$/, "maximum_fan_speed_setting"],
  ["number", /preheat_setpoint$/, "preheat_setpoint_setting"],
  ["number", /defrost_setpoint$/, "defrost_setpoint_setting"],
  ["number", /defrost_hysteresis(_raw)?$/, "defrost_hysteresis_setting"],
  ["binary_sensor", /filter_warning$/, "filter_warning"], ["binary_sensor", /error_relay$/, "error_relay"],
  ["binary_sensor", /cell_freeze_alarm$/, "cell_freeze_alarm"],
  ["binary_sensor", /service_needed/, "service_needed"], ["binary_sensor", /motor_in$/, "motor_in"],
  ["binary_sensor", /motor_out$/, "motor_out"], ["binary_sensor", /summer_mode/, "summer_mode"],
  ["binary_sensor", /front_heating/, "front_heating"], ["binary_sensor", /post_heating/, "post_heating"],
  ["binary_sensor", /.*/, "status"], ["climate", /.*/, "climate"],
  ["switch", /(^|_)(enable_)?advanced_writes$/, "advanced_write_lock"], ["switch", /.*/, "boost_switch"],
];

// Best-effort names for the "device" backend (ESPHome, MQTT discovery, Modbus, ...): used only
// for entities of the chosen device, after MQTT_PATTERNS. Anything else can be mapped by hand.
const GENERIC_PATTERNS = [
  ["sensor", /(outdoor|outside)(_air)?(_temp(erature)?)?$/, "outdoor"], ["sensor", /(supply|incoming)(_air)?(_temp(erature)?)?$/, "supply"],
  ["sensor", /(extract|inside|return)(_air)?(_temp(erature)?)?$/, "extract"], ["sensor", /exhaust(_air)?(_temp(erature)?)?$/, "exhaust"],
  ["sensor", /efficiency$/, "efficiency"], ["sensor", /(fan_speed|fan_level)$/, "fan_speed"],
  ["sensor", /humidity$/, "humidity"], ["fan", /.*/, "fan"],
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
const SETPOINT_ROLES = ["bypass_setpoint", "preheat_setpoint", "defrost_setpoint", "defrost_hysteresis", "post_heating_target", "maximum_fan_speed",
  "motor_in_percent", "motor_out_percent"];
const ADVANCED_SETPOINT_ROLES = ["maximum_fan_speed", "preheat_setpoint", "defrost_setpoint", "defrost_hysteresis"];
const FAN_BALANCE_ROLES = ["motor_in_percent", "motor_out_percent"];
const VALLOPLUS_500_SE_REFERENCES = {
  maximum_fan_speed: ["1", "8", "8"],
  preheat_setpoint: ["−6 °C", "15 °C", "6 °C"],
  defrost_setpoint: ["−6 °C", "15 °C", "4 °C"],
  defrost_hysteresis: ["1 K", "10 K", "3 K"],
  bypass_setpoint: ["0 °C", "25 °C", "12 °C"],
  motor_in_percent: ["0%", "100%", "100%"],
  motor_out_percent: ["0%", "100%", "100%"],
};
const SHOWER_PRESETS = [{ minutes: 15, level: 6 }, { minutes: 15, level: 7 }, { minutes: 30, level: 6 }, { minutes: 30, level: 7 }];
// Built-in fireplace/boost (manual §2.16): boost raises the fan to the configured
// maximum for 45 minutes; fireplace stops the extract fan for 15 minutes.
// Each further activation extends the timer; the Digit protocol has no off command.
const BUILTIN_SWITCH_MINUTES = { boost: 45, fireplace: 15 };
function boostSwitchKind(value) {
  const s = String(value || "").toLowerCase();
  if (/fireplace|kamin/.test(s)) return "fireplace";
  return "boost";
}
function timerRemainingMinutes(state) {
  if (!state || state.state !== "active") return null;
  const iso = state.attributes?.finishes_at;
  if (iso) {
    const ms = Date.parse(iso) - Date.now();
    if (Number.isFinite(ms)) return Math.max(0, Math.ceil(ms / 60000));
  }
  const m = /^(\d+):(\d+):(\d+)$/.exec(String(state.attributes?.remaining || ""));
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]) + (Number(m[3]) > 0 ? 1 : 0);
}
function graphicTimedLabel(name, minutesUnit, { level, minutes, remaining } = {}) {
  const time = remaining != null ? remaining : minutes;
  const detail = [level != null ? `L${level}` : null, time != null ? `${time} ${minutesUnit}` : null].filter(Boolean).join(" · ");
  const aria = detail ? `${name} · ${detail}` : name;
  return { name, detail, aria, glyph: detail ? `${name}\n${detail}` : name };
}
function boostPrevKey(entityId) { return "vallox-dashboard.boost-prev:" + entityId; }
function readBoostPrevLevel(entityId) {
  if (!entityId) return null;
  try {
    const v = globalThis.sessionStorage?.getItem(boostPrevKey(entityId));
    return v && /^[1-8]$/.test(v) ? v : null;
  } catch { return null; }
}
function writeBoostPrevLevel(entityId, level) {
  if (!entityId) return;
  try {
    if (level == null) globalThis.sessionStorage?.removeItem(boostPrevKey(entityId));
    else globalThis.sessionStorage?.setItem(boostPrevKey(entityId), String(level));
  } catch { /* private mode or tests */ }
}
function formatGraphicTemplate(text, vars = {}) {
  return String(text).replace(/\{(\w+)\}/g, (_, key) => (vars[key] == null ? "" : String(vars[key])));
}
// Fan-level label on the controller LCD and exchanger badge. While the built-in
// boost is running the unit raises fans without changing the stored fan_mode, so
// the display uses the configured maximum plus a Boost / Stoßlüftung marker.
// Fireplace has no boost level: it only shows the Fireplace / Kamin name.
function graphicFanLevelDisplay(m) {
  if (m.boost) {
    if (m.switchKind === "fireplace") {
      return { text: m.g.fireplace, value: null, marker: m.g.fireplace };
    }
    const value = m.boostLevel ?? m.max;
    const marker = m.g.boost_marker;
    return { text: `${value} (${marker})`, value, marker };
  }
  if (m.e.climate) {
    const text = `${m.level ?? "—"} / ${m.max}`;
    return { text, value: m.level, marker: null };
  }
  const text = m.fanPercentage ?? m.formatted("fan_speed", " %");
  return { text, value: null, marker: null };
}
function graphicFanLevelMarkup(m, x, y, cls, anchor) {
  const fan = graphicFanLevelDisplay(m);
  const wrap = (inner) => `<g data-fan-display="${escapeGraphic(fan.text)}" aria-label="${escapeGraphic(fan.text)}">${inner}</g>`;
  if (cls === "big" && fan.marker && fan.value != null) {
    return wrap(svgText(x, y - 17, String(fan.value), "big", anchor)
      + svgText(x, y + 25, `(${fan.marker})`, "boost-marker", anchor));
  }
  if (fan.marker) {
    return wrap(svgText(x, y, fan.text, cls === "big" ? "big named" : cls, anchor));
  }
  // Idle markup stays byte-identical to 1.3.1 (and the 1.2.8 exchanger drawing).
  return svgText(x, y, fan.text, cls, anchor);
}
function boostConfirmCopy(m, { starting, prevLevel } = {}) {
  const g = m.g;
  const kind = m.switchKind === "fireplace" ? "fireplace" : "boost";
  const vars = { name: kind === "fireplace" ? g.fireplace : g.boost, level: m.boostLevel ?? m.max, minutes: m.boostMinutes, previous: prevLevel ?? "" };
  if (starting) {
    return { title: formatGraphicTemplate(g[`${kind}_start_title`], vars), text: formatGraphicTemplate(g[`${kind}_start_text`], vars),
      confirmText: g[`${kind}_start_confirm`], dismissText: g.cancel };
  }
  const unknown = prevLevel == null || prevLevel === "";
  return { title: formatGraphicTemplate(g[`${kind}_stop_title`], vars),
    text: formatGraphicTemplate(unknown ? g[`${kind}_stop_unknown_text`] : g[`${kind}_stop_text`], vars),
    confirmText: unknown ? g.ok : g[`${kind}_stop_confirm`], dismissText: g.cancel, unknown };
}
async function showBoostConfirmDialog(host, copy) {
  const params = { title: copy.title, text: copy.text, confirmText: copy.confirmText, dismissText: copy.dismissText };
  const helpers = typeof window !== "undefined" ? window.cardHelpers : null;
  if (helpers && typeof helpers.showConfirmationDialog === "function") {
    return helpers.showConfirmationDialog(host, params);
  }
  if (typeof window !== "undefined" && typeof window.loadCardHelpers === "function") {
    try {
      const loaded = await window.loadCardHelpers();
      if (loaded && typeof loaded.showConfirmationDialog === "function") return loaded.showConfirmationDialog(host, params);
    } catch { /* fall through to the local dialog */ }
  }
  return showFallbackConfirmDialog(host, params);
}
let activeFallbackDialog;
function showFallbackConfirmDialog(host, params) {
  if (typeof document === "undefined" || typeof document.createElement !== "function") return Promise.resolve(false);
  return new Promise((resolve) => {
    activeFallbackDialog?.dismiss();
    const dialog = document.createElement("dialog");
    dialog.className = "vallox-boost-confirm";
    dialog.setAttribute("role", "alertdialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "vallox-boost-confirm-title");
    dialog.setAttribute("aria-describedby", "vallox-boost-confirm-text");
    const style = document.createElement("style");
    style.textContent = `
      .vallox-boost-confirm { border: none; padding: 0; max-width: min(420px, calc(100vw - 32px)); width: 420px;
        border-radius: var(--ha-dialog-border-radius, 28px);
        background: var(--ha-dialog-surface-background, var(--card-background-color, var(--ha-card-background, #fff)));
        color: var(--primary-text-color, #212121);
        font-family: var(--primary-font-family, Roboto, Noto, sans-serif);
        box-shadow: var(--ha-dialog-box-shadow, 0 8px 28px rgba(0,0,0,.4));
        color-scheme: inherit; }
      .vallox-boost-confirm::backdrop { background: var(--ha-dialog-scrim-color, rgba(0,0,0,.54)); }
      .vallox-boost-confirm .vallox-confirm-title { margin: 0; padding: 24px 24px 8px; font-size: 1.25rem; font-weight: 500; line-height: 1.3; }
      .vallox-boost-confirm .vallox-confirm-text { margin: 0; padding: 0 24px 8px; font-size: 1rem; line-height: 1.5; }
      .vallox-boost-confirm .vallox-confirm-actions { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 8px; padding: 8px 16px 16px; }
      .vallox-boost-confirm button { font: inherit; font-weight: 500; font-size: .95rem; border: 0; cursor: pointer;
        min-height: 40px; padding: 0 20px; border-radius: var(--ha-button-border-radius, 20px); }
      .vallox-boost-confirm .vallox-confirm-dismiss { background: transparent; color: var(--primary-color, #03a9f4); }
      .vallox-boost-confirm .vallox-confirm-ok { background: var(--primary-color, #03a9f4); color: var(--text-primary-color, #fff); }
      .vallox-boost-confirm button:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 2px; }
    `;
    const title = document.createElement("h2");
    title.className = "vallox-confirm-title";
    title.id = "vallox-boost-confirm-title";
    title.textContent = params.title || "";
    const text = document.createElement("p");
    text.className = "vallox-confirm-text";
    text.id = "vallox-boost-confirm-text";
    text.textContent = params.text || "";
    const actions = document.createElement("div");
    actions.className = "vallox-confirm-actions";
    const dismiss = document.createElement("button");
    dismiss.type = "button";
    dismiss.className = "vallox-confirm-dismiss";
    dismiss.setAttribute("data-dismiss", "");
    dismiss.textContent = params.dismissText || "Cancel";
    const confirm = document.createElement("button");
    confirm.type = "button";
    confirm.className = "vallox-confirm-ok";
    confirm.setAttribute("data-confirm", "");
    confirm.textContent = params.confirmText || "OK";
    actions.append(dismiss, confirm);
    dialog.append(style, title, text, actions);
    (document.body || host).append(dialog);
    let done = false;
    const finish = (ok) => {
      if (done) return;
      done = true;
      dialog.removeEventListener("cancel", onCancel);
      dialog.removeEventListener("click", onBackdrop);
      if (activeFallbackDialog?.dismiss === dismissDialog) activeFallbackDialog = null;
      try { if (dialog.open) dialog.close(); } catch {}
      dialog.remove();
      resolve(!!ok);
    };
    const dismissDialog = () => finish(false);
    activeFallbackDialog = { host, dismiss: dismissDialog };
    const onCancel = (event) => { event.preventDefault(); finish(false); };
    const onBackdrop = (event) => {
      const box = dialog.getBoundingClientRect();
      if (event.target === dialog || event.clientX < box.left || event.clientX > box.right
        || event.clientY < box.top || event.clientY > box.bottom) finish(false);
    };
    dialog.addEventListener("cancel", onCancel);
    dialog.addEventListener("click", onBackdrop);
    dismiss.addEventListener("click", () => finish(false));
    confirm.addEventListener("click", () => finish(true));
    try { dialog.showModal(); } catch { dialog.setAttribute("open", ""); }
    confirm.focus();
  });
}


function texts(hass) {
  const lang = ((hass.locale && hass.locale.language) || hass.language || "en").split("-")[0];
  return TEXT[lang] || TEXT.en;
}

const slug = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

function roleOf(ent, st, generic = false) {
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
    if (generic && ent.platform !== "vallox2mqtt" && role === "boost_switch" &&
        !/(^|_)(boost|fireplace|kamin|stossluftung)(_|$)/.test(object + "_" + name)) continue;
    if (d === domain && (re.test(object) || re.test(name))) return role;
  }
  if (generic) for (const [d, re, role] of GENERIC_PATTERNS) {
    if (d === domain && (re.test(object) || re.test(name))) return role;
  }
  return null;
}

// ---- Setup: backend, model preset, heaters (installation wizard) ----
//
// New, optional strategy/card keys. A config without any of them behaves exactly as
// before (legacy defaults): discovery over all supported integrations, post-heater
// assumed present unless exchanger.post_heater is false.
//   backend: auto | vallox2mqtt | vallox | device | manual
//   device_id: <device> (required for backend: device, optional filter otherwise)
//   model: generic | valloplus_500_se_r | valloplus_500_se_l | vallox_se | vallox_mv
//   model_name: free text shown next to the unit name (optional)
//   heaters: { pre: true | false | auto, post: none | electric | water | auto }
// Precedence for the drawing: explicit `exchanger:` keys > `heaters` > model preset > defaults.
const BACKENDS = ["auto", "vallox2mqtt", "vallox", "device", "manual"];
const POST_HEATERS = ["auto", "none", "electric", "water"];
const MODEL_PRESETS = {
  generic: { label: "Generic Vallox", short: "", exchanger: {}, heaters: {} },
  // ValloPlus SE 500: the manual lists R (outdoor air intake right) and L (left) variants, an
  // electric pre-heater as standard and a post-heater (electric or hot-water coil) as an option.
  valloplus_500_se_r: { label: "ValloPlus 500 SE R (outdoor air right)", short: "ValloPlus 500 SE R", name: "ValloPlus 500 SE",
    backend: "vallox2mqtt", exchanger: { layout: "outdoor_right", supply_fan: "before_cell" }, heaters: { pre: true, post: "none" } },
  valloplus_500_se_l: { label: "ValloPlus 500 SE L (outdoor air left)", short: "ValloPlus 500 SE L", name: "ValloPlus 500 SE",
    backend: "vallox2mqtt", exchanger: { layout: "standard", supply_fan: "after_cell" }, heaters: { pre: true, post: "none" } },
  vallox_se: { label: "Vallox SE series (RS485: 096/110/121/150/270 SE, Digit SE, ValloPlus 350 SE)", short: "Vallox SE",
    name: "Vallox", backend: "vallox2mqtt", exchanger: {}, heaters: {} },
  vallox_mv: { label: "Vallox MV series (network, official integration)", short: "Vallox MV",
    name: "Vallox", backend: "vallox", exchanger: {}, heaters: {} },
};
const isPlainObject = (v) => !!v && typeof v === "object" && !Array.isArray(v);

// Resolve every setup-dependent value in one place. Pure function of the config.
function resolveSetup(config) {
  config = config || {};
  const preset = MODEL_PRESETS[config.model] || null;
  const heat = isPlainObject(config.heaters) ? config.heaters : {};
  const ex = isPlainObject(config.exchanger) ? config.exchanger : {};
  const pickPost = (v) => POST_HEATERS.includes(v) ? (v === "auto" ? null : v) : undefined;
  let post = pickPost(heat.post);
  if (post === undefined) post = pickPost(preset?.heaters?.post) ?? null;
  let pre = heat.pre === "auto" ? null : typeof heat.pre === "boolean" ? heat.pre : undefined;
  if (pre === undefined) pre = typeof preset?.heaters?.pre === "boolean" ? preset.heaters.pre : null;
  const raw = { ...(preset?.exchanger || {}), ...(post ? { post_heater: post !== "none" } : {}), ...ex };
  const exchanger = graphicExchangerOptions(raw);
  if (typeof ex.post_heater === "boolean") post = ex.post_heater ? (post === "none" ? null : post) : "none";
  const modelLabel = typeof config.model_name === "string" && config.model_name.trim()
    ? config.model_name.trim() : (preset?.short || "");
  return {
    model: preset ? config.model : null, preset, modelLabel, exchanger,
    backend: BACKENDS.includes(config.backend) ? config.backend : "auto",
    heaters: { pre, post },
  };
}
const effectiveExchanger = (config) => resolveSetup(config).exchanger;

// Strict validation for the card (the strategy ignores bad values instead).
function validateSetup(config) {
  if (config.model !== undefined && !MODEL_PRESETS[config.model]) throw new Error("model: " + Object.keys(MODEL_PRESETS).join(" | "));
  if (config.backend !== undefined && !BACKENDS.includes(config.backend)) throw new Error("backend: " + BACKENDS.join(" | "));
  if (config.heaters !== undefined) {
    if (!isPlainObject(config.heaters)) throw new Error("heaters: expected { pre, post }");
    const { pre, post } = config.heaters;
    if (pre !== undefined && typeof pre !== "boolean" && pre !== "auto") throw new Error("heaters.pre: true | false | auto");
    if (post !== undefined && !POST_HEATERS.includes(post)) throw new Error("heaters.post: " + POST_HEATERS.join(" | "));
  }
}

// Hardware the unit does not have: drop the roles so no tile, LED, history line or heater shows.
function pruneHardware(e, setup) {
  const out = { ...e };
  if (setup.heaters.post === "none") { delete out.post_heating; delete out.post_heating_target; }
  if (setup.heaters.pre === false) {
    delete out.front_heating;
    delete out.preheat_setpoint;
    delete out.preheat_setpoint_setting;
  }
  return out;
}

/** Find Vallox units: [{deviceId, platform, name, e: {role: entity_id}, all: []}].
 *  `backend` limits discovery: auto (default) | vallox2mqtt | vallox | device (any integration,
 *  needs `deviceId`) | manual (nothing is discovered). */
function findUnits(hass, backend = "auto", deviceId = null) {
  if (backend === "manual") return [];
  const generic = backend === "device";
  if (generic && !deviceId) return [];
  const units = new Map();
  for (const ent of Object.values(hass.entities || {})) {
    if (generic ? ent.device_id !== deviceId : !(backend === "auto" ? PLATFORMS : [backend]).includes(ent.platform)) continue;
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
    const role = roleOf(ent, st, generic);
    if (role && !unit.e[role]) unit.e[role] = ent.entity_id;
  }
  for (const { e } of units.values()) {
    // Older dashboards expect the number under this role when there is no sensor.
    if (!e.bypass_setpoint && e.bypass_setpoint_setting) e.bypass_setpoint = e.bypass_setpoint_setting;
  }
  return [...units.values()].sort((a, b) =>
    PLATFORMS.indexOf(a.platform) - PLATFORMS.indexOf(b.platform) || a.name.localeCompare(b.name));
}

function pickUnits(hass, config) {
  config = config || {};
  const setup = resolveSetup(config);
  let units = findUnits(hass, setup.backend, config.device_id);
  if (config.device_id) units = units.filter((u) => u.deviceId === config.device_id);
  units = units.map((u, i) => {
    const e = pruneHardware(u.e, setup);
    // The default package controls one unit: attach it only to the first selected unit.
    if (i === 0) for (const [role, id] of Object.entries(PACKAGE_ENTITIES)) if (exists(hass, id)) e[role] = id;
    return { ...u, e };
  });
  if (config.entities) {
    // Manual mapping (or overrides): {outdoor: "sensor.x", climate: "climate.y", ...}
    const base = units[0] || { deviceId: null, platform: "manual", name: "Vallox", e: {}, all: [] };
    const e = { ...base.e };
    if (!units.length) for (const [role, id] of Object.entries(PACKAGE_ENTITIES)) if (exists(hass, id)) e[role] = id;
    for (const [role, id] of Object.entries(config.entities)) {
      if (typeof id === "string" && id) e[role] = id;
      else delete e[role];
    }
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

function unitSetpointCards(hass, e, t, config) {
  const lock = e.advanced_write_lock;
  const isSwitch = lock?.startsWith("switch.") && exists(hass, lock);
  const cards = [];
  const editors = [];
  if (isSwitch) {
    cards.push(tile(hass, lock, t.advanced_write_lock, {
      ...FULL, icon: "mdi:lock-open-check-outline",
      tap_action: { action: "toggle" }, icon_tap_action: { action: "toggle" },
    }));
    cards.push({
      type: "markdown", text_only: true, ...FULL, content: t.advanced_write_hint,
      visibility: [{ condition: "state", entity: lock, state: "off" }],
    });
  }
  for (const role of SETPOINT_ROLES) {
    const hasDistinctSetting = ADVANCED_SETPOINT_ROLES.includes(role) || role === "bypass_setpoint";
    const manualNumber = e[role]?.startsWith("number.");
    const setting = manualNumber && role !== "post_heating_target" ? e[role] : hasDistinctSetting ? e[`${role}_setting`] : null;
    const options = { icon: "mdi:tune", tap_action: { action: "more-info" } };
    if (!isSwitch && (role === "bypass_setpoint" || FAN_BALANCE_ROLES.includes(role))) {
      cards.push(tile(hass, e[role] || setting, t[role], options));
      continue;
    }
    if (!setting?.startsWith("number.") || !exists(hass, setting)) {
      cards.push(tile(hass, e[role], t[role], options));
      continue;
    }

    const inactive = ["unknown", "unavailable"];
    const editable = isSwitch ? [
      ...isOn(lock), { condition: "state", entity: setting, state_not: inactive },
    ] : null;
    const sensor = e[role]?.startsWith("sensor.") && exists(hass, e[role]) ? e[role] : null;
    const readout = sensor || setting;
    const readOnly = sensor ? options : {
      ...options, tap_action: { action: "none" }, icon_tap_action: { action: "none" },
      hold_action: { action: "none" }, double_tap_action: { action: "none" },
    };
    if (editable) {
      cards.push(tile(hass, setting, t[role], {
        ...options, ...FULL, features: [{ type: "numeric-input", style: "slider" }], visibility: editable,
      }));
      editors.push({ role, entity: setting });
      readOnly.visibility = [{
        condition: "or", conditions: [
          { condition: "state", entity: lock, state_not: "on" },
          { condition: "state", entity: setting, state: inactive },
        ],
      }];
    }
    if (!sensor) {
      readOnly.visibility = [
        ...(readOnly.visibility || []), { condition: "state", entity: setting, state_not: inactive },
      ];
    }
    cards.push(tile(hass, readout, t[role], readOnly));
  }
  if (["valloplus_500_se_l", "valloplus_500_se_r"].includes(config.model)) {
    const rows = editors.filter(({ role, entity }) => VALLOPLUS_500_SE_REFERENCES[role] && /^number\.[a-z0-9_]+$/.test(entity));
    if (rows.length) {
      const table = [
        `**${t.slider_reference}**`, "",
        `| | ${t.slider_minimum} | ${t.slider_maximum} | ${t.slider_default} |`,
        "| --- | ---: | ---: | ---: |",
      ].join("\n") + rows.map(({ role, entity }) =>
        `{% if has_value('${entity}') %}\n| ${t[role]} | ${VALLOPLUS_500_SE_REFERENCES[role].join(" | ")} |{% endif %}`).join("");
      const content = [table];
      if (rows.some(({ role }) => FAN_BALANCE_ROLES.includes(role))) content.push("", t.fan_balance_reference);
      if (rows.some(({ role }) => role === "preheat_setpoint" || role === "defrost_setpoint")) content.push("", t.frost_slider_note);
      cards.push({
        type: "markdown", ...FULL, content: content.join("\n"),
        visibility: [...isOn(lock), { condition: "or", conditions: rows.map(({ entity }) =>
          ({ condition: "state", entity, state_not: ["unknown", "unavailable"] })) }],
      });
    }
  }
  return group(isSwitch ? t.editable_unit_setpoints : t.unit_setpoints, "mdi:thermometer-lines", cards);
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

function alarmCards(hass, e, t, setup) {
  return group(t.alarms, "mdi:alert", ALARM_ROLES.flatMap((r) => {
    // With a hot-water post-heater the unit also signals its frost protection on the error relay.
    const name = r === "error_relay" && setup?.heaters.post === "water" ? t.error_relay_water : t[r];
    if (r !== "fault_code") return [tile(hass, e[r], name, { icon: "mdi:alert-circle-outline", color: "red" })];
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
  if (!e.shower_boost?.startsWith("script.") || !exists(hass, e.shower_boost)) return [];
  const cards = showerPresetList(config).map((p) => ({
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
    boost: "Boost", boost_marker: "Boost", fireplace: "Fireplace", heat_action: "Heating", shower_action: "Shower", minutes: "min",
    cancel: "Cancel", ok: "OK",
    boost_start_title: "Start Boost?", boost_start_confirm: "Start",
    boost_start_text: "Fans go to level {level} for {minutes} minutes. The unit can't cancel Boost; stopping later only restores the previous fan level.",
    boost_stop_title: "Stop Boost?", boost_stop_confirm: "Stop",
    boost_stop_text: "This sets the fan back to level {previous}; the unit's own boost timer may keep running.",
    boost_stop_unknown_text: "The previous fan level is unknown, so this won't change anything. The unit's own boost timer may keep running. Set the level with +/−, or wait for the timer.",
    fireplace_start_title: "Start Fireplace?", fireplace_start_confirm: "Start",
    fireplace_start_text: "The extract fan stops for {minutes} minutes. The unit can't cancel Fireplace; stopping later only restores the previous fan level.",
    fireplace_stop_title: "Stop Fireplace?", fireplace_stop_confirm: "Stop",
    fireplace_stop_text: "This sets the fan back to level {previous}; the unit's own fireplace timer may keep running.",
    fireplace_stop_unknown_text: "The previous fan level is unknown, so this won't change anything. The unit's own fireplace timer may keep running. Set the level with +/−, or wait for the timer.",
    boost_stop: "The unit cannot cancel built-in boost. This sets the fan back to the previous level; the boost timer may keep running.",
    boost_stop_unknown: "The unit cannot cancel built-in boost, and the previous fan level is unknown. Set the level with +/−, or wait for the timer.",
    recovery_label: ["Heat", "recovery"], bypass_open: "Bypass open", bypass_closed: "Bypass closed",
    post_heater_missing: "No post-heater is fitted", post_heating_water: "Post-heating (water)",
    alarm_water: "Alarm (also water heater frost protection)" },
  de: { controller: "Digitalregler", exchanger: "Wärmetauscher", power: "Betrieb",
    heating: "Heizbetrieb", filter: "Wartung", alarm: "Alarm", previous: "Vorherige Anzeige",
    next: "Nächste Anzeige", increase: "Lüfterstufe erhöhen", decrease: "Lüfterstufe senken",
    readout: "Anzeige", bypass: "Bypass", filter_f7: "Außenfilter · F7", active: "Aktiv",
    action_error: "Aktion fehlgeschlagen", core_fan: "Lüfterleistung", defrost: "Abtauung",
    boost: "Boost", boost_marker: "Stoßlüftung", fireplace: "Kamin", heat_action: "Heizen", shower_action: "Duschen", minutes: "Min",
    cancel: "Abbrechen", ok: "OK",
    boost_start_title: "Boost starten?", boost_start_confirm: "Starten",
    boost_start_text: "Die Lüfter gehen für {minutes} Minuten auf Stufe {level}. Das Gerät kann den Boost nicht abbrechen; ein späteres Stoppen setzt nur die vorherige Lüfterstufe zurück.",
    boost_stop_title: "Boost stoppen?", boost_stop_confirm: "Stoppen",
    boost_stop_text: "Die Lüfterstufe wird auf Stufe {previous} zurückgesetzt; der Boost-Timer des Geräts kann weiterlaufen.",
    boost_stop_unknown_text: "Die vorherige Lüfterstufe ist unbekannt, daher ändert sich nichts. Der Boost-Timer des Geräts kann weiterlaufen. Stufe mit +/− setzen oder auf den Timer warten.",
    fireplace_start_title: "Kamin starten?", fireplace_start_confirm: "Starten",
    fireplace_start_text: "Der Abluftventilator bleibt für {minutes} Minuten stehen. Das Gerät kann den Kaminbetrieb nicht abbrechen; ein späteres Stoppen setzt nur die vorherige Lüfterstufe zurück.",
    fireplace_stop_title: "Kamin stoppen?", fireplace_stop_confirm: "Stoppen",
    fireplace_stop_text: "Die Lüfterstufe wird auf Stufe {previous} zurückgesetzt; der Kamin-Timer des Geräts kann weiterlaufen.",
    fireplace_stop_unknown_text: "Die vorherige Lüfterstufe ist unbekannt, daher ändert sich nichts. Der Kamin-Timer des Geräts kann weiterlaufen. Stufe mit +/− setzen oder auf den Timer warten.",
    boost_stop: "Das Gerät kann den eingebauten Boost nicht abbrechen. Die Lüfterstufe wird auf den vorherigen Wert zurückgesetzt; der Boost-Timer kann weiterlaufen.",
    boost_stop_unknown: "Das Gerät kann den eingebauten Boost nicht abbrechen, und die vorherige Lüfterstufe ist unbekannt. Stufe mit +/− setzen oder auf den Timer warten.",
    recovery_label: ["Wärmerück-", "gewinnung"], bypass_open: "Bypass offen", bypass_closed: "Bypass geschlossen",
    post_heater_missing: "Kein Nachheizregister eingebaut", post_heating_water: "Nachheizung (Wasser)",
    alarm_water: "Alarm (auch Frostschutz Wasserregister)" },
};
const escapeGraphic = (value) => String(value).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const graphicNumber = (value) => value !== null && value !== undefined && String(value).trim() !== ""
  && Number.isFinite(Number(value)) ? Number(value) : null;
const CELL_STATE_ROLES = { cell_freeze_alarm: ["defrosting"], summer_mode: ["bypass"] };
const graphicAvailable = (state) => !!state && !["unknown", "unavailable"].includes(state.state);

function graphicModel(hass, config = {}, readout = 0) {
  const unit = pickUnits(hass, config)[0] || { name: config.name || "Vallox", e: {} };
  const e = Object.fromEntries(Object.entries(unit.e).filter(([, id]) => exists(hass, id)));
  // The core Vallox integration has no defrost/bypass flags, but its cell state reports both.
  const derived = {};
  for (const [role, states] of Object.entries(CELL_STATE_ROLES)) if (!e[role] && e.cell_state) { e[role] = e.cell_state; derived[role] = states; }
  const state = (r) => hass.states[e[r]];
  const value = (r) => !graphicAvailable(state(r)) ? null
    : derived[r] ? (derived[r].includes(String(state(r).state).toLowerCase().replace(/[\s-]+/g, "_")) ? "on" : "off") : state(r).state;
  const number = (r) => graphicNumber(value(r));
  const on = (r) => value(r) === "on";
  const flag = (r) => value(r) === null ? null : on(r);
  const anyFlag = (roles) => roles.some(on) ? true : roles.some((r) => e[r] && value(r) === null) ? null : false;
  const a = state("climate")?.attributes || {};
  const t = texts(hass);
  const lang = t === TEXT.de ? "de" : "en";
  const g = GRAPHIC_TEXT[lang];
  let max = Math.max(1, Math.min(8, Math.floor(number("maximum_fan_speed_setting") ?? number("maximum_fan_speed") ?? 8)));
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
  const preset = showerPresetList(config)[0];
  const boost = on("boost_switch") || number("boost_remaining") > 0;
  const usableClimate = graphicAvailable(state("climate"));
  const animation = config.animation === "on" || config.animation === "off" ? config.animation : "auto";
  const reduceMotion = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const heatingSlot = graphicHeatingSlot(config, e, hass);
  const setup = resolveSetup(config);
  const switchKind = boostSwitchKind(value("switch_type"));
  const boostMinutes = BUILTIN_SWITCH_MINUTES[switchKind] ?? BUILTIN_SWITCH_MINUTES.boost;
  const boostLevel = switchKind === "fireplace" ? null : max;
  const boostRemaining = boost && number("boost_remaining") != null && number("boost_remaining") > 0
    ? Math.round(number("boost_remaining")) : null;
  const showerRemaining = timerRemainingMinutes(state("shower_timer"));
  const shower = on("shower_active") || value("shower_timer") === "active";
  const showerEndpoint = shower ? e.shower_cancel : e.shower_boost;
  const showerTarget = showerEndpoint?.startsWith("script.") && graphicAvailable(hass.states[showerEndpoint])
    ? showerEndpoint : null;
  // Heat-exchanger defrost (manual §2.12) stops the supply fan. The motor_in sensor does not
  // follow it on every firmware, so the defrost flag takes precedence for the supply side.
  const defrost = on("cell_freeze_alarm");
  const supplyPausedByDefrost = defrost && setup.exchanger.defrost_stops_supply_fan !== false;
  return { unit, e, t, g, config, setup, defrost, supplyPausedByDefrost, waterHeater: setup.heaters.post === "water" && setup.exchanger.post_heater, value, number, on, flag, anyFlag, formatted, max, modes, level, power, alarm, efficiency,
    readouts, selected, preset, heatingSlot, boost, switchKind, boostMinutes, boostLevel, boostRemaining, showerRemaining, hass, animation,
    animate: animation === "on" || (animation === "auto" && !reduceMotion),
    heating: value("climate") === "heat",
    shower, showerTarget,
    fanPercentage: graphicAvailable(state("fan")) && graphicNumber(state("fan")?.attributes?.percentage) !== null
      ? `${graphicNumber(state("fan").attributes.percentage)} %` : null,
    canFan: usableClimate && level !== null && modes.length > 0,
    canHeat: usableClimate && ["heat", "fan_only"].includes(value("climate"))
      && ["heat", "fan_only"].every((v) => a.hvac_modes?.includes(v)),
    running: (r) => !(r === "motor_in" && supplyPausedByDefrost)
      && power === true && (e[r] ? on(r) : (level > 0 || value("fan") === "on")),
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
  .action-name { font-size:17px; font-weight:600; }
  .action-detail { font-size:15px; }
  .strip { fill:var(--line); opacity:.35; } .lcd { fill:var(--line); fill-opacity:.22; stroke:var(--line); }
  .big { font-size:64px; font-weight:600; letter-spacing:-3px; }
  .big.named { font-size:44px; letter-spacing:-1px; }
  .boost-marker { font-size:22px; font-weight:600; letter-spacing:0; fill:var(--muted); }
  .title { font-size:24px; font-weight:600; } .value { font-size:28px; font-weight:600; }
  .control-symbol { stroke:currentColor; stroke-width:4; stroke-linecap:round; fill:none; pointer-events:none; }
  .direction { stroke:currentColor; stroke-width:2; fill:none; }
  .led { fill:var(--line); stroke:var(--muted); } .lit { fill:var(--active); stroke:var(--active); }
  .drop { fill:var(--cold); stroke:none; }
  .led.lit.info { fill:var(--info-color,#2196f3); stroke:var(--info-color,#2196f3); }
  .warning { fill:var(--error-color,#db625a); } .button { cursor:pointer; }
  [role=button]:focus .button { stroke:var(--primary-color,#369ac7); stroke-width:3; }
  [aria-disabled=true] { cursor:default; } [aria-disabled=true]:not([aria-pressed=true]) { opacity:.65; }
  [role=button] text { pointer-events:none; }
  .pipe { fill:none; stroke-width:13; stroke-linecap:round; stroke-linejoin:round; opacity:.18; }
  .flow { fill:none; stroke-width:3; stroke-dasharray:5 13; stroke-linecap:round; stroke-dashoffset:0;
    animation:flow var(--speed) linear infinite; }
  .cold { stroke:var(--cold); } .warm { stroke:var(--warm); }
  .stopped { animation:none!important; opacity:.28; }
  .defrost-label { fill:var(--info-color,#2196f3); font-size:16px; font-weight:600; } .static-cue { animation:none!important; }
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
      : String(glyph).split("\n").map((line, i, lines) => svgText(x + w / 2,
        y + h / 2 + (lines.length === 1 ? 7 : (i ? 12 : -8)), line, lines.length === 1 ? "action-name" : (i ? "action-detail" : "action-name"), "middle")).join("")}</g>`;
}
function graphicSvg(title, content, duration, height = 500) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 ${height}" role="group"
    aria-label="${escapeGraphic(title)}" style="--speed:${duration}"><title>${escapeGraphic(title)}</title>${content}</svg>`;
}
function renderControllerSvg(m) {
  const { e, t, g } = m;
  const leds = [
    [m.power !== null || e.status || e.climate || e.fan, g.power, m.power],
    [e.post_heating && effectiveExchanger(m.config).post_heater, t.post_heating, m.flag("post_heating"), "", m.waterHeater ? g.post_heating_water : undefined],
    [e.front_heating, t.front_heating, m.flag("front_heating")],
    // Heat-exchanger defrost is a protection mode: same LED style, neutral light-blue, never an alarm.
    [e.cell_freeze_alarm, g.defrost, m.flag("cell_freeze_alarm"), "info"],
    [e.summer_mode, t.summer_mode, m.flag("summer_mode")],
    [e.service_needed || e.filter_warning, g.filter, m.anyFlag(["service_needed", "filter_warning"])],
    [m.config.show?.alarms !== false && ALARM_ROLES.some((r) => e[r]), g.alarm,
      m.alarm ? true : ALARM_ROLES.some((r) => e[r] && m.value(r) === null) ? null : false, "", m.waterHeater ? g.alarm_water : undefined],
    [e.co2, t.co2, m.number("co2") !== null ? true : null],
    [e.humidity || e.humidity_2, t.humidity, m.number("humidity") !== null || m.number("humidity_2") !== null ? true : null],
  ].filter(([present]) => present);
  const actions = [];
  if (e.boost_switch) {
    const cap = graphicTimedLabel(m.switchKind === "fireplace" ? g.fireplace : g.boost, g.minutes, {
      level: m.boostLevel, minutes: m.boostMinutes,
      remaining: m.boost && m.config.show?.boost_remaining !== false ? m.boostRemaining : null,
    });
    const title = m.boost ? ( /* previous level is resolved on click */ g.boost_stop) : cap.aria;
    actions.push([cap.aria, "boost", !graphicAvailable(m.hass?.states[e.boost_switch]), m.boost, title, cap.glyph]);
  }
  const heatingSlot = m.heatingSlot;
  const addShowerButton = (p, action) => {
    const cap = graphicTimedLabel(g.shower_action, g.minutes, {
      level: p.level, minutes: p.minutes, remaining: m.shower ? m.showerRemaining : null,
    });
    actions.push([cap.aria, action, !m.showerTarget, m.shower, cap.aria, cap.glyph]);
  };
  if (heatingSlot?.type === "heat" && m.canHeat) {
    actions.push([g.heat_action, "heat", false, m.heating, "", g.heat_action]);
  } else if (heatingSlot?.type === "shower") {
    addShowerButton(heatingSlot.preset, "shower_slot");
  }
  if (e.shower_boost && m.preset && m.config.show?.shower_boost !== false &&
      !(heatingSlot?.type === "shower" && heatingSlot.preset.level === m.preset.level &&
        heatingSlot.preset.minutes === m.preset.minutes)) {
    addShowerButton(m.preset, "shower");
  }
  const displayY = 106 + Math.ceil(leds.length / 3) * 34;
  const actionsY = displayY + 180 + 16;
  // A unit without boost, heating or shower control has no button row: no empty strip under the display.
  const height = actions.length ? actionsY + 82 + 48 : displayY + 180 + 48;
  let content = `<rect class="body" x="24" y="24" width="552" height="${height - 48}" rx="24"/>
    <path class="strip" d="M52 24H548Q576 24 576 52V88H24V52Q24 24 52 24Z"/>`
    + svgText(48, 63, m.unit.name, "title");
  content += leds.map(([, label, active, tone, title], i) => {
    const x = 56 + (i % 3) * 168, y = 116 + Math.floor(i / 3) * 34;
    return `<circle cx="${x}" cy="${y - 6}" r="6" class="led ${active ? "lit" + (tone ? " " + tone : "") : ""}"><title>${escapeGraphic(title || label)}</title></circle>`
      + svgText(x + 14, y, active === null ? `${label} —` : label, "muted");
  }).join("");
  content += `<g transform="translate(0 ${displayY - 174})"><rect class="lcd" x="48" y="174" width="504" height="180" rx="18"/>`
    + svgText(72, 202, e.climate ? t.fan_speed : g.core_fan, "muted")
    + graphicFanLevelMarkup(m, 300, 267, "big", "middle");
  const readout = m.readouts[m.selected];
  if (readout) content += svgText(72, 310, readout[0], "muted") + svgText(72, 338, readout[1], "value" + (readout[2] ? " " + readout[2] : ""));
  if (m.readouts.length > 1) content += graphicButton(400, 286, 60, 60, g.previous, "previous", false, "▲")
    + graphicButton(472, 286, 60, 60, g.next, "next", false, "▼");
  if (m.canFan) content += graphicButton(72, 210, 76, 66, g.decrease, "decrease", !m.modes.some((v) => Number(v) < m.level), "−")
    + graphicButton(452, 210, 76, 66, g.increase, "increase", !m.modes.some((v) => Number(v) > m.level), "+");
  content += '</g>';
  content += '<g class="actions">' + actions.map(([label, action, disabled, pressed, title, glyph]) =>
    graphicButton(48 + actions.findIndex((item) => item[1] === action) * 172, actionsY, 160, 82, label, action, disabled, glyph ?? label, pressed, title)).join("") + '</g>';
  return graphicSvg(g.controller, content, m.duration, height);
}

const EXCHANGER_LAYOUTS = ["standard", "outdoor_right"];
const EXCHANGER_SUPPLY_FANS = ["after_cell", "before_cell"];
// Normalise the optional `exchanger:` block. Strict mode (the card) throws on a
// bad value; the strategy keeps only valid values so a typo cannot break a dashboard.
function graphicExchangerOptions(raw, strict = false) {
  const out = { layout: "standard", supply_fan: "after_cell", post_heater: true, defrost_stops_supply_fan: true };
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
  if (raw.defrost_stops_supply_fan !== undefined) {
    // The card editor's select stores "yes" / "no"; the wizard stores only the false opt-out.
    const v = { yes: true, no: false }[raw.defrost_stops_supply_fan] ?? raw.defrost_stops_supply_fan;
    if (typeof v === "boolean") out.defrost_stops_supply_fan = v;
    else if (strict) throw new Error("exchanger.defrost_stops_supply_fan: true | false");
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
  const seen = new Set();
  return presets.filter((p) => {
    if (!validShowerPreset(p)) return false;
    const key = `${p.minutes}:${p.level}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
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
  if (effectiveExchanger(config).post_heater) return { type: "heat" };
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
  const opts = effectiveExchanger(m.config), alt = opts.layout === "outdoor_right";
  const fanBefore = alt && opts.supply_fan === "before_cell";
  const cell = "M300 288L400 372V456L300 540L200 456V372Z";
  let content = svgText(32, 38, g.exchanger, "title") + svgText(32, 66, m.unit.name + (m.setup.modelLabel ? " · " + m.setup.modelLabel : ""), "muted")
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
  const fan = (role, x, y, streamName) => {
    const paused = role === "motor_in" && m.supplyPausedByDefrost;
    if (!e[role] && !paused) return "";
    const label = paused ? '<g data-defrost-label="supply">' + svgText(-40, 6, g.defrost, "defrost-label", "end") + '</g>' : "";
    if (!e[role]) return '<g transform="translate(' + x + ' ' + y + ')">' + label + '</g>';
    return '<g data-fan="' + role + '" data-on-stream="' + streamName + '"' + (paused ? ' data-defrost-paused="supply"' : '') + ' transform="translate(' + x + ' ' + y + ')"><circle class="body" r="32" fill="var(--surface)"/>'
    + '<g data-motor="' + role + '" class="' + (m.running(role) ? (m.animate ? "spin" : "") : "stopped") + '"><path fill="var(--muted)" d="M0 0C-24-28 22-30 4-4C40-9 24 30 2 5C-10 40-38 6-5 0Z"/></g><circle r="4" fill="var(--surface)"/></g>'
    + (label ? '<g transform="translate(' + x + ' ' + y + ')">' + label + '</g>' : "");
  };
  content += (alt ? fan("motor_in",...(fanBefore ? [520,414] : [250,250]),"supply") + fan("motor_out",80,414,"extract")
    : fan("motor_in",480,390,"supply") + fan("motor_out",110,498,"extract"))
    + '<path class="cell-outline" d="' + cell + '"/>';
  const heater = (role, x, y) => !e[role] ? "" : '<g data-on-stream="supply"><title>' + escapeGraphic(t[role]) + '</title><path data-heater="' + role + '" class="heater ' + (m.on(role) ? 'hot' : '') + '" d="M' + (x-24) + ' ' + y + 'l8 -12 8 24 8 -24 8 24 8 -24 8 12"/></g>';
  // A hot-water coil gets a small water drop above the coil symbol; electric and unknown types do not.
  const drop = (x, y) => '<path class="drop" d="M' + x + ' ' + (y-34) + 'q7 9 0 15q-7 -6 0 -15z"/>';
  const postHeater = (x, y) => !opts.post_heater ? "" : heater("post_heating", x, y) + (m.waterHeater && e.post_heating ? drop(x, y) : "");
  content += alt ? heater("front_heating",520,472) + postHeater(250,300)
    : heater("front_heating",210,284) + postHeater(480,280);
  if (!bypass && (e.efficiency || [e.outdoor,e.extract,e.exhaust].every(Boolean))) content += '<g aria-label="' + escapeGraphic(t.efficiency) + '"><rect class="cell" x="244" y="552" width="112" height="54" rx="10"/>'
    + g.recovery_label.map((label,i) => svgText(234,572+i*22,label,"recovery-label","end")).join("")
    + svgText(300,587,m.efficiency === null ? "—" : Math.round(m.efficiency)+" %","value","middle") + '</g>';
  if (e.summer_mode) content += '<g data-bypass="' + (bypass ? 'open' : 'closed') + '"><circle class="led" cx="410" cy="574" r="5"/><path class="heater ' + (bypass ? 'hot' : '') + '" d="' + (bypass ? 'M410 574l22 -20' : 'M410 574h28') + '"/></g>'
    + svgText(bypass ? 300 : 456,608,m.value("summer_mode") === null ? g.bypass + " —" : bypass ? g.bypass_open : g.bypass_closed,"muted","middle");
  if (m.config.show_status !== false) {
    if (e.climate || e.fan_speed || e.fan) content += '<g aria-label="' + escapeGraphic(t.fan_speed) + '">' + graphicFanLevelMarkup(m, 32, 655, "muted", "start") + '</g>';
    if (m.boost && m.config.show?.boost_remaining !== false) content += svgText(568,655,graphicTimedLabel(m.switchKind === "fireplace" ? g.fireplace : g.boost, t.minutes, { level: m.boostLevel, minutes: m.boostMinutes, remaining: m.boostRemaining }).aria,"muted","end");
  }
  if (m.alarm && m.config.show?.alarms !== false) content += '<circle class="warning" cx="546" cy="218" r="7"><title>' + escapeGraphic(g.alarm) + '</title></circle>';
  return graphicSvg(g.exchanger, content, m.duration, m.config.show_status !== false ? 676 : 650);
}

class ValloxGraphicCard extends HTMLElement {
  static getStubConfig() { return { view: "controller" }; }
  static getConfigForm(hass) { return valloxCardForm(hass); }
  setConfig(config) {
    if (!config || (config.view && !["controller", "exchanger"].includes(config.view))) throw new Error("view: controller | exchanger");
    if (config.exchanger !== undefined) graphicExchangerOptions(config.exchanger, true);
    validateSetup(config);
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
  _model() { return graphicModel(this._hass, this._config, this._readout); }
  _watchMotion() {
    if (this._mq || typeof matchMedia !== "function") return;
    this._mq = matchMedia("(prefers-reduced-motion: reduce)");
    this._onMotion = () => { this._signature = null; if (this._hass) this.hass = this._hass; };
    if (this._mq.addEventListener) this._mq.addEventListener("change", this._onMotion);
    else this._mq.addListener(this._onMotion);
  }
  _render(m = this._model()) {
    if (typeof this.setAttribute === "function") this.setAttribute("data-animation", m.animation);
    if (this.style && typeof this.style.setProperty === "function") this.style.setProperty("--speed", m.duration);
    const focused = this.shadowRoot.activeElement?.getAttribute("data-action");
    this.shadowRoot.innerHTML = `<style>${GRAPHIC_CSS}</style><ha-card>${
      this._config.view === "controller" ? renderControllerSvg(m) : renderExchangerSvg(m)
    }<div class="error" role="status">${this._error ? escapeGraphic(m.g.action_error) : ""}</div></ha-card>`;
    if (focused) this.shadowRoot.querySelector(`[data-action="${focused}"]`)?.focus();
    this._syncScheme();
  }
  connectedCallback() {
    this._watchMotion();
    if (this._hass && this._config) {
      this._signature = null;
      this.hass = this._hass;
    } else this._syncScheme();
  }
  disconnectedCallback() {
    if (activeFallbackDialog?.host === this) activeFallbackDialog.dismiss();
    if (!this._mq) return;
    if (this._mq.removeEventListener) this._mq.removeEventListener("change", this._onMotion);
    else this._mq.removeListener(this._onMotion);
    this._mq = this._onMotion = null;
  }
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
    if (action === "boost" && e.boost_switch && graphicAvailable(this._hass.states[e.boost_switch])) {
      if (this._boostConfirming) return;
      const starting = !m.boost;
      const remembered = this._boostPrevLevel?.entity === e.boost_switch
        ? this._boostPrevLevel.level : readBoostPrevLevel(e.boost_switch);
      const prev = starting ? null : m.canFan && m.modes.includes(remembered) ? remembered : null;
      this._boostConfirming = true;
      let confirmed = false;
      try {
        confirmed = await showBoostConfirmDialog(this, boostConfirmCopy(m, { starting, prevLevel: starting ? null : prev }));
      } catch {
        this._error = true;
        this._render();
      } finally { this._boostConfirming = false; }
      if (!confirmed || this.isConnected === false || this._config !== m.config) return;
      const current = this._model();
      if (current.e.boost_switch !== e.boost_switch || current.e.climate !== e.climate ||
          current.boost !== m.boost || current.switchKind !== m.switchKind ||
          current.boostLevel !== m.boostLevel ||
          !graphicAvailable(this._hass.states[e.boost_switch])) return;
      if (starting) {
        const level = Number.isInteger(current.level) && current.level >= 1 && current.level <= 8
          ? String(current.level) : null;
        this._boostPrevLevel = { entity: e.boost_switch, level };
        writeBoostPrevLevel(e.boost_switch, level);
        call = ["switch", "turn_on", { entity_id: e.boost_switch }];
      } else if (current.canFan && current.modes.includes(prev)) {
        call = ["climate", "set_fan_mode", { entity_id: e.climate, fan_mode: prev }];
      }
    }
    if (action === "heat" && m.canHeat && m.heatingSlot?.type === "heat") call = ["climate", "set_hvac_mode",
      { entity_id: e.climate, hvac_mode: m.value("climate") === "heat" ? "fan_only" : "heat" }];
    const showerPreset = action === "shower_slot" && m.heatingSlot?.type === "shower" ? m.heatingSlot.preset
      : action === "shower" && m.config.show?.shower_boost !== false ? m.preset : null;
    if (m.showerTarget && showerPreset) {
      const { level, minutes } = showerPreset;
      call = ["script", m.showerTarget.split(".")[1], m.shower ? {} : { level, minutes }];
    }
    if (call) {
      try { await this._hass.callService(...call); this._error = false; }
      catch { this._error = true; }
      this._render();
    }
  }
}

// Setup keys the graphic cards need to resolve the same model, heaters and backend as the strategy.
// Only valid values are passed, and nothing is added for a legacy config.
function setupPassThrough(config) {
  const out = {};
  if (MODEL_PRESETS[config.model]) out.model = config.model;
  if (typeof config.model_name === "string" && config.model_name.trim()) out.model_name = config.model_name;
  if (isPlainObject(config.heaters)) {
    const h = {};
    if (typeof config.heaters.pre === "boolean" || config.heaters.pre === "auto") h.pre = config.heaters.pre;
    if (POST_HEATERS.includes(config.heaters.post)) h.post = config.heaters.post;
    if (Object.keys(h).length) out.heaters = h;
  }
  if (BACKENDS.includes(config.backend) && config.backend !== "auto") out.backend = config.backend;
  return out;
}

function graphicOverview(hass, u, t, config) {
  // Start from the established groups, removing only the duplicates below.
  const base = BUILDERS.overview(hass, u, t, { ...config, style: "tiles" });
  const show = config.show || {};
  const controller = show.controller !== false, exchanger = show.exchanger !== false;
  if (!controller && !exchanger) return base;
  const duplicate = ["outdoor", "supply", "extract", "exhaust", "efficiency",
    ...(controller ? ["climate", "fan_speed", "boost_switch", "boost_remaining"] : []),
    ...(exchanger ? ["motor_in", "motor_out", "front_heating", "post_heating", "summer_mode"] : []),
  ];
  const ids = new Set(duplicate.map((r) => u.e[r]).filter(Boolean));
  let cards = base.cards.filter((c) => !(c.type === "tile" && c.entity && ids.has(c.entity)) &&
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
    ...setupPassThrough(config),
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
      show.fan_schedule !== false && hass.config?.components?.includes("schedule") &&
        fanScheduleLevels(hass, e.climate).length ? {
          type: "custom:vallox-fan-schedule-card", entity: e.climate, ...FULL,
        } : null,
      flow ? temperatureFlow(hass, e, t) : null,
      ...(show.shower_boost !== false ? showerCards(hass, e, t, config) : []),
      ...(show.auto_humidity !== false ? humidityCards(hass, e, t) : []),
      ...protectionCards(hass, e, t),
      ...(show.alarms !== false ? alarmCards(hass, e, t, resolveSetup(config)) : []),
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
      ...(show.unit_setpoints !== false ? unitSetpointCards(hass, e, t, config) : []),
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

const FAN_SCHEDULE_DAYS = [
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
];
const FAN_SCHEDULE_LEVEL = "vallox_fan_speed";
const FAN_SCHEDULE_MARKER = "Managed by Vallox Dashboard. Applies the weekly fan schedule.";

function fanScheduleLevels(hass, entity) {
  const modes = hass.states[entity]?.attributes?.fan_modes;
  return Array.isArray(modes) ? modes.filter((mode) => typeof mode === "string" && /^[1-8]$/.test(mode)) : [];
}

function fanScheduleTime(value) {
  if (value === "23:59:59.999999" || value === "24:00:00") return "24:00";
  return String(value || "").replace(/^(\d\d:\d\d):00$/, "$1");
}

function validateFanScheduleBlocks(blocks, levels) {
  const ordered = blocks.map(({ from, to, data }) => ({ from: fanScheduleTime(from), to: fanScheduleTime(to), data }));
  const time = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
  if (ordered.some(({ from, to }) => !time.test(from) || !(time.test(to) || to === "24:00") || from >= to)) {
    throw new Error("Enter a start and end in HH:MM, with the end after the start. Use 24:00 for midnight.");
  }
  if (ordered.some(({ data }) => !levels.includes(String(data?.[FAN_SCHEDULE_LEVEL])))) {
    throw new Error("Select an available fan speed for every block.");
  }
  ordered.sort((a, b) => a.from.localeCompare(b.from));
  if (ordered.some((block, index) => index > 0 && block.from < ordered[index - 1].to)) {
    throw new Error("Time blocks on the same day cannot overlap.");
  }
  return ordered.map(({ from, to, data }) => ({ from: `${from}:00`, to: `${to}:00`, data }));
}

function nextFanScheduleBlock(schedule, date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone, weekday: "long", hourCycle: "h23", hour: "2-digit", minute: "2-digit",
  }).formatToParts(date);
  const part = (type) => parts.find((p) => p.type === type).value;
  const firstDay = FAN_SCHEDULE_DAYS.indexOf(part("weekday").toLowerCase());
  const time = `${part("hour")}:${part("minute")}`;
  for (let offset = 0; offset <= 7; offset++) {
    const day = (firstDay + offset) % 7;
    const block = (schedule[FAN_SCHEDULE_DAYS[day]] || []).filter(({ from, data }) =>
      /^[1-8]$/.test(String(data?.[FAN_SCHEDULE_LEVEL])) && (offset > 0 || fanScheduleTime(from) >= time)
    ).sort((a, b) => a.from.localeCompare(b.from))[0];
    if (block) return { day, time: fanScheduleTime(block.from), level: block.data[FAN_SCHEDULE_LEVEL],
      atNextEvent: offset === 0 && fanScheduleTime(block.from) === time };
  }
  return null;
}

function fanScheduleWeekday(day, locale) {
  // January 5, 2026 was a Monday. The date is only used to localize weekday labels.
  return new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" })
    .format(new Date(Date.UTC(2026, 0, 5 + day)));
}

function fanScheduleAutomation(climate, schedule, alias) {
  const speed = `state_attr('${schedule}', '${FAN_SCHEDULE_LEVEL}') | string`;
  const current = `state_attr('${climate}', 'fan_mode')`;
  return {
    alias,
    description: FAN_SCHEDULE_MARKER,
    mode: "single",
    triggers: [
      { platform: "state", entity_id: schedule, attribute: "next_event" },
      { platform: "state", entity_id: schedule, attribute: FAN_SCHEDULE_LEVEL },
      { platform: "homeassistant", event: "start" },
      { platform: "state", entity_id: climate, from: ["unknown", "unavailable", "off"] },
    ],
    conditions: [
      { condition: "state", entity_id: schedule, state: "on" },
      { condition: "template", value_template:
        `{{ states('${climate}') not in ['unknown', 'unavailable', 'off'] and ${speed} in ['1','2','3','4','5','6','7','8'] and ${speed} in (state_attr('${climate}', 'fan_modes') or []) and ${speed} != ${current} }}` },
    ],
    actions: [{
      action: "climate.set_fan_mode", target: { entity_id: climate }, data: { fan_mode: `{{ ${speed} }}` },
    }],
  };
}

class ValloxFanScheduleCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._day = "monday";
    this._blocks = [];
    this._profiles = [];
    this._draftName = "";
    this._loaded = false;
    const root = this.shadowRoot;
    root.addEventListener("click", (event) => {
      if (this._busy) return;
      const button = event.target.closest("button");
      if (!button || button.disabled) return;
      const { action, index } = button.dataset;
      if (action === "day" && this._day !== button.value && this._canDiscard()) {
        this._day = button.value;
        this._resetBlocks();
        this._render();
        root.querySelector('[aria-pressed="true"]')?.focus();
      }
      if (action === "create" && this._canDiscard()) this._run(() => this._create());
      if (action === "activate") this._run(() => this._activate());
      if (action === "delete" && window.confirm(`Delete “${this._profileName(this._schedule)}” and its saved time blocks?`)) {
        this._run(() => this._delete());
      }
      if (action === "refresh" && this._canDiscard()) this._run(() => this._load());
      if (action === "save") this._run(() => this._save());
      if (action === "preset" || action === "target") {
        const targets = root.querySelectorAll('[data-action="target"]:enabled');
        for (const target of targets) {
          if (action === "target" && target !== button) continue;
          const weekday = FAN_SCHEDULE_DAYS.indexOf(target.value) < 5;
          const selected = action === "target" ? target.getAttribute("aria-pressed") !== "true"
            : weekday === (button.value === "weekdays");
          target.setAttribute("aria-pressed", String(selected));
        }
        this._updatePreview();
      }
      if (action === "copy") {
        const days = this._copyTargets();
        if (days.length && window.confirm(root.querySelector(".copy-preview").textContent)) {
          this._run(() => this._save(days));
        }
      }
      if (action === "toggle") this._run(() => this._toggle());
      if (action === "add") {
        this._blocks.push({ from: "", to: "", data: { [FAN_SCHEDULE_LEVEL]: "" } });
        this._render();
        root.querySelector(`input[data-index="${this._blocks.length - 1}"]`)?.focus();
      }
      if (action === "remove") {
        this._blocks.splice(Number(index), 1);
        this._render();
        root.querySelector('[data-action="add"]')?.focus();
      }
    });
    root.addEventListener("input", (event) => {
      const node = event.target;
      const { index, field } = node.dataset;
      if (field === "name") {
        this._draftName = node.value;
      } else if (field === "profile") {
        if (!this._canDiscard()) {
          node.value = this._schedule?.id || "";
          return;
        }
        this._select(node.value);
        this._render();
        root.querySelector(`[data-field="${field}"]`)?.focus();
      } else if (field === "speed") {
        this._blocks[index].data[FAN_SCHEDULE_LEVEL] = node.value;
      } else if (field) {
        this._blocks[index][field] = node.value;
      }
      this._updatePreview();
    });
  }

  setConfig(config) {
    if (!/^climate\.[a-z0-9_]+$/.test(config.entity)) throw new Error("A climate entity is required.");
    this._entity = config.entity;
    this._id = `vallox_weekly_${config.entity.split(".")[1]}`;
    this._name = `Vallox weekly ${config.entity.split(".")[1].replace(/_/g, " ")}`;
    this._prefix = `Vallox weekly (${this._entity}) · `;
    this._path = `config/automation/config/${this._id}`;
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._entity) return;
    if (!this._loaded && !this._busy) void this._run(() => this._load());
    this._status();
  }

  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }

  async _run(work) {
    if (this._busy) return;
    this._busy = true;
    this._error = "";
    this._render();
    try { await work(); }
    catch (error) { this._error = error?.message || String(error); }
    finally {
      this._busy = false;
      this._loaded = true;
      this._render();
    }
  }

  async _findSchedule() {
    const schedules = await this._hass.callWS({ type: "schedule/list" });
    return schedules.find((schedule) => schedule.id === this._schedule?.id && this._ownsProfile(schedule));
  }

  _ownsProfile(schedule) {
    return schedule.name.startsWith(this._prefix) || (schedule.id === this._id && schedule.name === this._name);
  }

  _profileName(profile) {
    return profile.id === this._id ? "Weekly schedule" : profile.name.slice(this._prefix.length);
  }

  _select(id) {
    this._schedule = this._profiles.find((profile) => profile.id === id);
    this._resetBlocks();
  }

  async _load(preferred = this._schedule?.id) {
    if (!this._hass.user?.is_admin) return;
    const [schedules, entries] = await Promise.all([
      this._hass.callWS({ type: "schedule/list" }),
      this._hass.callWS({ type: "config/entity_registry/list" }),
    ]);
    const scheduleEntities = new Map(entries.filter((entry) => entry.platform === "schedule")
      .map((entry) => [entry.unique_id, entry.entity_id]));
    this._profiles = schedules.filter((schedule) => this._ownsProfile(schedule))
      .map((schedule) => ({ ...schedule, entity: scheduleEntities.get(schedule.id) }))
      .sort((a, b) => this._profileName(a).localeCompare(this._profileName(b)));
    this._automationEntity = entries.find((entry) => entry.platform === "automation" && entry.unique_id === this._id)?.entity_id;
    const automation = this._automationEntity ? await this._readAutomation() : null;
    this._active = this._profiles.find((schedule) => schedule.entity && schedule.entity === automation?.conditions?.[0]?.entity_id);
    const selection = this._profiles.find((profile) => profile.id === preferred) || this._active || this._profiles[0];
    this._select(selection?.id);
  }

  async _readAutomation() {
    const config = await this._hass.callApi("GET", this._path).catch((error) => {
      if (error?.status !== 404) throw error;
      return null;
    });
    if (config && (config.description !== FAN_SCHEDULE_MARKER ||
        config.actions?.[0]?.target?.entity_id !== this._entity)) {
      throw new Error("An unrelated automation already uses this ID.");
    }
    return config;
  }

  _resetBlocks() {
    this._blocks = (this._schedule?.[this._day] || []).map(({ from, to, data }) =>
      ({ from: fanScheduleTime(from), to: fanScheduleTime(to), data: { ...data } }));
  }

  _dirty() {
    const saved = this._schedule?.[this._day] || [];
    return saved.length !== this._blocks.length || saved.some(({ from, to, data }, i) => {
      const block = this._blocks[i];
      return fanScheduleTime(from) !== block.from || fanScheduleTime(to) !== block.to ||
        String(data?.[FAN_SCHEDULE_LEVEL] ?? "") !== String(block.data[FAN_SCHEDULE_LEVEL] ?? "");
    });
  }

  _canDiscard() {
    return !this._dirty() || window.confirm("Discard unsaved changes for this day?");
  }

  async _create() {
    const name = this._draftName.trim();
    if (!name || name.length > 50) throw new Error("Enter a schedule name of up to 50 characters.");
    const schedules = await this._hass.callWS({ type: "schedule/list" });
    if (schedules.some((schedule) => this._ownsProfile(schedule) && this._profileName(schedule).toLowerCase() === name.toLowerCase())) {
      throw new Error("A schedule with this name already exists.");
    }
    const created = await this._hass.callWS({ type: "schedule/create", name: this._prefix + name, icon: "mdi:fan-clock" });
    this._draftName = "";
    await this._load(created.id);
  }

  async _activate() {
    if (this._dirty()) throw new Error("Save the day before activating this schedule.");
    const profileId = this._schedule.id;
    await this._load(profileId);
    if (this._schedule?.id !== profileId || !/^schedule\.[a-z0-9_]+$/.test(this._schedule.entity)) {
      throw new Error("This schedule is no longer available.");
    }
    const eventSchedule = this._schedule.entity;
    await this._readAutomation();
    if (this._automationEntity) {
      await this._hass.callService("automation", "turn_off", { entity_id: this._automationEntity, stop_actions: true });
    }
    await this._hass.callApi("POST", this._path, fanScheduleAutomation(this._entity, eventSchedule, this._name));
    // The configuration API returns before the running automation has reloaded.
    for (let attempt = 0; attempt < 20; attempt++) {
      await this._load(profileId);
      if (this._automationEntity) {
        const runtime = await this._hass.callWS({ type: "automation/config", entity_id: this._automationEntity })
          .catch(() => null);
        if (runtime?.config?.conditions?.[0]?.entity_id === eventSchedule) {
          await this._resume();
          return;
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    throw new Error("Home Assistant saved the automation but did not load it. Check Settings → Automations.");
  }

  async _delete() {
    const profileId = this._schedule.id;
    const latest = await this._findSchedule();
    if (!latest) return this._load();
    const automation = await this._readAutomation();
    if (this._schedule.entity && automation?.conditions?.[0]?.entity_id === this._schedule.entity) {
      if (this._automationEntity) {
        await this._hass.callService("automation", "turn_off", { entity_id: this._automationEntity, stop_actions: true });
      }
      await this._hass.callApi("DELETE", this._path);
    }
    await this._hass.callWS({ type: "schedule/delete", schedule_id: profileId });
    await this._load();
  }

  _copyTargets() {
    return Array.from(this.shadowRoot.querySelectorAll('[data-action="target"]:enabled[aria-pressed="true"]'),
      button => button.value);
  }

  async _save(targets = []) {
    const blocks = validateFanScheduleBlocks(this._blocks, fanScheduleLevels(this._hass, this._entity));
    if (targets.length && !blocks.length) throw new Error("Add a time block before copying.");
    const changed = new Set([this._day, ...targets]);
    const latest = await this._findSchedule();
    if (!latest || [...changed].some(day =>
      JSON.stringify(latest[day] || []) !== JSON.stringify(this._schedule[day] || []))) {
      throw new Error("A selected day changed elsewhere. Reload the schedule before editing it again.");
    }
    const days = Object.fromEntries(FAN_SCHEDULE_DAYS.map((day) => [day, changed.has(day) ? blocks : latest[day] || []]));
    const saved = await this._hass.callWS({
      type: "schedule/update", schedule_id: this._schedule.id, name: latest.name,
      ...(latest.icon ? { icon: latest.icon } : {}), ...days,
    });
    await this._load(saved.id);
  }

  async _resume() {
    const target = { entity_id: this._automationEntity };
    await this._hass.callService("automation", "turn_on", target);
    await this._hass.callService("automation", "trigger", { ...target, skip_condition: false });
  }

  async _toggle() {
    const state = this._hass.states[this._automationEntity]?.state;
    if (state !== "on" && state !== "off") return;
    if (state === "off") await this._resume();
    else await this._hass.callService("automation", "turn_off", { entity_id: this._automationEntity, stop_actions: true });
  }

  _status() {
    const status = this.shadowRoot.querySelector("#status");
    const toggle = this.shadowRoot.querySelector('[data-action="toggle"]');
    if (!status || !this._hass || this._busy || !this._loaded || !this._hass.user?.is_admin) return;
    if (!this._active) {
      status.textContent = "No active schedule.";
      return;
    }
    const automation = this._hass.states[this._automationEntity]?.state;
    const schedule = this._hass.states[this._active.entity];
    const active = this._profileName(this._active);
    const next = new Date(schedule?.attributes?.next_event || NaN);
    if (toggle) {
      toggle.disabled = this._busy || !["on", "off"].includes(automation);
      toggle.textContent = automation === "off" ? "Resume schedule" : "Pause schedule";
    }
    if (automation !== "on") {
      status.textContent = automation === "off" ? `${active} is paused` : "Schedule automation unavailable";
    } else if (!schedule || !["on", "off"].includes(schedule.state)) {
      status.textContent = "Schedule helper unavailable";
    } else if (Number.isNaN(next.valueOf())) {
      status.textContent = `${active} · No upcoming change`;
    } else {
      const timeZone = this._hass.config.time_zone;
      const when = new Intl.DateTimeFormat(this._hass.locale?.language, {
        timeZone, weekday: "short", hour: "numeric", minute: "2-digit", timeZoneName: "short",
      }).format(next);
      const nextBlock = nextFanScheduleBlock(this._active, next, timeZone);
      const nextWhen = nextBlock?.atNextEvent ? when :
        nextBlock && `${fanScheduleWeekday(nextBlock.day, this._hass.locale?.language)} ${nextBlock.time}`;
      status.textContent = nextBlock
        ? `${active} · Next scheduled change: ${nextWhen} · Fan speed ${nextBlock.level}`
        : `Block ends: ${when} · Fan speed stays as set`;
    }
  }

  _updatePreview() {
    const save = this.shadowRoot.querySelector('[data-action="save"]');
    if (save) save.disabled = !this._dirty() || !fanScheduleLevels(this._hass, this._entity).length;
    const copy = this.shadowRoot.querySelector('[data-action="copy"]');
    if (copy) {
      const targets = this._copyTargets();
      const label = day => fanScheduleWeekday(FAN_SCHEDULE_DAYS.indexOf(day), this._hass.locale?.language);
      copy.disabled = !targets.length || !fanScheduleLevels(this._hass, this._entity).length;
      this.shadowRoot.querySelector(".copy-preview").textContent = targets.length
        ? `Save ${label(this._day)} and replace all blocks on ${targets.map(label).join(", ")}?`
        : "Select the days to replace.";
    }
    const track = this.shadowRoot.querySelector(".track");
    if (!track) return;
    const minutes = (time) => {
      const [hour, minute] = time.split(":").map(Number);
      return hour * 60 + minute;
    };
    track.replaceChildren();
    for (const { from, to, data } of this._blocks) {
      const start = minutes(from);
      const end = minutes(to);
      const level = Number(data[FAN_SCHEDULE_LEVEL]);
      if (!(start >= 0 && start < end && end <= 1440 && level >= 1 && level <= 8)) continue;
      const segment = document.createElement("span");
      segment.style.left = `${start / 14.4}%`;
      segment.style.width = `${(end - start) / 14.4}%`;
      segment.style.height = `${30 + level * 8.75}%`;
      segment.title = `${from}–${to} · Fan speed ${level}`;
      track.append(segment);
    }
  }

  _render() {
    const root = this.shadowRoot;
    const levels = this._hass ? fanScheduleLevels(this._hass, this._entity) : [];
    const locale = this._hass?.locale?.language;
    const escape = escapeGraphic;
    const selected = this._schedule;
    const days = FAN_SCHEDULE_DAYS.map((day, i) => {
      const label = fanScheduleWeekday(i, locale);
      return `<button data-action="day" value="${day}" aria-label="${escape(label)}" aria-pressed="${day === this._day}"
        class="${selected?.[day]?.length ? "filled" : ""}">${escape(label.slice(0, 2))}</button>`;
    }).join("");
    root.innerHTML = `<style>
      :host { display:block; min-width:0; container-type:inline-size; }
      ha-card { --accent:var(--primary-color,#00897b); --line:var(--divider-color,#9995);
        --tint:color-mix(in srgb,var(--accent) 10%,transparent);
        display:grid; grid-template-columns:minmax(0,1fr); gap:14px; padding:16px; }
      h2,p { margin:0; overflow-wrap:anywhere; }
      h2 { font-size:1.13rem; font-weight:600; }
      p,label,.ticks { color:var(--secondary-text-color); font-size:.92em; }
      #status { margin-top:4px; }
      #error,button[data-action="delete"] { color:var(--error-color,#c53d48); }
      p:empty { display:none; }
      fieldset,.editor,label { display:grid; min-width:0; gap:12px; margin:0; padding:0; border:0; }
      fieldset,.editor { grid-template-columns:minmax(0,1fr); }
      label { gap:5px; font-size:.9em; }
      .row,.block,.days,.actions { display:grid; align-items:end; gap:8px; }
      .row { grid-template-columns:minmax(0,1fr) auto; }
      .actions { grid-auto-flow:column; grid-auto-columns:minmax(0,1fr); align-items:stretch; }
      input,select,button { box-sizing:border-box; width:100%; min-width:0; min-height:38px; font:inherit;
        border:1px solid var(--line); border-radius:10px; padding:6px 9px;
        color:var(--primary-text-color); background:var(--card-background-color,#fff); }
      input,select { font-size:1rem; font-variant-numeric:tabular-nums; }
      button,summary { cursor:pointer; font-weight:550; }
      button:hover,button:focus-visible { background:var(--tint); border-color:var(--accent); }
      button:disabled { opacity:.55; cursor:default; }
      summary { color:var(--accent); padding:5px 0; }
      details[open] summary { margin-bottom:6px; }
      .editor { padding-top:14px; border-top:1px solid var(--line); }
      .copy[open] { display:grid; gap:8px; }
      .copy .days, .copy-preview { margin:8px 0; }
      .days button:disabled { background:transparent; }
      .days { grid-template-columns:repeat(7,minmax(0,1fr)); gap:4px; }
      .days button { padding:5px 0; border:0; background:var(--tint); position:relative; }
      .filled::after { content:""; position:absolute; bottom:3px; left:calc(50% - 2px); width:4px; height:4px; border-radius:50%; background:currentColor; }
      .days [aria-pressed="true"],button[data-action="save"]:enabled { background:var(--accent); color:var(--text-primary-color,white); }
      .track { height:26px; border-radius:6px; background:var(--tint); position:relative; overflow:hidden; }
      .track span { position:absolute; bottom:0; background:var(--accent); border-radius:4px 4px 0 0; box-sizing:border-box; border-right:1px solid var(--card-background-color); }
      .ticks { display:flex; justify-content:space-between; margin-top:3px; font-size:.8em; }
      .block { grid-template-columns:repeat(3,minmax(0,1fr)) 38px; }
      [data-action="remove"] { font-size:20px; padding:0; }
      @container(max-width:350px) {
        ha-card { padding:12px; }
        .block { gap:4px; }
        input,select,button { padding:5px; font-size:14px; }
        .actions:has(> :nth-child(3)) { grid-auto-flow:row; grid-template-columns:repeat(2,minmax(0,1fr)); }
        .actions > :nth-child(3) { grid-column:1/-1; }
      }
    </style><ha-card>
      <header><h2>Weekly fan schedule</h2><p id="status" role="status">${this._busy ? "Working…" : ""}</p></header>
      <p id="error" role="alert">${escape(this._error || "")}</p>
      ${this._hass?.user?.is_admin ? `<fieldset ${this._busy ? "disabled" : ""}>
        ${selected ? `<div class="row"><label>Saved schedules<select data-field="profile">
          ${this._profiles.map(profile => `<option value="${escape(profile.id)}" ${profile.id === selected.id ? "selected" : ""}>${escape(this._profileName(profile))}${profile.id === this._active?.id ? " (active)" : ""}</option>`).join("")}
        </select></label><button data-action="refresh">Reload</button></div>
        <div class="actions">
          ${selected.id === this._active?.id ? "" : '<button data-action="activate">Activate selected</button>'}
          ${this._active ? '<button data-action="toggle">Pause schedule</button>' : ""}
          <button data-action="delete">Delete selected</button>
        </div>` : '<button data-action="refresh">Reload schedules</button>'}
        <details ${!selected || this._draftName ? "open" : ""}><summary>New schedule</summary>
          <div class="row"><label>Schedule name<input maxlength="50" data-field="name" value="${escape(this._draftName)}"></label>
          <button data-action="create">Add schedule</button></div></details>
        ${selected ? `<div class="editor">
          <div class="days" role="group" aria-label="Day of week">${days}</div>
          ${this._blocks.length ? `<div aria-hidden="true"><div class="track"></div>
            <div class="ticks"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div></div>` : '<p>No time blocks for this day.</p>'}
          ${this._blocks.map(({ from, to, data }, i) => `<div class="block">
            <label>Start<input placeholder="HH:MM" maxlength="5" data-index="${i}" data-field="from" value="${escape(from)}"></label>
            <label>End<input placeholder="HH:MM" maxlength="5" data-index="${i}" data-field="to" value="${escape(to)}"></label>
            <label>Speed<select data-index="${i}" data-field="speed">
              <option value="">–</option>${levels.map(level => `<option ${level === String(data[FAN_SCHEDULE_LEVEL]) ? "selected" : ""}>${level}</option>`).join("")}</select></label>
            <button data-action="remove" data-index="${i}" aria-label="Remove block ${i + 1}">×</button>
          </div>`).join("")}
          <div class="actions"><button data-action="add">Add time block</button><button data-action="save" disabled>Save day</button></div>
          ${this._blocks.length ? `<details class="copy">
            <summary>Copy day to…</summary>
            <div class="actions">
              <button data-action="preset" value="weekdays">Weekdays</button>
              <button data-action="preset" value="weekend">Weekend</button>
            </div>
            <div class="days" role="group" aria-label="Copy destinations">
              ${FAN_SCHEDULE_DAYS.map((day, i) => {
                const name = fanScheduleWeekday(i, locale);
                return `<button data-action="target" value="${day}" aria-pressed="false"
                  aria-label="${escape(name)}" ${day === this._day ? "disabled" : ""}>${escape(name.slice(0, 2))}</button>`;
              }).join("")}
            </div>
            <p class="copy-preview" aria-live="polite"></p>
            <button data-action="copy" disabled>Save and copy</button>
          </details>` : ""}
          <p>Use 24:00 for midnight. Between blocks, the fan keeps its current speed.</p>
        </div>` : ""}
      </fieldset>` : "<p>Sign in as a Home Assistant administrator to manage schedules.</p>"}
    </ha-card>`;
    this._status();
    this._updatePreview();
  }

}

/** Section strategy: one section; `section: overview | history | all` (default all). */
function buildSection(hass, config) {
  const t = texts(hass);
  const name = (config && config.section) || "all";
  if (name !== "all" && !SECTIONS.includes(name)) return errorSection(t.unknown_section);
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
  const wanted = Array.isArray(config?.sections) ? new Set(config.sections) : SECTIONS;
  const sections = [];
  for (const unit of units) {
    for (const name of wanted) {
      const s = SECTIONS.includes(name) && BUILDERS[name](hass, unit, t, config);
      if (s) sections.push(s);
    }
  }
  return { type: "sections", max_columns: (config && config.max_columns) || 3, sections };
}

// ---- Installation wizard: detection, form schemas and the visual editor ----

const WIZARD_TEXT = {
  en: {
    title: "Vallox dashboard setup", steps: ["Integration", "Unit", "Heaters", "Entities", "Review"],
    intro: [
      "Pick the integration that provides your unit. Automatic uses whatever is found; choose a specific one if you have several.",
      "Name your unit and choose its model. The model sets sensible defaults for the drawing and heaters; you can change each one in the next steps.",
      "Tell the dashboard which heaters are installed. Anything that is not fitted is hidden.",
      "These entities were detected for your unit. Change one to override it, or clear it to hide that value.",
      "Check the result. These settings are saved in the dashboard configuration.",
    ],
    back: "Back", next: "Next", detected: "Detected", nothing_detected: "No Vallox integration was found. Choose Manual and map entities in the Entities step.",
    units: "unit(s)", roles: "Values mapped", entities_total: "entities", hint_diagnostics: "Defrost, alarm and setpoint entities are disabled by default in vallox2mqtt. Enable them under Settings, Devices, Entities (show disabled) to see Defrost and Alarm.",
    hint_none: "No hints.", resolved: "Resolved settings", from_model: "from model", yours: "your choice", default: "default",
    yaml: "Configuration (YAML)", variant_new: "valloxesp 2.x (number entities)", variant_old: "valloxesp 1.x or fork",
    labels: { backend: "Integration", device_id: "Vallox device", name: "Unit name", model: "Model", model_name: "Model label (optional)",
      pre: "Electric pre-heater (frost protection before the heat exchanger)", post: "Post-heater", layout: "Outdoor air side", supply_fan: "Supply fan position",
      style: "Dashboard style", animation: "Airflow animation",
      defrost_stops_supply_fan: "Defrost stops the supply fan" },
    helpers: { model_name: "Shown next to the unit name on the exchanger drawing.", supply_fan: "Only used when outdoor air enters on the right.",
      post: "Not sure keeps the Post-heating button and LED when the integration reports one.",
      defrost_stops_supply_fan: "Manual §2.12: heat-exchanger defrost stops the supply fan. The drawing then shows the supply fan and supply airflow paused, even if the supply-fan sensor still reads on." },
    options: {
      backend: { auto: "Automatic", vallox2mqtt: "vallox2mqtt (valloxesp ESP-01 / ESP32 over RS485, MQTT)", vallox: "Vallox (official Home Assistant integration, network units)",
        device: "Other integration (ESPHome, MQTT, Modbus ...) - pick the device", manual: "Manual - map every entity yourself" },
      pre: { auto: "Not sure (use entities if present)", yes: "Fitted", no: "Not fitted" },
      post: { auto: "Not sure (use entities if present)", none: "None", electric: "Electric post-heater", water: "Hot-water post-heater (water coil)" },
      layout: { standard: "Left (ValloPlus 500 SE L)", outdoor_right: "Right (ValloPlus 500 SE R)" },
      supply_fan: { after_cell: "After the heat exchanger", before_cell: "Before the heat exchanger" },
      style: { graphic: "Graphic (wall controller and animated exchanger)", tiles: "Classic tiles" },
      animation: { auto: "Automatic (follows reduced motion)", on: "Always on", off: "Off" },
      defrost_stops_supply_fan: { yes: "Yes (show the supply fan stopped)", no: "No (follow the fan sensors)" },
    },
    entity_labels: { outdoor: "Outdoor air temperature", supply: "Supply air temperature", extract: "Extract air temperature", exhaust: "Exhaust air temperature",
      climate: "Climate (fan level)", fan: "Fan", status: "Power status", boost_switch: "Boost / fireplace switch", front_heating: "Pre-heating",
      post_heating: "Post-heating", summer_mode: "Summer mode / bypass", cell_freeze_alarm: "Heat exchanger defrost", fault_code: "Fault code",
      error_relay: "Error relay", filter_warning: "Filter warning", service_needed: "Service needed", humidity: "Humidity", co2: "CO2", efficiency: "Heat recovery",
      advanced_write_lock: "Advanced write switch", maximum_fan_speed_setting: "Maximum fan level (control)",
      preheat_setpoint_setting: "Preheat setpoint (control)", defrost_setpoint_setting: "Defrost setpoint (control)",
      defrost_hysteresis_setting: "Defrost hysteresis (control)" },
  },
  de: {
    title: "Vallox-Dashboard einrichten", steps: ["Integration", "Gerät", "Heizregister", "Entitäten", "Prüfen"],
    intro: [
      "Wähle die Integration, die dein Gerät bereitstellt. Automatisch nimmt, was gefunden wird; bei mehreren Integrationen wähle eine bestimmte.",
      "Gib dem Gerät einen Namen und wähle das Modell. Das Modell setzt sinnvolle Vorgaben für Zeichnung und Heizregister; jede lässt sich in den nächsten Schritten ändern.",
      "Sag dem Dashboard, welche Heizregister eingebaut sind. Was nicht eingebaut ist, wird ausgeblendet.",
      "Diese Entitäten wurden für dein Gerät erkannt. Ändere eine, um sie zu überschreiben, oder leere sie, um den Wert auszublenden.",
      "Prüfe das Ergebnis. Die Einstellungen werden in der Dashboard-Konfiguration gespeichert.",
    ],
    back: "Zurück", next: "Weiter", detected: "Erkannt", nothing_detected: "Keine Vallox-Integration gefunden. Wähle Manuell und ordne die Entitäten im Schritt Entitäten zu.",
    units: "Gerät(e)", roles: "Werte zugeordnet", entities_total: "Entitäten", hint_diagnostics: "Abtau-, Alarm- und Sollwert-Entitäten sind bei vallox2mqtt standardmäßig deaktiviert. Aktiviere sie unter Einstellungen, Geräte, Entitäten (Deaktivierte anzeigen), um Abtauung und Alarm zu sehen.",
    hint_none: "Keine Hinweise.", resolved: "Ermittelte Einstellungen", from_model: "vom Modell", yours: "deine Wahl", default: "Standard",
    yaml: "Konfiguration (YAML)", variant_new: "valloxesp 2.x (Number-Entitäten)", variant_old: "valloxesp 1.x oder Fork",
    labels: { backend: "Integration", device_id: "Vallox-Gerät", name: "Gerätename", model: "Modell", model_name: "Modellbezeichnung (optional)",
      pre: "Elektrisches Vorheizregister (Frostschutz vor dem Wärmetauscher)", post: "Nachheizregister", layout: "Seite der Außenluft", supply_fan: "Position des Zuluftventilators",
      style: "Dashboard-Stil", animation: "Luftstrom-Animation",
      defrost_stops_supply_fan: "Abtauung hält den Zuluftventilator an" },
    helpers: { model_name: "Wird neben dem Gerätenamen in der Wärmetauscher-Zeichnung angezeigt.", supply_fan: "Nur relevant, wenn die Außenluft rechts eintritt.",
      post: "Unsicher behält die Nachheizungs-Taste und -LED, wenn die Integration eine meldet.",
      defrost_stops_supply_fan: "Anleitung §2.12: Die Entfrosterfunktion hält den Zuluftventilator an. Die Zeichnung zeigt dann Zuluftventilator und Zuluftstrom angehalten, auch wenn der Zuluftventilator-Sensor noch „ein“ meldet." },
    options: {
      backend: { auto: "Automatisch", vallox2mqtt: "vallox2mqtt (valloxesp ESP-01 / ESP32 über RS485, MQTT)", vallox: "Vallox (offizielle Home-Assistant-Integration, Netzwerkgeräte)",
        device: "Andere Integration (ESPHome, MQTT, Modbus ...) - Gerät wählen", manual: "Manuell - jede Entität selbst zuordnen" },
      pre: { auto: "Unsicher (Entitäten verwenden, falls vorhanden)", yes: "Eingebaut", no: "Nicht eingebaut" },
      post: { auto: "Unsicher (Entitäten verwenden, falls vorhanden)", none: "Keines", electric: "Elektrisches Nachheizregister", water: "Warmwasser-Nachheizregister (Wasserregister)" },
      layout: { standard: "Links (ValloPlus 500 SE L)", outdoor_right: "Rechts (ValloPlus 500 SE R)" },
      supply_fan: { after_cell: "Nach dem Wärmetauscher", before_cell: "Vor dem Wärmetauscher" },
      style: { graphic: "Grafisch (Wandregler und animierter Tauscher)", tiles: "Klassische Kacheln" },
      animation: { auto: "Automatisch (folgt reduzierter Bewegung)", on: "Immer an", off: "Aus" },
      defrost_stops_supply_fan: { yes: "Ja (Zuluftventilator angehalten zeigen)", no: "Nein (den Ventilator-Sensoren folgen)" },
    },
    entity_labels: { outdoor: "Außenlufttemperatur", supply: "Zulufttemperatur", extract: "Ablufttemperatur", exhaust: "Fortlufttemperatur",
      climate: "Klima (Lüfterstufe)", fan: "Lüfter", status: "Betriebsstatus", boost_switch: "Boost- / Kaminschalter", front_heating: "Vorheizung",
      post_heating: "Nachheizung", summer_mode: "Sommerbetrieb / Bypass", cell_freeze_alarm: "Wärmetauscher-Abtauung", fault_code: "Fehlercode",
      error_relay: "Störmelderelais", filter_warning: "Filterwarnung", service_needed: "Wartung fällig", humidity: "Luftfeuchte", co2: "CO2", efficiency: "Wärmerückgewinnung",
      advanced_write_lock: "Schalter für erweiterte Änderungen", maximum_fan_speed_setting: "Maximale Lüfterstufe (Steuerung)",
      preheat_setpoint_setting: "Vorheiz-Sollwert (Steuerung)", defrost_setpoint_setting: "Abtau-Sollwert (Steuerung)",
      defrost_hysteresis_setting: "Abtau-Hysterese (Steuerung)" },
  },
};
const wizardText = (hass) => WIZARD_TEXT[texts(hass) === TEXT.de ? "de" : "en"];

// Roles the Entities step lets you map by hand, with the entity domains each accepts.
const WIZARD_ENTITY_ROLES = [
  ["outdoor", ["sensor"]], ["supply", ["sensor"]], ["extract", ["sensor"]], ["exhaust", ["sensor"]],
  ["climate", ["climate"]], ["fan", ["fan"]], ["status", ["binary_sensor"]], ["boost_switch", ["switch"]],
  ["front_heating", ["binary_sensor"]], ["post_heating", ["binary_sensor"]], ["summer_mode", ["binary_sensor"]],
  ["cell_freeze_alarm", ["binary_sensor"]], ["fault_code", ["sensor"]], ["error_relay", ["binary_sensor"]],
  ["filter_warning", ["binary_sensor"]], ["service_needed", ["binary_sensor"]],
  ["humidity", ["sensor"]], ["co2", ["sensor"]], ["efficiency", ["sensor"]],
  ["advanced_write_lock", ["switch"]],
  ...ADVANCED_SETPOINT_ROLES.map((role) => [`${role}_setting`, ["number"]]),
];

function unitSummary(u) {
  const variant = u.platform === "vallox2mqtt" && u.e.bypass_setpoint
    ? (u.e.bypass_setpoint.startsWith("number.") ? "new" : "old") : null;
  return { name: u.name, deviceId: u.deviceId, platform: u.platform, roles: Object.keys(u.e).length, entities: u.all.length, variant,
    missingDiagnostics: u.platform === "vallox2mqtt" && !u.e.cell_freeze_alarm };
}

/** What can be used here: [{id, units: [{name, deviceId, roles, entities, variant, missingDiagnostics}]}]. */
function detectBackends(hass) {
  const out = [];
  for (const platform of PLATFORMS) {
    const units = findUnits(hass, platform).map(unitSummary);
    if (units.length) out.push({ id: platform, units });
  }
  // Devices of other integrations that look like a Vallox. Devices the two supported integrations already
  // cover are not repeated, and a device with no recognisable entity is left to manual mapping.
  const covered = new Set(out.flatMap((d) => d.units.map((u) => u.deviceId)));
  const others = new Set();
  for (const ent of Object.values(hass.entities || {})) {
    if (!ent.device_id || covered.has(ent.device_id) || PLATFORMS.includes(ent.platform) || !hass.states[ent.entity_id]) continue;
    const d = (hass.devices || {})[ent.device_id];
    if (!d || !/vallox|helios/i.test([d.manufacturer, d.model, d.name_by_user, d.name].filter(Boolean).join(" "))) continue;
    others.add(ent.device_id);
  }
  const units = [...others].flatMap((id) => findUnits(hass, "device", id).map(unitSummary)).filter((u) => u.roles > 0);
  if (units.length) out.push({ id: "device", units });
  return out;
}

const cleanConfig = (c) => {
  for (const k of ["heaters", "exchanger"]) if (isPlainObject(c[k]) && !Object.keys(c[k]).length) delete c[k];
  if (isPlainObject(c.entities) && !Object.keys(c.entities).length) delete c.entities;
  return c;
};

/** Everything the wizard shows, derived from the config: effective values and where each came from. */
function wizardView(config, hass) {
  config = config || {};
  const setup = resolveSetup(config), preset = setup.preset;
  const heat = isPlainObject(config.heaters) ? config.heaters : {};
  const ex = isPlainObject(config.exchanger) ? config.exchanger : {};
  const source = (explicit) => explicit ? "yours" : preset && preset !== MODEL_PRESETS.generic ? "from_model" : "default";
  const detected = pickUnits(hass, { ...config, entities: undefined })[0];
  const detectedRoles = detected ? detected.e : {};
  const entities = { ...detectedRoles };
  if (isPlainObject(config.entities)) for (const [r, id] of Object.entries(config.entities)) if (id) entities[r] = id; else delete entities[r];
  return {
    setup, detection: detectBackends(hass), detectedRoles, entities,
    values: {
      backend: setup.backend, device_id: config.device_id || "", name: config.name || "", model: config.model || "generic",
      model_name: config.model_name || "",
      pre: setup.heaters.pre === null ? "auto" : setup.heaters.pre ? "yes" : "no",
      post: setup.heaters.post || "auto",
      layout: setup.exchanger.layout, supply_fan: setup.exchanger.supply_fan,
      defrost_stops_supply_fan: setup.exchanger.defrost_stops_supply_fan === false ? "no" : "yes",
      style: config.style === "graphic" ? "graphic" : "tiles", animation: ["on", "off"].includes(config.animation) ? config.animation : "auto",
    },
    source: {
      pre: source(heat.pre !== undefined), post: source(heat.post !== undefined || typeof ex.post_heater === "boolean"),
      layout: source(ex.layout !== undefined), supply_fan: source(ex.supply_fan !== undefined),
      defrost_stops_supply_fan: source(typeof ex.defrost_stops_supply_fan === "boolean"),
    },
  };
}

/** Apply one wizard field to a config and return the new config. Only differences from the model preset are stored. */
function wizardSet(config, field, value) {
  const c = JSON.parse(JSON.stringify(config || {}));
  const preset = MODEL_PRESETS[c.model] || null;
  const setOrDelete = (obj, key, v, def) => { if (v === undefined || v === null || v === "" || v === def) delete obj[key]; else obj[key] = v; };
  if (field === "backend") {
    setOrDelete(c, "backend", value, "auto");
    if (value !== "device") delete c.device_id;
  } else if (field === "device_id") setOrDelete(c, "device_id", value);
  else if (field === "name") setOrDelete(c, "name", typeof value === "string" ? value.trim() : value);
  else if (field === "model") setOrDelete(c, "model", value, "generic");
  else if (field === "model_name") setOrDelete(c, "model_name", typeof value === "string" ? value.trim() : value);
  else if (field === "style") setOrDelete(c, "style", value === "graphic" ? "graphic" : undefined);
  else if (field === "animation") setOrDelete(c, "animation", value, "auto");
  else if (field === "pre" || field === "post") {
    const key = field === "pre" ? "pre" : "post";
    const next = MODEL_PRESETS[c.model] || null;
    const v = field === "pre" ? (value === "yes" ? true : value === "no" ? false : "auto") : value;
    const preDefault = next?.heaters?.[key];
    const def = preDefault === undefined ? "auto" : preDefault;
    c.heaters = isPlainObject(c.heaters) ? c.heaters : {};
    if (v === def) delete c.heaters[key]; else c.heaters[key] = v;
    if (field === "post" && isPlainObject(c.exchanger)) delete c.exchanger.post_heater;
  } else if (field === "defrost_stops_supply_fan") {
    c.exchanger = isPlainObject(c.exchanger) ? c.exchanger : {};
    // Default is true (Vallox defrost stops the supply fan); store only the opt-out.
    if (value === "no") c.exchanger.defrost_stops_supply_fan = false;
    else delete c.exchanger.defrost_stops_supply_fan;
  } else if (field === "layout" || field === "supply_fan") {
    const def = { layout: "standard", supply_fan: "after_cell", ...(preset?.exchanger || {}) }[field];
    c.exchanger = isPlainObject(c.exchanger) ? c.exchanger : {};
    setOrDelete(c.exchanger, field, value, def);
  } else if (field.startsWith("entity:")) {
    throw new Error("use wizardSetEntity for entities");
  }
  return cleanConfig(c);
}

/** Override (or clear) one entity role. Equal to the detected entity: no override. Cleared where one was detected: hide it. */
function wizardSetEntity(config, role, value, detectedRoles) {
  const c = JSON.parse(JSON.stringify(config || {}));
  c.entities = isPlainObject(c.entities) ? c.entities : {};
  const detected = (detectedRoles || {})[role];
  if (value && value === detected) delete c.entities[role];
  else if (value) c.entities[role] = value;
  else if (detected) c.entities[role] = null;
  else delete c.entities[role];
  return cleanConfig(c);
}

function wizardSchema(step, view, W) {
  const sel = (name, values, mode) => ({ name, selector: { select: { mode: mode || "dropdown", options: values.map((v) => ({ value: v, label: W.options[name][v] })) } } });
  if (step === 0) {
    const detectedIds = new Set(view.detection.map((d) => d.id));
    const options = BACKENDS.map((v) => ({ value: v, label: W.options.backend[v] + (detectedIds.has(v) ? ` (${W.detected.toLowerCase()})` : "") }));
    return [{ name: "backend", selector: { select: { mode: "list", options } } },
      ...(view.values.backend === "device" ? [{ name: "device_id", selector: { device: {} } }] : [])];
  }
  if (step === 1) {
    return [{ name: "name", selector: { text: {} } },
      { name: "model", selector: { select: { mode: "dropdown", options: Object.entries(MODEL_PRESETS).map(([value, p]) => ({ value, label: p.label })) } } },
      ...(view.values.model === "generic" ? [{ name: "model_name", selector: { text: {} } }] : [])];
  }
  if (step === 2) return [sel("pre", ["auto", "yes", "no"]), sel("post", POST_HEATERS), sel("defrost_stops_supply_fan", ["yes", "no"])];
  if (step === 3) return WIZARD_ENTITY_ROLES.map(([role, domain]) => ({ name: role, selector: { entity: { domain } } }));
  return [sel("layout", EXCHANGER_LAYOUTS), ...(view.values.layout === "outdoor_right" ? [sel("supply_fan", EXCHANGER_SUPPLY_FANS)] : []),
    sel("style", ["graphic", "tiles"]), sel("animation", ["auto", "on", "off"])];
}

function toYaml(value, indent = 0) {
  const pad = "  ".repeat(indent);
  const scalar = (v) => v === null ? "null" : typeof v === "string"
    ? (/^[A-Za-z0-9_./:-]+$/.test(v) && !/^(true|false|null|yes|no|on|off|[-+]?[0-9.]+)$/i.test(v) ? v : JSON.stringify(v)) : String(v);
  return Object.entries(value).map(([k, v]) => isPlainObject(v)
    ? `${pad}${k}:\n${toYaml(v, indent + 1)}` : `${pad}${k}: ${scalar(v)}`).join("\n");
}

class ValloxDashboardEditor extends HTMLElement {
  constructor() {
    super();
    this._step = 0;
    this._config = { type: "custom:vallox-ventilation" };
    this.attachShadow({ mode: "open" });
  }
  set kind(value) { this._kind = value; }
  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (this._form) this._form.hass = hass;
    if (first || this._detectKey !== this._detectionKey()) this._render();
  }
  get hass() { return this._hass; }
  // Cheap: re-render only when entities appear or disappear, not on every state change.
  _detectionKey() { return this._hass ? String(Object.keys(this._hass.entities || {}).length) : ""; }
  setConfig(config) {
    const next = { ...(config || {}) };
    if (JSON.stringify(next) === JSON.stringify(this._config) && this._built) return;
    this._config = next;
    this._render();
  }
  _emit(config) {
    this._config = config;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
    this._refreshSide();
  }
  _go(step) { this._step = Math.max(0, Math.min(4, step)); this._render(); }
  _render() {
    if (!this._hass) return;
    const W = wizardText(this._hass), root = this.shadowRoot;
    this._built = true;
    this._detectKey = this._detectionKey();
    const view = wizardView(this._config, this._hass);
    root.replaceChildren();
    const style = document.createElement("style");
    style.textContent = `:host{display:block;color:var(--primary-text-color);font-family:var(--paper-font-body1_-_font-family,inherit)}
      h2{margin:0 0 12px;font-size:20px;font-weight:500}
      ol{display:flex;flex-wrap:wrap;gap:8px;list-style:none;margin:0 0 16px;padding:0}
      li button{border:1px solid var(--divider-color);background:none;color:inherit;border-radius:16px;padding:6px 14px;font:inherit;cursor:pointer}
      li button[aria-current=step]{background:var(--primary-color);color:var(--text-primary-color,#fff);border-color:var(--primary-color)}
      p.intro{margin:0 0 16px;color:var(--secondary-text-color)}
      .side{margin-top:16px;display:grid;gap:8px}
      .item{border:1px solid var(--divider-color);border-radius:12px;padding:10px 14px;background:var(--card-background-color,transparent)}
      .item b{font-weight:500}.muted{color:var(--secondary-text-color)}
      table{border-collapse:collapse;width:100%}td{padding:4px 0;vertical-align:top}td:first-child{color:var(--secondary-text-color);padding-right:12px}
      pre{margin:0;padding:12px;border-radius:8px;overflow:auto;background:var(--secondary-background-color);font-size:13px}
      .nav{display:flex;justify-content:space-between;margin-top:20px}
      .nav button{border:0;border-radius:18px;padding:8px 20px;font:inherit;font-weight:500;cursor:pointer;background:var(--primary-color);color:var(--text-primary-color,#fff)}
      .nav button.ghost{background:none;color:var(--primary-color)}.nav button[disabled]{visibility:hidden}`;
    const title = document.createElement("h2"); title.textContent = W.title;
    const steps = document.createElement("ol");
    W.steps.forEach((label, i) => {
      const li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.textContent = `${i + 1}. ${label}`;
      if (i === this._step) b.setAttribute("aria-current", "step");
      b.addEventListener("click", () => this._go(i));
      li.append(b); steps.append(li);
    });
    const intro = document.createElement("p"); intro.className = "intro"; intro.textContent = W.intro[this._step];
    const form = document.createElement("ha-form");
    const entityStep = this._step === 3;
    form.hass = this._hass;
    form.schema = wizardSchema(this._step, view, W);
    form.data = entityStep ? view.entities : view.values;
    form.computeLabel = (s) => entityStep ? W.entity_labels[s.name] : W.labels[s.name];
    form.computeHelper = (s) => entityStep ? undefined : W.helpers[s.name];
    form.addEventListener("value-changed", (ev) => {
      ev.stopPropagation();
      const data = ev.detail.value, old = this._step === 3 ? wizardView(this._config, this._hass).entities : wizardView(this._config, this._hass).values;
      let config = this._config;
      for (const key of Object.keys(data)) {
        if ((data[key] ?? "") === (old[key] ?? "")) continue;
        config = this._step === 3 ? wizardSetEntity(config, key, data[key], wizardView(config, this._hass).detectedRoles) : wizardSet(config, key, data[key]);
      }
      if (config === this._config) return;
      const rebuild = this._step <= 2 && ["backend", "model"].some((k) => (data[k] ?? "") !== (old[k] ?? ""));
      this._emit(config);
      if (rebuild) this._render();
    });
    this._form = form;
    this._side = document.createElement("div"); this._side.className = "side";
    const nav = document.createElement("div"); nav.className = "nav";
    const back = document.createElement("button"), next = document.createElement("button");
    back.type = next.type = "button"; back.className = "ghost"; back.textContent = W.back; next.textContent = W.next;
    back.disabled = this._step === 0; next.disabled = this._step === 4;
    back.addEventListener("click", () => this._go(this._step - 1)); next.addEventListener("click", () => this._go(this._step + 1));
    nav.append(back, next);
    root.append(style, title, steps, intro, form, this._side, nav);
    this._refreshSide();
  }
  _refreshSide() {
    if (!this._side || !this._hass) return;
    const W = wizardText(this._hass), view = wizardView(this._config, this._hass), side = this._side;
    side.replaceChildren();
    const item = (html) => { const d = document.createElement("div"); d.className = "item"; d.append(...html); side.append(d); return d; };
    const text = (s, cls) => { const n = document.createElement(cls === "b" ? "b" : "span"); if (cls === "muted") n.className = "muted"; n.textContent = s; return n; };
    const hint = view.detection.some((d) => d.units.some((u) => u.missingDiagnostics));
    if (this._step === 0) {
      if (!view.detection.length) item([text(W.nothing_detected, "muted")]);
      for (const d of view.detection) for (const u of d.units) {
        const variant = u.variant ? ` · ${u.variant === "new" ? W.variant_new : W.variant_old}` : "";
        item([text(`${W.detected}: `, "muted"), text(`${d.id}${variant}`, "b"), document.createElement("br"),
          text(`${u.name} · ${W.roles}: ${u.roles} · ${W.entities_total}: ${u.entities}`, "muted")]);
      }
      if (hint) item([text(W.hint_diagnostics, "muted")]);
    } else if (this._step === 4) {
      const table = document.createElement("table");
      const rows = [
        [W.labels.backend, W.options.backend[view.values.backend]], [W.labels.name, this._config.name || "—"],
        [W.labels.model, (MODEL_PRESETS[view.values.model] || MODEL_PRESETS.generic).label],
        [W.labels.pre, `${W.options.pre[view.values.pre]} (${W[view.source.pre]})`],
        [W.labels.post, `${W.options.post[view.values.post]} (${W[view.source.post]})`],
        [W.labels.layout, `${W.options.layout[view.values.layout]} (${W[view.source.layout]})`],
        [W.labels.defrost_stops_supply_fan, `${W.options.defrost_stops_supply_fan[view.values.defrost_stops_supply_fan]} (${W[view.source.defrost_stops_supply_fan]})`],
      ];
      for (const [k, v] of rows) { const tr = table.insertRow(); tr.insertCell().textContent = k; tr.insertCell().textContent = v; }
      item([text(W.resolved, "b"), table]);
      if (hint) item([text(W.hint_diagnostics, "muted")]);
      const pre = document.createElement("pre");
      pre.textContent = toYaml({ type: "custom:vallox-ventilation", ...this._config });
      item([text(W.yaml, "b"), pre]);
    }
  }
}

// Visual form for the graphic card's editor (HA renders it with ha-form).
function valloxCardForm(hass) {
  const W = wizardText(hass || {});
  const sel = (name, values, group) => ({ name, selector: { select: { mode: "dropdown", options: values.map((v) => ({ value: v, label: W.options[group || name][v] })) } } });
  return {
    schema: [
      { name: "view", selector: { select: { mode: "dropdown", options: [{ value: "controller", label: "Controller" }, { value: "exchanger", label: "Heat exchanger" }] } } },
      { name: "name", selector: { text: {} } },
      { name: "model", selector: { select: { mode: "dropdown", options: Object.entries(MODEL_PRESETS).map(([value, p]) => ({ value, label: p.label })) } } },
      { type: "expandable", name: "heaters", title: W.steps[2], schema: [sel("post", POST_HEATERS)] },
      { type: "expandable", name: "exchanger", title: W.labels.layout, schema: [sel("layout", EXCHANGER_LAYOUTS), sel("supply_fan", EXCHANGER_SUPPLY_FANS), sel("defrost_stops_supply_fan", ["yes", "no"])] },
      sel("animation", ["auto", "on", "off"]),
    ],
    computeLabel: (s) => ({ view: "View", name: W.labels.name, model: W.labels.model, post: W.labels.post, layout: W.labels.layout,
      supply_fan: W.labels.supply_fan, animation: W.labels.animation,
      defrost_stops_supply_fan: W.labels.defrost_stops_supply_fan })[s.name],
  };
}

const wizardElement = (kind) => {
  const editor = document.createElement("vallox-dashboard-editor");
  editor.kind = kind;
  return editor;
};

class ValloxSectionStrategy extends HTMLElement {
  static registryDependencies = ["entities", "devices"];
  static getConfigElement() { return wizardElement("section"); }
  static getStubConfig() { return { type: "custom:vallox-ventilation", style: "graphic", section: "overview" }; }
  static async generate(config, hass) { return buildSection(hass, config); }
}

class ValloxViewStrategy extends HTMLElement {
  static registryDependencies = ["entities", "devices"];
  static getConfigElement() { return wizardElement("view"); }
  static async generate(config, hass) { return buildView(hass, config); }
}

class ValloxDashboardStrategy extends HTMLElement {
  static registryDependencies = ["entities", "devices"];
  // The installation wizard opens before the dashboard is created (Home Assistant 2026.5+).
  static configRequired = true;
  static getConfigElement() { return wizardElement("dashboard"); }
  static getCreateSuggestions() { return { title: "Ventilation", icon: "mdi:hvac" }; }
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
  ["vallox-fan-schedule-card", ValloxFanScheduleCard],
  ["vallox-dashboard-editor", ValloxDashboardEditor],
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
// Home Assistant 2026.5+ lists registered strategies in the "add dashboard" dialog (2026.11+ for sections).
window.customStrategies = window.customStrategies || [];
for (const [strategyType, description] of [["dashboard", "Graphic wall controller and heat exchanger for Vallox units, with a setup wizard."],
  ["section", "One Vallox section: controller, exchanger and status tiles."]]) {
  if (!window.customStrategies.some((c) => c.type === "vallox-ventilation" && c.strategyType === strategyType)) window.customStrategies.push({
    type: "vallox-ventilation", strategyType, name: "Vallox ventilation", description,
    documentationURL: "https://github.com/silviuk/vallox-dashboard",
  });
}
window.valloxDashboard = { version: VALLOX_DASHBOARD_VERSION, buildSection, buildView, findUnits, SECTIONS,
  graphicModel, renderControllerSvg, renderExchangerSvg, graphicExchangerOptions, graphicHeatingSlot,
  graphicTimedLabel, graphicFanLevelDisplay, boostConfirmCopy, showBoostConfirmDialog, showFallbackConfirmDialog,
  formatGraphicTemplate, boostSwitchKind, timerRemainingMinutes, BUILTIN_SWITCH_MINUTES,
  resolveSetup, effectiveExchanger, detectBackends, wizardView, wizardSet, wizardSetEntity, wizardSchema, valloxCardForm,
  MODEL_PRESETS, BACKENDS, POST_HEATERS, WIZARD_TEXT, toYaml };
