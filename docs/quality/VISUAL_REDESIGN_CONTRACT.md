# ARFAT BARBER - VISUAL REDESIGN CONTRACT

Version: 1.0
Status: Mandatory
Scope: Current public-facing visual redesign project.

## Owner Directive

The owner explicitly authorizes visual redesign only.

The existing application is the functional and structural
source of truth.

Do not redesign customer workflows, booking behavior,
information architecture, or business logic.

The only authorized new functional capability is theme
selection and persistence: Light, Dark, and System.

## Functional Freeze

Preserve without behavioral changes:

- Homepage section order.
- Existing navigation and destinations.
- Booking steps and their order.
- Booking input fields.
- Date selection behavior.
- Calendar behavior.
- Availability display and calculations.
- Time-slot display and selection behavior.
- Service selection behavior.
- Service durations.
- Booking validation.
- Booking confirmation.
- Existing booking tracker location and behavior.
- Cancellation and rescheduling behavior.
- Success modal behavior.
- WhatsApp messages, destinations and approved behavior.
- Opening-hours behavior.
- Gallery functionality.
- Reviews functionality.
- Language selection behavior.
- Firebase queries, writes, configuration and security.
- Authentication and authorization.
- Barber administration and all admin routes.

Do not remove, add, reorder or relocate existing functional
controls without separate explicit owner approval.

Do not alter business-related text or translations merely
to fit a new design.

## Authorized Visual Changes

- Semantic color tokens.
- Light and Dark color palettes.
- Typography and visual font hierarchy.
- Backgrounds and surfaces.
- Borders and corner radii.
- Shadows and decorative effects.
- Visual spacing and alignment.
- Existing button appearance.
- Existing card appearance.
- Existing form-field appearance.
- Calendar appearance.
- Time-slot appearance.
- Existing icon appearance.
- Existing image presentation.
- Visual transitions and decorative animations.
- Responsive visual refinement.

Visual changes must preserve existing information,
interaction behavior and functional availability.

## Theme Exception

The following narrowly scoped functionality is authorized:

- Light theme.
- Dark theme.
- System preference.
- Accessible theme selector.
- Local persistence of theme preference.
- System preference synchronization.
- Initial theme resolution before first paint.

Do not use this exception to modify unrelated application
behavior.

Theme switching must not reset booking data, selected dates,
selected times, selected services, navigation or open dialogs.

Public theme changes must not unintentionally affect
barber administration.

## Existing Design Lab

The previous standalone Signature Design Lab is an
exploratory color and styling experiment only.

Its structure and booking workflow are not approved
as replacements for the existing application.

Future visual previews must use the actual existing UI
structure as their reference.

## Implementation Restrictions

Prefer CSS and centralized semantic design tokens.

Do not use automatic global color replacement.

Do not refactor functional components simply to change
their appearance.

Do not modify hooks, services, event handlers, validation,
booking state, routes or Firebase logic for visual purposes.

If visual integration requires a markup or JSX change,
document it and demonstrate functional equivalence.

Use isolated previews before applying substantial visual
changes to the application.

## Verification

Before and after each visual modification verify:

- Existing functional controls remain available.
- Existing control order and destinations are preserved.
- Booking steps remain unchanged.
- Existing date and time selection behavior is preserved.
- Booking tracker remains in its original location.
- Existing interactions remain unchanged.
- Business logic files remain unchanged.
- Existing user modifications are preserved.
- No live customer data is modified by testing.

Use source diffs, protected-file hashes and isolated
interaction regression tests as applicable.

A visual improvement cannot justify a functional regression.

## Scope Enforcement

If a quality rule suggests a functional improvement that
conflicts with this freeze, record it separately as a
future proposal.

Do not implement it within this visual redesign.

All 160 general quality rules remain applicable within
the authorized visual scope.

This contract remains active across future conversations
until the owner explicitly changes it.
