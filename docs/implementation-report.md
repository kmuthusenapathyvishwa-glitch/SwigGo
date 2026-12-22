# SwigGo — implementation and acceptance report

## Audit and architecture decision
The existing main branch consists of plain HTML/CSS/JS plus the food-photo grid and an explicitly simulated localStorage demo. Retain its usable design, matching logic, illustrative pricing, partner metrics and existing deployment configuration. The new account dashboard uses the same visual language and native JS to minimise rewrite risk. The Node/Express API serves the UI on the same origin; PostgreSQL stores accounts, sessions, classes, breaks, seeded menus, groups, orders, sandbox payments, notifications and reviews. SQL migrations and parameterised pg queries were chosen over ORM duplication.

## Implemented in source
- Register, verification/resend and reset via configurable SMTP; login, logout, password change and account deletion.
- Session tokens stored hashed in PostgreSQL; bcrypt passwords; HTTP-only same-site cookies, HTTPS in production, same-origin write checks, rate limits, Helmet, validation, owner-scoped queries.
- Persistent student profile, budget settings, navigation language (eight language labels), vegetarian preference and pickup point.
- Weekly classes via CSV/text review, overlap validation and calculated gaps; independent create/edit/delete manual breaks.
- Seeded food discovery filtered by budget including illustrative fee, duration and availability; explicit preparation/wait estimates.
- Campus Drops create/join/leave, capacity and unique memberships, saved-break compatibility, future closing time, row locks, estimate calculation.
- Server-priced individual/group sandbox orders, success/failure and idempotent payments, cancellation and sandbox refunds, budget totals excluding failed/refunded payments.
- In-app notification records, completed-order reviews, protected admin summary, order status transitions and menu availability API.
- Original demo and Vercel settings retained; new dashboard available at /account.html when hosted with API.

## API
GET /api/health
POST /api/auth/register, /resend, /verify, /login, /logout, /forgot, /reset
GET, PUT, DELETE /api/me; PUT /api/me/password
GET, PUT /api/timetable
POST /api/breaks; PUT, DELETE /api/breaks/:id
GET /api/food, /api/drops; POST /api/drops; POST, DELETE /api/drops/:id/join
GET, POST /api/orders; POST /api/orders/:id/sandbox-payment, /cancel, /review
GET /api/budget, /api/notifications; POST /api/notifications/read
GET /api/admin/summary, /api/admin/orders; PUT /api/admin/orders/:id/status, /api/admin/food/:id/availability

## Remaining release gates
- Configure real PostgreSQL and SMTP; run migration, dependency installation, integration and browser tests under deployment-like settings. No production deployment is verified.
- Add validated image/PDF upload, private storage, OCR and editable extraction. Current account app supports reviewed CSV/text and manual editing only; original demo previews local images.
- Finish all-page translation, profile photo, saved addresses, dietary and cuisine granularity, dedicated individual order checkout and user-facing payment receipts.
- Add member listing, lifecycle automation and locks/cancellation for expired Drops, group dispatch reconciliation, proper restaurant/admin management, menu CRUD, review moderation and account administration.
- Implement real Razorpay test credentials, server signature/webhook handling and refunds only after merchant approval. Current sandbox is intentionally not Razorpay and never moves money.
- Add reminder jobs, live status integrations and observability; do not present seeded data as actual Swiggy restaurant availability.
- Perform a full threat model, integration/E2E/mobile tests, dependency security analysis, accessibility checks and an authorised pilot before a production release.
- Swiggy integration requires authorised access. Do not claim external restaurant orders, live tracking, actual savings or payment processing.

## Local verification
Eight pure domain tests passed on Node 24: time validation, gap calculation, overlapping classes, integer pricing and group fees, recommendation filters, order transitions, authentication validation and calendar dates. Syntax checks passed for the server, migrator, account client and original demo JavaScript. The environment could not resolve GitHub through the shell; dependencies could not be installed or the database-backed server verified. No integration/E2E pass is claimed.
The integration test script was added for a disposable development database; it has not been executed here.
