# 1BANK Firestore Security Specification

## 1. Data Invariants
1. Customer PII (`/profiles/{uid}`) is strictly readable and writable only by the profile owner (`request.auth.uid == uid`) or an authorized admin (`isAdmin()`). Customers cannot elevate their own role or account status.
2. Admin privileges (`/admins/{uid}`, `/user_roles/{uid}`) can only be mutated by verified Super Admins (`isSuperAdmin()`). The bootstrapped super admin email (`csamrutha04@gmail.com`) requires `request.auth.token.email_verified == true`.
3. Loan applications (`/loan_applications/{appId}`) belong strictly to `resource.data.userId == request.auth.uid`. Customers may only create applications in `Draft` or `Submitted` state and may only edit applications while in `Draft` or `Documents Required` state. Customers can never self-approve, self-disburse, or modify `adminComment` / `rejectionReason`.
4. Application status history (`/loan_applications/{appId}/status_history/{historyId}`) enforces parent ownership via `get()` on `/loan_applications/{appId}`.
5. Admin audit logs (`/admin_audit_logs/{logId}`) are append-only by verified admins (`isAdmin()`) and strictly immutable (`update`, `delete` denied).
6. List queries on user-owned collections (`loan_applications`, `application_documents`, `eligibility_checks`, `emi_calculations`, `notifications`, `support_tickets`, `credit_score_requests`) strictly enforce `resource.data.userId == request.auth.uid || isAdmin()`.
7. All document IDs are validated with `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars), all strings enforce bounded `.size()`, and all timestamps (`createdAt`, `updatedAt`) enforce `request.time`.

## 2. Adversarial "Dirty Dozen" Payloads Blocked by Rules
1. **Self-Admin Escalation**: Customer tries `setDoc(/admins/{uid}, { role: 'super_admin' })` -> DENIED.
2. **Unverified Admin Email Spoof**: User with `email: 'csamrutha04@gmail.com'` and `email_verified: false` attempts admin read -> DENIED.
3. **Self-Approval on Loan Application**: Customer creates `/loan_applications/app1` with `status: 'Approved'` -> DENIED.
4. **Shadow Field Injection**: Customer updates profile including `{ isAdmin: true }` -> DENIED via `affectedKeys().hasOnly(...)`.
5. **Cross-User PII Read**: Customer A calls `getDoc(/profiles/customerB)` -> DENIED.
6. **Blanket List Query Scraping**: Customer A queries `collection(db, 'loan_applications')` without `where('userId', '==', uid)` -> DENIED.
7. **Post-Submission Tampering**: Customer edits `requestedAmount` after status changed to `Under Review` -> DENIED.
8. **Document Verification Bypass**: Customer sets `verificationStatus: 'Verified'` on `/application_documents/doc1` -> DENIED.
9. **Audit Log Deletion**: Admin attempts `deleteDoc(/admin_audit_logs/log1)` -> DENIED.
10. **ID Poisoning**: Attacker creates doc with 1,500-char ID or `/` path traversal -> DENIED via `isValidId()`.
11. **Timestamp Forgery**: Client sends backdated `createdAt` instead of `serverTimestamp()` (`request.time`) -> DENIED.
12. **Terminal State Mutation by Customer**: Customer updates an `Approved` or `Rejected` application -> DENIED.
