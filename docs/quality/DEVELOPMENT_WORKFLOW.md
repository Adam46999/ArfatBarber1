# ARFAT BARBER - DEVELOPMENT WORKFLOW

Status: Mandatory

## New development sessions

Before proposing or implementing any change, read:

1. AGENTS.md
2. docs/quality/UI_UX_STANDARD.md
3. docs/quality/QUALITY_REPORT.md
4. docs/quality/TEST_MATRIX.md
5. docs/quality/DEVELOPMENT_WORKFLOW.md

Use the latest available repository snapshot.

Never assume that an older snapshot represents the current
implementation.

## Before modifying the application

- Identify the actual customer or barber problem.
- Review all 160 quality rules for applicability.
- Document affected workflows and dependencies.
- Establish the existing behavior and visual baseline.
- Preserve unrelated user changes.
- Define acceptance criteria before implementation.
- Select the simplest effective solution.
- Prepare a safe recovery method.

## During implementation

- Work in small validated vertical slices.
- Prioritize mobile-first customer experience.
- Preserve approved functionality and visual identity.
- Protect booking reliability and customer privacy.
- Maintain Arabic, Hebrew and English support.
- Avoid unnecessary complexity and dependencies.

## Quality commands

Documentation contract:

    node scripts/quality/verify-quality.mjs

Browser infrastructure:

    node scripts/quality/browser/verify-environment.mjs

Combined infrastructure gate:

    node scripts/quality/run-quality.mjs

These commands verify the documented quality contract and
the isolated browser testing infrastructure.

They do not currently test the real application UI.

## Application acceptance

In addition to the infrastructure gate, every application
change requires relevant application-specific verification.

Depending on scope, include:

- Actual rendered application behavior.
- Mobile and desktop layouts.
- Arabic, Hebrew and English.
- Real interaction sequences.
- Accessibility.
- Network and error states.
- Booking and barber-side consequences.
- Regression checks.
- Performance measurements.
- Physical-device verification where required.

Do not modify live customer bookings during testing.

Do not claim an unexecuted test passed.

## Reporting

Use the QUALITY_REPORT.md template.

Every meaningful implementation report must distinguish:

- Implemented.
- Source-reviewed.
- Build-verified.
- Automated-test-verified.
- Browser-verified.
- Physical-device-verified.
- Production-verified.
- Accepted.

Report applicable rule IDs and reasons for excluded checks.

## Continuous integration

GitHub Actions is configured to run the documentation
contract and browser infrastructure gate.

Successful CI does not currently establish application UX
acceptance.

CI configuration is not the same as a verified remote run.

A required merge gate needs separate repository branch
protection configuration.

## Quality standard evolution

When a new defect or usability issue is discovered:

1. Determine its root cause.
2. Improve the relevant implementation.
3. Add or refine the appropriate quality rule or test.
4. Preserve existing validated requirements.
5. Update verification tools if the rule contract changes.

Do not reduce quality standards to make a change pass.

## Release

Do not commit, push, deploy or modify production data
without authorization.

Reject acceptance if critical requirements fail or remain
unverified.
