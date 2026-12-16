# ARFAT BARBER - PRODUCTS QUALITY STANDARD

Version: 1.0
Status: Mandatory
Scope: Customer products and related management workflows.

This standard supplements all existing quality documents.
The active visual redesign contract remains authoritative.
Functional or administrative changes outside authorized scope require separate owner approval.

## Mobile First
- P001 Design for mobile first
- P002 Support widths from 320 CSS pixels
- P003 Prevent horizontal overflow
- P004 Support portrait and landscape
- P005 Respect safe areas and browser toolbars

## Touch Ergonomics
- P006 Target 44px interactive controls
- P007 Prefer 48px primary actions
- P008 Prevent accidental adjacent taps
- P009 Support comfortable one-handed use
- P010 Keep important controls reachable

## Eye Comfort
- P011 Use readable typography
- P012 Maintain comfortable spacing
- P013 Avoid unnecessary visual noise
- P014 Prevent clipped essential text
- P015 Avoid excessive attention animations

## Brand Identity
- P016 Preserve approved brand assets
- P017 Maintain premium barber identity
- P018 Use coherent design tokens
- P019 Avoid generic decorative complexity
- P020 Maintain consistent visual hierarchy

## Product Cards
- P021 Clearly identify each product
- P022 Keep price immediately recognizable
- P023 Keep availability understandable
- P024 Distinguish primary and secondary actions
- P025 Handle long names and missing information

## Product Images
- P026 Preserve meaningful image proportions
- P027 Avoid misleading cropping
- P028 Provide accessible image alternatives
- P029 Handle missing and failed images
- P030 Prevent image loading layout shifts

## Pricing
- P031 Display accurate prices
- P032 Use consistent currency formatting
- P033 Prevent ambiguous price presentation
- P034 Handle missing or invalid prices safely
- P035 Never invent discounts or savings

## Discovery
- P036 Make existing search discoverable
- P037 Make existing categories understandable
- P038 Support localized search behavior
- P039 Provide clear empty results
- P040 Preserve approved filter and navigation behavior

## Product Details
- P041 Make essential information readable
- P042 Prioritize existing product actions
- P043 Prevent modal content clipping
- P044 Verify close and back behavior
- P045 Verify focus and scroll restoration

## Ordering
- P046 Clearly communicate the existing order destination
- P047 Preserve approved WhatsApp behavior
- P048 Avoid misleading shopping cart indicators
- P049 Prevent accidental repeated order actions
- P050 Verify product identity and price in order context

## Customer Trust
- P051 Avoid fake scarcity
- P052 Avoid fabricated reviews
- P053 Communicate availability honestly
- P054 Avoid misleading claims
- P055 Minimize unnecessary decisions

## Availability
- P056 Distinguish available and unavailable products
- P057 Handle unknown availability honestly
- P058 Do not expose hidden products publicly
- P059 Verify stale availability behavior
- P060 Preserve existing availability rules

## Theme Compatibility
- P061 Use approved theme tokens
- P062 Verify light appearance
- P063 Verify dark appearance
- P064 Verify system theme behavior
- P065 Maintain contrast in all themes

## Localization
- P066 Support Arabic
- P067 Support Hebrew
- P068 Support English
- P069 Verify RTL and LTR layout
- P070 Handle long translations and missing strings

## Accessibility
- P071 Provide meaningful accessible names
- P072 Verify keyboard navigation
- P073 Verify visible focus
- P074 Verify readable contrast
- P075 Respect reduced motion and text enlargement

## Performance
- P076 Avoid unnecessary dependencies
- P077 Avoid unnecessary network requests
- P078 Optimize product image delivery
- P079 Measure rendering and loading performance
- P080 Avoid unnecessary rerenders

## Administration
- P081 Preserve existing management workflows
- P082 Verify preview accuracy
- P083 Prevent accidental destructive actions
- P084 Handle save and validation feedback
- P085 Propose workflow changes separately under the active freeze

## Security and Integrity
- P086 Preserve authentication and authorization
- P087 Never weaken Firebase rules
- P088 Validate public product data
- P089 Protect private administrative information
- P090 Never write production data during testing

## Resilience
- P091 Test empty catalogs
- P092 Test slow connections
- P093 Test offline and network failure
- P094 Test malformed product data
- P095 Test interruption and recovery

## Acceptance
- P096 Capture before and after evidence
- P097 Test seven viewport sizes across languages and themes
- P098 Verify actual interactions and accessibility
- P099 Distinguish browser from physical-device testing
- P100 Block acceptance when required evidence is missing

## Acceptance requirements

Report PASS, FAIL, NOT_TESTED, NOT_APPLICABLE or BLOCKED with evidence.
Use isolated test fixtures without production writes.
Preserve unrelated changes and existing approved workflows.
Build success alone does not establish UX acceptance.
