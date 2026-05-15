# Technical specification (TZ)

**Product:** Payvast Admin Panel (web)  
**Purpose:** Define backend scope and contracts implied by the current UI.  
**Source of truth:** `app/pages/`, `app/widgets/`, `app/entities/`, `app/features/` in this repository.  
**Date:** 2026-04-22

---

## 1. Goals and scope

### 1.1 Goals

- Support **authentication** for two roles: **Admin** and **Fund Owner**.
- Provide **REST-style** (or equivalent) APIs that supply all data and actions **explicitly exposed** in the UI: lists, filters, mutations, dashboards, and file uploads where the UI collects files.
- Return **consistent error** payloads for failed operations.

### 1.2 In scope

- Endpoints and payloads matching fields, filters, and actions **visible in the UI** (see section 4).
- File upload for: **Fund Owner** — fund supporting document, organization logo, verification document; semantics as shown in forms (types, size hints on screen).

### 1.3 Out of scope (unless product changes)

- Behavior of **non-wired** UI controls in the current frontend (search in global header, several **Export** / **Filter** buttons, **Reports** period not changing mock data, admin **Settings** save with empty handler, **Users** menu “View Profile” / “View Donations” without handlers). These may be added later as separate tasks.
- Replacing **client-only** Fund Owner state (Redux) with APIs — required for production but listed as migration work in section 7.

---

## 2. Roles and access

| Role        | UI entry                         | Notes |
|------------|-----------------------------------|--------|
| **Admin**  | Login → “Admin” tab → post-login can use main shell (`/`, campaigns, donations, users, fund applications, reports, settings) | Main admin area is under `DashboardLayout`. |
| **Fund Owner** | Login → “Fund Owner” tab → `/dashboard` tree | Uses `FundOwnerLayout`. |

**Requirement:** Backend must enforce **RBAC**: only Admin endpoints for platform-wide data; Fund Owner endpoints scoped to **own** organization/funds/donations unless specified otherwise.

---

## 3. Main UI routes (reference)

| Path | Screen |
|------|--------|
| `/login` | Sign-in (Admin / Fund Owner) |
| `/admin-placeholder` | Post–admin-login placeholder |
| `/` | Admin dashboard |
| `/campaigns`, `/campaigns/:id` | Campaigns list and detail |
| `/donations` | Transaction history |
| `/users` | User management |
| `/fund-applications`, `/fund-applications/:id` | Fund applications list and detail |
| `/reports` | Reports & analytics (currently mock-only in UI) |
| `/settings` | Admin settings |
| `/dashboard` | Fund owner dashboard |
| `/dashboard/my-funds` | My funds |
| `/dashboard/add-fund` | Create fund form |
| `/dashboard/donations` | Fund owner donations |
| `/dashboard/settings` | Fund owner org profile & verification |

---

## 4. Functional requirements by module

### 4.1 Authentication

**UI fields**

- **Admin:** Username, Password → “Sign in as Admin”.
- **Fund Owner:** Email, Password → “Sign in as Fund Owner”.

**Requirement**

- Issue a session or token (e.g. JWT) and return a **user object** with at least: `id`, `name`, `email`, `role` (`ADMIN` | `FUND_OWNER`), `initials` (or derivable).
- Validate **password** server-side (current client may not send it to any API — implementation must align with chosen auth flow).

**Logout**

- Invalidate session / revoke refresh token as applicable.

---

### 4.2 Admin dashboard (home `/`)

**Data**

1. **KPI block** — metrics: total donations (amount + change %), active campaigns (+ new count), total users (+ change), pending verifications (with change indicator).
2. **Donations over time** — query param `period`: `6M` | `1Y`; series: `month` + `amount`.
3. **Campaign categories** — distribution: `name`, `value` (%), `color`.
4. **Recent activity** — list items: `id`, `type` (`donation` | `campaign_created` | `campaign_submitted`), `userName`, `campaignName`, optional `amount`, `timestamp`, optional `status` (`approved` | `pending` | `rejected`).

---

### 4.3 Campaigns

**List**

- Columns: campaign name, creator, progress (raised / goal), status, donor count, actions.
- Filters (UI): **status** (all / active / pending / completed / rejected), **category** (all / Medical / Education / Emergency / Infrastructure / Social).

**Detail**

- Campaign: name, category, status, created by, created date, optional location, description; raised, goal, % funded, donor count.
- **Recent donors:** name, initials, amount, time, optional message.
- **Updates:** title, description, timestamp.

**Actions (mutations)**

- **Update status** — body: `status` ∈ { `active`, `pending`, `completed`, `rejected` }. Map from UI: Approve/Reactivate → `active`; Reject → `rejected`; Pause → `pending`; Complete → `completed`.
- **Delete campaign** — by `id`.

---

### 4.4 Donations (admin) — “Transaction History”

**Stats (KPI cards above table)**

- `today` / `week` / `month`: each with `amount`, `count`, `change` (numeric, used as % in UI).

**Table**

- Columns: transaction id, donor name, campaign name, amount, date/time, method, status.
- **Method** enum (from UI): Credit Card, PayPal, Bank Transfer, Apple Pay, Google Pay.
- **Status** enum: completed, pending, failed.

**Filters (for server-side parity with client behavior)**

- Text search over donor name, campaign name, transaction id.
- Status, method; pagination (`page`, `limit` — e.g. 8 per page in current UI).

---

### 4.5 Users — “User Management”

**KPI**

- `totalUsers`, `verified`, `pending`, `blocked`.

**Table**

- User: name, email, joined date, activity (campaign count, donation count), total donated, badges: verification (verified / unverified), blocked.
- **Filter:** all / verified / unverified / blocked (same logic as client: verified = verified and not blocked; unverified = unverified and not blocked; blocked = blocked).

**Actions**

- **Verify user** — set verification to verified.
- **Block user** / **Unblock user**.

**Note:** “View Profile” / “View Donations” in dropdown are not implemented in the client; if added, they imply read APIs for user profile and donations by user.

---

### 4.6 Fund applications

**List**

- Columns: applicant name, fund name, email, phone, submission date, status, link “View Details”.
- Search: by applicant name, fund name, email.

**Detail**

- Sections: Applicant info (name, email, phone); Fund info (fund name, message/description); Metadata (submission date, status).

**Actions**

- **Approve** / **Reject** when status is pending (UI hides actions after success message).

---

### 4.7 Reports

**Current UI:** static mock data; **Export Report** and **Time period** (Week / Month / Year) have no backend.

**Future requirement (when connected):** aggregated metrics and series matching on-screen labels: total revenue, active campaigns, total donors, avg donation, donation trends, revenue by category, donation type distribution, top campaigns (name, donors, % vs goal, raised, goal).

---

### 4.8 Admin settings

**Profile form fields:** full name, email (required in validation), phone, location, bio.

**Note:** Submit is not wired; persistence is a product decision.

**Other sections (notifications, security, billing, language):** no API contract from current implementation; define in a later revision if product enables them.

---

### 4.9 Fund owner area

**Dashboard**

- Aggregates: total funds count, total collected, total target, remaining; **recent funds** (name, progress, collected); **account status** flags: profile complete, organization verified, fund creation locked/unlocked (derived: profile complete AND verified).

**My funds**

- Card per fund: name, description snippet, progress, collected/goal, %, remaining, optional location, document name, created time, badge Funded/Active.

**Add fund (form)**

- Required: fund name, description, target amount (> 0), location, **supporting document** (file: PDF, DOC, DOCX, JPG, PNG; UI copy mentions size limit — implement server validation).
- **Create** disabled in UI when profile incomplete or org not verified — server should reject creation if business rules require verification.

**Fund owner — donations**

- Table: transaction id, donor, fund name, amount, date/time, method, status.
- Filters: search (donor, fund, transaction id), fund, status, method; pagination.
- KPI area: total received, this week, pending, unique donors (UI computes from data — server may expose aggregates for consistency).

**Fund owner — settings**

- **Organization profile:** logo (image upload), organization name, phone, about; **address:** city, country, street, building (all marked required in UI with `*`).
- **Verification:** upload document; states: none / pending / approved (UI includes a **simulate approve** for development — production should use **admin** approval of verification requests, not self-approve by fund owner).

---

## 5. Data and API conventions

### 5.1 Identifiers and timestamps

- Use string `id` fields; dates as **ISO 8601** strings unless agreed otherwise.

### 5.2 Money

- Use one convention (e.g. decimal dollars as number, or integer minor units) consistently; document in API spec.

### 5.3 Pagination and list responses

- Standard list shape:

```json
{
  "items": [],
  "total": 0
}
```

- Query: `page`, `limit` (0-based or 1-based — document explicitly).

### 5.4 Errors

- Normalized error body (example):

```json
{
  "error": "Human-readable message",
  "code": "ERROR_CODE"
}
```

- Map HTTP status codes: 400 validation, 401 unauthorized, 403 forbidden, 404 not found, 409 conflict, 5xx server errors.

### 5.5 File uploads

- Use `multipart/form-data` where the UI collects files: fund document, org logo, verification document.
- Return stable URLs or file ids for stored objects.

---

## 6. Non-functional requirements (baseline)

- **Security:** HTTPS; validate auth on every protected route; rate-limit login; sanitize uploads (type, size, malware scanning as per policy).
- **Availability:** As per hosting SLA (not fixed in this TZ).
- **Observability:** Structured logs, request id, metrics for 4xx/5xx and latency on critical paths.

---

## 7. Migration notes (current codebase)

- **Admin data** for campaigns, donations, users, fund applications is served via **RTK Query mock `queryFn`** in `app/entities/*/api/*` — replace with real HTTP when backend is ready; types in `app/entities/*/model/types.ts` are the field reference.
- **Fund owner** funds, donations, and profile are **Redux-only** in `app/features/fund-owner` — replace with API integration and remove or keep mocks for E2E as needed.
- **Auth** in `app/features/auth/model/authSlice.ts` is local — integrate with real tokens and secure storage.

---

## 8. Acceptance criteria (high level)

- [ ] All **wired** list and detail screens can load from the backend without mock data.
- [ ] All **mutations** available in the UI (status changes, delete, verify/block/unblock, approve/reject applications, fund create with upload, profile/verification as specified) return success/error per section 5.
- [ ] **RBAC** prevents cross-tenant and cross-role access.
- [ ] File upload limits and types match or exceed what the UI states to users.

---

## 9. Glossary

| Term | Meaning |
|------|---------|
| **TZ** | Technical specification (this document) |
| **Admin** | Platform operator using the main dashboard shell |
| **Fund Owner** | Organization user managing own funds in `/dashboard/*` |

---

*End of TZ.*
