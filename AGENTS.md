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

<!-- ARFAT_VISUAL_FREEZE_START -->
## Current visual redesign: functional freeze

Before any visual redesign work, read:

- docs/quality/VISUAL_REDESIGN_CONTRACT.md
- docs/quality/THEME_STANDARD.md

The owner authorizes visual changes only.

Preserve the existing homepage structure, booking workflow,
availability presentation, booking tracker location,
navigation, business logic and barber administration.

Theme selection and persistence are the only authorized
new functional capability.

The 50 specialized theme rules supplement the 160
general quality rules.

Do not reinterpret visual redesign as workflow redesign.

When instructions appear to conflict, preserve the
functional freeze and report out-of-scope improvements
as proposals only.
<!-- ARFAT_VISUAL_FREEZE_END -->


## Mandatory gallery quality standard

Before changing gallery presentation or behavior,
read and apply docs/quality/GALLERY_STANDARD.md.

Its 60 specialized criteria supplement the existing
UI/UX and theme standards.

Do not accept gallery changes based on build success alone.
Require baseline comparison, runtime evidence and
real-device acceptance. Preserve unrelated functionality.

<!-- ARFAT_PRODUCTS_STANDARD_START -->
## Mandatory products quality standard

Before analyzing, proposing or modifying product workflows, read:
docs/quality/PRODUCTS_STANDARD.md

Apply all 100 specialized product rules alongside existing standards.
Preserve the active visual redesign contract.
Require isolated browser evidence and relevant regression checks.
Report out-of-scope functional improvements as proposals only.
<!-- ARFAT_PRODUCTS_STANDARD_END -->


<!-- ARFAT_PRODUCT_DARK_STANDARD_START -->
Product dark mode changes must comply with docs/quality/PRODUCT_DARK_THEME_STANDARD.md.
<!-- ARFAT_PRODUCT_DARK_STANDARD_END -->


Product category changes must comply with docs/quality/PRODUCT_CATEGORY_STANDARD.md.

<!-- ARFAT_RESEARCH_DESIGN_START -->
## Mandatory research-driven design workflow
Before substantial product design changes, read and apply docs/quality/RESEARCH_DRIVEN_DESIGN.md alongside all existing quality and safety contracts.
<!-- ARFAT_RESEARCH_DESIGN_END -->

## Mandatory Authentication and Storage Security
Read and enforce docs/quality/AUTH_STORAGE_SECURITY_STANDARD.md before modifying authentication, authorization, product image storage, Firebase rules or related services. Require isolated security tests and explicit owner approval before deployment.
