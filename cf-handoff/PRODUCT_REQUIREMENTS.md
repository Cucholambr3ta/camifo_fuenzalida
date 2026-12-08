# Product requirements — Production 1.0

## Public experience

Home: photographic editorial cover, not a template hero.
Archive: spatial 2D pan/zoom, touch gestures, bounded canvas, inertia,
direct collection navigation, home/reset control and accessible list/index.
Stories: individually curated editorial narratives, original aspect ratios
when appropriate, image enlargement and shared-element transitions.
Private Museum: public cinematic viewing mode; despite its editorial name,
it is NOT the authenticated client gallery.
Inspiration Room: explicitly selected public asset IDs, optional filtering,
clear selection, transfer into the concierge and administrator briefing.
Artist: verified biography and authorized portrait only.
Public page: no diagnostics, fake reviews, credentials or private images.

## Concierge — seven input chapters

1. Intent: personal portrait, personal brand, fashion/editorial,
   commercial campaign, wedding, private event or advice.
2. Aesthetic: Timeless, Editorial, Natural, Cinematic or creative advice.
3. Production: participants, optional services, conditional briefing:
   social channels/looks for brands; media, territories, duration and usage
   rights for commercial campaigns; location and duration for events.
4. Timing: tentative date, time preference, flexibility, timezone.
5. Investment: optional budget, no fabricated pricing.
6. Connection: minimum contact details, channel and optional notes.
7. Review: show complete summary, references, privacy notice and explicit
   authorization to submit. Create inquiry with idempotency.

Operational stage 8 happens AFTER the request:
review, quote, acceptance, verified deposit if applicable, availability
recheck, reservation confirmation, preparation, session, editing, delivery.

An inquiry is never a confirmed reservation.
Production contact form must validate actual contact information server-side.
Demo uses fictitious names and no real email or phone.

## Private experience

Private Proposal: secure client-specific proposal link, versioned scope,
price in CLP, configurable deposit, deliverables, usage rights, validity,
cancellation conditions, acceptance records.
Before the Lens: moodboard, wardrobe recommendations, confirmed location
and schedule, preparation instructions and authorized reference upload.
The Session: confirmed booking, timeline, production progress.
The Vault: authenticated collection access, invitation, full image viewer,
favorites, optional selection/retouch requests, authorized individual or ZIP
downloads, web/social derivatives and optional original access.
Signature Delivery: personalized cover, optional cinematic opening,
collection expiration policy and download reminders.

## Studio Manager

Dashboard, client CRM, lead/inquiry review, agenda, availability,
projects, quotations, payment verification, gallery drafts/publishing,
image manager, metadata, image curation, usage/financial tracking,
notifications, storage quotas and admin-only diagnostics.
No fake income metrics. Demo actions must be clearly identified.
Public and private asset libraries must have distinct IDs, storage
namespaces, authorization and publication rules.

## Operational state machines

Inquiry:
pending -> reviewing -> proposal_prepared -> proposal_sent
-> accepted OR declined OR expired OR revised.

Booking:
pending_availability -> pending_deposit -> confirmed
-> in_preproduction -> session_done -> editing -> delivered -> closed.
Cancellation and rescheduling use explicit validated transitions.
Confirmation requires a transaction, verified payment if applicable,
and an atomic availability check. External calendar is a mirror, not
the canonical source of booking conflicts.

Gallery:
draft -> processing -> ready -> published -> expired/revoked -> archived.
Publication requires an authorized administrator and verified asset ACLs.

Payment:
pending -> verified OR failed OR refunded.
Do not trust browser success redirects as proof of payment.

## Automation

Use transactional outbox, idempotent consumers and retry limits.
Notify owner on inquiry; acknowledge customer after successful persistence.
Send quote only after approval. Trigger payment instructions after acceptance.
Send reminders only after confirmed booking, e.g. 72h and 24h if configured.
Send private gallery invitation after publication; expiry reminders as configured.
Separate transactional communications from optional marketing consent.
Use human escalation for complex projects, urgency, uncertain prices,
special rights, privacy requests, abuse, tool failures or conflicts.

## Performance and accessibility

Responsive mobile-first implementation; all main content available without
using the spatial canvas. Meaningful alt text, labels, keyboard focus,
focus restoration, visible focus, touch controls and reduced motion.
No mandatory animation, no scroll trap, no sound autoplay.
Target WCAG 2.2 AA; verify compliance rather than claim it.
Target Core Web Vitals: LCP <= 2.5s, INP <= 200ms, CLS <= 0.1 at p75;
measure in appropriate lab and field conditions.
Use responsive AVIF/WebP/JPEG derivatives, preload only critical images,
lazy-load other images, reserve dimensions, do not load entire archives.
Never silently distort or recolor the photographer's original works.

## Content and scope

All demo images, names, prices, percentages, services and editorial copy
are placeholders. Obtain actual assets, consent, biography, policies,
commercial conditions and owner approval before public launch.
An initial curated selection of approximately 25–40 authorized photographs
is recommended, not a hard requirement.
