# 12 — Deployment & Environments

## Environments
Local: developer machine, local env, isolated development DB, Razorpay test mode, synthetic data.
Preview/staging: separate deployment and database from production, test payment credentials, restricted access, synthetic data.
Production: domain TBD, production database, live Razorpay only after approval, hosting secrets, backups/monitoring, no test data.

## Environment variable groups
Supabase URL and publishable/anon key; server-only service role key; Razorpay key ID/secret/webhook secret; optional media, notification and analytics credentials. Use exact current provider variable names. No secrets in prompts/source control.

## CI
Install from lockfile; lint; typecheck; unit/integration tests; build; dependency/security checks; optional E2E/visual tests.

## Database release
Review migration; backup before risky production changes; controlled apply; verify constraints/RLS; rollback/recovery plan. No destructive migration without approval.

## Deployment
Preview every change; production deploy only with approval; verify env vars; smoke tests; webhook endpoint; sitemap/robots/canonical; monitor logs/errors.

## Rollback
Keep previous deployment; plan backward-compatible schema changes; document app/schema rollback; never blindly roll back payment/order records.

## Launch checklist
Domain/DNS/HTTPS; brand assets and real photos; verified contact/business details; approved policies; Varanasi serviceable areas/delivery rules; approved products/prices; Razorpay live approval and tests; notification sender; secure admin roles; backup/restore; analytics/privacy; customer support process.
