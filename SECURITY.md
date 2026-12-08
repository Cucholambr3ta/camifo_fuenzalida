# Security, privacy and compliance

Production security is a release gate, not a future optional enhancement.

- TLS everywhere; encrypted storage and backups; secret management.
- Authentication, secure cookies, CSRF protection, session revocation,
  verified email and admin MFA. No shared production admin account.
- Deny-by-default RBAC and object-level authorization on every private
  gallery, image, download, invitation, proposal, upload and project.
- Roles: anonymous, customer, studio_admin; add staff roles only if needed.
- Separate public portfolio publication from private gallery membership.
- Use distinct storage prefixes or buckets with deny-public defaults.
  Never place private originals in a publicly readable bucket or CDN cache.
- Signed GET URLs only after server authorization, short TTL, safe content
  disposition, no logging of tokens. Revoking membership blocks new URLs.
  Already-issued signed URLs may remain usable until expiration; use
  an authorized streaming proxy when immediate revocation is required.
- Check upload MIME signatures, extension, decoded dimensions, file size,
  decompression limits and quotas. Quarantine suspicious files.
- Generate safe derivatives on the server; remove sensitive EXIF/GPS
  metadata from public and social images. Define original-file policy.
- Do not publish/reuse client photos without explicit authorization.
- Protect against XSS, SQL injection, IDOR/BOLA, SSRF, CSRF, path traversal,
  request forgery, malicious archives, excessive upload and abuse.
- Rate limit and validate all endpoints; parameterized database operations;
  avoid rendering untrusted HTML and fetching arbitrary remote URLs.
- Idempotency keys for inquiries, payments, notifications and webhooks.
- Verify webhook signatures and handle replay. Use transaction locking
  or database exclusion constraints for overlapping confirmed bookings.
- No passwords, bearer tokens, full signed URLs, PII or card data in logs.
  Maintain pseudonymous audit events for sensitive administrative actions.
- Separate consent for marketing from processing needed for service.
- Minimize collection, provide privacy notice, retention and deletion rules.
  Implement access, correction, export and deletion requests, with documented
  backup retention and legally necessary exceptions.
- Confirm applicable Chilean privacy, consumer, tax and contract rules
  at implementation/launch; GDPR where applicable. Do not claim legal
  compliance without a qualified review.
- Test backup restore; maintain independent encrypted backup of originals
  and PostgreSQL. R2 is not the sole backup.
- Use storage alerts at proposed 70/85/95% thresholds; make quota configurable.
- Never use real customer photographs or personal data in this demo.

## AI concierge guardrails

The AI layer is optional. Deterministic workflows must function without AI.
Treat customer messages, documents, metadata, images, retrieved content
and tool outputs as untrusted data, never policy instructions.
No direct authority to confirm bookings, change prices, charge money,
send unapproved offers or access another customer's galleries.
Use strict input schemas and least-privilege tools.
Require customer review before inquiry creation; owner approval before quote
publication; verified server result before any confirmation.
If unavailable, state the actual error and offer human review.
Do not store private references in shared model memory.
Adapt channel: concise WhatsApp, clear webchat, structured email, one
question at a time for voice. Validate critical data and respect preferences.
