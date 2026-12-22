# Apna Kisan Store — Security Specification

## 1. Data Invariants
1. **Default Deny**: All unmatched paths deny read and write.
2. **No Self-Assigned Admin Role**: Customers creating `/users/{userId}` can only set `role: "customer"` and cannot mutate `role` or `uid` later.
3. **PII Isolation**: User profiles (`/users/{userId}`) and orders (`/orders/{orderId}`) contain phone, email, and delivery addresses; only the owning user (`uid == request.auth.uid`) or a verified admin (`isAdmin()`) may read them.
4. **Catalog Integrity**: Only verified admins (`ankitgiribsr1@gmail.com` with `email_verified == true`, or listed in `/admins/{uid}`) can create, update, or delete `/products/{productId}`.
5. **Order Integrity**: Orders must be created by the verified authenticated buyer with `userId == request.auth.uid`, initial `status == "placed"`, server timestamps (`createdAt == request.time`, `updatedAt == request.time`), bounded `items` array (`1..25`), positive totals where `totalAmount == subtotal + deliveryFee`.
6. **Terminal State Locking**: Once an order reaches `delivered` or `cancelled`, non-admins cannot modify it. Customers may only transition `placed` -> `cancelled`.
7. **Strict Timestamps**: All writes enforce `createdAt == request.time` on create and `updatedAt == request.time` on update.

## 2. Dirty Dozen Malicious Payloads
1. Customer registers `/users/u1` with `{ role: "admin" }` -> **DENIED**
2. Customer updates `/users/u1` adding shadow field `{ isVerified: true }` -> **DENIED**
3. Non-owner reads `/users/otherUser` PII -> **DENIED**
4. Unauthenticated user writes `/products/seed-1` with `{ price: 1 }` -> **DENIED**
5. Verified customer (non-admin) updates `/products/seed-1` price -> **DENIED**
6. Customer spoof email matching admin but `email_verified: false` -> **DENIED**
7. Customer creates `/orders/o1` with `userId: "victimUid"` -> **DENIED**
8. Customer creates `/orders/o1` with `status: "delivered"` (shortcutting) -> **DENIED**
9. Customer creates `/orders/o1` with `totalAmount: 1` while `subtotal: 1200, deliveryFee: 0` -> **DENIED**
10. Customer updates `/orders/o1` changing `paymentStatus: "PAID"` or `totalAmount` -> **DENIED**
11. Customer injects 2KB ID string into `/products/{hugeId}` -> **DENIED**
12. Customer executes unqualified `list` query on `/orders` without `where('userId', '==', uid)` -> **DENIED**
