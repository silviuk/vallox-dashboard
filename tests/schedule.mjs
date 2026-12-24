export async function testSchedule({ api, defined, hass, roles, check, context, vm }) {
  const entity = roles.climate;
  const live = {
    ...hass,
    config: { components: ["schedule"], time_zone: "Europe/Berlin" },
    states: { ...hass.states, [entity]: { attributes: { fan_modes: ["1", "2", "3", "auto"] } } },
    user: { is_admin: true },
  };
  const cardType = "custom:vallox-fan-schedule-card";
  const findCard = (dashboard, config) =>
    api.buildSection(dashboard, config).cards.find((card) => card.type === cardType);
  for (const style of ["graphic", "tiles"]) {
    check(findCard(live, { style })?.entity === entity, `schedule: ${style} overview targets the climate entity`);
  }
  check(!findCard(live, { show: { fan_schedule: false } }), "schedule: can hide the card");
  check(!findCard(hass, {}), "schedule: card hidden without the HA Schedule integration");

  const validate = vm.runInContext("validateFanScheduleBlocks", context);
  const nextBlock = vm.runInContext("nextFanScheduleBlock", context);
  const block = (from, to, speed) => ({ from, to, data: { vallox_fan_speed: speed } });
  const slots = [block("18:00", "24:00", "3"), block("07:00", "18:00", "2")];
  const valid = validate(slots, ["1", "2", "3"]);
  check(valid[0].from === "07:00:00" && valid[1].to === "24:00:00", "schedule: sorts touching blocks and serializes midnight");
  for (const [label, invalid] of [
    ["overlap", [block("06:00", "08:00", "1"), block("07:00", "09:00", "2")]],
    ["overnight", [block("22:00", "06:00", "1")]],
    ["invalid time", [block("00:00", "24:15", "1")]],
    ["unsupported speed", [block("06:00", "08:00", "auto")]],
  ]) {
    let rejected = false;
    try { validate(invalid, ["1", "2"]); } catch { rejected = true; }
    check(rejected, `schedule: rejects ${label}`);
  }
  const monday = { monday: valid };
  const berlin = "Europe/Berlin";
  const touching = nextBlock(monday, new Date("2026-12-07T17:00:00Z"), berlin);
  check(touching.atNextEvent && touching.level === "3", "schedule: next speed changes at a touching block in the HA time zone");
  const afterGap = nextBlock({ ...monday, wednesday: [block("06:00", "10:00", "1")] },
    new Date("2026-12-07T23:00:00Z"), berlin);
  check(!afterGap.atNextEvent && afterGap.day === 2 && afterGap.time === "06:00" && afterGap.level === "1",
    "schedule: previews the next command across a gap");
  const overnight = nextBlock({ tuesday: [block("00:00", "06:00", "2")] }, new Date("2026-12-07T23:00:00Z"), berlin);
  check(overnight.atNextEvent && overnight.day === 1, "schedule: previews a block starting at local midnight");

  const Card = defined["vallox-fan-schedule-card"];
  Card.prototype.attachShadow = function () {
    this.shadowRoot = new EventTarget();
    this.shadowRoot.querySelector = () => null;
  };
  const card = new Card();
  card.setConfig({ entity });
  const root = card.shadowRoot;
  root.closest = () => root;
  root.dataset = { action: "add" };
  root.dispatchEvent(new Event("click"));
  check(card._blocks.length === 1, "schedule: a bubbling click reaches the card listener");
  root.dataset = { field: "name" };
  root.value = "Test";
  root.dispatchEvent(new Event("input"));
  check(card._draftName === "Test", "schedule: input reaches the card listener");
  card._resetBlocks();
  const id = card._id;
  const automationId = `automation.${id}`;
  const profiles = new Map();
  let automationConfig;
  let created = 0;
  const services = [];
  card._hass = {
    ...live,
    callWS: async ({ type, schedule_id, ...config }) => {
      if (type === "schedule/list") return [...profiles.values()];
      if (type === "config/entity_registry/list") return [
        ...[...profiles.keys()].map((key) => ({ platform: "schedule", unique_id: key, entity_id: `schedule.${key}` })),
        ...(automationConfig ? [{ platform: "automation", unique_id: id, entity_id: automationId }] : []),
      ];
      if (type === "automation/config") return { config: automationConfig };
      if (type === "schedule/delete") return profiles.delete(schedule_id);
      if (type === "schedule/create" || type === "schedule/update") {
        const key = schedule_id ?? `test_profile_${++created}`;
        const profile = { id: key, ...config };
        profiles.set(key, profile);
        return profile;
      }
      throw new Error(`Unexpected WS request ${type}`);
    },
    callApi: async (method, path, config) => {
      if (path !== `config/automation/config/${id}`) throw new Error("Wrong automation path");
      if (method === "GET") {
        if (!automationConfig) throw { status: 404 };
        return automationConfig;
      }
      automationConfig = method === "POST" ? config : undefined;
    },
    callService: async (...args) => services.push(args),
  };
  card._draftName = "Weekdays";
  await card._create();
  const weekdays = card._schedule.id;
  card._draftName = "Away";
  await card._create();
  const away = card._schedule.id;
  check(card._profiles.length === 2 && weekdays !== away && !automationConfig && services.length === 0,
    "schedule: adding named drafts adds dropdown options without activating anything");
  card._select(weekdays);
  check(card._schedule.id === weekdays && !automationConfig, "schedule: selecting a draft only loads it for editing");
  await card._activate();
  check(card._active.id === weekdays && card._automationEntity === automationId, "schedule: activates the selected helper");
  check(automationConfig.actions.length === 1 && automationConfig.actions[0].action === "climate.set_fan_mode" &&
    automationConfig.actions[0].target.entity_id === entity, "schedule: automation only calls normal fan control");
  check(automationConfig.triggers.some(({ attribute }) => attribute === "next_event") &&
    automationConfig.triggers.some(({ event }) => event === "start") &&
    automationConfig.conditions[0].state === "on", "schedule: matches block boundaries and HA restart");
  profiles.set(weekdays, { ...profiles.get(weekdays), tuesday: [block("06:00:00", "08:00:00", "2")] });
  card._blocks = slots;
  await card._save();
  check(!card._dirty() && profiles.get(weekdays).monday.length === 2 && profiles.get(weekdays).tuesday.length === 1,
    "schedule: save preserves changes on other days");
  await card._save(["wednesday", "saturday"]);
  const copied = profiles.get(weekdays);
  check(copied.wednesday.length === 2 && copied.saturday[1].data.vallox_fan_speed === "3" &&
    copied.tuesday.length === 1 && !copied.sunday.length, "schedule: copy only replaces selected days");
  profiles.set(weekdays, { ...copied, saturday: [] });
  let destinationConflict = false;
  try { await card._save(["wednesday", "saturday"]); } catch { destinationConflict = true; }
  check(destinationConflict && !profiles.get(weekdays).saturday.length, "schedule: reject concurrent destination edits");
  profiles.set(weekdays, { ...profiles.get(weekdays), monday: [] });
  let conflict = false;
  try { await card._save(); } catch { conflict = true; }
  check(conflict, "schedule: save detects concurrent edits to the same day");
  await card._load(away);
  check(card._active.id === weekdays && card._schedule.id === away, "schedule: reload preserves the active profile while editing another");
  await card._activate();
  check(card._active.id === away && services.some(([, service]) => service === "turn_off"),
    "schedule: switching profiles pauses the prior automation before replacement");
  card._hass.states[automationId] = { state: "off" };
  await card._toggle();
  check(services.at(-2)[1] === "turn_on" && services.at(-1)[1] === "trigger" && services.at(-1)[2].skip_condition === false,
    "schedule: resume runs the active block with conditions enforced");
  await card._load(weekdays);
  await card._delete();
  check(!profiles.has(weekdays) && card._active.id === away && automationConfig, "schedule: deleting a draft leaves the active schedule running");
  await card._delete();
  check(!profiles.size && !automationConfig && !card._active, "schedule: deleting the active profile removes its automation and helper");
}
