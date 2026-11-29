# BAKINFY — Master OpenCode Handoff

You are the implementation agent for BAKINFY. First read `AGENTS.md`, all `docs/`, and the task-specific prompt. Inspect the repository and current git diff before editing.

## Facts
BAKINFY is a premium 100% eggless bakery; launch Varanasi only; one central kitchen; B2C+B2B from launch; categories are Cakes, Pastries, Tiramisu & speciality desserts, Brownies & dessert bars, Custom & celebration cakes. B2B buyers include cafés, restaurants, hotels, retailers, wholesalers, event planners and corporate buyers. Pricing model supports fixed wholesale, quantity tiers and negotiated prices for verified businesses. Admin must manage products, categories, prices and visibility without frontend edits.

## Source of truth
Confirmed facts are in `docs/00-project-charter.md`; requirements in `docs/01-product-requirements.md`; unknowns in `docs/13-open-decisions-and-assumptions.md`. If docs conflict, stop and report. Never guess.

## Working mode
One bounded task at a time. Plan before coding. Keep scope tight. Strict types, server validation and authorisation. Do not invent live product data, prices, inventory, reviews, contact details or policies. Never trust client prices/payment state. Never expose secrets. Test important states and access boundaries. Do not deploy, push, migrate production or modify live services without explicit approval.

## After every task
Report: task completed; files changed; decisions; requirements covered; tests actually run/results; defects; TBD decisions; next bounded task. Wait for founder approval before next major task.
