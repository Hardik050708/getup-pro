# Validation record

Updated: 12 December 2026 (Asia/Kolkata).

- App assertions: seed schema, decimal GST rounding, combined filters, CSV/HTML escaping, empty saved workspace and routing.
- Documentation assertions: data-card schema/examples, three perspectives and 18 steps, local files, anchors, app documentation link and README synchronization.
- Browser checks from implementation: project creation and reload; recce creation and reload; BOQ line creation and GST totals; vendor-order saving; design file storage, download and approval; progress editing; snag creation and resolution; desktop and 375px layouts.
- A downloaded design test file matched its source SHA256.

Run `node check.cjs`, `node --check dist/rdash.js`, and `node --check dist/about.js`.

No production security, scale or complete accessibility audit was performed. Backend parity with RDash is not claimed. Public source must contain only implementation/documentation/sample data, not browser records, uploaded files, credentials or unrelated downloaded tools.

## CAD viewer checks

- `node check-viewer.mjs`: sample OBJ mesh count and finite bounds; sample DXF entity, layer and text data; real LibreDWG fixtures for DWG 2000 and 2007 converted to DXF with LINE geometry retained; pinned asset and corresponding-source archive integrity.
- Browser: OBJ renders; wireframe, grid and zoom controls; ASCII DXF renders text and geometry; layer visibility and background toggles; real 2000 Line.dwg conversion and visible geometry; upload through Project Design, then View 2D from IndexedDB.
- A canvas sizing defect found during browser QA was corrected so the DXF renderer cannot collapse its host height. Fit view recalculates canvas size after the layer panel appears.
- These fixture checks do not establish complete compatibility with all DWG versions, entities, fonts or layouts. Binary DXF, native SKP, MTL/textures and CAD editing are excluded.
