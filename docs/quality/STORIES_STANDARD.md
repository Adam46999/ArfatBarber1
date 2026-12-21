# ARFAT STORIES - MANDATORY QUALITY STANDARD

Status: Mandatory
Scope: Owner-authorized story feature only.

## Scope and preservation

ST001 Preserve original brand logo assets.
ST002 Preserve logo dimensions and position.
ST003 Preserve header geometry.
ST004 Preserve homepage section order.
ST005 Preserve booking workflows.
ST006 Preserve WhatsApp success behavior.
ST007 Preserve existing theme preferences.
ST008 Preserve login experience.
ST009 Preserve unrelated navigation.
ST010 Preserve existing home navigation access.

## Brand and visual design

ST011 Use brand-specific gold and bronze accents.
ST012 Never copy Instagram's brand palette.
ST013 Resolve colors against actual header surfaces.
ST014 Require at least 3:1 relevant ring contrast.
ST015 Verify both explicit themes.
ST016 Verify System theme changes.
ST017 Distinguish unseen and viewed states.
ST018 Support segmented rings for multiple stories.
ST019 Hide the ring when no active story exists.
ST020 Avoid extra visible controls outside the logo.

## Motion and discovery

ST021 Animate only meaningful unseen story states.
ST022 Use a restrained brand-colored shine.
ST023 Limit attention animation repetitions.
ST024 Stop animation after interaction.
ST025 Respect prefers-reduced-motion.
ST026 Show a lightweight first-visit hint.
ST027 Show the hint only for available unseen stories.
ST028 Automatically dismiss the hint.
ST029 Never obstruct booking or header controls.
ST030 Persist hint dismissal without tracking identity.

## Mobile interaction

ST031 Prioritize one-handed use.
ST032 Target at least 44px touch areas.
ST033 Avoid nested interactive elements.
ST034 Prevent accidental home navigation.
ST035 Provide accessible home navigation.
ST036 Keep add affordance within the logo area.
ST037 Support Android and iPhone image selection.
ST038 Respect viewport safe areas.
ST039 Prevent horizontal overflow.
ST040 Prevent interference with admin page swipes.

## Publishing

ST041 Support native gallery selection.
ST042 Support native camera capture.
ST043 Preview before publishing.
ST044 Allow image replacement before publishing.
ST045 Allow cancellation without writes.
ST046 Prevent duplicate publication.
ST047 Preserve drafts after recoverable failures.
ST048 Show confirmed publication feedback.
ST049 Support multiple active stories.
ST050 Require confirmation before deletion.

## Viewer

ST051 Present stories in a full-screen viewer.
ST052 Preserve image aspect ratio.
ST053 Avoid unintended image cropping.
ST054 Provide progress indicators.
ST055 Provide previous and next navigation.
ST056 Support swipe navigation.
ST057 Support hold-to-pause.
ST058 Pause while image loading.
ST059 Pause when document becomes hidden.
ST060 Restore focus on dismissal.

## Image processing

ST061 Validate input size before decoding.
ST062 Validate supported image formats.
ST063 Reject corrupted images.
ST064 Enforce decoded dimension limits.
ST065 Optimize images before publishing.
ST066 Remove unnecessary image metadata.
ST067 Handle unsupported HEIC gracefully.
ST068 Release temporary object URLs.
ST069 Avoid upscaling small images.
ST070 Test photographic quality after compression.

## Data and lifecycle

ST071 Use stable unique story identifiers.
ST072 Use authoritative publication timestamps.
ST073 Expire stories after 24 hours.
ST074 Exclude expired stories from public results.
ST075 Recheck expiry while viewer is open.
ST076 Keep image payloads within explicit size budgets.
ST077 Load metadata separately from image payloads.
ST078 Fetch story images only when needed.
ST079 Define bounded active story limits.
ST080 Define expired-data cleanup without paid services.

## Security and privacy

ST081 Require trusted authorization for publishing.
ST082 Require trusted authorization for deletion.
ST083 Never authorize writes using localStorage alone.
ST084 Deny unauthorized story mutations.
ST085 Validate allowed document fields.
ST086 Enforce payload limits in security rules.
ST087 Do not expose private customer information.
ST088 Never weaken existing Firebase rules.
ST089 Use isolated emulator data for testing.
ST090 Block production publishing until authorization passes.

## Accessibility and languages

ST091 Support Arabic Hebrew and English.
ST092 Support RTL and LTR.
ST093 Provide localized accessible names.
ST094 Support keyboard-only interaction.
ST095 Provide visible focus states.
ST096 Support Escape to close the viewer.
ST097 Trap focus within modal dialogs.
ST098 Provide accessible playback controls.
ST099 Do not communicate essential states by color alone.
ST100 Support browser zoom and enlarged text.

## Reliability and performance

ST101 Keep booking usable during story loading.
ST102 Isolate story failures from the header.
ST103 Handle offline and slow connections.
ST104 Provide retry for failed image requests.
ST105 Prevent stale asynchronous updates.
ST106 Clean up timers and listeners.
ST107 Bound cache and local preference storage.
ST108 Avoid unnecessary dependencies.
ST109 Measure header layout shift.
ST110 Assess Firebase free-tier resource consumption.

## Verification and acceptance

ST111 Capture before-and-after header geometry.
ST112 Test all seven standard viewport sizes.
ST113 Test all three supported languages.
ST114 Test both explicit themes.
ST115 Test System mode and reduced motion.
ST116 Test actual publishing and viewing interactions.
ST117 Test permission denial and expiration.
ST118 Distinguish browser emulation from physical devices.
ST119 Preserve unrelated source changes.
ST120 Require explicit owner approval before release.

## Release boundaries

The story feature is separately authorized by the owner.
This exception does not expand the visual redesign scope
for any unrelated functionality.

The current legacy authentication and permissive Firestore
fallback are known production security blockers.
Local preview may proceed without production writes.
Do not enable production story publishing until authorization
is independently verified.

Additional detailed acceptance criteria shall be documented
before each implementation slice. A successful build is not
UX or security acceptance.


## Premium visual and interaction quality

ST121 Keep the story ring visually distinct from the original logo border.
ST122 Maintain premium ring thickness and spacing at narrow widths.
ST123 Verify that the discovery hint never overlaps interactive controls.
ST124 Group viewer identity elements according to reading direction.
ST125 Preserve original media without forced cropping.
ST126 Keep decorative media backgrounds restrained and performance-safe.
ST127 Maintain readable controls against bright and dark media.
ST128 Keep essential viewer actions reachable with one hand.
ST129 Preserve explicit previous and next controls alongside gestures.
ST130 Verify viewer geometry during viewport and orientation changes.

## Extended media and publication

ST131 Validate video MIME type, duration, size and actual supported encoding.
ST132 Define explicit upload budgets before enabling video publication.
ST133 Provide meaningful upload progress and cancellation.
ST134 Handle interrupted uploads without orphaned active stories.
ST135 Prevent unintended audio playback and provide accessible mute controls.
ST136 Pause media when hidden, interrupted or dismissed.
ST137 Preview the final media presentation before publication.
ST138 Preserve valid drafts after recoverable processing or upload failures.
ST139 Verify actual visual media quality on mobile devices.
ST140 Keep unsupported media capabilities hidden until verified.

## Analytics, lifecycle and isolation

ST141 Define precise and privacy-preserving story view semantics.
ST142 Prevent accidental duplicate counting of the same viewing event.
ST143 Clearly distinguish measured views from estimated metrics.
ST144 Restrict private analytics to trusted authorized users.
ST145 Use authoritative expiration enforcement rather than trusting client clocks alone.
ST146 Define bounded retention and cleanup for expired media.
ST147 Review storage, bandwidth and operation costs before release.
ST148 Require fresh isolated data for independent security test suites.
ST149 Protect notification, booking and authentication changes during story development.
ST150 Require visual, functional, security and regression acceptance before production activation.
