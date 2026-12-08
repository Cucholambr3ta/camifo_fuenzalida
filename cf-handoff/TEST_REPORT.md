# Regression acceptance — V07.1

User-reported checklist: 16/16 marked Correcto.
This is NOT independent technical or security certification.
The reconstructed prototype and production build require new tests.

- REG-01: Cover preserves quiet luxury and Signature Edition composition. — USER PASS / NEW BUILD PENDING
- REG-02: Diagnostics are not visible on public pages. — USER PASS / NEW BUILD PENDING
- REG-03: Spatial archive supports dragging, zooming and collection changes. — USER PASS / NEW BUILD PENDING
- REG-04: Index opens works without using the spatial map. — USER PASS / NEW BUILD PENDING
- REG-05: Returning from a story restores archive position. — USER PASS / NEW BUILD PENDING
- REG-06: Transitions and backward navigation work. — USER PASS / NEW BUILD PENDING
- REG-07: Selected photographs appear in the moodboard. — USER PASS / NEW BUILD PENDING
- REG-08: Moodboard references reach the concierge inquiry. — USER PASS / NEW BUILD PENDING
- REG-09: Inquiry appears in The Studio. — USER PASS / NEW BUILD PENDING
- REG-10: Quotation can be generated and accepted without confirming a real booking. — USER PASS / NEW BUILD PENDING
- REG-11: Replacing a public image does not affect the client collection. — USER PASS / NEW BUILD PENDING
- REG-12: Replacing a client image does not affect cover or moodboard. — USER PASS / NEW BUILD PENDING
- REG-13: Individual and ZIP downloads contain the corresponding files. — USER PASS / NEW BUILD PENDING
- REG-14: Social derivative has maximum 1080px on its longest side. — USER PASS / NEW BUILD PENDING
- REG-15: Interface functions on mobile and desktop. — USER PASS / NEW BUILD PENDING
- REG-16: Keyboard, focus and reduced-motion preference function correctly. — USER PASS / NEW BUILD PENDING

# Additional production gates
- [ ] Anonymous/private cross-user access is denied.
- [ ] Revoked gallery membership cannot issue new signed URLs.
- [ ] Private asset cannot be published through a public asset selector.
- [ ] Malicious MIME, oversized image and invalid upload are rejected.
- [ ] Concurrent booking attempts do not create overlapping confirmations.
- [ ] Repeated inquiry/payment/webhook requests are idempotent.
- [ ] Payment redirect alone cannot confirm payment or booking.
- [ ] Quote version and acceptance audit trail are immutable.
- [ ] No private metadata or tokens appear in logs or public HTML.
- [ ] Social derivatives retain orientation and strip sensitive metadata.
- [ ] Deletion/export and retention workflows are tested.
- [ ] Database and object backup restore is verified.
- [ ] Chrome, Firefox, Safari and representative mobile devices tested.
- [ ] Accessibility audit and manual keyboard/screen-reader checks completed.
- [ ] Performance measured with realistic photographic content.
- [ ] Failed integrations produce honest UI states, retries and escalation.