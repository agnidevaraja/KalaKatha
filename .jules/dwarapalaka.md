# Dwarapalaka

## 2026-10-18 - [Remove Hardcoded Client Passcode]

**Vulnerability:** A plaintext admin passcode ('kk2026') was hardcoded directly in the client-side code (`AdminPasscodeModal.tsx`), exposing the secret in the compiled JavaScript bundle.
**Learning:** Storing plaintext passwords in frontend code is a critical vulnerability. While client-side auth is inherently bypassable, exposing the raw credential can lead to broader security risks if the user reuses passwords. Using Vite environment variables (e.g., `VITE_ADMIN_PASSCODE`) does not solve the issue, as Vite statically replaces them with plaintext during build, meaning the secret is still shipped to the browser.
**Prevention:** Never hardcode secrets in frontend code. If client-side credential verification is unavoidable, always verify against a secure cryptographic hash (e.g., SHA-256) rather than plaintext, ensuring the raw password is never exposed in source code or the final bundle.

## 2026-10-18 - [Frontend Security Hardening]

**Vulnerability:** Weak input validations, lack of Firestore rules, and outdated dependencies allowed malformed submissions and unauthorized database writes.
**Learning:** Proper string trimming and bounded length checks on the client help mitigate spam and injection. Default-deny Firestore rules combined with strict schema validation ensure backend integrity. Resolving outdated dependencies is vital to avoiding supply-chain vulnerabilities.
**Prevention:** Always sanitize input with strict maximum limits and whitelists on the frontend. Pair this with a default-deny firestore.rules configuration validating schema requirements on the backend.
