# Vallox Dashboard for Home Assistant

[![HACS](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://hacs.xyz/)
[![Release](https://img.shields.io/github/v/release/silviuk/vallox-dashboard.svg)](https://github.com/silviuk/vallox-dashboard/releases)
[![Validate](https://github.com/silviuk/vallox-dashboard/actions/workflows/validate.yml/badge.svg)](https://github.com/silviuk/vallox-dashboard/actions/workflows/validate.yml)

A Lovelace UI for **Vallox ventilation units** (MVHR / heat-recovery ventilation). Current release: **1.3.0**.

| Light theme (desktop) | Dark theme (phone) |
|---|---|
| ![Graphic ventilation dashboard with airflow animation, light](images/graphic-animated-light.gif) | ![Graphic ventilation dashboard with airflow animation, dark phone](images/graphic-animated-mobile-dark.gif) |

*The recommended graphic dashboard: wall controller and animated ValloPlus heat exchanger, with Boost lit and airflow moving. Official sample (fan level 3, light desktop and dark phone).*

It ships as **section, view and dashboard strategies** under `custom:vallox-ventilation`. The UI discovers your entities and skips anything missing or disabled, so there is nothing you have to wire up by hand. The recommended **graphic style** (`style: graphic`) leads with a wall-controller card and an animated heat-exchanger diagram, drawn as original inline SVG artwork. A [classic tiles style](#classic-overview-style), built from Home Assistant's own cards (tile, heading, button, history-graph, markdown), remains available.

Supported integrations (auto-discovered):

| Integration | Units | Notes |
|---|---|---|
| [vallox2mqtt](https://github.com/kotope/valloxesp) (ESP8266/ESP32 over RS485) | Vallox Digit SE, ValloPlus SE, and other RS485 models | climate fan modes 1–8, boost/fireplace switch, heating/motor status, service counter |
| [Vallox](https://www.home-assistant.io/integrations/vallox/) (Home Assistant core) | Vallox MV series (network) | fan with profiles, efficiency, fan RPMs, filter date, supply-air targets, bypass lock; the cell state drives the Defrost LED and the bypass |
| Other (ESPHome, MQTT discovery, Modbus, ...) | any unit whose device you pick | best-effort name matching for the main temperatures, fan and efficiency; map the rest with `entities`. See [Setup wizard](#setup-wizard-and-model-presets) |

## What you get

- **Graphic dashboard (recommended, 1.3.0):** a wall-controller card (status LEDs, fan speed +/−, Boost / Heating / Shower) and an animated ValloPlus-style heat-exchanger diagram. Enable it with `style: graphic`. The `animation` option is `auto`, `on` or `off`.
- **Controls:** fan speed (vallox2mqtt modes 1–8, or core profiles and fan speed), heating mode, and the boost/fireplace switch.
- **Air temperatures:** outdoor, supply, extract and exhaust, with colour-coded icons.
- **Heat recovery:** the unit's efficiency sensor when present; otherwise a guarded estimate `(extract − exhaust) ÷ (extract − outdoor)`, shown only when extract minus outdoor is at least **4 K**, clamped to 0–100%.
- **Indoor air:** humidity and CO₂ when the unit exposes those sensors and they are enabled.
- **Status:** supply and extract fan, pre- and post-heating, summer mode, bypass, cell state.
- **Filter & service:** service counter or filter date, plus a warning when service is due.
- **History:** air temperatures (48 h), indoor air (24 h) and an activity timeline (24 h).
- **vallox2mqtt 1.2 extras (plugin 1.1.0+):** alarm tiles and a live alarm banner (filter warning, error relay, or fault code > 0), a Protection tile for heat-exchanger defrost (not an alarm: the supply fan pauses to protect the cell), built-in boost time remaining, and read-only unit setpoints. The raw defrost hysteresis diagnostic is excluded. The fault-code tile and the controller readout use the error colour only when the code is greater than 0; 0, unknown, unavailable and empty stay neutral, and the readout then shows "No fault".
- **Temperature flow strip:** outdoor → supply, heat recovery, extract → exhaust, when all four temperatures exist. Defaults on for units that already expose 1.2 extras; older units keep their original layout unless you opt in.
- **Optional shower boost:** timed fan-level buttons, plus countdown and cancel while active, when the package entities exist.
- **Optional auto humidity boost:** enable toggle and helper tiles when those helpers exist.
- **Classic tiles style:** the same overview and history as a built-in-card dashboard, without the controller and exchanger graphics (see [Classic overview style](#classic-overview-style)).
- English and German labels, taken from your Home Assistant language. Light and dark themes follow HA CSS variables.

## Installation

Requires Home Assistant **2025.1.0** or newer (`hacs.json`).

### HACS / Marketplace (recommended)

1. Open **HACS** or **Marketplace** → ⋮ → **Custom repositories** (wording depends on your Home Assistant version).
2. Add `https://github.com/silviuk/vallox-dashboard` with category **Dashboard** (API category: `plugin`).
3. Find **Vallox Dashboard**, download / install the latest release, then **refresh the browser** (no Home Assistant restart).
4. The Lovelace resource is registered as a JavaScript module. Classic HACS uses `/hacsfiles/vallox-dashboard/vallox-dashboard.js`; Home Assistant Marketplace (2026.11+) uses `/local/community/vallox-dashboard/vallox-dashboard.js`.

### Manual

Copy `dist/vallox-dashboard.js` to `<config>/www/vallox-dashboard.js` and add a dashboard resource (Settings → Dashboards → ⋮ → Resources) for `/local/vallox-dashboard.js`, type **JavaScript module**. Reload the browser.

## Usage

### Section strategy

Edit any sections view, open the raw configuration editor, and add under `sections:`:

```yaml
- strategy:
    type: custom:vallox-ventilation
    style: graphic
    animation: auto    # auto | on | off
```

### View strategy

```yaml
views:
  - title: Ventilation
    path: ventilation
    icon: mdi:hvac
    strategy:
      type: custom:vallox-ventilation
      style: graphic
      animation: auto    # auto | on | off
```

### Dashboard strategy

Create a new dashboard from scratch, open the raw configuration editor and replace everything with:

```yaml
strategy:
  type: custom:vallox-ventilation
  style: graphic
  animation: auto    # auto | on | off
```

### Setup wizard and model presets

Tell the dashboard what you have installed and it adapts: the integration it reads, the unit's name and model, and which heaters exist. Everything is optional; a configuration without these keys behaves exactly as before.

**Where the wizard is.** The wizard is the strategy's visual editor (Home Assistant 2026.5 and newer; sections 2026.11 and newer):

- **New dashboard:** Settings → Dashboards → Add dashboard → **Community dashboards** → **Vallox ventilation**. The wizard opens before the dashboard is created.
- **Section:** add a section, choose **Automatic section**, pick **Vallox ventilation**; the same wizard opens.
- **Graphic card:** the card editor has a form for view, name, model, post-heater type and exchanger layout.
- **YAML users** set the same keys by hand (below). The wizard shows the resulting YAML in its last step.

The wizard has five steps:

| Step | What you set | Notes |
|---|---|---|
| 1. Integration | `backend` | Lists what was detected (integration, mapped values, valloxesp 1.x/fork or 2.x). |
| 2. Unit | `name`, `model`, `model_name` | The model preset sets defaults for the next steps. |
| 3. Heaters | `heaters.pre`, `heaters.post` | Pre-heater fitted or not; post-heater none, electric or water. |
| 4. Entities | `entities` | Detected entities are pre-filled; change one to override it, clear it to hide it. |
| 5. Review | `exchanger.layout`, `exchanger.supply_fan`, `style`, `animation` | Shows each resolved value and whether it comes from the model or from you, plus the YAML. |

Only values that differ from the model preset are written to the configuration.

```yaml
strategy:
  type: custom:vallox-ventilation
  style: graphic
  backend: vallox2mqtt        # auto | vallox2mqtt | vallox | device | manual
  model: valloplus_500_se_r   # see presets below
  name: Ventilation
  heaters:
    pre: true                 # true | false | auto: electric pre-heater (frost protection before the exchanger)
    post: none                # none | electric | water | auto
```

**Integration (`backend`)**

| Value | Reads | Entity mapping |
|---|---|---|
| `auto` (default) | every supported integration found | as before |
| `vallox2mqtt` | the [valloxesp](https://github.com/kotope/valloxesp) component, your fork or kotope 2.x | by entity id / name. Kotope 2.0.0 additionally exposes `number.*_bypass_setpoint`, `number.*_motor_in_percent`, `number.*_motor_out_percent`; these are mapped too. Its extras (cell freeze alarm, filter warning, error relay, fault code, setpoints) are disabled by default: enable them to get the Defrost LED and alarms. |
| `vallox` | the Home Assistant core Vallox integration | by translation key. No defrost or bypass flag exists, so the cell state sensor (`defrosting`, `bypass`) drives the Defrost LED and the open bypass. |
| `device` | any integration, one device (`device_id`) | best-effort names (`outdoor`/`outside`, `supply`/`incoming`, `extract`/`inside`, `exhaust`, `efficiency`, fan) after the vallox2mqtt patterns. Override anything with `entities`. |
| `manual` | nothing is discovered | only what `entities` maps. |

With two integrations installed, a named `backend` decides which unit is drawn. Other integrations are listed in the wizard only when the device manufacturer, model or name contains "Vallox" or "Helios".

**Model presets (`model`)**

| `model` | Layout | Pre-heater | Post-heater | Notes |
|---|---|---|---|---|
| `generic` (default) | `standard` | unknown | unknown | The legacy behaviour. `model_name` adds a label. |
| `valloplus_500_se_r` | `outdoor_right`, supply fan before the cell | fitted | none | Outdoor air intake on the right. |
| `valloplus_500_se_l` | `standard`, supply fan after the cell | fitted | none | Outdoor air intake on the left; the manual describes it as the mirror image of R. |
| `vallox_se` | `standard` | unknown | unknown | Other RS485 SE units (096, 110, 121, 150, 270 SE, Digit SE, ValloPlus 350 SE). |
| `vallox_mv` | `standard` | unknown | unknown | Network MV units on the core integration. |

The 500 SE manual lists a post-heater as optional equipment, so those presets start with none; choose electric or water if you have one. Precedence for the drawing: explicit `exchanger:` keys, then `heaters`, then the model preset, then the defaults. The model label appears under the unit name on the exchanger drawing.

**What adapts**

| Setting | Effect |
|---|---|
| `heaters.post: none` | No post-heating zigzag, LED, status tile, history line or target tile. The Heating button becomes the Shower 30 min shortcut (see `exchanger.post_heater_slot`). |
| `heaters.post: water` | A water drop on the coil symbol, and water-heater frost wording: the Alarm LED tooltip and the error relay tile mention that a water coil's frost protection is reported on the error relay (manual §2.13 and §2.17). Electric and unknown types never show it. |
| `heaters.post: electric` or `auto` | The Heating button and LED stay. |
| `heaters.pre: false` | No Pre-heating LED, heater symbol, status tile or preheat setpoint. |
| `heaters.pre: auto` (default) | Shown when the integration reports it. |

An explicit `exchanger.post_heater: false/true` (the 1.2.9 option) still wins over `heaters.post`, so existing configurations keep working unchanged.

### Options

All options are optional and work for every strategy type.

| Option | Default | Description |
|---|---|---|
| `style` | `tiles` | Recommended: `graphic` for the wall-controller and animated exchanger. `tiles` is the strategy default and keeps the classic 1.1.0 built-in-card overview. |
| `section` | `all` | Section strategy only: `all` (overview and history in one section), `overview` or `history`. |
| `sections` | `[overview, history]` | View and dashboard only: which sections to show, in that order. |
| `max_columns` | `3` | View and dashboard only: maximum number of section columns. |
| `device_id` | first unit found | Pick a specific unit when you have more than one. Required for `backend: device`. |
| `backend` | `auto` | Which integration to read: `auto`, `vallox2mqtt`, `vallox`, `device`, `manual`. See [Setup wizard](#setup-wizard-and-model-presets). |
| `model` | none | Model preset: `generic`, `valloplus_500_se_r`, `valloplus_500_se_l`, `vallox_se`, `vallox_mv`. Sets defaults for layout and heaters. |
| `model_name` | preset name | Free-text label shown next to the unit name on the exchanger drawing. |
| `heaters` | from model | `{ pre: true\|false\|auto, post: none\|electric\|water\|auto }`. Hides what is not installed. |
| `name` | device name | Title shown in the heading. |
| `entities` | auto | Override or add entities by role, e.g. `outdoor: sensor.my_outdoor_temp`. Set a role to `null` to hide it. |
| `show` | see below | Turn each group off independently. Existing groups are unaffected. |
| `shower_boost_presets` | 15 min L6, 15 min L7, 30 min L6, 30 min L7 | List of `{minutes, level}` objects. Whole minutes 1–120 and fan levels 1–8; invalid entries are skipped. `[]` removes preset buttons. Your script must support the chosen values. |
| `exchanger` | see below | Graphic style only. Adapts the exchanger drawing to your unit: `layout`, `supply_fan` and `post_heater` (see [Exchanger layout options](#exchanger-layout-options)). Omit it to keep the default drawing. |
| `animation` | `auto` | Graphic style only. `auto` plays the airflow and fan animation unless the device asks for reduced motion; `on` always plays it; `off` never does and shows static flow-direction arrows instead. |

Roles for `entities`: `climate`, `fan`, `boost_switch`, `switch_type`, `profile`, `profile_duration`, `fan_speed`,
`outdoor`, `supply`, `extract`, `exhaust`, `supply_cell`, `efficiency`, `humidity`, `humidity_2`, `co2`,
`status`, `motor_in`, `motor_out`, `front_heating`, `post_heating`, `summer_mode`, `bypass_locked`, `cell_state`,
`supply_fan_rpm`, `extract_fan_rpm`, `service_counter`, `service_needed`, `filter_time`, `filter_date`,
`target_home`, `target_away`, `target_boost`.

New entity roles in 1.1.0:

| Group | Roles |
|---|---|
| Alarms | `filter_warning`, `error_relay`, `fault_code` |
| Protection | `cell_freeze_alarm` (heat-exchanger defrost; protection mode, not an alarm) |
| Built-in boost | `boost_remaining` |
| Unit setpoints (sensor tiles only) | `bypass_setpoint`, `preheat_setpoint`, `defrost_setpoint`, `defrost_hysteresis`, `post_heating_target`, `maximum_fan_speed`, and for valloxesp 2.x `motor_in_percent`, `motor_out_percent` |
| Shower package | `shower_boost`, `shower_timer`, `shower_active`, `shower_cancel` |
| Humidity package | `auto_humidity_enabled`, `auto_humidity_threshold`, `auto_humidity_rise`, `auto_humidity_level`, `auto_humidity_minutes`, `auto_humidity_cooldown` |

Integration roles match the entity id or friendly name, independent of the device prefix.
The core Vallox **Supply air targets** controls remain separate from the read-only **Unit setpoints**.
The existing `efficiency` role can map a measured heat recovery sensor; otherwise the flow strip uses the same guarded estimate as the temperature group.

`show` keys for the tiles style: `alarms`, `boost_remaining`, `unit_setpoints`, `temperature_flow`, `shower_boost`, and `auto_humidity`.
All default to enabled when their required entities exist, except `temperature_flow`: its automatic default additionally requires at least one new alarm, setpoint or boost-remaining sensor. That preserves the 1.0.0 output for older units. Set `temperature_flow: true` to opt in on any unit with the four temperatures, including core Vallox; `false` always hides it.

For `style: graphic`, also: `show.controller` and `show.exchanger` (both default on). Hiding a graphic does not bring back the tiles it replaced.

Package defaults resolve from `hass.states`, even without entity-registry entries:

| Role | Default entity |
|---|---|
| `shower_boost` | `script.vallox_shower_boost` |
| `shower_timer` | `timer.vallox_shower_boost` |
| `shower_active` | `input_boolean.vallox_shower_boost_active` |
| `shower_cancel` | `script.vallox_shower_boost_cancel` |
| `auto_humidity_enabled` | `input_boolean.vallox_auto_humidity_boost` |
| `auto_humidity_threshold` | `input_number.vallox_auto_humidity_threshold` |
| `auto_humidity_rise` | `input_number.vallox_auto_humidity_rise` |
| `auto_humidity_level` | `input_number.vallox_auto_humidity_boost_level` |
| `auto_humidity_minutes` | `input_number.vallox_auto_humidity_boost_minutes` |
| `auto_humidity_cooldown` | `timer.vallox_auto_humidity_cooldown` |

The shower group needs its start script. Countdown and cancel additionally require **all three** timer, active helper and cancel script, and are visible only while the active helper is on. The humidity group needs its enable toggle and shows the other helpers that exist. Override any default via `entities`, or set it to `null` to suppress it. The default package controls one unit and is attached to the first selected unit only. With multiple units, use `device_id` to select the package's unit; for additional packages use separate strategies with explicit helper mappings.

```yaml
- strategy:
    type: custom:vallox-ventilation
    name: Ventilation
    entities:
      outdoor: sensor.weather_station_temperature
      humidity: sensor.bathroom_humidity
```

```yaml
- strategy:
    type: custom:vallox-ventilation
    show:
      alarms: true
      boost_remaining: true
      unit_setpoints: false
      temperature_flow: true
      shower_boost: true
      auto_humidity: false
    shower_boost_presets:
      - minutes: 15
        level: 6
      - minutes: 30
        level: 7
    entities:
      shower_boost: script.my_shower_boost
      shower_timer: timer.my_shower_boost
      shower_active: input_boolean.my_shower_boost_active
      shower_cancel: script.my_shower_boost_cancel
```

### Optional shower and humidity package

The optional package adds timed fan boosts and humidity automation for **HA 2025.1+ and vallox2mqtt fan modes 1–8**. Core Vallox needs compatible scripts of its own. The dashboard creates no helpers or automations; tiles appear when package entities exist (or equivalent entities are mapped). Buttons call the boost script with `level` and `minutes` on tap; the strategy itself never calls services.

1. Copy [`packages/vallox_shower_boost.yaml`](packages/vallox_shower_boost.yaml) into `<config>/packages/`. Use this package or existing equivalents to avoid duplicate entities with suffixed ids.
2. Adjust **every** `climate.ventilation`, `switch.ventilation_switch` (built-in boost/fireplace) and `binary_sensor.ventilation` (unit power/status) to your unit. Replace **both** `sensor.bathroom_humidity` placeholders. For multiple bathrooms, duplicate the threshold trigger per sensor and add each sensor to the rise trigger list.
3. Enable packages in `configuration.yaml`, merging into an existing `homeassistant:` block:

   ```yaml
   homeassistant:
     packages: !include_dir_named packages
   ```

4. Check the HA configuration, restart to load the package, then reload the dashboard/browser to discover entities. Later script/automation edits can be reloaded where applicable; helper/package changes may require another restart. Installation and activation are manual.

Auto humidity boost is **off on first creation**, then its toggle restores across restarts. Enable it to trigger above the humidity threshold for one minute, or on a rise in one sensor update while at least 55%. Defaults are **65%, +8 percentage points, level 6, 30 minutes**, with a one-hour cooldown that survives restart. Numeric humidity helpers reset to their YAML `initial` values on restart; edit those defaults or remove their `initial` keys to restore values instead. Threshold changes are evaluated on the sensor's next update; pending one-minute thresholds do not survive restart. Leave the toggle off for manual boosts only.

Safety behaviour:

- Repeat taps restart the duration and may change the target without overwriting the original saved level/on flag. A unit that was off starts in `fan_only`; restoration resets its fan level and leaves it running.
- Completion or cancel restores only while the package owns the setting and the fan still matches the target. Fan confirmation waits up to 60 seconds; a timeout retains ownership and the timer for normal restoration.
- External fan changes, unit power-off or built-in boost release ownership without forcing a restore. Humidity automation skips active shower/built-in boosts.
- Saved state helpers survive restart. A restored running timer continues; if it expired while HA was stopped, startup cleanup restores once unit entities load. If they remain unavailable, cleanup times out without a fan command.

### Explicit YAML (no custom code)

If you prefer a plain dashboard with no custom resource, copy one of the generated sections from
[`examples/`](examples) and adjust the entity ids:

- [`examples/section-vallox2mqtt.yaml`](examples/section-vallox2mqtt.yaml)
- [`examples/section-core-vallox.yaml`](examples/section-core-vallox.yaml)

You can also generate one for your own entities in the browser console of your dashboard:
`copy(JSON.stringify(valloxDashboard.buildSection(document.querySelector("home-assistant").hass, {})))`

## Graphic style

This is the recommended dashboard. The looping animations at the top of this README are this view (Boost on, fan level 3). Add `style: graphic` to any section, view or dashboard strategy:

```yaml
strategy:
  type: custom:vallox-ventilation
  style: graphic
  animation: auto    # auto | on | off
  show:
    controller: true
    exchanger: true
```

Both drawings are also available directly, using the same resource:

```yaml
type: custom:vallox-graphic-card
view: controller   # or exchanger
# animation: auto            # auto | on | off
# device_id: your_device_id
# name: Ventilation
# show_status: true          # exchanger only; default true
# exchanger:                 # optional, see "Exchanger layout options"
#   layout: standard         # standard | outdoor_right
#   supply_fan: after_cell   # after_cell | before_cell (outdoor_right only)
#   post_heater: true        # false: hide zigzag + LED; Heating slot becomes Shower 30 min
#   post_heater_slot: auto    # auto | hide | { minutes: 30, level: 6 }
# entities:
#   outdoor: sensor.my_outdoor_temperature
```

The card uses the same discovery, `device_id`, `name` and `entities` overrides
(including `null` to suppress a role). No entity configuration is needed on vallox2mqtt.
The direct card picks the first selected unit. Strategy cards carry the selected unit's mappings.

Exchanger option `show_status` defaults to `true`: fan level appears beside the supply fan
and active boost at the top right, inside the graphic. The strategy sets `show_status: false`
when its controller is also shown, and `true` when `show.controller: false`. Alarms remain
visible independently. Set `show_status: false` on a direct exchanger to hide these badges.

The card picker lists **Vallox graphic**; change `view` in YAML to select the exchanger.

### Wall controller

The card is a flat digital wall controller: a header strip, status LEDs, an LCD and a row of action buttons.

Status LEDs appear only for roles that exist:

- **Power** (read-only; from the unit status entity, otherwise climate or fan)
- **Post-heating** and **Pre-heating**
- **Defrost** / **Abtauung** (heat-exchanger defrost: a protection mode, light blue when active, never an alarm), right after Pre-heating when the unit exposes `cell_freeze_alarm`
- **Summer mode**
- **Service** (service needed or a filter warning)
- **Alarm** (filter warning, error relay, or fault code > 0). Heat-exchanger defrost is shown separately as a protection mode, not as an alarm.
- **CO₂** and **humidity**, when you map those sensors

The LCD shows fan speed with adjacent −/+ controls. On vallox2mqtt those call `climate.set_fan_mode` with string modes `"1"` to `"8"`, bounded by the advertised `fan_modes` and `maximum_fan_speed`; sparse advertised modes are stepped through in order. The secondary readout starts at outdoor temperature; ▲/▼ cycle locally through the four duct temperatures, heat recovery, built-in boost time and the fault code when those exist. Core Vallox can show a fan percentage, but hides +/− because its percentages and profiles do not map to discrete Digit SE levels.

Boost, Heating and Shower light up with a soft accent fill (`aria-pressed`) while that mode is active:

- **Boost** calls only `switch.turn_on` on the boost/fireplace switch. It stays lit, and disabled, while that switch is on or `boost_remaining` is greater than zero, because vallox2mqtt cannot cancel built-in boost from Home Assistant. Remaining minutes appear on the button when that sensor exists.
- **Heating** toggles `climate` between `heat` and `fan_only`, only when both modes are advertised, and lights up while the climate entity is in `heat`. That mode only enables the L2 post-heater, so on a unit without one the button does nothing useful. With `exchanger.post_heater: false` this slot no longer shows a disabled Post-heating button. If the shower-boost script is available, it becomes **Shower 30 min** (German **Duschen 30 Min**): it calls the package script with 30 minutes and the first 30-minute preset level (default level 6), and lights up while the shower boost is active, just like the Shower button. Set `exchanger.post_heater_slot` to `{ minutes, level }` for another preset, or to `hide` to leave the slot empty. If no shower entity is configured (or `show.shower_boost` is false), the slot is hidden.
- **Shower** starts the first valid `shower_boost_presets` entry (default 15 minutes at level 6) when the package script exists, and lights up while `shower_active` is on or the shower timer is `active`.

All writes need a click, tap, or Enter/Space; no service is called while rendering. The three buttons stay in one row and remain tappable on a phone.

### Heat exchanger

The diagram is an abstract front-view of a ValloPlus-style unit, with Modell R duct numbering. It is an orientation aid, not an installation or physical duct-routing drawing.

- Four numbered ducts, left to right: **4** exhaust, **1** outdoor, **2** extract, **3** supply (4 and 2 sit farther back), each with its live temperature.
- Pleated **F7** (outdoor) and **G3** (extract) filters. The F7 label is a schematic component, not a measured filter condition.
- Pre-heater on the outdoor inlet below F7, post-heater on the supply outlet; they highlight when those binary sensors are on.
- Extract fan lower left, supply fan upper right.
- Dashed airflow crossing a tall hexagonal cell, with a heat-recovery percentage below the cell while bypass is closed (the unit's efficiency sensor when present; otherwise the same guarded extract-side estimate as the tiles style).
- Bypass follows the summer-mode sensor. When it is open, the recovery badge is hidden and supply takes a clear bottom route around the cell, with one right-angle crossing of the exhaust lane.

Airflow dashes and fans animate at a speed that follows fan level, and stop when the unit or the corresponding motor is off. If the browser or OS asks for reduced motion, or you set `animation: off`, the dashes freeze and static arrowheads still show the flow direction.

### Exchanger layout options

The default drawing (`standard`) is an abstract ValloPlus-style front view. Real units differ in where the ducts sit, where the supply fan is and whether a post-heater is fitted, so three optional keys under `exchanger:` adapt it. They work on the strategy (passed to both graphic cards) and on a direct `custom:vallox-graphic-card`. Without them the drawing is unchanged.

| Key | Values (default first) | Effect |
|---|---|---|
| `layout` | `standard`, `outdoor_right` | `standard`: ducts left to right are 4 exhaust, 1 outdoor, 2 extract, 3 supply. `outdoor_right`: 4 exhaust, 3 supply, 2 extract, 1 outdoor, with outdoor air entering on the right. The cell stays the default upright hexagon. Port 3 sits above the upper-left face and port 2 above the upper-right face, so those connections are vertical. Extract crosses the cell from the upper-right face to the lower-left; outdoor air comes up from the lower-right face to the upper-left. The two diagonals cross at the centre. F7 and the supply fan sit on the right-hand outdoor lane; G3 sits on the extract inlet. |
| `supply_fan` | `after_cell`, `before_cell` | Only used with `layout: outdoor_right`. `before_cell` puts the supply fan on the outdoor lane, ahead of the pre-heater and the cell; the extract fan stays after the cell on the exhaust lane. `after_cell` puts it on the supply lane. |
| `post_heater` | `true`, `false` | `false` is for units that only have a pre-heater (`front_heating`). It hides the post-heater zigzag in the exchanger and the Post-heating LED in the controller, whatever the `post_heating` entity reports. The Heating button is not shown as a disabled Post-heating control. Instead, that slot becomes a **Shower 30 min** shortcut when the shower-boost script exists (see `post_heater_slot`). Heating mode only enables the L2 post-heater, so on those units a Heating button would otherwise do nothing. To drop only the zigzag, or to hide a heater entity entirely, you can also set the role to `null` in `entities`. |
| `post_heater_slot` | `auto`, `hide`, `{ minutes, level }` | Only used when `post_heater` is `false`. `auto` (default) places a **Shower 30 min** button in the Heating slot: it calls `script.vallox_shower_boost` (or your `entities.shower_boost` override) with `minutes: 30` and the level from the first 30-minute entry in `shower_boost_presets` (or level 6). The button lights up while `shower_active` is on or the shower timer is `active`. `{ minutes, level }` uses that preset instead (whole minutes 1–120, levels 1–8). `hide` leaves the slot empty. If the shower script is not configured, or `show.shower_boost` is false, the slot is hidden. |

For example, a Vallox ValloPlus 500 SE with a pre-heater only, outdoor air on the right-hand duct and the supply fan ahead of the cell:

```yaml
type: custom:vallox-graphic-card
view: exchanger
exchanger:
  layout: outdoor_right
  supply_fan: before_cell
  post_heater: false
  # post_heater_slot: auto    # auto | hide | { minutes: 30, level: 6 }
```

or on the strategy:

```yaml
strategy:
  type: custom:vallox-ventilation
  style: graphic
  exchanger:
    layout: outdoor_right
    supply_fan: before_cell
    post_heater: false
```

In `outdoor_right`, the cell stays the default upright hexagon and the flows are point-symmetric around its centre. The pre-heater sits on the right-hand outdoor lane in front of the cell, the heat-recovery badge stays under the cell, and the open bypass runs down the right, under the cell and up to the supply port, crossing the exhaust lane once at a right angle. The card shows an error for invalid values; the strategy ignores them. Preview both drawings offline with `tools/render/index.html?sample=500se&exchanger=outdoor_right` and `node tools/render/capture-layout.mjs <out-dir>`.

### Layout, theme and motion

Graphic cards stack full width (12-column section slots) on every screen size, with automatic row height so there is no reserved empty gap. A remaining half-width tile, such as Switch function, also fills its row. Standalone cards use the same full-width, automatic-row defaults. On tablets and laptops the drawing is centred and capped at 600 px (the SVG viewBox width) so the whole diagram stays in view at the designed size; on a phone the card still fills the column.

The graphic overview keeps the alarm banner and groups, shower and humidity controls, setpoints, service details and history. It removes the duplicated climate, boost, temperature, efficiency, fan motor, heater and summer-mode tiles and the temperature flow strip. Supply-after-cell, RPM, cell-state and bypass-lock tiles remain when available. `show.controller` and `show.exchanger` hide each graphic independently. Existing group switches still apply; `show.alarms`, `show.boost_remaining` and `show.shower_boost` also suppress the corresponding graphic details. `show.temperature_flow` applies only to tiles style, since the diagram replaces that strip.

Colours follow the active Home Assistant theme (CSS variables), including light and dark mode, with neutral gray fallbacks. In dark mode the F7/G3 labels, duct numbers and filter pleats use the theme's light text colours (`--primary-text-color` / `--secondary-text-color`) so they stay readable; the light-mode look is unchanged.

The `animation` option (strategy or card, default `auto`) controls the airflow and fans:

| Value | Behaviour |
|---|---|
| `auto` | Play the animation unless the device asks for reduced motion |
| `on` | Always play it, even when the OS asks to reduce motion |
| `off` | Never play it; show static flow-direction arrows instead |

Windows reports reduced motion when **Animation effects** or **Animate controls and elements inside windows** is off. Android does the same for **Remove animations**, animator duration scale off, or some battery-saver modes. After an update, reset the Home Assistant Companion frontend cache or hard-refresh the browser if a device still shows an older build.

### Roles used by the graphics

| Display | Entity roles |
|---|---|
| Fan level / controls / power | `climate`, `fan`, `fan_speed`, `maximum_fan_speed`, `status` |
| Four ducts / LCD | `outdoor`, `supply`, `extract`, `exhaust` |
| Heat recovery | `efficiency`, otherwise the guarded extract-side estimate, clamped 0–100%, only if extract minus outdoor ≥ 4 K |
| Fans / heaters / bypass | `motor_in`, `motor_out`, `front_heating`, `post_heating`, `summer_mode` |
| Service / alarms | `service_needed`, `filter_warning`, `error_relay`, `fault_code` > 0 (0 / unknown / unavailable stay a neutral "No fault", not red) |
| Protection | `cell_freeze_alarm` (heat-exchanger defrost: the supply fan pauses; not a fault) |
| Built-in boost | `boost_switch`, `boost_remaining` (minutes) |
| Optional indicators / shower | `co2`, `humidity`, `humidity_2`, `shower_boost`, `shower_active`, `shower_timer` |

Missing roles are omitted; unavailable numeric readings show **—**. Recovery is an
estimate unless an efficiency sensor exists. Indicators show reported states, not sensor
threshold alarms.

Both views share HA theme typography, strokes and corner radii, with English and German
labels. All graphics are original MIT artwork drawn from scratch, with no external
images, fonts, third-party cards or build step. Manual images were viewed only for
component orientation; no manual or GPL Helios/Vallox artwork or code is included.

### Recent graphic updates

- **1.3.0** — Defrost as a status LED next to Pre-heating; setup wizard for backend, model, heaters and entity overrides. Existing dashboards are unchanged.
- **1.2.11** — Neutral fault code at 0; heat-exchanger defrost as a protection mode; when no post-heater is fitted, the Heating slot becomes a Shower 30 min shortcut.
- **1.2.10** — Point-symmetric (180°) cell crossing for `layout: outdoor_right`, with an upright cell and straight exterior duct runs. The default drawing is unchanged.
- **1.2.9** — Optional `exchanger:` layout for units such as the ValloPlus 500 SE, and a disabled Post-heating button when no post-heater is fitted.
- **1.2.8** — Drop the heading status badge that Home Assistant showed as "A/C" (this is a ventilation unit).
- **1.2.7** — Brighter F7/G3 labels, duct numbers and filter pleats in dark mode.
- **1.2.6** — `animation: auto|on|off`, static arrows under reduced motion, and lit Boost/Heating/Shower buttons.
- **1.2.5** — 600 px width cap so the complete animation stays visible on tablets and laptops.
- **1.2.4** — Neutral gray fallbacks instead of a teal tint (cards already follow the HA theme).
- **1.2.3** — Restored the 1.2.1 flat look, keeping the 1.2.2 sizing and ValloPlus exchanger shape.
- **1.2.2** — Full-width stacked graphics on phones, no layout gap, more realistic controller and exchanger.

Offline preview and screenshot instructions: [tools/render](tools/render/README.md).
The harness uses sanitized fixture samples (6/17/21/9 °C, level 3, post-heat on,
12 minutes of built-in boost, so the Boost button appears lit) with the airflow animation playing.
Animated GIFs of this view are at the top of this README; the stills below are single frames of the same sample.

| Light theme | Dark theme |
|---|---|
| ![Graphic style, light](images/graphic-light.png) | ![Graphic style, dark](images/graphic-dark.png) |

Phone sections layout (390 px, strategy grid sizing; includes the following switch tile): [light](images/graphic-mobile-light.png) · [dark](images/graphic-mobile-dark.png) · [German](images/graphic-mobile-de.png).

## Classic overview style

The tiles style (`style: tiles`, also the strategy default if you omit `style`) uses only built-in Home Assistant cards. It is unchanged from 1.1.0:

```yaml
strategy:
  type: custom:vallox-ventilation
  style: tiles
```

![Overview and history](images/section-desktop.png)

*Full tiles dashboard: overview at the top, history below. From a real Vallox Digit SE running vallox2mqtt.*

| Overview (mobile) | History (mobile) | Section (desktop column) |
|---|---|---|
| ![Overview](images/overview-mobile.png) | ![History](images/history-mobile.png) | ![Section](images/section-desktop.png) |

*Mobile and column crops of the same dashboard (tiles style).*

## Expected entities (vallox2mqtt / valloxesp)

Typical entity ids on a Digit SE / ValloPlus SE unit (prefix may differ):

| Role | Example entity |
|---|---|
| Climate / fan mode | `climate.ventilation` (`fan_mode` `"1"`–`"8"`, `hvac_mode` `heat` / `fan_only`) |
| Built-in boost | `switch.ventilation_switch`, `sensor.ventilation_boost_remaining`, `sensor.ventilation_switch_type` |
| Temperatures | `sensor.ventilation_outside_temperature`, `_incoming_temperature`, `_inside_temperature`, `_exhaust_temperature` |
| Motors / heaters | `binary_sensor.ventilation_motor_in`, `_motor_out`, `_front_heating`, `_post_heating` |
| Modes / service | `binary_sensor.ventilation` (status), `_summer_mode`, `_service_needed`, `sensor.ventilation_service_counter` |
| Alarms | `binary_sensor.ventilation_filter_warning`, `_error_relay`, `sensor.ventilation_fault_code` |
| Protection | `binary_sensor.ventilation_cell_freeze_alarm` (heat-exchanger defrost) |
| Setpoints | `sensor.ventilation_bypass_setpoint`, `_preheat_setpoint`, `_defrost_setpoint`, `_defrost_hysteresis`, `_post_heating_target`, `_maximum_fan_speed` |
| Optional package | `script.vallox_shower_boost`, `timer.vallox_shower_boost`, `input_boolean.vallox_shower_boost_active`, `script.vallox_shower_boost_cancel`, `input_boolean.vallox_auto_humidity_boost`, and the related `input_number` / cooldown timer helpers |

Core Vallox uses different entity names (`fan.*`, efficiency, filter date, supply-air targets, …); discovery still picks them up by role.

## Limitations

On a typical vallox2mqtt Digit SE / ValloPlus SE bus:

- No power-off write path from the climate entity (power indicator is read-only in the graphic).
- No measured airflow or electrical power.
- No bypass flap position sensor (summer mode is the available proxy).
- Heat-exchanger defrost (`cell_freeze_alarm`) is a protection mode from the unit's alarm byte, not a fault. The supply fan pauses when exhaust air after the cell reaches the Frostschutz setpoint.
- Built-in boost can be turned **on** from HA, but not cancelled (vallox2mqtt limitation).
- No unit CO₂ or humidity on the bus; those indicators appear only if you map external sensors.
- Heat-recovery estimate uses extract and exhaust air. Supply air can read low when the bypass is open (summer mode) or after defrost cycles — treat the number as a trend, not a lab value.
- Core Vallox keeps its existing fan/profile tiles; the graphic can show fan percentage, but hides +/− because core percentages/profiles do not map to discrete Digit SE levels.

## Notes

- **vallox2mqtt temperatures** have no `device_class` or `state_class`, so Home Assistant keeps no long-term statistics for them. The history cards use the recorder history (10 days by default).
- The strategies only read states and never call services by themselves. Tile and graphic controls act only when you tap them.

## Development

```bash
node tests/run.mjs                                    # strategy tests against real and synthetic fixtures
node tests/explicit.mjs fixture_vallox2mqtt_1_2.json Ventilation   # print an explicit section as JSON
node tests/explicit.mjs fixture_vallox2mqtt_1_2.json Ventilation en --yaml # YAML with example header
```

The 1.2 fixture is sanitized from the reference states/registry and contains generic unit and package entities only.
All three fixtures have saved 1.1.0 section/view snapshots for byte-identical default/tiles regression checks;
the old MQTT fixture also retains its 1.0.0 comparison. Offline graphic tests cover SVG rendering,
escaping, missing/unavailable roles, selective updates, keyboard actions, service payloads,
fan limits, boost/heating guards, strategy propagation and EN/DE label parity.

## License

[MIT](LICENSE). Graphics are original artwork drawn for this project. No Helios / GPL assets are reused.
