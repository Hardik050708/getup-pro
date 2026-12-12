# Getup Pro

**An RDash-style construction and interior project workspace, built as an independent browser-local prototype.**

[Open the live app](https://getup-pro-ops-dec12.glazedknot513.chatgpt.site/) · [Explore the interactive data & workflow guide](https://getup-pro-ops-dec12.glazedknot513.chatgpt.site/about.html) · [Data card](docs/DATA_CARD.md) · [Workflow chart](dist/workflow.svg)

The interface follows the reference's white sidebar, red active states, project-stage counts, column-filtered table and full project workspace. The Apple system font stack uses SF on Apple devices and Segoe UI on Windows.

> This is a functional frontend demo with fictional seed records. It is not RDash, does not access RDash APIs and does not implement a shared production backend. Visitors have separate browser-local data.

## Explore this README

- [Try it locally](#try-it-locally)
- [Design viewer](#design-viewer)
- [Product modules](#product-modules)
- [How the work was done](#how-the-work-was-done)
- [Workflow charts](#workflow-charts)
- [Architecture and data card](#architecture-and-data-card)
- [Validation](#validation)
- [Publishing and sharing](#publishing-and-sharing)
- [Repository map](#repository-map)
- [Known limits](#known-limits)

**Interaction:** expand the sections below, follow the section links, and open the clickable workflow explorer on the website. GitHub renders this README as Markdown; application-style tabs, searching, schema examples and the share-link button live in the [interactive guide](https://getup-pro-ops-dec12.glazedknot513.chatgpt.site/about.html).

## Try it locally

Prerequisites: a modern browser and a recent Node.js LTS release. The CAD viewer requires the pinned npm dependencies and a one-time asset build. No API keys are needed.

```sh
git clone https://github.com/Hardik050708/getup-pro.git
cd getup-pro
npm ci
npm run build:viewer
node server.cjs
```

Open [the workspace](http://localhost:4187/) or [the interactive guide](http://localhost:4187/about.html).

```sh
node check.cjs
node check-viewer.mjs
node --check dist/rdash.js
node --check dist/about.js
```

`npm start` and `npm test` are also provided. Build the viewer assets before serving a fresh checkout. The build verifies downloaded font/source archive SHA256 hashes. The static deploy directory is `dist/`.

<details>
<summary><strong>A five-minute demo walkthrough</strong></summary>

1. Open **My Projects**. Select a stage tab or use the column filters.
2. Open a project name to view **Basic Details** and local project contacts.
3. Create a **Recce** survey with observations and an assignee.
4. Under **Design**, upload an OBJ, DWG or ASCII DXF (up to 10 MB). Click **View 3D** or **View 2D**, then approve or download it. The Design Viewer also offers local open and sample designs.
5. In **BOQ → My Scope**, add a quantity, rate and GST. The final amount updates automatically.
6. Under **Order**, add a sample vendor order. This creates a record; it sends no order or payment.
7. Update a scope item's completion in **Work Progress**, then save a daily progress report.
8. Create a **Snag**, mark it resolved, close it or reopen it.
9. Use **My Downloads** to export a JSON backup, and save important design files separately.

</details>

## Design viewer

[Open the live viewer](https://getup-pro-ops-dec12.glazedknot513.chatgpt.site/viewer.html). Designers upload through **Project → Design → Upload File**. Each file row opens a viewer using the same IndexedDB Blob. Opening a local file directly in the viewer is temporary and does not add a project record.

| Format | Implemented review | Boundaries |
| --- | --- | --- |
| OBJ | Orbit, pan, zoom, fit, front/top/right views, wireframe, grid, Y/Z up | Geometry only; no MTL or texture loading |
| ASCII DXF | Model-space 2D rendering, pan, zoom, fit, layer toggles, background | Binary DXF requires an ASCII export |
| DWG | Local WebAssembly conversion to DXF, then the same 2D review | Unsupported/corrupt drawings may need DXF export |
| SKP | Export from the designer’s SketchUp software to OBJ first | Native SKP parsing is not included |

Files are limited to 10 MB. Browser WebGL2 support is required. Conversion and DXF preparation use workers with a 45-second timeout per stage. CAD fonts, dimensions, paper layouts, external references, advanced entities and rendering may differ from the authoring application. This is a review viewer; it does not edit drawings or provide authoritative measurements. Uploads remain on the current browser/origin and are not shared with other visitors.

The build scripts and package lock are committed. Generated library bundles, WASM, font and corresponding-source archives are rebuilt into dist/viewer-assets/ and excluded from Git. The live deployment includes them, including downloadable GPL/MPL source and license notices. See [third-party notices](THIRD_PARTY_NOTICES.md).

## Product modules

| Module | Working behavior | Current boundary |
| --- | --- | --- |
| My Projects | Stage counts, combined column filters, creation, editing, CSV export | Local records; no team sync |
| Basic Details | Site/client/stage details and local contacts | Contacts are labels, not account invitations |
| Recce | Survey name, owner, due date, notes and completion | No mobile survey service |
| Design | 2D/3D/production categories, actual file storage, OBJ 3D and DWG/DXF 2D preview, approval, download | Files remain in this browser |
| BOQ | Grouped items, quantity/rate/UOM, GST and totals, inline editing | BOM shares the scope table |
| Order | Local proposals, orders, invoices, payment records, expenses and materials | No live commercial transaction |
| Work Progress | Scope completion and daily progress reports | Activity Schedule shares the scope view |
| Snag | Priority, assignee, optional photo, resolve/close/reopen | No external notifications |
| Insights / Tasks / Downloads | Stage overview, open snag tasks, export history and backups | Download history is session-local |
| Data & Workflow | Clickable build/product/data flows, searchable schema, JSON examples | Documentation, not app telemetry |

## How the work was done

This describes the actual observable workflow and decisions, rather than hidden model reasoning.

<details open>
<summary><strong>Inspect → scope → implement → validate → publish</strong></summary>

1. **Inspect the authorized reference.** RDash was viewed in the user's logged-in Edge session. The inventory covered All Projects, project details, Recce, Design, BOQ, vendor orders, Work Progress and Snags. Navigation, labels, columns, stage names, file categories and empty states informed the UI. RDash source code, credentials, private account records and backend implementation were not extracted.
2. **Set the scope.** Implement an independent frontend with useful local workflows and fictional sample records. Treat live payments, invitations, permissions and collaboration as separate backend work.
3. **Choose and revise the design.** UI UX Pro Max supplied design/accessibility guidance. The initial generic tracker did not meet the user's fidelity requirement, so the interface was rebuilt around RDash's white/red workspace and data tables. The requested Apple font stack was retained.
4. **Implement the workflows.** Codex authored HTML/CSS/JavaScript; the added CAD viewer bundles Three.js, DXF Viewer and LibreDWG Web. Hash routes connect screens; labeled forms update records; escaped text renders into tables; BOQ math calculates net/GST/final amounts. Records use localStorage and file Blobs use IndexedDB.
5. **Verify outputs.** Run syntax checks and assert-based logic tests, then exercise representative workflows through the browser. Check desktop/mobile layout, persistence after reload, calculations and file round-tripping. A downloaded test file's SHA256 matched its source.
6. **Package and publish.** Keep app source, tests, documentation and design notes in version control. Publish the static `dist/` output through Sites. The user requested public source and a public share link; GitHub publication and Site access are managed separately. Browser records, uploaded files, credentials, caches and third-party tool checkouts are not repository artifacts.
7. **Document the limits.** Record what was tested, what is only a template-level view, how data is stored and exported, and what is required for production use.

</details>

<details>
<summary><strong>Tool provenance: what was used, and what was blocked?</strong></summary>

| Tool | Actual role |
| --- | --- |
| Codex | Authored and edited the application, tests and documentation |
| Authorized Edge session | Provided visible RDash UI evidence |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Design-system and accessibility guidance |
| [Ponytail](https://github.com/DietrichGebert/ponytail) | Installed as a Gemini extension; simplicity guidance was read and applied |
| Gemini CLI | Code generation was attempted but local authentication was unavailable during implementation; it did not author this code |
| [REA](https://github.com/morluto/rea) | Downloaded and attempted; its runtime requirement rejected installed Node 24.19.0, so no REA extraction was performed |
| Sites | Source packaging, deployment and website audience settings |
| GitHub | Public source and rendered project documentation |

Third-party tool repositories are linked, not vendored. Running Getup Pro requires none of these development tools apart from Node for the optional local server.

</details>

## Workflow charts

![Getup Pro build, product and data workflows](dist/workflow.svg)

The [website workflow explorer](https://getup-pro-ops-dec12.glazedknot513.chatgpt.site/about.html#workflow) has three perspectives and 18 selectable steps. The SVG above can also be downloaded.

```mermaid
flowchart LR
  A[Inspect authorized UI] --> B[Define prototype scope]
  B --> C[Implement HTML/CSS/JS]
  C --> D[Logic and browser checks]
  D --> E[Package source and documentation]
  E --> F[Public GitHub repository]
  E --> G[Static Site deployment]
  G --> H[Verify shareable link]
```

<details>
<summary><strong>Product and data-flow diagrams</strong></summary>

```mermaid
flowchart LR
  R[Recce] --> D[Design]
  D --> B[BOQ]
  B --> O[Order records]
  O --> W[Work Progress]
  W --> S[Snag]
  S --> T{Status}
  T --> U[Unresolved]
  T --> V[Resolved]
  V --> X[Closed]
  X --> U
```

The product sequence is navigation, not an enforced approval engine.

```mermaid
flowchart TD
  A[Visitor input] --> B[Validate fields]
  B --> C[JavaScript workspace state]
  C --> D[localStorage JSON records]
  B --> E[IndexedDB file Blobs]
  D --> F[Tables, filters, totals and statuses]
  E --> F
  F --> G[CSV / JSON / DPR export]
  E --> H[Individual file download]
```

Records and files use parallel stores. Public website access does not create a shared database.

</details>

## Architecture and data card

| Layer | Implementation |
| --- | --- |
| UI | Static HTML, CSS and vanilla JavaScript |
| Navigation | Hash routes, for example `#project/gp-59250/boq` |
| Records | JSON workspace in localStorage key `getup_pro_rdash_v1` |
| Files | IndexedDB database `getup-pro-files`, object store `files` |
| Calculation | Quantity × rate, rounded net/GST/final amounts |
| Profile | Local display name; no application authentication |
| Hosting | Static `dist/` output; local `server.cjs` for development |
| Documentation | Expandable README, Mermaid/SVG charts and interactive static guide |

Read the [human-readable data card](docs/DATA_CARD.md) or [machine-readable JSON](dist/data-card.json). The guide provides searchable examples for Project, BOQ line, Ledger record, Recce survey, Design file, Progress report, Snag, and Contact/Profile.

<details>
<summary><strong>Storage, privacy and backup behavior</strong></summary>

- The source includes **three fictional seed projects**. No RDash account records, vendor financials, cookies or authentication tokens are included.
- User-entered names, site details, commercial values and files may be sensitive. Use sample/non-sensitive data for this prototype.
- Records/files belong to the current browser, profile and origin. Another device, browser or domain gets a separate workspace.
- The application has no project-data API or analytics SDK. It loads static assets from its host; host access logs were not audited.
- Files are limited to **10 MB per file**. Design files can use general file types; snag photos accept JPEG, PNG or WebP.
- Workspace JSON backups contain **record data and file metadata, not uploaded file bytes**. Download important files individually.
- There is no backup-import UI, automated cloud recovery or cross-device synchronization.
- Clearing this site's browser data removes its locally stored workspace and files.
- Earlier v3 records may migrate into the new schema. Their original record is retained as `legacyRecord`, and the original storage key is untouched.

</details>

## Validation

Run `node check.cjs` for all focused assertions. Syntax checks are separate commands shown above.

| Check | Evidence / coverage |
| --- | --- |
| Project and data-card structure | Valid seeds, eight record types and illustrative examples |
| BOQ/GST | Decimal quantity/rate rounding and aggregate totals |
| Filtering | Combined stage and column filters, including no matches |
| Persistence | Empty workspace handling; browser create/reload and recce/reload |
| Text/CSV handling | HTML escaping and CSV formula-prefix escaping |
| Design files | IndexedDB upload/download; matching source/download SHA256 |
| Workflows | Vendor-order saving, progress editing and snag state changes |
| Responsive behavior | Desktop layout plus 375px page width/navigation |
| Documentation | 18 workflow steps, local assets, anchors and README synchronization |

These checks do not constitute a production penetration test, load test, full accessibility audit or proof of RDash backend parity.

## Publishing and sharing

- **Application:** https://getup-pro-ops-dec12.glazedknot513.chatgpt.site/
- **Interactive guide:** https://getup-pro-ops-dec12.glazedknot513.chatgpt.site/about.html
- **Source:** https://github.com/Hardik050708/getup-pro

The user requested the Site and repository to be public. Public access shares the interface and source; visitor-entered local workspaces are not uploaded to the repository or merged with anyone else's data.

<details>
<summary><strong>Deploy it elsewhere</strong></summary>

Serve `dist/` with any static web host. Keep `index.html`, `rdash.css`, `rdash.js`, `about.html`, `about.css`, `about.js`, `data-card.json`, `workflow.svg` and `README.md` together. No server-side secrets or build command are needed.

The `.openai/hosting.json` file identifies this project's Sites deployment. A separate Site needs its own project identity; do not reuse that identity to deploy an unrelated project. The included local server is for development and binds only to loopback.

</details>

## Repository map

```text
getup-pro/
├── README.md                 # Expandable guide and Mermaid charts
├── package.json              # Optional start/test shortcuts; no dependencies
├── server.cjs                # Local static development server
├── check.cjs                 # Test entry point
├── check-rdash.cjs           # App logic assertions
├── check-docs.cjs            # Data-card and documentation checks
├── docs/
│   ├── DATA_CARD.md          # Human-readable data card
│   ├── WORKFLOW.mmd          # Mermaid workflow source
│   └── VALIDATION.md         # Validation record and limits
├── design-system/            # Design guidance and RDash revision notes
├── .openai/hosting.json      # Sites static deployment identity
└── dist/                     # Complete deployable website
    ├── index.html
    ├── rdash.css / rdash.js
    ├── about.html
    ├── about.css / about.js
    ├── data-card.json
    ├── workflow.svg
    └── README.md             # Published copy of this README
```

## Known limits

This is a frontend template, not the full RDash product. There is no shared backend, account system, role enforcement, real invitation flow, external notification delivery, live financial execution, or RDash integration. BOM and Activity Schedule currently share adjacent prototype views. The project is GPL-3.0-only, selected by the owner to include the LibreDWG Web decoder. See [LICENSE](LICENSE) and [third-party notices](THIRD_PARTY_NOTICES.md).
