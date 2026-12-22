# SwigGo – campus food ordering prototype

Private competition demo built with dependency-free HTML, CSS and JavaScript.

## Run
Open `dist/index.html` with a local static server or use the deployed private Site.

## Demo
1. Discover matching meals for the pre-loaded 12:30–13:15 break.
2. Adjust the meal budget and filters.
3. Join a Drop and inspect estimated savings, then confirm a simulated order.
4. Advance simulated tracking until the pickup code and collection appear.
5. Change the timetable (CSV/text import or manual edit) to an evening slot.
6. Review seeded demand and simulated integration traces in Partner view.

## Scope and limitations
- All restaurant names, ratings, offers, demand, times and orders are illustrative, not live Swiggy data.
- No payments or real orders; no actual multi-user pooling or routing.
- Pricing is based on a hypothetical group fee of INR 135 divided among participants and capped at INR 35 per student. It is an illustrative model, not a Swiggy quotation.
- Data stays local in the browser. Timetable screenshot files are previewed locally, while CSV/text imports and free-period calculations work. Image OCR is not implemented.
- Swiggy Food MCP integration is a simulated adapter trace, not real API calls. Actual discovery, menus, cart and tracking require Swiggy authorization; pooled dispatch and independent payments depend on Swiggy product support.
- Food photography is AI-generated for the demo.
- Do not publish competition materials publicly without Swiggy's prior approval.

## Local preview and hosting
Run `python -m http.server 8000 --directory dist` from the project root and open http://localhost:8000/.
Keep vercel.json at the repository root alongside dist/. The project uses static files with no build step or required secrets. No deployment workflow is included.


## Full-stack development branch

The existing static demo is deliberately retained. Open `/account.html` on the Node server for the database-backed student dashboard. This account experience is a development foundation, not the production-ready release.

### Local setup

1. Install Node 22+ and PostgreSQL 14+.
2. Run `npm install` (then generate and commit a lockfile after verification).
3. Copy `.env.example` to `.env`. Supply a dedicated PostgreSQL connection. For isolated local testing only, set DEV_SKIP_EMAIL_VERIFICATION=true. For real verification/reset, configure private SMTP_URL and MAIL_FROM instead.
4. Run `node --env-file=.env server/migrate.mjs`.
5. Run `node --env-file=.env server/index.mjs`. Open http://localhost:3000/account.html. The static prototype remains at /.
6. Run `npm test && npm run check`. Database-backed integration and browser testing are required before promotion.

### Hosting

Use a Node hosting service (Render, Railway, or equivalent) with a dedicated PostgreSQL database, HTTPS APP_ORIGIN matching the public URL exactly, NODE_ENV=production, and private SMTP credentials. Set the start command to npm start. Apply the migration once using the release environment before starting. Set a health check to /api/health. Restrict database network access and configure encrypted database connections and daily backups with tested restoration. For simple static deployment, keep Vercel's existing dist/ configuration; it does not provide this backend. No real payments or restaurants are connected.

For admin access, an authorised database operator can promote a verified account by exact user ID after identity verification; there is intentionally no default admin/password.

See docs/implementation-report.md for the audit, endpoints, implementation status and remaining work.

Run `npm run test:integration` only against a disposable local DB after starting the development server with DEV_SKIP_EMAIL_VERIFICATION=true. The script creates a unique test account and deletes it at the end.

### Vercel full-stack deployment
Set DATABASE_URL to a dedicated PostgreSQL database (or POSTGRES_URL from a Vercel integration). Set APP_ORIGIN to the production HTTPS URL. For the competition sandbox only, set SANDBOX_ALLOW_UNVERIFIED_SIGNUP=true; accounts then require an @example.invalid demo address, with no email verification or recovery. Configure SMTP instead for real verification. Vercel's build runs core tests, checks syntax and applies the migration when the database is configured. Check /api/health before promoting the deployment. The original static demo remains at / and the database dashboard at /account.html.
