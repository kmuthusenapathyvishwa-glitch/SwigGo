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
