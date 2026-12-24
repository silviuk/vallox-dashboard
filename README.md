# Vallox Dashboard for Home Assistant

[![HACS](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://hacs.xyz/)
[![Release](https://img.shields.io/github/v/release/silviuk/vallox-dashboard.svg)](https://github.com/silviuk/vallox-dashboard/releases)
[![Validate](https://github.com/silviuk/vallox-dashboard/actions/workflows/validate.yml/badge.svg)](https://github.com/silviuk/vallox-dashboard/actions/workflows/validate.yml)

A Lovelace UI for **Vallox ventilation units**. Current release: **1.9.0**.

| Light (desktop) | Dark (phone) |
|---|---|
| ![Graphic ventilation dashboard, light](images/graphic-animated-light.gif) | ![Graphic ventilation dashboard, dark phone](images/graphic-animated-mobile-dark.gif) |

*Wall controller and animated ValloPlus heat exchanger. Sample: stored fan level 3, built-in Boost running — the display reads `8 (Boost)` / `8 (Stoßlüftung)`, and the button shows `Boost · L8 · 12 min`. English and German; light and dark follow the Home Assistant theme.*

It ships as section, view and dashboard strategies (`custom:vallox-ventilation`) plus `custom:vallox-graphic-card`. Entities are discovered automatically. The recommended style is `style: graphic`; `style: tiles` keeps a classic built-in-card overview.

| Integration | Units | Notes |
|---|---|---|
| [vallox2mqtt](https://github.com/kotope/valloxesp) (RS485 ESP) | Digit SE, ValloPlus SE, other RS485 models | Fan modes 1–8, boost/fireplace switch, heaters, service, 1.2 extras (defrost, alarms, setpoints) |
| [Vallox](https://www.home-assistant.io/integrations/vallox/) (HA core) | MV series | Profiles, efficiency, RPMs, filter date, supply-air targets; `cell_state` drives the Defrost LED and bypass |
| Other (ESPHome, MQTT, Modbus, …) | Any device you pick | Best-effort name matching; override with `entities` |

## Quick start

Requires Home Assistant **2025.1.0** or newer.

1. In **HACS** or **Marketplace**, add the custom repository `https://github.com/silviuk/vallox-dashboard` as a **Dashboard** plugin, install the latest release, and **refresh the browser** (no Home Assistant restart). Marketplace (2026.11+) serves `/local/community/vallox-dashboard/vallox-dashboard.js`; classic HACS uses `/hacsfiles/vallox-dashboard/vallox-dashboard.js`.
2. Add the dashboard: **Settings → Dashboards → Add dashboard → Community dashboards → Vallox ventilation**. The [setup wizard](#setup-wizard) asks for the integration, unit name and model, and heaters. Or paste YAML:

```yaml
strategy:
  type: custom:vallox-ventilation
  style: graphic
  animation: auto    # auto | on | off
```

The same `strategy` block works for a view or a section (`sections:`). Manual install: copy `dist/vallox-dashboard.js` to `<config>/www/` and add a JavaScript-module resource for `/local/vallox-dashboard.js`.

![Setup wizard](images/setup-wizard.png)

*The five-step wizard (integration, unit, heaters, entities, review). Existing dashboards without these keys keep working unchanged.*

## Setup wizard

The wizard is the strategy editor (dashboards: HA 2026.5+; sections: 2026.11+). The graphic card has a shorter form for view, name, model, heaters and layout. Only values that differ from the model preset are written.

| `backend` | Reads |
|---|---|
| `auto` (default) | Every supported integration found |
| `vallox2mqtt` | valloxesp (your fork or kotope 2.x). 2.0.0 also maps bypass-setpoint and fan-balance numbers |
| `vallox` | Core integration, including `cell_state` |
| `device` | One device (`device_id`); best-effort names, then `entities` |
| `manual` | Only what `entities` maps |

| `model` | Defaults |
|---|---|
| `generic` | Legacy drawing |
| `valloplus_500_se_r` | Outdoor air on the right, supply fan before the cell, pre-heater fitted, no post-heater |
| `valloplus_500_se_l` | Mirror of R (manual); unverified against a real L unit |
| `vallox_se` / `vallox_mv` | Generic SE (RS485) and MV (core) starting points |

`heaters.pre`: `true` / `false` / `auto`. `heaters.post`: `none` / `electric` / `water` / `auto`. No post-heater hides post-heating controls and puts a Shower shortcut in that slot. Water-coil frost wording appears only for a water post-heater. An explicit `exchanger.post_heater` from 1.2.9 still wins, so older configs are unchanged.

## Config reference

All options are optional and apply to every strategy type.

| Option | Default | Description |
|---|---|---|
| `style` | `tiles` | `graphic` (recommended) or `tiles` |
| `section` | `all` | Section strategy: `all`, `overview` or `history` |
| `sections` | `[overview, history]` | View and dashboard: sections to show |
| `max_columns` | `3` | View and dashboard |
| `device_id` | first unit | Required for `backend: device` |
| `backend` | `auto` | See above |
| `model` / `model_name` | — | Preset and optional exchanger label |
| `heaters` | from model | `{ pre, post }` |
| `name` | device name | Heading title |
| `entities` | auto | Override a role, or set it to `null` to hide it |
| `show` | see below | Turn groups off independently |
| `shower_boost_presets` | 15 min L6/L7, 30 min L6/L7 | `{minutes, level}` list (1–120 min, levels 1–8) |
| `exchanger` | default drawing | `layout`: `standard` \| `outdoor_right`; `supply_fan`: `after_cell` \| `before_cell`; `post_heater`: `true` \| `false`; `post_heater_slot`: `auto` \| `hide` \| `{ minutes, level }`; `defrost_stops_supply_fan`: `true` (default) \| `false` |
| `animation` | `auto` | `auto` (respects reduced motion), `on`, or `off` (static arrows) |

**Roles** for `entities`: `climate`, `fan`, `boost_switch`, `switch_type`, `profile`, `profile_duration`, `fan_speed`, `outdoor`, `supply`, `extract`, `exhaust`, `supply_cell`, `efficiency`, `humidity`, `humidity_2`, `co2`, `status`, `motor_in`, `motor_out`, `front_heating`, `post_heating`, `summer_mode`, `bypass_locked`, `cell_state`, `supply_fan_rpm`, `extract_fan_rpm`, `service_counter`, `service_needed`, `filter_time`, `filter_date`, `target_home`, `target_away`, `target_boost`, `filter_warning`, `error_relay`, `fault_code`, `cell_freeze_alarm`, `boost_remaining`, `bypass_setpoint`, `preheat_setpoint`, `defrost_setpoint`, `defrost_hysteresis`, `post_heating_target`, `maximum_fan_speed`, `motor_in_percent`, `motor_out_percent`, plus the [package](#optional-package) roles below.

`show` keys: `alarms`, `boost_remaining`, `unit_setpoints`, `temperature_flow`, `shower_boost`, `auto_humidity`, `fan_schedule`; for graphic also `controller` and `exchanger`. `temperature_flow` defaults on only when a 1.2 extra also exists, so older units keep their 1.0 layout; set `true` to opt in.

### Weekly fan scheduling

The **Weekly fan schedule** card appears on both overview styles when Home Assistant has the Schedule integration and the climate entity exposes numeric fan modes such as vallox2mqtt levels 1–8.

1. As a Home Assistant administrator, expand **New schedule**, enter a name and select **Add schedule**. It appears in **Saved schedules**, where you can load it again at any time. If your installation omits the Schedule integration, load it first by adding a Schedule helper in **Settings → Devices & services → Helpers**.
2. Select a day, add a block, enter its start and end in 24-hour `HH:MM` format, and select its fan speed. Select **Save day** before editing another day. To cross midnight, end the first block at `24:00` and start a block on the following day at `00:00`.
3. Use **Activate selected** to run that schedule. One schedule per unit runs at a time. Picking another name from the dropdown only loads it for editing. **Next scheduled change** shows the next time and speed for the active schedule in Home Assistant’s time zone.
4. **Pause schedule** temporarily stops the active schedule. **Resume schedule** applies the active block if there is one. **Delete selected** removes the selected schedule after confirmation. Deleting the active schedule stops scheduling until you activate another one.

Open **Copy day to…** and select **Weekdays**, **Weekend**, or individual days. Adjust the selection and confirm **Save and copy**. This saves the current day including pending edits and replaces the selected days in the same profile.

Choose a weekday using the seven buttons. A dot marks days with saved blocks. The timeline previews the selected day from midnight to midnight, with taller bars for higher speeds. Use × to remove a block, then **Save day** to apply your edits. The save button becomes available when the day has changes.

Home Assistant applies each block through the standard climate fan-speed action, including after Home Assistant starts or the unit comes back online during a block. Saving changes to an active block can apply its speed immediately. Between blocks, the unit keeps its current speed. Use the dashboard schedule or the Vallox panel’s weekly timer so two schedules do not issue competing commands. This feature uses the existing fan control and works with advanced writes locked. No CO₂ or humidity sensors are needed.

Home Assistant stores each profile as a Schedule helper and uses a single automation to run the selected profile. Hiding the card with `show: { fan_schedule: false }` leaves the automation running. Pause it first if you want to stop scheduling. For a manually configured view, add `type: custom:vallox-fan-schedule-card` with `entity: climate.your_vallox`.

### Advanced ValloxESP writes

Starting with [Vallox Dashboard 1.4.0](https://github.com/silviuk/vallox-dashboard/releases/tag/1.4.0), **Unit setpoints** in both overview styles includes **Enable advanced writes** when the integration exposes the switch. Update both the ESP firmware and the `vallox2mqtt` integration from the [advanced-writes branch](https://github.com/silviuk/valloxesp/tree/feature/advanced-register-writes). The fork's `master` tracks kotope's upstream and continues to use the standard read-only telemetry for these four settings.

Tap the switch twice within ten seconds. Editors appear for available number entities while the firmware reports the five-minute window open. Tap the switch again to relock. A read-only sensor stays visible whenever its editor is unavailable.

The editors are Home Assistant sliders and use the number entity's range and
step. If enabled, the bypass and fan-balance numbers also appear as sliders
while the dashboard is unlocked. With a **ValloPlus 500 SE L or R** model
selected, the dashboard shows a range and factory reference table alongside
the sliders. Factory references are informational and the sliders start at the
unit's current values.

| Setting | Range | Factory / reference |
|---|---|---|
| Maximum fan level | 1–8 | 8 |
| Preheat setpoint | −6 to 15 °C | 6 °C |
| Defrost setpoint | −6 to 15 °C | 4 °C |
| Defrost hysteresis | 1–10 K | 3 K |
| Bypass setpoint | 0–25 °C | 12 °C |
| Supply and extract fan balance | 0–100% (integration range) | 100% each (panel reference) |

The [operating manual, §§2.11, 3.3.13–14 and 3.5](https://vallox.de/wp-content/uploads/2023/09/11_BW_ValloPlus_SE_500_f04-2011.pdf)
does not specify a fan-balance minimum. The
[technical manual, pp. 11–12 and 13–14](https://vallox.de/wp-content/uploads/2023/09/ValloPlus_500-SE_Technik_08_2011.pdf)
specifies the frost-setting ranges and requires the preheat threshold to stay
at least 1 °C above the defrost threshold. These references apply to the
standard SE 500 and SE 500 VKL variants.

Enable the relevant number entities in Home Assistant and reload the dashboard. Preheat and defrost also require their respective per-unit firmware opt-ins. To override discovery, use the wizard’s **Entities** step or map `advanced_write_lock` for the switch and `maximum_fan_speed_setting`, `preheat_setpoint_setting`, `defrost_setpoint_setting`, and `defrost_hysteresis_setting` for the numbers. The corresponding roles without `_setting` are the read-only sensors.

Still images of the same sample: [light](images/graphic-light.png) · [dark](images/graphic-dark.png) · phone [light](images/graphic-mobile-light.png) · [dark](images/graphic-mobile-dark.png) · [German](images/graphic-mobile-de.png).

## Graphic controls

- **+/−** change the climate fan mode (vallox2mqtt levels 1–8, clamped to `maximum_fan_speed`).
- **Boost** shows `Boost · L{max} · 45 min` (manual §2.16 Stoßlüftung: 45 minutes at the configured maximum). If `switch_type` is fireplace / Kamin, the label is `Fireplace · 15 min` instead. While the built-in boost is running, the remaining time replaces the duration when `boost_remaining` exists, and the fan display shows `8 (Boost)` / `8 (Stoßlüftung)` (the configured maximum) instead of the stored `fan_mode`; fireplace shows `Fireplace` / `Kamin`. A press opens a confirmation dialog first (Home Assistant's native dialog, or a matching fallback). Start explains that the unit can't cancel Boost; stop explains that only the previous fan level is restored and the unit timer may keep running. Escape or Cancel leaves the unit unchanged. A first confirmed press turns the switch on. A second confirmed press **cannot cancel the unit timer**: both the Digit protocol (`71H` activate-only, `79H` remaining is read-only) and vallox2mqtt (`activate_switch: true` only; `turn_off` is a no-op) refuse an off command, and another activation would only extend the timer. The dashboard instead restores the fan level that was in use before Boost was pressed. After a reload that level may be unknown; use +/− or wait for the timer. A firmware change would be needed for a true cancel.
- **Heating** toggles `climate` between `heat` and `fan_only` when a post-heater is configured. With no post-heater this slot becomes the Shower shortcut (default 30 min at level 6), or is hidden.
- **Shower** buttons show `Shower · L{level} · {minutes} min`. A press starts `script.vallox_shower_boost`. Pressing an **active** Shower button stops it with `script.vallox_shower_boost_cancel` and shows remaining time from the package timer when available.
- **Defrost** sits next to Pre-heating as a light-blue LED (never red): heat-exchanger defrost is a protection mode, not a fault. The fault-code readout is red only when the code is greater than 0.
- **Defrost on the exchanger drawing:** while the defrost entity is on, the supply fan is drawn stopped (dimmed, not spinning) with a small **Defrost** / **Abtauung** label, and the supply-side airflow is paused; the extract fan and extract airflow keep moving. The supply-fan sensor (`motor_in`) does not follow defrost on every firmware, so the defrost flag wins. Manual §2.12 describes defrost as stopping the supply fan. Set `exchanger.defrost_stops_supply_fan: false` (or **No** in the wizard's Heaters step) to follow the fan sensors instead.

The exchanger is an orientation drawing (original MIT artwork), not an installation plan. `layout: outdoor_right` uses a point-symmetric duct routing for units such as the ValloPlus 500 SE. Offline preview: [tools/render](tools/render/README.md).

## Optional package

[packages/vallox_shower_boost.yaml](packages/vallox_shower_boost.yaml) adds timed shower boosts and optional auto humidity boost for HA 2025.1+ and vallox2mqtt fan modes 1–8. The boost tiles appear when the package entities exist (or are mapped with `entities`):

| Role | Default entity |
|---|---|
| `shower_boost` / `shower_cancel` | `script.vallox_shower_boost` / `script.vallox_shower_boost_cancel` |
| `shower_timer` / `shower_active` | `timer.vallox_shower_boost` / `input_boolean.vallox_shower_boost_active` |
| `auto_humidity_*` | `input_boolean.vallox_auto_humidity_boost` and the related `input_number` / cooldown timer |

For a second unit, map helpers explicitly. To generate a plain YAML section with no custom code: `node tests/explicit.mjs fixture_vallox2mqtt_1_2.json Ventilation en --yaml`.

## Limitations

On a typical vallox2mqtt Digit SE / ValloPlus SE bus:

- No power-off write path from the climate entity.
- No measured airflow or electrical power, and no bypass flap position (summer mode is the proxy).
- Heat-exchanger defrost is a protection mode, not a fault.
- Built-in boost can be started from HA but not cancelled on the unit; the graphic only restores the previous fan level, after a confirmation dialog.
- No unit CO₂ or humidity on the bus unless you map external sensors.
- The heat-recovery estimate is a trend, not a lab value.
- Core Vallox keeps profile/percentage tiles; the graphic hides +/− when there are no discrete 1–8 levels.

vallox2mqtt temperatures often have no `device_class`, so long-term statistics may be missing; history cards use the recorder. Strategies only read state; services run only when you tap a control.

## Development

```bash
node tests/run.mjs
```

Official screenshots: `node tools/render/capture.mjs` and `node tools/render/capture-anim.mjs` (see [tools/render](tools/render/README.md)). Changelog: [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE). Graphics are original artwork drawn for this project. No Helios / GPL assets are reused.
