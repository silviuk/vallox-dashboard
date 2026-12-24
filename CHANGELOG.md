# Changelog

## Unreleased

## 1.9.0

- Copy daily fan speeds and time blocks to weekdays, the weekend, or a custom selection. Review the destination days before confirming. Save and copy includes edits to the source day.

## 1.8.0

- Fix schedule buttons and fields that ignored browser clicks and typing.
- Pick a weekday directly, see which days have saved blocks and preview fan speeds on a 24-hour timeline.
- Keep new schedule creation collapsed while editing an existing profile.

Refresh the dashboard after installation.

## 1.7.2

- Document where schedule selectors, time blocks, and actions appear on desktop and narrow cards.

## 1.7.1

- Align controls across the full weekly schedule card and stack related controls on narrower cards. Collapse empty status and error space.

## 1.7.0

- Save multiple named weekly fan schedules. Create, load from the dropdown, edit, activate, or delete each schedule. Only the active schedule controls the fan.

## 1.6.0

- Add a weekly fan schedule card with per-block speeds, the next scheduled change, and pause/resume. Home Assistant runs the schedule through its native Schedule helper and an automation using the existing fan-speed control.

## 1.5.0

- Add lock-gated sliders for supported ValloxESP settings, including bypass and fan balance when their number entities are enabled. The ValloPlus 500 SE L/R profiles show manual ranges and factory references while unlocked.

## 1.4.1

- Keep routine controls and status tiles when their corresponding graphic is hidden. Fall back to the Tiles overview when both graphics are hidden.
- Recheck the unit and current Boost state after confirmation. An active Shower button with an unavailable cancel script is disabled, and identical Shower presets are shown once.
- Allow the setup wizard to map advanced write entities manually. Keep manually mapped number controls behind the write lock.

## 1.4.0

- Discover the ValloxESP advanced-write switch and four writable settings. Show live, lock-gated editors in both overview styles, with read-only telemetry available while locked and for unsupported settings. The graphic fan display uses the reported maximum from the new number entity when available.

## 1.3.3

- While heat-exchanger defrost is on, the exchanger drawing shows the **supply fan stopped** (dimmed, no spin) with a small **Defrost** / **Abtauung** label beside it, and pauses the supply-side airflow; the extract fan and extract airflow keep animating. This follows manual §2.12 and takes precedence over the supply-fan sensor (`motor_in`), which does not change during defrost on every firmware. New option `exchanger.defrost_stops_supply_fan` (default `true`), also in the setup wizard's Heaters step and the card editor. The Defrost and Pre-heating LEDs are unchanged.

## 1.3.2

- While the built-in Boost is running, the controller and exchanger fan display show the boost level with a marker (`8 (Boost)` / `8 (Stoßlüftung)`), using the configured maximum fan speed rather than the stored `fan_mode`. A fireplace switch shows `Fireplace` / `Kamin` instead.
- The Boost button (not Shower) asks for confirmation before starting or stopping. The start dialog explains that the unit can't cancel Boost; the stop dialog explains that only the previous fan level is restored and the unit timer may keep running. English and German strings; Escape or Cancel does nothing. In Home Assistant the dialog uses `cardHelpers.showConfirmationDialog`; offline previews use a matching `<dialog>`.
- Recapture the official README looping GIFs so the sample shows `8 (Boost)` rather than the stored `3 / 8`.

## 1.3.1

- Controller **Boost** and **Shower** buttons show the name, target level and duration (for example `Boost · L8 · 45 min` and `Shower · L6 · 30 min`). While a boost is running they show the remaining time when the unit or package timer provides it. Pressing an active Shower button stops it with `script.vallox_shower_boost_cancel`. Pressing an active Boost button cannot clear the unit's built-in timer — the Digit protocol and vallox2mqtt can only start or extend it — so the dashboard falls back to restoring the previous fan level. After a reload the previous level may be unknown; use +/− or wait for the timer.
- Remove leftover `verify_1.2.5` / `1.2.6` / `1.2.7` screenshot folders and ignore them so they do not return. Compact the README and regenerate the official graphic screenshots.

## 1.3.0

- **Setup wizard.** The strategies now register with Home Assistant 2026.5+ (dashboards) and 2026.11+ (sections) and open a five-step wizard (integration, unit name and model, heaters, entities, review) before a dashboard is created; the graphic card gets a form editor. It writes the new optional keys `backend`, `model`, `model_name` and `heaters` (`pre`, `post`). Existing configurations are unchanged.
- **Heaters.** `heaters.post: none | electric | water` and `heaters.pre` hide what is not installed (LED, heater symbol, tiles, history, targets). A water coil gets a drop symbol and water-heater frost wording on the Alarm LED tooltip and the error relay tile; other types never show it.
- **Models.** Presets for ValloPlus 500 SE R and L, Vallox SE, Vallox MV and generic set the exchanger layout, supply-fan position and heater defaults, all overridable. The model label shows under the unit name on the exchanger.
- **Backends.** `backend: auto | vallox2mqtt | vallox | device | manual`. Kotope valloxesp 2.0.0 number entities (bypass setpoint, supply/extract fan balance) are mapped. On the core Vallox integration the cell state drives the Defrost LED and the open bypass. Other integrations can be used by picking their device (best-effort names, manual override).
- A controller without boost, heating or shower buttons no longer reserves an empty strip below the display.

- Show heat-exchanger defrost as a **Defrost** / **Abtauung** status LED right after Pre-heating on the controller, in the same LED style, light blue when on and never red. The "Defrost protection" text under the exchanger drawing is gone. The controller grows by one LED row (34 px) when the unit has a defrost sensor.

## 1.2.11

- Colour the fault code as an error only when the code is greater than 0. On the Alarms tile and on the controller readout, 0, unknown, unavailable and empty stay in the normal text colour; the controller shows "No fault" / "Kein Fehler" when the code is 0. The alarm banner, alarm LED and exchanger warning mark were already limited to a real fault and are unchanged.
- Call the heat-exchanger defrost a protection mode, not an alarm: the tile is labelled "Heat exchanger defrost" / "Wärmetauscher-Abtauung", uses a snowflake icon and a light-blue colour, and lives in a Protection group. It no longer turns the alarm banner, the controller Alarm LED or the red exchanger mark on. The diagram says "Defrost protection" / "Frostschutz aktiv" while the supply fan is paused.
- When `exchanger.post_heater` is false, the disabled Post-heating button is replaced by a **Shower 30 min** shortcut if the shower-boost script is available. It calls the same script as the other shower buttons (`level` and `minutes`, default 30 minutes at the first 30-minute preset or level 6) and lights up while the shower boost is active. Set `exchanger.post_heater_slot` to `{ minutes, level }` to choose another preset, or to `hide` to leave the slot empty. If no shower entity is configured, the slot is hidden.

## 1.2.10

- In `layout: outdoor_right`, keep the default upright heat-exchanger cell and use a point-symmetric (180°) routing: port 3 sits above the upper-left face and port 2 above the upper-right face, so those runs are vertical. Extract enters the upper-right face, crosses to the lower-left, and goes left and up to exhaust. Outdoor air goes down the right lane (F7, supply fan, pre-heater), into the lower-right face, and out of the upper-left face up to supply. The two diagonals cross at the cell centre; lines cross only inside the cell. The default drawing is unchanged.
- Preserve the 1.2.9 look and behaviour when `exchanger` is omitted, and keep the 1.2.9 `exchanger` options (`layout`, `supply_fan`, `post_heater`) and the disabled Post-heating button.


## 1.2.9

- Add an optional `exchanger:` block, on the strategy and on `custom:vallox-graphic-card`, so the heat-exchanger graphic can match units that are not laid out like the default drawing. All three keys are optional, and without them the drawing is byte-identical to 1.2.8.
  - `exchanger.layout`: `standard` (default) or `outdoor_right`. `outdoor_right` orders the ducts exhaust, supply, extract, outdoor from left to right, so outdoor air enters on the right, and mirrors the cell flow so no lanes cross (the open bypass still crosses the exhaust lane once, at a right angle). The heat-recovery badge and the bypass flap move to the right-hand side.
  - `exchanger.supply_fan`: `after_cell` (default) or `before_cell`. Only used with `layout: outdoor_right`, where `before_cell` puts the supply fan on the outdoor lane ahead of the pre-heater and the cell, and `after_cell` puts it on the supply lane.
  - `exchanger.post_heater`: `true` (default) or `false`. `false` is for units with only a pre-heater: it hides the post-heater zigzag and the Post-heating LED, even when the `post_heating` entity exists, and leaves the controller Heating button visible but disabled. The button is relabelled Post-heating / Nachheizung, is not clickable, makes no service call, and has a tooltip that no post-heater is fitted. Heating mode only enables the L2 post-heater, so the button would otherwise do nothing on those units.
- The card rejects invalid `exchanger` values; the strategy ignores them.
- Offline preview: `?exchanger=outdoor_right`, `?exchanger_layout=`, `?supply_fan=`, `?post_heater=false`, `?sample=500se` and `?variant=preheat`, plus `tools/render/capture-layout.mjs` for before/after PNGs.

- Preserve the 1.2.8 look and behaviour when `exchanger` is omitted: default controller and exchanger SVGs stay byte-identical to 1.2.8 (dark-mode filter contrast, animation option, active buttons, 1.2.1 flat artwork, neutral gray surfaces, 600 px wide-layout cap, full-width stacked phone cards and the ValloPlus exchanger shape).

## 1.2.8

- Remove the overview heading badge for the unit status sensor. vallox2mqtt sets its icon to `mdi:air-conditioner`, and Home Assistant rendered that badge as "A/C" at the top right of the graphic dashboard. This is a ventilation unit, not an air conditioner. The outdoor temperature and service-needed badges are unchanged. The classic tiles heading is unchanged.
- Preserve the 1.2.7 look and behaviour: dark-mode filter contrast, animation option, active buttons, 1.2.1 flat artwork, neutral gray surfaces, 600 px wide-layout cap, full-width stacked phone cards and the ValloPlus exchanger shape.

## 1.2.7

- Raise the contrast of the F7 and G3 filter labels, duct numbers and filter pleats in dark mode so the labels meet WCAG AA against the card background in the default Home Assistant dark theme and with the dark fallback colours. The light-mode look is unchanged.
- On a dark card background, those labels use `--primary-text-color` and the pleats use `--secondary-text-color`, with neutral gray fallbacks; light-mode colours stay on the existing muted and divider theme variables.
- Preserve the 1.2.6 behaviour and look: animation option, active buttons, 1.2.1 flat artwork, neutral gray surfaces, 600 px wide-layout cap, full-width stacked phone cards and the ValloPlus exchanger shape.

## 1.2.6

- Keep the airflow and fan animation playing by default, but respect `prefers-reduced-motion` (Windows "Animation effects" / "Animate controls and elements inside windows" off, Android "Remove animations", and similar settings). While motion is off, static arrowheads still show the flow direction.
- Add graphic option `animation: auto|on|off` (default `auto`) so the subtle motion can be forced on or off. `on` overrides reduced motion.
- Show the controller Boost, Heating and Shower buttons in a flat 1.2.1 on-state (soft accent fill, `aria-pressed`) when that mode is active: built-in boost switch or remaining time, climate `heat`, and the shower package helper or timer.
- Preserve the 1.2.5 layout and look: 1.2.1 flat artwork, neutral gray fallbacks, 600 px wide-layout cap, full-width stacked phone cards and the ValloPlus exchanger shape.

## 1.2.5

- Cap graphic cards at the designed 600 px drawing width and centre them on wider tablet and laptop layouts, so the complete airflow and fan animation stays visible. Phone cards still fill their column.
- Preserve the 1.2.4 look: 1.2.1 flat artwork, neutral gray fallbacks, full-width stacked phone cards and the ValloPlus exchanger shape.

## 1.2.4

- Replace teal-tinted graphic surface, border and text fallbacks with theme-derived neutral grays; use neutral light/dark palettes in the offline preview.
- Preserve the 1.2.3 layout, artwork, airflow colours, amber status lights and focus accent.
- Add a neutral graphic palette regression check and refresh all five offline screenshots.

## 1.2.3

- Restore the 1.2.1 look and colours for both drawings by user request, keeping the 1.2.2 full-width sizing and upright exchanger structure.
- Give exchanger fans filled circular backgrounds, move the bypass label clear of the casing edge, and tidy the open bypass route with one right-angle crossing and no recovery badge overlap.
- Refresh graphic documentation, offline preview version, five screenshots and regression checks.

## 1.2.2

- Fix phone sections layout: stack full-width graphics with automatic rows; widen the remaining switch-function tile. Use proportional SVG sizing and view-specific masonry estimates.
- Redraw the original controller with a depth bezel, recessed LCD and pill buttons; add an upright Modell R exchanger casing, numbered round ducts, tall cell, fan housings and pleated F7/G3 filters.
- Make the offline phone harness apply strategy grid options, including following tile/group spacing; refresh EN/DE light/dark captures and layout/structure regression tests.
- Preserve options, actions, keyboard access, reduced motion and default/tiles snapshots.

## 1.2.1

- Draw two full crossing heat-exchanger bands inside one outlined cell, with subtle plates and warm/cold gradients; place recovery beside the cell and heater labels beside their symbols.
- Compact both graphics to equal desktop heights with balanced bottom padding; place fan controls beside the readout and keep three short action buttons in one row on mobile without a repeated boost footer.
- Hide exchanger fan/boost badges beside the strategy controller; show them inside standalone exchangers via `show_status` (default `true`).
- Refresh offline light/dark desktop/mobile captures and verify German spacing, accessibility and unchanged default/tiles snapshots.

## 1.2.0

- Add opt-in `style: graphic` to section/view/dashboard strategies, preserving default and tiles output from 1.1.0.
- Bundle one standalone `custom:vallox-graphic-card` with original MIT controller and heat-exchanger SVG views, theme support and English/German labels.
- Add user-activated fan-level, boost, heating and optional shower controls, guarded by advertised modes and current states; power stays read-only.
- Animate directional air streams and motor fans with reduced-motion support; show live temperatures, guarded recovery, heaters, bypass, boost and alarms.
- Retain existing nonduplicated groups and core fan/profile controls; support discovery, manual role overrides and graphic visibility switches.
- Add saved 1.1.0 regression outputs, offline renderer/action tests, a static local preview harness and light/dark Chrome screenshots.
- Bump resource/package and generated tiles examples to 1.2.0.

## 1.1.0

- Discover vallox2mqtt 1.2 alarms, built-in boost time remaining and read-only unit setpoints, excluding raw diagnostics.
- Add a conditional alarm banner and a temperature flow strip with measured or estimated heat recovery.
- Add optional shower boost preset buttons and active countdown/cancel, plus optional humidity boost helper tiles.
- Add per-group `show` options, configurable `shower_boost_presets` and entity-role overrides for all package helpers.
- Ship an optional HA 2025.1+ shower/humidity package with restore, extension, external-change abort, restart cleanup and cooldown behavior.
- Keep shower boost ownership and its restore timer when fan-level confirmation times out; allow up to 60 seconds for confirmation.
- Restore the auto humidity enable toggle across restarts (off on first creation); numeric humidity defaults still reset on restart.
- Add English/German labels, installation/configuration documentation, a sanitized 1.2 fixture and regenerated MQTT example.
- Preserve the original output for older units by default; fix test/tool file paths on Windows and expand offline regression checks.

## 1.0.0

- Initial HACS plugin with section, view and dashboard strategies for vallox2mqtt and core Vallox.
- Built-in fan/profile controls, temperature and heat recovery cards, status/service tiles and history graphs.
- English/German labels, entity overrides and explicit YAML examples.
