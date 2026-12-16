# ARFAT Premium Gallery Standard

Version: 1.0
Status: Mandatory for gallery development
Scope: Main gallery, thumbnails and fullscreen viewer.

This standard supplements UI_UX_STANDARD.md,
THEME_STANDARD.md and VISUAL_REDESIGN_CONTRACT.md.
It does not override functional preservation requirements.

## 1. Commercial value and photography

- G001: Make haircut quality the primary visual subject.
- G002: Use authentic images of actual barber work.
- G003: Preserve important haircut and beard details.
- G004: Avoid distortion and artificial image stretching.
- G005: Do not obscure important details with overlays.
- G006: Keep image presentation consistent across the collection.
- G007: Avoid visual effects that misrepresent the haircut.
- G008: Build customer confidence without exaggerated claims.
- G009: Keep the gallery supportive of the booking journey.
- G010: Preserve the existing booking path and homepage order.

## 2. Visual design and hierarchy

- G011: Photography must dominate decorative elements.
- G012: Give the section heading a clear secondary hierarchy.
- G013: Avoid redundant counters and repeated information.
- G014: Use one clear primary pagination indicator.
- G015: Minimize nested borders, shadows and containers.
- G016: Apply deliberate and consistent spacing.
- G017: Use proximity to communicate related elements.
- G018: Distinguish interactive controls from decorative details.
- G019: Use gold as a restrained brand accent.
- G020: Maintain coherence with the approved hero identity.

## 3. Mobile ergonomics and interaction

- G021: Design for viewports starting at 320 CSS pixels.
- G022: Prefer comfortable 44 CSS pixel touch targets.
- G023: Provide clear and discoverable swipe affordance.
- G024: Preserve natural horizontal swipe behavior.
- G025: Prevent accidental activation during scrolling.
- G026: Keep fullscreen opening and dismissal discoverable.
- G027: Preserve existing zoom and pinch functionality.
- G028: Preserve the selected image when closing fullscreen.
- G029: Prevent floating controls from covering gallery actions.
- G030: Support orientation changes without losing gallery state.

## 4. Performance and reliability

- G031: Prioritize the first relevant visible image.
- G032: Lazy-load noncritical images where appropriate.
- G033: Preload adjacent images only when justified.
- G034: Avoid unnecessary duplicate image decoding.
- G035: Reserve image dimensions before image loading.
- G036: Provide stable loading presentation.
- G037: Provide graceful image failure handling.
- G038: Recover from failed requests without infinite retries.
- G039: Avoid excessive animation, blur and GPU overhead.
- G040: Handle repeated swipes and rapid state changes safely.

## 5. Accessibility, localization and themes

- G041: Meet WCAG AA contrast requirements where applicable.
- G042: Provide meaningful alternative text for content images.
- G043: Hide duplicate decorative images from assistive technology.
- G044: Provide meaningful accessible names for controls.
- G045: Support keyboard navigation and visible focus.
- G046: Manage fullscreen focus, Escape and focus restoration.
- G047: Respect reduced-motion preferences.
- G048: Synchronize Swiper direction with the active language.
- G049: Display image indexes unambiguously in RTL and LTR.
- G050: Maintain equivalent quality in light and dark themes.

## 6. Engineering and acceptance

- G051: Use centralized semantic design properties.
- G052: Preserve existing gallery functionality unless authorized.
- G053: Do not modify booking, Firebase or barber admin logic.
- G054: Avoid unnecessary dependencies and global CSS overrides.
- G055: Test seven viewport sizes, three languages and two themes.
- G056: Test image loading, slow networks and failed requests.
- G057: Test repeated language changes and fullscreen interactions.
- G058: Test overflow, clipping, collisions and console errors.
- G059: Compare performance and usability against the baseline.
- G060: Require evidence-based acceptance and rollback capability.

## Acceptance policy

Required viewport sizes:
320x568, 360x800, 390x844, 430x932,
768x1024, 1024x768, 1440x900.

Languages: ar, he, en.
Themes: light, dark.
Minimum responsive matrix: 42 combinations.

Every applicable criterion must be reported as:
PASS, FAIL, NOT_TESTED or NOT_APPLICABLE.

NOT_APPLICABLE requires a documented reason.
Build success alone is not visual or functional acceptance.
Automated tests do not replace real-device acceptance.

Before implementation:
- Capture the actual gallery baseline.
- Identify existing controls and behavior.
- Document proposed visual and functional changes separately.
- Preserve all unrelated work.

Before release acceptance:
- Verify image loading and visible image content.
- Verify language switching and direction synchronization.
- Verify swipe, thumbnail selection, zoom and fullscreen.
- Verify image selection and focus preservation.
- Verify both themes and all supported languages.
- Verify floating controls do not block gallery actions.
- Record before and after screenshots.
- Report all remaining defects and untested scenarios.

No live Firebase writes are permitted during gallery tests.
No new customer-facing functionality may be introduced
without the required authorization.

A failed mandatory acceptance criterion blocks acceptance.