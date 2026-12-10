# ARFAT BARBER - QUALITY TEST MATRIX

## Responsive and Language Matrix

| Viewport | Arabic RTL | Hebrew RTL | English LTR |
| --- | --- | --- | --- |
| 320 x 568 | Required | Required | Required |
| 360 x 800 | Required | Required | Required |
| 390 x 844 | Required | Required | Required |
| 430 x 932 | Required | Required | Required |
| 768 x 1024 | Required | Required | Required |
| 1024 x 768 | Required | Required | Required |
| 1440 x 900 | Required | Required | Required |

For scoped changes, document any excluded combinations
and why they are not affected.

## Interaction Coverage

- First-time customer.
- Returning customer.
- One-handed mobile operation.
- Touch targets and accidental taps.
- Keyboard-only navigation.
- Screen-reader navigation.
- Visible keyboard focus.
- Text enlargement and browser zoom.
- Landscape orientation.
- Safe areas and dynamic browser toolbars.
- Mobile keyboard visibility.
- Reduced motion.
- Modal opening, closing and focus restoration.
- Back navigation.
- Language switching.
- Rapid repeated actions.
- Loading, empty, success and error states.

## Booking Coverage

- Available appointments.
- Closed business.
- Fully booked day.
- Nearly full day.
- Multi-slot services.
- Midnight-crossing appointments where supported.
- Stale availability.
- Concurrent booking conflict.
- Double submission.
- Interrupted booking.
- Existing booking management.
- Booking success and WhatsApp behavior.

## Resilience

- Slow connection.
- Offline state.
- Firebase failure.
- Missing data.
- Failed images.
- Long translated strings.
- Recovery after interruption.

## Safety

Use isolated test data.
Never modify real customer bookings during tests.
Never weaken authentication or Firebase security rules.

## Evidence Requirements

Record the actual browser, device, viewport, language,
scenario, result and relevant evidence.

Browser emulation is not physical-device testing.
Automated accessibility checks are not full accessibility acceptance.
Static inspection is not runtime verification.
A successful build is not UX acceptance.
