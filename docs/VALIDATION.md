# Validation record

Updated: 12 December 2026 (Asia/Kolkata).

- App assertions: seed schema, decimal GST rounding, combined filters, CSV/HTML escaping, empty saved workspace and routing.
- Documentation assertions: data-card schema/examples, three perspectives and 18 steps, local files, anchors, app documentation link and README synchronization.
- Browser checks from implementation: project creation and reload; recce creation and reload; BOQ line creation and GST totals; vendor-order saving; design file storage, download and approval; progress editing; snag creation and resolution; desktop and 375px layouts.
- A downloaded design test file matched its source SHA256.

Run `node check.cjs`, `node --check dist/rdash.js`, and `node --check dist/about.js`.

No production security, scale or complete accessibility audit was performed. Backend parity with RDash is not claimed. Public source must contain only implementation/documentation/sample data, not browser records, uploaded files, credentials or unrelated downloaded tools.
