# Getup Pro data card

Updated: 2026-12-12

Document the data used by an independent construction-project frontend prototype.

## Provenance

3 fictional seed projects. RDash UI observed in a user-authorized Edge session; source, backend, account records and credentials were not extracted.

## Storage and retention

| Data | Location | Scope |
| --- | --- | --- |
| Records | `getup_pro_rdash_v1` in localStorage | Current browser and origin |
| Files | `getup-pro-files` / `files` in IndexedDB | Current browser/origin; 10 MB per file |

Earlier getup_pro_state_v3 JSON may migrate; the source record is retained as legacyRecord and old storage is untouched.

Until browser/site data is cleared or modified; no server retention policy is implemented.

## Exports

- Filtered project CSV
- Individual project JSON
- Workspace JSON
- DPR text
- Individual design files

Workspace JSON includes file metadata, not uploaded file bytes. No backup-import UI or cloud recovery is implemented.

## Network

App assets are fetched from the static host. App code does not send project records or file uploads to an API. Visitors can intentionally export and share records themselves.

Platform access logs are outside application code and were not audited.

## Record types

### Project

The parent record for a site. A project owns surveys, design-file metadata, BOQ lines, ledger records, reports, snags and local contacts.

| Field | Meaning |
| --- | --- |
| `id / job` | Internal UUID and visible job code |
| `name / client` | Project title and client label |
| `category / address / city` | Business category and site details |
| `stage` | One of 13 project stages |
| `budget / due / created` | Estimate in INR and calendar dates |

```json
{
  "id": "sample-project",
  "job": "GP59250",
  "name": "Northstar sample office",
  "client": "Demo Client",
  "city": "Pune",
  "stage": "Scope Approval Awaited",
  "budget": 6800000
}
```

### BOQ line

A scoped work item with quantity, rate, tax and completion. Net and GST are calculated from the stored numeric fields.

| Field | Meaning |
| --- | --- |
| `category / item` | Section and scope description |
| `brand / uom` | Make and unit of measurement |
| `qty / rate` | Quantity and rate before GST |
| `gst` | Percentage: 0, 5, 12, 18 or 28 |
| `progress` | Completion percentage, 0–100 |

```json
{
  "category": "MEP",
  "item": "Electrical fixture",
  "uom": "Nos",
  "qty": 2.5,
  "rate": 123.45,
  "gst": 18,
  "progress": 25
}
```

### Ledger record

A local tracker for proposals, client/vendor orders, invoices, payment records, expenses or materials. Saving a record does not execute a transaction.

| Field | Meaning |
| --- | --- |
| `kind / type` | Workspace tab and record classification |
| `number / name` | Reference and vendor/client label |
| `amount / gst` | Amount before tax and GST percentage |
| `status` | Draft, Submitted, Approved, Paid or Cancelled |
| `issued / due / note` | Dates and contextual notes |

```json
{
  "kind": "Vendor Orders",
  "number": "GP59250/1",
  "name": "Demo Electrical Solutions",
  "type": "Purchase Order",
  "amount": 1000,
  "gst": 18,
  "status": "Draft"
}
```

### Recce survey

A site survey with an owner, due date, observations and a completion state.

| Field | Meaning |
| --- | --- |
| `name` | Survey title |
| `assignee / due` | Local owner label and due date |
| `status` | Not Started, In Progress or Completed |
| `note` | Site observations |

```json
{
  "name": "Initial site survey",
  "assignee": "Demo User",
  "due": "2027-01-25",
  "status": "Not Started",
  "note": "Verify dimensions before design approval."
}
```

### Design file

The project stores metadata; the actual file bytes live in IndexedDB under the same file ID.

| Field | Meaning |
| --- | --- |
| `id` | Key used to locate the local file Blob |
| `name / type` | Original filename and extension label |
| `category` | 2D, 3D or Production Files |
| `status` | Pending Approval, Approved or Revision Required |
| `by / created` | Display name and date |

```json
{
  "id": "sample-file-id",
  "name": "layout.pdf",
  "type": "PDF",
  "category": "2D Layout / Adaptation",
  "status": "Pending Approval",
  "by": "Demo User",
  "created": "2026-12-12"
}
```

### Progress report

A dated daily-progress report or project note. Reports can be exported as text.

| Field | Meaning |
| --- | --- |
| `id` | Record identifier |
| `date / author` | Report date and local author label |
| `note` | Work completed or site observations |

```json
{
  "date": "2026-12-12",
  "author": "Demo User",
  "note": "Electrical conduit installation completed in Zone A."
}
```

### Snag

A punch-list issue, optionally linked to a locally stored site photo. Status moves through Unresolved, Resolved and Closed; reopening is supported.

| Field | Meaning |
| --- | --- |
| `title / note` | Issue and location/description |
| `assignee / severity` | Local owner and Low, Medium or High priority |
| `status` | Unresolved, Resolved or Closed |
| `fileId` | Optional local JPEG/PNG/WebP photo key |
| `created` | Creation date |

```json
{
  "title": "Align track spotlight rail",
  "severity": "Medium",
  "status": "Unresolved",
  "assignee": "Demo User",
  "fileId": null
}
```

### Contact & profile

Display names and project roles are local labels. Adding a contact does not create an account or send an invitation.

| Field | Meaning |
| --- | --- |
| `team[].name / role` | Local project-contact label and role |
| `profile` | Workspace display name |
| `authentication` | Not implemented by the application |

```json
{
  "profile": "Demo User",
  "team": [
    {
      "name": "Asha Sharma",
      "role": "Project Manager"
    }
  ]
}
```

## Appropriate use

Demonstration, UI evaluation and local prototyping with sample/non-sensitive information.

Potential user-entered sensitive fields: User-entered names and project contacts; Site addresses and photos; Commercial estimates, vendor names, order and invoice records.

## Not implemented

- Shared database
- Team authentication
- Role/approval enforcement
- Live financial execution
- RDash API integration
- Production security/scale audit

[Explore the interactive data card](https://getup-pro-ops-dec12.glazedknot513.chatgpt.site/about.html#data-card)

## CAD preview

OBJ geometry is rendered locally with Three.js. DWG is converted locally to DXF by LibreDWG Web WebAssembly; ASCII DXF is prepared in a worker and rendered with layer controls. Files remain limited to 10 MB and use the same IndexedDB storage. Direct viewer opens are temporary. No CAD file bytes are uploaded to a conversion service. Review only: no CAD editing, native SKP, MTL/textures or shared file storage. The project is GPL-3.0-only; see THIRD_PARTY_NOTICES.md.
