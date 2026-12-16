# ARFAT BARBER - PREMIUM THEME QUALITY STANDARD

Version: 1.0
Status: Mandatory
Additional specialized rules: 50

Read together with UI_UX_STANDARD.md and
VISUAL_REDESIGN_CONTRACT.md.

## Theme Architecture

- T001 Use a centralized semantic design-token system.
- T002 Avoid scattered theme-specific color definitions.
- T003 Separate semantic tokens from raw palette values.
- T004 Maintain one consistent source of theme preference.
- T005 Do not implement dark mode using CSS inversion.

## Theme Behavior

- T006 Support explicit Light, Dark and System preferences.
- T007 Persist valid user preferences across visits.
- T008 Handle unavailable or restricted local storage safely.
- T009 Follow operating-system changes in System mode.
- T010 Resolve initial theme before first visible paint.

## Visual Identity

- T011 Preserve the recognizable Arfat Barber brand.
- T012 Design Light and Dark as equally polished themes.
- T013 Avoid excessive gold, gradients and decoration.
- T014 Use accent colors intentionally and consistently.
- T015 Preserve the visual identity of original business assets.

## Color and Contrast

- T016 Verify accessible text contrast in both themes.
- T017 Verify relevant non-text control contrast.
- T018 Keep secondary text comfortably readable.
- T019 Preserve semantic success, warning and error colors.
- T020 Never communicate essential states using color alone.

## Surface Design

- T021 Define consistent page and section backgrounds.
- T022 Define coherent surface elevation levels.
- T023 Avoid excessive nested borders and shadows.
- T024 Ensure dialogs and overlays match the active theme.
- T025 Maintain visual separation without unnecessary clutter.

## Typography and Layout

- T026 Preserve readability in Arabic, Hebrew and English.
- T027 Maintain consistent heading and body text hierarchy.
- T028 Avoid clipping at narrow viewport widths.
- T029 Preserve existing section and functional-control order.
- T030 Maintain comfortable mobile touch geometry.

## Booking Visual States

- T031 Clearly distinguish available and unavailable slots.
- T032 Clearly distinguish selected and unselected slots.
- T033 Preserve closed, full and loading-state meanings.
- T034 Maintain readable calendar labels and dates.
- T035 Preserve existing booking confirmation and error states.

## Assets and Interactions

- T036 Verify logo visibility against both themes.
- T037 Preserve authentic photography and image clarity.
- T038 Provide consistent visual focus and pressed states.
- T039 Respect reduced-motion preferences.
- T040 Avoid expensive decorative effects on mobile devices.

## Functional Protection

- T041 Theme switching must not reset customer input.
- T042 Theme switching must not change booking selections.
- T043 Theme switching must not alter routes or scroll position unexpectedly.
- T044 Theme switching must not close existing dialogs unexpectedly.
- T045 Public theme styling must not leak into protected admin interfaces.

## Acceptance and Verification

- T046 Test seven viewport sizes in all three languages and both themes.
- T047 Capture comparable before-and-after visual evidence.
- T048 Verify existing interaction behavior against the functional baseline.
- T049 Reject incomplete theme coverage or critical visual regressions.
- T050 Require owner visual acceptance before final release.

## Required Matrix

7 viewport sizes x 3 languages x 2 explicit themes
equals 42 basic layout combinations.

Additionally test System preference, persistence, initial
paint, reduced motion and switching during active workflows.

Physical-device testing must be reported separately from
browser emulation.

## Acceptance Boundaries

These 50 rules supplement the existing 160 general rules.

The redesign contract takes precedence over proposals
that would change existing customer workflows.

No rule is considered passed without appropriate evidence.

Do not claim that a theme is production-ready solely
because it compiles or looks correct in a screenshot.
