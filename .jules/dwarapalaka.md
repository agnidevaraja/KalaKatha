## 2026-10-18 - [Remove Hardcoded Client Passcode]
**Vulnerability:** A plaintext admin passcode ('kk2026') was hardcoded directly in the client-side code (`AdminPasscodeModal.tsx`), exposing the secret in the compiled JavaScript bundle.
**Learning:** Storing plaintext passwords in frontend code is a critical vulnerability.
**Prevention:** Never hardcode secrets in frontend code. If client-side credential verification is unavoidable, always verify against a secure cryptographic hash.

## 2026-10-18 - [Frontend Security Hardening]
**Vulnerability:** Weak input validations, lack of Firestore rules, and outdated dependencies.
**Learning:** Proper string trimming and bounded length checks on the client help mitigate spam and injection.
**Prevention:** Always sanitize input with strict maximum limits and whitelists on the frontend. Pair this with a default-deny firestore.rules configuration.
## 2026-10-24 - [UX Bug Fix in FeedbackModal]
**Learning:** During security hardening, I assigned length validation errors for text areas (`observations` and `additional`) to the `next.category` error field in `FeedbackModal.tsx`. While this successfully blocks malformed submissions, it degrades the user experience by displaying the error message under the wrong UI element (the Category dropdown instead of the text area).
**Prevention:** When adding client-side validation, ensure that validation errors are mapped to their corresponding state properties so that the UI can accurately communicate the issue to the user.
