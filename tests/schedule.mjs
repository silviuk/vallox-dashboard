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
    this.shadowRoot = { querySelector: () => null };
  };
  const card = new Card();
  card.setConfig({ entity });
  const id = card._id;
  const scheduleId = `schedule.${id}`;
  const automationId = `automation.${id}`;
  let helper;
  let automation;
  let automationConfig;
  const services = [];
  card._hass = {
    ...live,
    callWS: async ({ type, schedule_id, ...config }) => {
      if (type === "schedule/list") return helper ? [helper] : [];
      if (type === "config/entity_registry/list") return [
        { platform: "schedule", unique_id: id, entity_id: scheduleId },
        ...(automation ? [{ platform: "automation", unique_id: id, entity_id: automationId }] : []),
      ];
      if (type === "schedule/create" || (type === "schedule/update" && schedule_id === id)) {
        helper = { id, ...config };
        return helper;
      }
      throw new Error(`Unexpected WS request ${type}`);
    },
    callApi: async (method, path, config) => {
      if (path !== `config/automation/config/${id}`) throw new Error("Wrong automation path");
      if (method === "GET") throw { status: 404 };
      automationConfig = config;
      automation = true;
    },
    callService: async (...args) => services.push(args),
  };
  await card._setup();
  check(card._scheduleEntity === scheduleId && card._automationEntity === automationId, "schedule: provisions and discovers HA entities");
  check(automationConfig.actions.length === 1 && automationConfig.actions[0].action === "climate.set_fan_mode" &&
    automationConfig.actions[0].target.entity_id === entity, "schedule: automation only calls normal fan control");
  check(automationConfig.triggers.some(({ attribute }) => attribute === "next_event") &&
    automationConfig.triggers.some(({ event }) => event === "start") &&
    automationConfig.conditions[0].state === "on", "schedule: matches block boundaries and HA restart");
  helper = { ...helper, tuesday: [block("06:00:00", "08:00:00", "2")] };
  card._blocks = slots;
  await card._save();
  check(!card._dirty() && helper.monday.length === 2 && helper.tuesday.length === 1, "schedule: save preserves changes on other days");
  helper = { ...helper, monday: [] };
  let conflict = false;
  try { await card._save(); } catch { conflict = true; }
  check(conflict, "schedule: save detects concurrent edits to the same day");
  card._hass.states[automationId] = { state: "off" };
  await card._toggle();
  check(services[0][1] === "turn_on" && services[1][1] === "trigger" && services[1][2].skip_condition === false,
    "schedule: resume runs the active block with conditions enforced");
}
