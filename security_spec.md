# Security Specification — Jib-e Man Firestore Rules

## 1. Data Invariants
1. Every document under `/users/{userId}` and its subcollections (`accounts`, `transactions`, `budgets`, `goals`, `commitments`) belongs exclusively to `{userId}` (`request.auth.uid == userId` and `request.auth.token.email_verified == true`).
2. Every subcollection document must include `ownerId == request.auth.uid`, which is immutable on update.
3. All document IDs (`userId`, `accountId`, `txId`, `budgetId`, `goalId`, `commitmentId`) must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
4. All timestamps (`createdAt`, `updatedAt`) are server-verified via `request.time`; `createdAt` is immutable on update.
5. Numeric amounts (`Transaction.amount`, `Budget.limit`, `SavingsGoal.targetAmount`) are positive, bounded numbers; `Commitment.status` is terminal once `'completed'`.
6. Shadow fields are rejected via `keys().hasAll(...) && keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read on `/users/u1/transactions/t1` -> Denied.
2. Unverified email (`email_verified: false`) create on `/users/u1/accounts/a1` -> Denied.
3. Cross-user read/write (`auth.uid = 'u2'` reading `/users/u1/transactions/t1`) -> Denied.
4. Blanket list query without matching `ownerId` (`u2` listing `/users/u1/transactions`) -> Denied.
5. Identity spoofing on create (`u1` creating `/users/u1/transactions/t1` with `ownerId: 'u2'`) -> Denied.
6. Shadow field injection (`isAdmin: true` or `extraField: 1`) on create -> Denied.
7. Oversized ID poisoning (`1.5KB` string document ID) -> Denied.
8. Negative transaction amount (`amount: -500`) -> Denied.
9. Oversized note string (`note.size() > 200`) -> Denied.
10. Client-forged `createdAt` timestamp not equal to `request.time` -> Denied.
11. Mutating `ownerId` or `createdAt` during update -> Denied.
12. Modifying a commitment whose `status` is already `'completed'` -> Denied.
