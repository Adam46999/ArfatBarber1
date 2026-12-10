# ARFAT BARBER - UI/UX QUALITY STANDARD

Version: 1.0
Status: Mandatory
Scope: Entire application, with homepage and customer booking as primary priorities.

## 1. Purpose

Every addition, removal, redesign, bug fix, and interaction change must
consider all applicable quality dimensions in this document.

Visual attractiveness alone is insufficient.

The application must be intuitive, comfortable, fast, trustworthy,
accessible, reliable, commercially effective, and maintainable.

Never sacrifice existing working functionality for cosmetic improvement.
Never claim perfection or acceptance without evidence.

## 2. Mandatory Quality Rules

### Mobile First

- Q001 Design for mobile before desktop.
- Q002 Support narrow screens starting at 320 CSS pixels.
- Q003 Prevent unintended horizontal overflow.
- Q004 Support portrait and landscape orientations.

### Responsive Design

- Q005 Validate all defined viewport sizes.
- Q006 Avoid arbitrary fixed widths that break layouts.
- Q007 Preserve hierarchy across screen sizes.
- Q008 Prevent clipped, overlapping, or inaccessible content.

### Visual Hierarchy

- Q009 Establish a clear primary action per context.
- Q010 Make important information immediately recognizable.
- Q011 Keep secondary actions visually subordinate.
- Q012 Evaluate the surrounding page after every local change.

### Premium Design

- Q013 Preserve the established brand identity.
- Q014 Use restrained, intentional visual effects.
- Q015 Avoid unnecessary borders, shadows, and gradients.
- Q016 Prefer coherent refinement over decorative complexity.

### Simplicity

- Q017 Remove unnecessary user effort.
- Q018 Avoid redundant labels and controls.
- Q019 Prefer simple solutions over complex alternatives.
- Q020 Never remove necessary functionality for minimalism.

### Thumb Ergonomics

- Q021 Target at least 44 CSS pixels for interactive controls.
- Q022 Prefer 48 CSS pixels for important mobile actions.
- Q023 Maintain sufficient separation between touch targets.
- Q024 Prioritize comfortable one-handed operation.

### Eye Comfort

- Q025 Use comfortable typography and spacing.
- Q026 Avoid excessive brightness and visual noise.
- Q027 Ensure text remains readable over images.
- Q028 Prevent unnecessary persistent attention-grabbing effects.

### Cognitive Load

- Q029 Minimize unnecessary decisions.
- Q030 Use familiar interaction patterns.
- Q031 Provide sensible defaults.
- Q032 Avoid requiring users to remember previous information.

### Discoverability

- Q033 Make important actions easy to locate.
- Q034 Avoid ambiguous icon-only primary actions.
- Q035 Clearly distinguish interactive and static elements.
- Q036 Keep essential functions accessible without hidden gestures.

### Navigation

- Q037 Preserve predictable navigation.
- Q038 Support expected back behavior.
- Q039 Maintain relevant scroll and interaction state.
- Q040 Prevent unnecessary navigation steps.

### Commercial Conversion

- Q041 Prioritize successful customer bookings.
- Q042 Reduce unnecessary booking friction.
- Q043 Provide clear alternatives when availability is limited.
- Q044 Never use fake urgency or deceptive conversion patterns.

### First Impression

- Q045 Communicate the business identity immediately.
- Q046 Make the primary booking action easy to discover.
- Q047 Communicate essential information above unnecessary decoration.
- Q048 Preserve a polished initial loading experience.

### Brand Identity

- Q049 Preserve approved logos and brand assets.
- Q050 Use consistent visual language.
- Q051 Do not introduce arbitrary themes or colors.
- Q052 Avoid generic designs that weaken business identity.

### Typography

- Q053 Use a consistent typographic hierarchy.
- Q054 Maintain readable text sizes.
- Q055 Support Arabic, Hebrew, and English typography.
- Q056 Prevent text clipping and broken line wrapping.

### Colors

- Q057 Assign meaningful roles to colors.
- Q058 Do not communicate states using color alone.
- Q059 Maintain accessible contrast.
- Q060 Use accent colors selectively.

### Spacing and Alignment

- Q061 Use consistent spacing tokens or patterns.
- Q062 Align related elements intentionally.
- Q063 Separate unrelated information visually.
- Q064 Balance visual density with efficient screen usage.

### Design Consistency

- Q065 Reuse established components when appropriate.
- Q066 Maintain consistent control states.
- Q067 Avoid unnecessary duplicate component implementations.
- Q068 Preserve coherent styling across the application.

### Micro-interactions

- Q069 Provide immediate feedback to meaningful actions.
- Q070 Distinguish pressed, selected, and disabled states.
- Q071 Prevent duplicate submission during pending operations.
- Q072 Keep feedback proportional to the action.

### Motion Design

- Q073 Every animation must serve a clear purpose.
- Q074 Prefer short transitions around 150-250ms when appropriate.
- Q075 Respect prefers-reduced-motion.
- Q076 Stop attention animations when their purpose is fulfilled.

### Accessibility

- Q077 Target WCAG 2.2 AA.
- Q078 Support keyboard navigation and visible focus.
- Q079 Provide semantic labels and accessible names.
- Q080 Support screen readers and text resizing.

### Performance

- Q081 Target field LCP of 2.5 seconds or less.
- Q082 Target field INP of 200 milliseconds or less.
- Q083 Target field CLS of 0.1 or less.
- Q084 Avoid unnecessary dependencies, requests, and rendering.

### Perceived Performance

- Q085 Provide appropriate loading feedback.
- Q086 Avoid layout jumps during loading.
- Q087 Keep available content usable during independent loading.
- Q088 Never present unconfirmed operations as successful.

### Localization

- Q089 Preserve Arabic, Hebrew, and English support.
- Q090 Use natural and contextually accurate translations.
- Q091 Avoid untranslated keys and missing strings.
- Q092 Preserve user input during language changes.

### RTL and LTR

- Q093 Support Arabic and Hebrew RTL.
- Q094 Support English LTR.
- Q095 Mirror directional icons where semantically appropriate.
- Q096 Preserve correct phone number, date, and time presentation.

### Error Prevention

- Q097 Validate user input before submission.
- Q098 Prevent accidental destructive actions.
- Q099 Prevent duplicate and conflicting operations.
- Q100 Revalidate authoritative booking availability before confirmation.

### Error Recovery

- Q101 Explain recoverable failures clearly.
- Q102 Preserve valid input after recoverable errors.
- Q103 Offer meaningful retry or alternative actions.
- Q104 Never silently discard customer progress.

### User Feedback

- Q105 Clearly communicate operation results.
- Q106 Use appropriate success and error feedback.
- Q107 Explain relevant disabled states.
- Q108 Ensure feedback remains visible long enough to understand.

### Progressive Disclosure

- Q109 Show essential information first.
- Q110 Reveal secondary details on demand.
- Q111 Avoid overwhelming users with simultaneous options.
- Q112 Keep advanced features accessible without clutter.

### Trust and Credibility

- Q113 Show truthful availability and opening information.
- Q114 Preserve authentic reviews and business information.
- Q115 Avoid misleading claims and fabricated statistics.
- Q116 Protect customer confidence during failures.

### Content Strategy

- Q117 Use concise, understandable labels.
- Q118 Avoid unnecessary explanatory text.
- Q119 Prioritize customer-relevant information.
- Q120 Verify content consistency across all languages.

### Customer Psychology

- Q121 Consider first-time and returning customers.
- Q122 Reduce uncertainty before important decisions.
- Q123 Make the next appropriate action clear.
- Q124 Avoid coercive or manipulative interaction patterns.

### UI States

- Q125 Design loading and empty states.
- Q126 Design success and failure states.
- Q127 Design offline and stale-data states.
- Q128 Design disabled and partial-data states.

### Edge Cases

- Q129 Test closed, full, and nearly full booking days.
- Q130 Test concurrent bookings and stale availability.
- Q131 Test long text, missing data, and image failures.
- Q132 Test interrupted workflows and rapid repeated actions.

### Browser Compatibility

- Q133 Validate Chromium-based desktop browsers.
- Q134 Validate Android Chrome where available.
- Q135 Validate iPhone Safari where available.
- Q136 Distinguish actual device tests from browser emulation.

### SEO

- Q137 Preserve meaningful page titles and metadata.
- Q138 Maintain semantic heading structure.
- Q139 Provide useful image alternative text.
- Q140 Avoid changes that unnecessarily harm discoverability.

### Security and Privacy

- Q141 Never expose private customer information.
- Q142 Preserve authentication and authorization boundaries.
- Q143 Never weaken Firebase rules for convenience.
- Q144 Never include secrets or customer data in test reports.

### Analytics

- Q145 Define the intended measurable improvement.
- Q146 Avoid collecting unnecessary personal information.
- Q147 Distinguish measured results from assumptions.
- Q148 Preserve existing analytics behavior where applicable.

### Maintainability

- Q149 Keep changes scoped and understandable.
- Q150 Prefer reusable, maintainable implementations.
- Q151 Avoid dead code and unnecessary dependencies.
- Q152 Document meaningful architectural decisions.

### Regression Prevention

- Q153 Establish a baseline before changing behavior.
- Q154 Preserve unrelated working features.
- Q155 Validate affected dependencies and workflows.
- Q156 Keep a safe recovery path for every change.

### Real User Testing

- Q157 Test complete customer workflows.
- Q158 Test relevant barber-side consequences.
- Q159 Evaluate actual usability rather than screenshots alone.
- Q160 Never equate a successful build with UX acceptance.

## 3. Homepage Priorities

The default proposed priority order is:

1. Complete a new booking.
2. Understand availability and opening hours.
3. Find and manage an existing booking.
4. Establish trust in the barber and business.
5. Understand services and prices.
6. Browse authentic work and reviews.
7. Contact or navigate to the business.
8. Discover secondary offerings.

Validate these priorities with the owner and available evidence.

Do not introduce features solely because they are listed here.

## 4. Component-Specific Review

For each affected homepage component evaluate:

- Header: logo, language switcher, navigation, screen usage.
- Hero: identity, first impression, clarity, booking action.
- Opening status: accuracy, freshness, opening and closing states.
- Booking: speed, validation, availability, comfort, reliability.
- Booking tracker: discovery, privacy, existing booking management.
- Date selector: calendar clarity and accurate availability.
- Time selector: occupied, available, disabled, and selected states.
- Service selector: clarity, duration, price and slot requirements.
- Success modal: confirmed booking details and clear next actions.
- WhatsApp CTA: preserve approved design, message and behavior.
- Gallery: authentic images, loading, stability, accessible browsing.
- Reviews: credibility, readability and loading states.
- Contact: clear, convenient contact and navigation actions.
- Floating controls: prevent overlapping important content.
- Footer: essential information without unnecessary duplication.

Component names must be verified against the current source tree.

## 5. Numerical Quality Targets

- Normal text contrast: at least 4.5:1 where WCAG requires it.
- Large text contrast: at least 3:1 where WCAG requires it.
- Relevant non-text UI contrast: at least 3:1.
- Important touch targets: internal target of 44-48 CSS pixels.
- Unintended horizontal overflow: zero.
- Unhandled application JavaScript errors: zero.
- Critical booking, privacy and security regressions: zero.
- LCP: <= 2.5 seconds.
- INP: <= 200 milliseconds.
- CLS: <= 0.1.

Core Web Vitals are field targets at the 75th percentile.
Laboratory measurements are supporting evidence, not field results.

## 6. Required Viewport Matrix

- 320 x 568
- 360 x 800
- 390 x 844
- 430 x 932
- 768 x 1024
- 1024 x 768
- 1440 x 900

Test relevant viewports in Arabic, Hebrew, and English.

The standard homepage matrix contains 21 combinations.

Also consider landscape, browser zoom, keyboard visibility,
safe areas, dynamic browser toolbars, and text enlargement.

Do not claim physical-device validation from emulation.

## 7. Required Use Cases

- First-time customer.
- Returning customer.
- Existing booking management.
- Closed business.
- Fully booked day.
- Nearly full day.
- VIP or multi-slot service.
- Appointment crossing midnight where supported.
- Slow network.
- Offline network.
- Firebase failure.
- Stale availability.
- Concurrent booking conflict.
- Double submission.
- Missing or failed images.
- Language switch during booking.
- Back navigation during booking.
- Keyboard opening on mobile.
- Long translated strings.
- Increased text size.
- Keyboard-only navigation.
- Screen-reader usage.
- Reduced-motion preference.
- Recovery after interrupted operations.

Mark irrelevant cases NOT_APPLICABLE with a reason.

## 8. Mandatory Development Workflow

1. Read this standard and the current source.
2. Establish the existing behavior and visual baseline.
3. Define the actual user problem and intended outcome.
4. Analyze impact, risks, dependencies and applicable quality rules.
5. Compare reasonable design alternatives.
6. Select the simplest effective solution.
7. Preserve a backup or safe recovery path.
8. Implement a narrowly scoped change.
9. Run relevant technical and regression tests.
10. Perform relevant visual and interaction tests.
11. Inspect real customer and barber workflows where applicable.
12. Report evidence, limitations and remaining risks.
13. Obtain acceptance before expanding or releasing significant changes.
14. Verify the deployed version when deployment is authorized.

Work in validated vertical slices.
Do not implement a large collection of unvalidated features.

## 9. Quality Scoring

Suggested review weights:

- Usability and clarity: 20
- Mobile ergonomics: 20
- Visual design: 15
- Functional reliability: 15
- Commercial effectiveness: 10
- Performance: 10
- Accessibility: 5
- Localization and compatibility: 5

Target: at least 95/100 where evidence supports a score.

Never fabricate a score.
Unverified dimensions must remain unverified.
Critical failures override any numerical score.

## 10. Acceptance Gates

Reject or block acceptance when:

- Existing booking behavior is broken.
- Customer information becomes less secure.
- Authorization is weakened.
- A critical workflow cannot be completed.
- Important content is inaccessible.
- The design breaks on supported screens.
- Required critical tests fail.
- Required critical tests remain unverified.

A successful build is not final acceptance.

Do not automatically commit, push, deploy, or change live data
unless authorized for the current task.

## 11. Mandatory Quality Report

Every implementation report must include:

- Objective.
- Changed files.
- Preserved functionality.
- Applicable quality-rule IDs.
- Tests actually executed.
- Test evidence.
- Known limitations.
- Remaining risks.
- Deployment status.
- Acceptance status.
- Recommended next action.

Allowed verification states:

PASS: Executed and verified successfully.
FAIL: Executed and failed.
NOT_TESTED: Not executed or not verified.
NOT_APPLICABLE: Irrelevant, with a documented reason.
BLOCKED: Cannot verify because of an identified blocker.

Never label assumptions, source inspection, or implementation
intent as successful runtime tests.

Separate implementation, build, automated testing, browser
testing, physical-device testing, and production verification.

## 12. Safety Boundaries

- Preserve Firebase configuration and security rules unless
  explicitly required and authorized.
- Use isolated test data for booking verification.
- Do not create, cancel, or modify live customer bookings in tests.
- Preserve approved features and business rules.
- Never perform destructive cleanup without checking dependencies.
- Never overwrite unrelated user changes.

## 13. Continuous Improvement

This standard is a living document.

Newly identified usability problems and regression cases should
be converted into specific quality rules or test cases.

Do not weaken an existing quality requirement simply to make
a modification pass.

Quality is demonstrated through evidence and iteration,
not declarations of perfection.
