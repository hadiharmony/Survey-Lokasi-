# UkurGorden Firestore Security Spec

## 1. Data Invariants
1. Every document under `/workspaces/{ownerId}` and its subcollections (`settings`, `catalog`, `projects`) MUST have `ownerId == request.auth.uid`.
2. Writes require an authenticated user with `request.auth.token.email_verified == true`.
3. `ownerId` and `createdAt` are immutable on update.
4. `createdAt` MUST equal `request.time` on create; `updatedAt` MUST equal `request.time` on create and update.
5. Subcollection writes (`settings`, `catalog`, `projects`) require the parent `/workspaces/{ownerId}` document to exist and belong to `request.auth.uid` (Master Gate).
6. Document IDs (`ownerId`, `settingsId`, `itemId`, `projectId`) must match `^[a-zA-Z0-9_\-]+$` with length `<= 128`.
7. Client PII (`clientPhone`, `address`, `bankInfo`, `phone`) is strictly owner-only — zero blanket `isSignedIn()` reads.
8. `windows` array on `ProjectOrderDoc` is bounded to `size() <= 100` and element 0 (when non-empty) must be a map.
9. Unknown/shadow fields are rejected on create (`hasOnly`) and update (`affectedKeys().hasOnly(...)`).
10. Every string field has an explicit `.size() <= MAX` bound.

## 2. The "Dirty Dozen" Attack Payloads
1. **Cross-Tenant Read**: User B calls `get /workspaces/{userA}/projects/p1` → DENIED.
2. **Cross-Tenant List**: User B queries `list /workspaces/{userA}/projects` → DENIED.
3. **Identity Spoofing on Create**: User A writes `ownerId: userB` inside `/workspaces/{userA}` → DENIED.
4. **Unverified Email Write**: Signed-in user with `email_verified: false` writes a project → DENIED.
5. **Shadow Field Injection on Create**: Create `CatalogItemDoc` with extra field `isAdmin: true` → DENIED.
6. **Shadow Update Injection**: Update `ProjectOrderDoc` adding ghost field `verified: true` → DENIED.
7. **Immutable Field Tampering**: Update `ProjectOrderDoc` changing `ownerId` or `createdAt` → DENIED.
8. **Forged Timestamp**: Create or update with client-chosen `updatedAt` != `request.time` → DENIED.
9. **ID Poisoning**: Write project with ID containing spaces/slashes or >128 chars → DENIED.
10. **Oversized Array Attack**: Write project with `windows.size() > 100` → DENIED.
11. **Type Confusion / Value Poisoning**: Update `sellPrice` on catalog item to a string or negative number → DENIED.
12. **Orphaned Subcollection Write**: Write `/workspaces/{userA}/projects/p1` without parent `/workspaces/{userA}` existing → DENIED.
