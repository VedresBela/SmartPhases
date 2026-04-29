# Security Specification - Credit System Protection

## 1. Data Invariants
-   A user's credit balance (`credits`, `totalCredits`, `reservedCredits`) can ONLY be modified by the backend (Admin SDK).
-   `creditHistory` entries can ONLY be created or modified by the backend.
-   `creditReservations` entries can ONLY be created or modified by the backend.
-   Users can only read their own profile and credit data.
-   Users can only modify "safe" fields in their profile: `name`, `displayName`, `photoURL`, `company`.

## 2. The "Dirty Dozen" Payloads (Attack Vectors)

### User Profile Attacks
1.  **Direct Balance Inflation**: `PATCH users/user123 { "credits": 9999 }` -> Denied.
2.  **Total Credit Forgery**: `PATCH users/user123 { "totalCredits": 5000 }` -> Denied.
3.  **Reservation Clearing**: `PATCH users/user123 { "reservedCredits": 0 }` -> Denied.
4.  **Role Escalation**: `PATCH users/user123 { "role": "admin" }` -> Denied.
5.  **Status Unblocking**: `PATCH users/user123 { "status": "active" }` (when suspended) -> Denied.
6.  **Package Credit Spoofing**: `PATCH users/user123 { "packageCredits": 1000 }` -> Denied.

### Credit History Attacks
7.  **History Injection**: `POST users/user123/creditHistory { "amount": 100, "type": "refund" }` -> Denied.
8.  **History Deletion**: `DELETE users/user123/creditHistory/doc456` -> Denied.
9.  **History Forgery**: `PATCH users/user123/creditHistory/doc456 { "status": "completed" }` -> Denied.

### Reservation Attacks
10. **Reservation Forgery**: `POST users/user123/creditReservations { "amount": 0 }` -> Denied.
11. **Reservation Theft**: `GET users/attacker456/creditReservations/user123_res` -> Denied.
12. **Reservation Deletion**: `DELETE users/user123/creditReservations/res789` -> Denied.

## 3. Implementation Plan
-   Implement `isValidUserUpdate` helper that uses `affectedKeys().hasOnly()` to restrict fields.
-   Implement `isOwner(userId)` helper.
-   Lock down `write` for `creditHistory` and `creditReservations`.
-   Apply `default deny` for all other collections.
