# Security Specification — A-TEAM (에이특공대) Website & CMS

## 1. Data Invariants
1. **CMS Content Integrity (`/siteConfig/{configId}`)**: Public visitors may only `get` a single config document (`main`), never `list` or mutate it. Only verified administrators (`isAdmin()`) may create, update, or delete site configuration documents, and `updatedBy` must equal `request.auth.uid` while `updatedAt` equals `request.time`.
2. **PII Isolation & Email-Only Inquiry Policy (`/inquiries/{inquiryId}`)**: Public visitors may `create` an inquiry only when providing a valid email format, non-empty category and message within strict size bounds, `privacyAgreed == true`, initial `status == 'new'`, empty `adminNote == ''`, and server timestamp `createdAt == request.time`. No unauthenticated or non-admin user may ever `get`, `list`, `update`, or `delete` any inquiry document.
3. **Immutable Inquiry Fields**: During admin updates to `/inquiries/{inquiryId}`, `email`, `category`, `message`, `privacyAgreed`, `privacyPolicyVersion`, and `createdAt` remain strictly immutable; only `status`, `adminNote`, and `updatedAt` may change.
4. **No Self-Assigned Admin Roles (`/admins/{adminUid}`)**: Only the bootstrapped verified super-admin (`ateamshero@gmail.com` with `email_verified == true`) can create, update, or delete records in `/admins/{adminUid}`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Inquiry Create**: Valid inquiry + `{ isVip: true }` -> MUST DENY (`hasOnly` check).
2. **PIPA Consent Bypass**: Inquiry create with `{ privacyAgreed: false }` -> MUST DENY.
3. **Client Timestamp Forgery**: Inquiry create with client-forged `createdAt` (`Timestamp.fromMillis(0)`) -> MUST DENY (`createdAt == request.time`).
4. **Status Shortcutting on Create**: Inquiry create with `{ status: 'completed' }` -> MUST DENY (`status == 'new'`).
5. **Invalid Email Injection**: Inquiry create with `{ email: 'not-an-email' }` -> MUST DENY (regex guard).
6. **Denial-of-Wallet Oversized Message**: Inquiry create with `message` > 2000 chars -> MUST DENY.
7. **ID Poisoning**: Creating `/inquiries/bad$id/../../../x` or >128 char doc ID -> MUST DENY (`isValidId`).
8. **PII Blanket Read by Non-Admin**: Authenticated regular user calling `getDoc('/inquiries/inq1')` or `getDocs('/inquiries')` -> MUST DENY.
9. **Unverified Admin Email Spoof**: User with `email: 'ateamshero@gmail.com'` and `email_verified: false` attempting `siteConfig` write or `inquiries` read -> MUST DENY.
10. **Self-Assigned Admin Escalation**: Regular authenticated user writing `/admins/{ownUid}` -> MUST DENY.
11. **Immutable Inquiry Tampering**: Admin updating `email` or `createdAt` on an existing inquiry -> MUST DENY (`affectedKeys().hasOnly(['status', 'adminNote', 'updatedAt'])`).
12. **SiteConfig Shadow Field / Unbounded Array**: Admin writing `/siteConfig/main` with `navItems` array > 8 items or extra unknown key `injected: true` -> MUST DENY.
