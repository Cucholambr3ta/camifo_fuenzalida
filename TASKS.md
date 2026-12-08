# Implementation roadmap

Phase 0 — Baseline:
Extract module contents. If the exact original V07.1 HTML is available,
preserve it unchanged and prefer it for visual parity.
Create PROJECT.md, ARCHITECTURE.md, DESIGN_LOCK.md, TASKS.md, SECURITY.md,
DECISIONS.md and a visual baseline. Do not silently replace the source.

Phase 1 — Foundation:
Private repository, TypeScript strict, lint, test setup, Docker Compose,
PostgreSQL, Drizzle, migrations, auth, roles, MFA and health checks.
Document environment variables. Do not commit secrets.

Phase 2 — Public experience:
Reproduce approved cover and spatial archive. Editorial routes, museum,
moodboard, image CMS, responsive derivatives, metadata, SEO and accessibility.
Run visual parity and navigation tests.

Phase 3 — Commercial workflow:
Inquiry schema, deterministic concierge, idempotent persistence, Studio
Manager lead review, agenda and quote versioning, authorized acceptance.
No real payment until owner chooses provider and authorizes integration.

Phase 4 — Client Vault:
Invitation, authentication, per-gallery ACLs, R2, secure upload, derivatives,
favorites, ZIP worker, revocation, audit and retention.

Phase 5 — Operations:
CRM, project lifecycle, before-the-lens preparation, finance status,
storage quota, outbox, notifications, optional calendar/n8n integrations.

Phase 6 — Hardening:
Unit, integration and end-to-end tests, concurrency tests, security checks,
accessibility, browser testing, performance and restore drill.
Verify every regression acceptance criterion.

Phase 7 — Launch:
Owner-approved authentic portfolio, legal/contractual review, actual prices,
operational terms, domain availability, provider costs, credentials and
backup ownership. Staging signoff before publishing.

Do not purchase infrastructure or publish without explicit authorization.
No fake green tests. Record failures, uncertainties and remaining work.

## Ejecución local
- verified · 0. Exportación comparada byte a byte. Etiqueta baseline-v07.1.
- verified · 1. Next, PostgreSQL, migraciones, identidad y segundo factor (2026-12-08: check, build y 3 pruebas Playwright ejecutados y verdes).
- verified · Preparación Vercel: ver docs/DEPLOY_VERCEL.md (no publicado). Pendiente: subida directa a R2 para archivos >4 MB.
- pending · 2–5. Archivo, flujo comercial y entrega con acceso por cliente.
- pending · 6. Regresión, restauración y mediciones.
- blocked · 7. Publicación sujeta a autorización y activos auténticos.
