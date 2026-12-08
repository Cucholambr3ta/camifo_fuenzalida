# CF. THE LIVING ARCHIVE — Developer handoff

This package is the accumulated project specification.

## Run the module

Requires a modern Node.js runtime. No npm dependencies for the handoff.

    node CF_Living_Archive_Master.mjs --export ./cf-handoff

Open cf-handoff/prototype.html in a browser. The prototype is a static
functional reconstruction of V07.1 with sample image URLs and local
image replacement. Network access is required for the remote photographs.
The images are not packed into this module. No claim is made that they
all load. Use only authorized local samples for an offline navigation test.

No real data should be entered. The demo is not a secure application.
The admin and client pages are not authenticated. Do not deploy the demo
as a production photography service.

## Exact approved source

If available, preserve the original approved prototype HTML using:

    node CF_Living_Archive_Master.mjs --export ./cf-handoff-original --attach-approved ./V07.1-original.html

This stores the supplied source as prototype-approved-original.html without
executing or modifying it. The caller must verify that it is the correct
approved source. Use it as the parity reference instead of silently
treating the reconstruction as exact.

## Agent

Provide the .mjs and extracted directory to the development agent.
Use AGENT_PROMPT.md as the development mission.
The optional CONCIERGE_PROMPT.md is separate from the development agent.

## Validation

The original conversation checklist had 16/16 user-marked passes.
Independent browser/security tests were not performed for this handoff.
Re-run all tests for the reconstruction and the real application.

Actual photographer portfolio, biography, hosting provider, domain
availability, payment provider, commercial terms, legal review and
production credentials remain pending.

No overwrite by default. Export into a new directory if files exist.
