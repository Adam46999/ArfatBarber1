# Authentication and Product Storage Security Standard

## Authentication
A01. Firebase Auth is the authoritative identity.
A02. LocalStorage must never grant authorization.
A03. Password verification must not occur in the browser.
A04. Never expose plaintext passwords through Firestore.
A05. Administrator roles must be assigned server-side.
A06. Deny unauthorized access by default.
A07. Wait for authentication initialization.
A08. Sign-out must terminate the Firebase session.
A09. Reject expired or invalid credentials.
A10. Never log passwords or authentication tokens.

## Product Images
S01. Only authorized administrators may upload.
S02. Only authorized administrators may delete.
S03. Public reads must be limited to intended public images.
S04. Validate content type and size in storage rules.
S05. Maximum uploaded image size is 512 KiB.
S06. Use unique immutable storage object identifiers.
S07. Never trust client-provided storage paths.
S08. Never persist temporary blob URLs.
S09. Preserve the existing image until replacement commits.
S10. Handle failed uploads without losing form data.
S11. Prevent duplicate submissions.
S12. Reconcile orphaned uploads safely.
S13. Do not delete images with uncertain references.
S14. Validate actual image content independently of MIME.
S15. Avoid exposing private image metadata.

## Migration and Verification
M01. Preserve existing booking behavior.
M02. Preserve notification functions.
M03. Never deploy unverified security rules.
M04. Use isolated demo projects for emulator tests.
M05. Never use production credentials in tests.
M06. Test anonymous access denial.
M07. Test ordinary authenticated user denial.
M08. Test authorized administrator access.
M09. Test invalid image type and oversized uploads.
M10. Test failed writes and interrupted uploads.
M11. Test replacement and deletion consistency.
M12. Test logout and session restoration.
M13. Verify existing booking workflows.
M14. Require an explicit migration and rollback plan.
M15. Require owner approval before deployment.
