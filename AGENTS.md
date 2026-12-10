<!-- ARFAT_QUALITY_START -->
# ARFAT BARBER - MANDATORY DEVELOPMENT INSTRUCTIONS

## Required reading

Before analyzing, proposing, implementing, or reviewing ANY
application change, read:

docs/quality/UI_UX_STANDARD.md

These instructions apply to all AI assistants and developers,
including new conversations and future development sessions.

## Non-negotiable workflow

1. Verify the current repository and actual source files.
2. Read the complete quality standard.
3. Identify applicable quality rules and affected workflows.
4. Establish the existing behavior before modification.
5. Consider mobile-first UX, visual design, accessibility,
   performance, localization, customer psychology, conversion,
   security, edge cases and maintainability.
6. Prefer small, validated, release-ready improvements.
7. Preserve unrelated features and approved designs.
8. Test actual interactions, not only compilation.
9. Report PASS, FAIL, NOT_TESTED, NOT_APPLICABLE or BLOCKED
   based on real evidence.
10. Never claim acceptance when required checks remain unverified.

## Special protection

Protect booking logic, availability calculations, customer
information, Firebase security, language support, and approved
WhatsApp booking-success behavior.

## Reporting

State which quality rules were reviewed, what changed,
what was preserved, what was actually tested, what remains
unverified, and the recommended next action.

## New sessions

Discover and read this file and the referenced quality standard
at the beginning of every new development session.

If repository access is unavailable, state that limitation.
Do not claim the documents were read without verifying them.

Do not bypass the standard for apparently small modifications.
<!-- ARFAT_QUALITY_END -->

<!-- ARFAT_QUALITY_GATE_START -->
## Quality verification

Before accepting a change, run:

node scripts/quality/verify-quality.mjs

Read and use:

- docs/quality/QUALITY_REPORT.md
- docs/quality/TEST_MATRIX.md

The verification script checks the quality documentation contract.
It does not replace application, browser, accessibility,
performance, booking, or physical-device tests.

Report every applicable quality dimension using evidence.
Document excluded checks and their reasons.
<!-- ARFAT_QUALITY_GATE_END -->

<!-- ARFAT_QUALITY_WORKFLOW_START -->
## Mandatory development workflow

Read docs/quality/DEVELOPMENT_WORKFLOW.md at the beginning
of every new development session.

Run the combined infrastructure gate:

    node scripts/quality/run-quality.mjs

Review all 160 quality rules for applicability before
every application change.

The infrastructure gate does not establish application
UX acceptance. Execute relevant application-specific
tests separately.

Use evidence-based quality reports and preserve unrelated
user changes.

Every newly discovered regression should become a
documented quality requirement or test where appropriate.
<!-- ARFAT_QUALITY_WORKFLOW_END -->
