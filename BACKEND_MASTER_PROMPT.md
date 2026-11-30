# Master Prompt: Build the Tekko Backend

## 1. Your role and task

You are a senior backend engineer. Build the complete, tested REST API for **Tekko**, a Cameroon service marketplace, using **Node.js, Express and MongoDB (Mongoose)**.

A React frontend already exists and runs on mock data. Your API must replace those mocks.

- Create the backend in its own repository, `tekko-platform-backend`, next to `tekko-platform-frontend`.
- Treat the frontend as **read-only**. Describe the changes it needs in `docs/FRONTEND_INTEGRATION.md` (section 13).
- Before coding, read these frontend files:
  - `src/services/*`, `src/context/*`, `src/data/*`, `src/utils/*` and `src/constants/routes.js`
  - `src/features/auth`, `src/features/providers` and `src/features/payments`
  - `src/features/about/components/ContactSection.jsx`
- If you cannot open the frontend, this prompt is the API contract. Ask for `src/data/mockProviders.js` before you write the provider seed.
- If the frontend and this prompt disagree, follow this prompt and record the difference in the integration guide.
- Many client and admin pages are still placeholders. Their endpoints below are the v1 contract. Do not add features to fill out those pages.

Work through the phases in section 14. Run the checks at the end of each phase and fix any failures before continuing. Make routine technical choices yourself and record them in the README. Ask only when you are blocked by missing credentials, missing operator documentation or a business decision this prompt does not cover. Continue with any work that is not blocked.

## 2. Product and business rules

Clients search for local tradespeople. They pay **100 FCFA** by MTN Mobile Money or Orange Money to see one provider's WhatsApp contact for **24 hours**. They then agree the work and its price directly with the provider.

These rules are mandatory:

1. **Roles:** the only roles are `client` and `admin`. Providers have no accounts; admins manage their profiles.
2. **Browsing:** anyone can browse. Paying and viewing a contact require a logged-in client.
3. **Price:** the price is 100 XAF, stored as an integer. It comes from server config and is saved on each payment. Never accept an amount, currency, user ID or payment status from the client.
4. **Access:** each unlock covers one client and one provider. It starts when the server processes a verified operator success and ends exactly 24 hours later. Check expiry against server time on every read. Do not rely on a cleanup job.
5. **Private contacts:** a provider's phone number must never appear in public responses, search data, payment or unlock lists, logs, audit entries or errors. Section 7 lists the only endpoints that may return it.
6. **No repeat charge:** a client with active access to a provider cannot start another payment for that provider. After expiry, a new payment is required.
7. **No commission:** Tekko takes nothing from the work itself. Do not build quotes, bookings, chat, wallets or provider payouts.
8. **Verification before publication:** a provider can be published only after its identity, workshop and skills checks are complete. Reputation is monitored continuously.
9. **Suspension:** suspending a provider takes effect immediately. The provider disappears from public results, cannot be unlocked, and their contact is withheld even from clients with active access. Flag affected active unlocks for manual review.
10. **Language and time:** write user-facing messages in French, and code, logs and docs in English. Store dates in UTC and return them in ISO 8601 format. Use `Africa/Douala` for daily reports.

**Not in v1:** reviews, QR scanning, provider registration, uploaded images or ID documents, automatic refunds, SMS/OTP, subscriptions and automated WhatsApp messages. Admins enter `rating` and `jobs`. Never store national ID numbers or scans; store only verification results.

## 3. Technology

| Area | Choice |
| --- | --- |
| Runtime | A supported Node.js LTS release, version 24 or newer; JavaScript ES modules |
| API | Express 5, all routes under `/api`, default port `3000` |
| Database | MongoDB **replica set** with a current stable Mongoose release; payment confirmation needs transactions |
| Validation | Zod for params, query, body and environment variables; reject unknown body fields |
| Authentication | `argon2` (Argon2id), short-lived JWT access tokens, and opaque rotating refresh tokens |
| Security | `helmet`, `cors`, `cookie-parser`, and `rate-limiter-flexible` with MongoDB storage |
| Logging and email | `pino` / `pino-http`, Nodemailer |
| API docs | OpenAPI 3.1 at `/api/docs`; disabled in production unless explicitly enabled |
| Tests | Vitest, Supertest, and `mongodb-memory-server` in **replica-set mode** |
| Code quality | ESLint and Prettier; commit the npm lockfile |

Check current official documentation for the major versions you install. Do not require Docker. Document MongoDB Atlas as the simplest development database, with a local replica set as the alternative. Do not add Redis, a message broker, microservices or GraphQL.

## 4. Structure

```text
tekko-platform-backend/
  src/
    app.js                 # builds the Express app; does not listen
    server.js              # connects, starts and shuts down cleanly
    worker.js              # standalone payment reconciliation worker
    config/                # validated env, database, logger
    middleware/            # auth, roles, validation, rate limits, errors
    modules/
      auth/  users/  categories/  providers/  payments/  unlocks/
      contact-messages/  stats/  admin/  audit/  health/
    integrations/
      mobile-money/        # shared contract plus mock, mtn, orange
      email/
    utils/                 # normalization, pagination, errors, dates
  scripts/                 # seed, create-admin, sync-indexes
  tests/                   # unit, integration, helpers
  docs/                    # openapi.yaml, FRONTEND_INTEGRATION.md
  .env.example
  README.md
```

Where a module needs them, use `routes -> controller -> service -> model`, plus `schemas` and `serializer` files.

- Controllers handle HTTP only; services contain the business rules.
- Serializers return an explicit list of allowed fields. Never send a raw Mongoose document.
- Do not add a generic repository layer.
- The app must be importable in tests without opening a port or starting the worker.

## 5. API conventions

**Success:**

```json
{ "data": {} }
```

**Paginated success:**

```json
{ "data": [], "meta": { "page": 1, "limit": 20, "total": 300, "totalPages": 15 } }
```

**Error:**

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Certaines informations sont invalides.",
    "details": [{ "field": "phone", "message": "Saisissez neuf chiffres commençant par 6." }],
    "requestId": "..."
  }
}
```

- `code` values are stable English identifiers. Frontend logic must use `code`, never `message`.
- Use these statuses:
  - `200`, `201`, `202` and `204` for success
  - `400` for malformed JSON
  - `401` for missing or invalid authentication
  - `403` for a forbidden action
  - `404` for a missing resource, or one that belongs to another user
  - `409` for a conflict
  - `422` for failed validation
  - `429` for rate limiting, with `Retry-After`
  - `502` / `503` for an unavailable dependency
- Return IDs as a string `id`. Never return `_id`, `__v` or internal fields.
- `page` starts at 1. The default `limit` is 20 and the maximum is 50. If there are no results, return `total: 0` and `totalPages: 0`. A page past the end returns an empty list.
- Every sort needs a unique final tie-breaker.
- Send `Cache-Control: no-store` on all authentication, client, payment, access and admin responses.
- Convert duplicate-key and other database errors to safe API errors. Never expose stack traces or database messages.

## 6. Data models

Add timestamps unless stated otherwise. Define enums, required fields, length limits and integer checks in the schemas. Disable automatic index creation in production and provide an `indexes:sync` script. It must show the planned changes by default, apply them only with an explicit flag, and never drop an index without a separate flag.

### User
`fullName`, `email`, `phone`, `passwordHash` (`select: false`), `role` (`client|admin`), `status` (`active|disabled`), `tokenVersion`, `termsAcceptedAt`, `termsVersion`, `lastLoginAt`, `isDemo`

- Trim and lowercase emails. Store phones as nine digits matching `^6\d{8}$`.
- Phone input may contain spaces or punctuation, or start with `+237`, `237` or `00237`. Remove a country prefix only when nine national digits remain, then validate. Do not remove letters to make an invalid value pass.
- `email` and `phone` each have a unique index. Both are required for clients; `phone` is optional for admins. Use a partial unique index for `phone` that covers string values only.

### RefreshSession
`user`, `familyId`, `tokenHash` (unique), `remember`, `expiresAt` (TTL index), `rotatedAt`, `revokedAt`, `replacedBy`

Keep rotated sessions until they expire so that token reuse can be detected.

### PasswordResetToken
`user`, `tokenHash` (unique), `expiresAt` (TTL index), `usedAt`

### Category
String `_id` containing the permanent slug used by the frontend, plus `name`, `description`, `isActive` and `displayOrder`.

Return `count`, the live number of published providers; do not store it. The frontend chooses icons by category ID. Seed these categories, using the descriptions in `mockCategories.js`:

| ID | Name |
| --- | --- |
| `electricite` | Électricité & Câblage |
| `climatisation` | Climatisation & Froid |
| `plomberie` | Plomberie & Sanitaire |
| `videosurveillance` | Vidéosurveillance & Alarme |
| `electromenager` | Dépannage Électroménager |
| `informatique` | Informatique & Réseaux |

### Provider
`publicId` (unique and permanent), `name`, `categoryId`, `city`, `district`, `rating` (0–5 or null), `jobs` (integer, 0 or more), `eta` (display text), `available`, `description`, `services[]`, `status` (`draft|published|suspended|archived`), `verification`, `displayOrder`, `searchText`, `locationText`, `isDemo`

- Return `publicId` as `id`. Seeded IDs such as `p-001` must keep working in frontend URLs. Give new providers an ID made of `p-` and a collision-resistant random suffix.
- `verification` contains `identity`, `workshop`, `skills` and `reputation`. Each has a `status` (`pending|passed|failed`), `checkedAt`, `checkedBy` and an internal `note`.
- `eta` is free text: both `25–40 min` and `Libre à 15h30` are valid.
- Update `searchText` and `locationText` on **every** write path, including query updates. When a category is renamed, update its providers' `searchText` in the same transaction.
- Add indexes that support the real public filters and sorts.

### ProviderContact
`provider` (unique), `whatsappPhone`, `callPhone` (optional)

Keep contacts in this **separate collection** so that provider queries cannot leak them. Create the provider and its contact in one transaction. Never use `populate` to load a contact in list queries.

### Payment

| Group | Fields |
| --- | --- |
| Ownership | `reference` (unique), `user`, `provider`, `providerSnapshot` |
| Amount and method | `amount`, `currency: "XAF"`, `method` (`mtn|orange`), `payerPhoneMasked` |
| Idempotency | `idempotencyKey`, `requestFingerprint` |
| Business state | `status` (`initializing|pending|confirmed|failed|cancelled`), `failureReason` (`refused|expired|error|null`) |
| Operator state | `operatorStatus` (`not_sent|unknown|pending|successful|failed`), `operatorReference` (created before sending if the operator supports it), `operatorTransactionId`, `operatorReasonCode` |
| Lifecycle | `isOpen`, `authorizationExpiresAt`, `cancelRequestedAt`, `confirmedAt` |
| Worker | `nextCheckAt`, `checkAttempts`, `leaseUntil`, `leaseOwner` |
| Review | `needsReview`, `reviewReason`, `reviewNote` |

- `providerSnapshot` contains only the public ID, name, category, city and district, so payment history stays readable after a profile changes.
- References start with `TK-` and end with a cryptographically secure random value.
- Required indexes:
  - unique `{ user, idempotencyKey }`
  - **partial unique `{ user, provider }` where `isOpen: true`**
  - partial unique operator references, scoped by `method`
  - indexes for client history, admin filters and worker checks
- `isOpen` means that the operator might still charge the client. It is **not** the same as `status: pending`.
- Use the full payer number only to make the operator request; store only its masked form. Match the frontend's `maskPaymentPhone` output, for example `+237 6•• •• 56`.
- Build `requestFingerprint` as an HMAC of the provider, method and normalized phone, using a dedicated secret. A plain hash of a nine-digit phone number is easy to reverse.

### ContactUnlock
`user`, `provider`, `payment` (unique), `reference`, `grantedAt`, `expiresAt`, `needsReview`, `reviewReason`, `reviewNote`

Index active-access lookups and client history. Keep expired unlocks as history; **do not add a TTL index**.

### PaymentEvent
`payment`, `type`, `source` (`api|webhook|worker|admin`), `fromStatus`, `toStatus`, `fromOperatorStatus`, `toOperatorStatus`, `reasonCode`, `createdAt`

This history is append-only. Do not store raw operator payloads, secrets or full phone numbers.

### ContactMessage
`name`, `phone`, `city`, `subject`, `message`, `status` (`new|in_progress|resolved`)

The accepted subjects are `Renseignement général`, `Partenariat` and `Recommander un artisan`. The accepted cities are `Douala`, `Yaoundé` and `Autre ville`.

### AuditLog
`actor`, `action`, `entityType`, `entityId`, `changes`, `requestId`, `ip`, `createdAt`

The API must not allow audit entries to be edited or deleted. Record only approved, redacted fields. For contact changes, record which fields changed but not their values.

## 7. Endpoints

All paths start with `/api`.

### Public

| Method and path | Purpose |
| --- | --- |
| `GET /health/live`, `GET /health/ready` | Process health; database readiness |
| `GET /categories` | Active categories with `count` |
| `GET /providers` | Search, filter, sort and paginate providers |
| `GET /providers/grouped` | Results grouped and paginated by neighbourhood |
| `GET /providers/locations` | Location suggestions |
| `GET /providers/:id` | Published provider profile |
| `GET /payments/methods` | Enabled payment methods, price and access duration |
| `GET /stats` | Real published-provider count, price and access duration |
| `POST /contact-messages` | Save a contact form message |

Register fixed paths such as `/providers/grouped` before `/providers/:id`. Do not invent statistics such as satisfaction rates.

### Authentication

| Method and path | Purpose |
| --- | --- |
| `POST /auth/register` | `{ fullName, email, phone, password, acceptedTerms: true }`; logs the client in |
| `POST /auth/login` | `{ identifier, password, remember }`; clients only |
| `POST /admin/auth/login` | `{ email, password }`; admins only |
| `POST /auth/refresh` | Rotate the refresh token and return a new access token and user |
| `POST /auth/logout` | Revoke the current session family and clear the cookie; safe to repeat |
| `POST /auth/logout-all` | Revoke every session for the authenticated user |
| `POST /auth/forgot-password` | `{ email }`; always the same `202` response |
| `POST /auth/reset-password` | `{ token, password }` |
| `GET /auth/me` | Current client or admin |

Registration, login and refresh return `{ data: { user, accessToken, expiresIn } }`. The returned user contains only `id`, `fullName`, `email`, `phone`, `role` and `createdAt`.

### Client (`client` role)

| Method and path | Purpose |
| --- | --- |
| `GET /users/me` | View profile |
| `PATCH /users/me` | Update name, email or phone; email and phone changes require `currentPassword` |
| `POST /users/me/change-password` | `{ currentPassword, newPassword }` |
| `GET /users/me/dashboard` | Totals, active unlocks and recent payments |
| `GET /users/me/unlocks?status=active\|expired` | Paginated unlock history, **without contacts** |
| `GET /users/me/payments?status=` | Paginated payment history |
| `POST /payments` | Start a payment; requires `Idempotency-Key` |
| `GET /payments/:reference` | Check the client's own payment, **without contact details** |
| `POST /payments/:reference/cancel` | Cancel the client's own attempt as described in section 10 |
| `GET /access/:providerId` | Check access and return the contact only if it is allowed |

`GET /access/:providerId` is the **only client endpoint that returns a provider's contact**:

```json
{
  "data": {
    "active": true,
    "reference": "TK-...",
    "grantedAt": "2026-01-01T10:00:00.000Z",
    "expiresAt": "2026-01-02T10:00:00.000Z",
    "contact": {
      "whatsappPhone": "+237600000001",
      "callPhone": null,
      "whatsappUrl": "https://wa.me/237600000001"
    }
  }
}
```

If access is not active, return `200` with `{ "data": { "active": false, "reason": "not_unlocked" } }`. The other reasons are `expired` and `provider_unavailable`. Do not include a `contact` key.

### Admin (`admin` role)

| Area | Endpoints under `/admin` |
| --- | --- |
| Dashboard | `GET /dashboard`, `GET /analytics?from=&to=` |
| Providers | `GET, POST /providers`; `GET, PATCH /providers/:id`; `PATCH /providers/:id/status`; `PATCH /providers/:id/verification` |
| Provider contact | `GET, PUT /providers/:id/contact` |
| Categories | `GET, POST /categories`; `PATCH, DELETE /categories/:id` |
| Transactions | `GET /transactions`; `GET /transactions/:reference`; `POST /transactions/:reference/verify`; `POST /transactions/:reference/resolve-failed`; `PATCH /transactions/:reference/review` |
| Unlocks | `GET /unlocks`; `PATCH /unlocks/:id/review` |
| Contact messages | `GET /contact-messages`; `PATCH /contact-messages/:id` |
| Audit logs | `GET /audit-logs` |

- Lists support pagination, relevant filters and an allowed set of sort fields.
- `POST /admin/providers` accepts the initial contact but does not return it. Only `GET /admin/providers/:id/contact` returns contact details. Record every view in the audit log; if that write fails, do not return the contact.
- Archive providers instead of deleting them. Check the publication requirements again every time a provider is published. If a required check on a published provider changes from `passed`, suspend the provider in the same transaction.
- Category IDs cannot change. Return `409 CATEGORY_IN_USE` when someone tries to delete a category that has any providers, or deactivate one that has published providers.
- Protect the category rules from concurrent changes. For example, update the category document in the same transaction that assigns or publishes a provider, so conflicting operations cannot both succeed.
- **Admins cannot mark a payment as confirmed or create an unlock.** `verify` checks the operator through the normal payment process.
- `resolve-failed` requires a written explanation and evidence that the operator did not charge the client. Use it only when automatic checks cannot settle the payment. Set `status: failed`, `failureReason: error`, `operatorStatus: failed` and `isOpen: false`. A verified operator success that arrives later must still follow the confirmation process in section 10.
- A `review` endpoint records a note and can close the review. It must not change the payment status, unlock times or financial history.
- Save admin database changes and their audit entries in the same transaction. For `verify`, first save an audit entry for the request, then call the operator outside any transaction.
- Analytics report confirmed revenue, the payment success rate, unlocks by day, and results by operator and category. Default to the last 30 days and allow at most 366. Count revenue by `confirmedAt`. Define the success rate as confirmed payments divided by all payments created in the period. Include flagged payments, because the API cannot detect manual refunds; label the total as gross revenue before refunds.

## 8. Provider search

`GET /providers` and `GET /providers/grouped` accept:

| API parameter | Frontend URL parameter | Meaning |
| --- | --- | --- |
| `search` | `recherche` or `service` | Name, category, description or services |
| `category` | `categorie` | Exact category ID |
| `location` | `localisation` | Free-text city or neighbourhood |
| `availability=now\|later` | `disponibilite=maintenant\|plus-tard` | `available` is true or false |
| `sort=relevance\|name\|rating` | `tri=pertinence\|nom\|evaluation` | See below |
| `page` | `page` | Page number |
| `limit` | None | Page size |

`GET /providers` also accepts exact `city` and `district` filters.

**Matching**

1. Normalize stored text and queries in the same way: Unicode NFD, remove accents, lowercase, replace each run of non-alphanumeric characters with one space, then trim.
2. Every word in the query must appear in the target text, in any order. Partial words count. `location` searches the combined city and district, so `Akwa, Douala` and `douala akwa` give the same results.
3. Limit query length and word count. Escape all input before using it in a regular expression. Substring searches cannot fully use standard indexes, so apply exact filters first and document Atlas Search as a later option.

**Sorting**

- `relevance`: `displayOrder`, then `publicId`. This is curated order, not a text score.
- `name`: French collation, then `publicId`.
- `rating`: rating from high to low, jobs from high to low, `displayOrder`, then `publicId`.

**Grouped results**

The frontend paginates **neighbourhoods, not providers**. It shows four neighbourhoods per page and up to six providers in each before the list is expanded. `/providers/grouped` therefore uses `limit=4` and `preview=6` by default, with a maximum of 20 for each:

```json
{
  "data": [
    { "city": "Douala", "district": "Akwa", "total": 14, "providers": [] }
  ],
  "meta": { "page": 1, "limit": 4, "totalGroups": 22, "totalProviders": 300, "totalPages": 6 }
}
```

Group by **city and district together**. Sort groups by city and then district, using French collation. Apply the requested sort within each group. Calculate totals and previews in MongoDB; do not load every provider into memory. To expand a group, the frontend calls `GET /providers` with the same filters and sort plus that group's exact `city` and `district`, then follows the pages.

`GET /providers/locations` returns a sorted list without duplicates. It contains both `City` and `District, City` values for published providers.

**Public provider format:** `id`, `name`, `categoryId`, `category` (name), `city`, `district`, `rating`, `jobs`, `eta`, `available`, `description`, `services` and `verified`. Derive `verified` from the three required checks. Never expose verification notes or admin IDs.

## 9. Authentication and security

**Passwords and tokens**

- Passwords must be 8–128 characters. Do not trim or change them. Hash them with Argon2id, using current OWASP-recommended settings.
- Access tokens last 15 minutes, and the frontend keeps them **in memory only**. Fix the allowed signing algorithm, and validate the issuer, audience, expiry and `tokenVersion`. Load the user on every protected request so that disabled accounts and role changes take effect immediately.
- Refresh tokens are random values of at least 256 bits. Store only their hashes. Send them in an `HttpOnly` cookie limited to `/api/auth`, and set `Secure` in production.
- With `remember: true`, use a persistent cookie and a session that expires 30 days after login. Otherwise, use a session cookie and a server-side limit of 24 hours. Registration and admin login always use the 24-hour option. Rotation must not extend the original expiry time.
- Rotate refresh tokens atomically. If a rotated token is used again, revoke its whole session family. The exception is a request within 10 seconds of rotation: return `409 REFRESH_RACE` without issuing a token, revoking the family or changing the cookie. This lets two browser tabs refresh at the same time; the frontend retries once with the newer cookie.
- When a password is changed or reset, increment `tokenVersion` and revoke all refresh sessions in one transaction. After a change, the client must log in again. `logout-all` and disabling an account must also do both. Normal logout revokes only the current session family, so its access token may work until it expires.

**Login and password reset**

- If the login identifier contains `@`, treat it as an email; otherwise, treat it as a phone number. Use the same `INVALID_CREDENTIALS` response for an unknown account, wrong password, wrong role or disabled account. If no account exists, verify against a dummy Argon2 hash to reduce timing differences.
- Registration may return `409 ACCOUNT_EXISTS`, as the frontend expects. Do not reveal which field matched.
- Password reset tokens last 30 minutes, work once, and replace earlier unused tokens. Claim the token and update the password in one transaction. Link to `{FRONTEND_URL}/reinitialiser-mot-de-passe?token=...`.
- Forgot-password responses must not reveal whether an account exists, either through content or obvious timing differences. Do not wait for email delivery before responding. Log delivery failures without the token or link. In local development, email previews may be shown only through an explicit console transport that is blocked in production.

**Request protection**

- Allow credentialed CORS requests only from the exact origins in config. Never use `*` or reflect arbitrary origins.
- Require a valid `Origin` from that list on login, registration, refresh and logout requests, because they set, use or clear cookies. Reject requests where it is missing. Document how API clients and tests must send it.
- Use `SameSite=Lax` by default. If the frontend and API are on different sites, use `SameSite=None; Secure` and keep the origin checks. Explain in the README that browsers may block third-party cookies, and recommend hosting both on the same site.
- Limit JSON bodies to 100 KB, set request timeouts, use Helmet and configure the exact trusted proxies. Never use `trust proxy: true` without restrictions.
- Never pass raw request objects into MongoDB filters or updates. Select allowed fields to prevent operator injection and mass assignment.
- Store rate limits in MongoDB so they apply across all instances. Make them configurable and use these limits:
  - Login: by IP, and by IP plus a keyed hash of the identifier.
  - Registration, password reset and contact messages: by IP. Also limit forgot-password by a keyed hash of the email.
  - Refresh: by IP, with enough allowance for shared mobile networks.
  - **Payments: by user and by a keyed hash of the payer phone.** The phone limit stops attackers from sending repeated payment prompts to someone else's phone. Start with five new operator requests per phone per hour. Replaying an idempotent request must not use this allowance.
  - Webhooks: allow normal operator retries, but block floods.
- If the limiter is unavailable, reject new login and payment requests with `503`. Do not use an unprotected fallback.
- Remove authorization headers, cookies, passwords, tokens, secrets, phone numbers and request bodies from logs.

**Creating admins:** use `npm run admin:create`, which reads temporary environment variables. Never include default admin credentials or a public admin registration endpoint. The script must refuse to overwrite an account or silently promote one.

## 10. Payments: the critical flow

**The frontend never confirms a payment. Only a server-side operator status check can do that.**

### Operator adapters

Each adapter implements:

```text
requestPayment({ reference, operatorReference, amount, currency, phone })
  -> { operatorReference, operatorStatus }
getPaymentStatus({ payment })
  -> { operatorStatus, amount, currency, merchantReference,
       operatorTransactionId, reasonCode }
parseWebhook({ headers, body })
  -> { operatorReference?, merchantReference? }
```

Convert operator responses and errors to one shared set of results. Distinguish a **definite rejection** from an **unknown result**, such as a timeout. Set a timeout on every call. Never automatically resend a payment request when its result is unknown; check its status instead.

**`mock`**
- Use it for development and tests, and save its state in MongoDB. The app must **refuse to start in production when `PAYMENT_MODE=mock`**.
- Only outside production and in mock mode, register `POST /api/dev/payments/:reference/simulate`. It requires the payment's owner and accepts `{ "outcome": "success|refused|expired|error" }`.
- This endpoint changes only the mock operator's state. It then runs the normal verification process and must not update a payment directly. All three failed outcomes are definite operator failures with the matching `failureReason`. Use test doubles for timeouts and other unknown results.

**`mtn`**
- Build the MTN MoMo Collection integration from the **current official MTN developer documentation**. Check token handling, subscription keys, `requesttopay`, the status endpoint, the Cameroon target environment and callback behaviour. Do not treat third-party examples as authoritative.
- Create and save the UUID used as `X-Reference-Id` **before** sending the request. A duplicate-reference response means that the request may already exist, so check its status.
- If the sandbox requires a different currency, keep that conversion inside the sandbox adapter and translate a verified result back to the expected XAF payment. Reject sandbox settings in production.

**`orange`**
- Access and API behaviour depend on the Orange merchant agreement. **Do not guess endpoints, signatures or payloads.** Until official documentation and credentials are available, include the adapter contract and a disabled placeholder, and do not list Orange as an enabled live method.
- The current frontend expects a prompt on the phone. If the approved Orange product uses a redirect, explain the required change instead of simulating a prompt.

An approved payment aggregator could replace either adapter later. Do not choose one without the owner's approval.

### Starting a payment

`POST /payments` requires an `Idempotency-Key` header containing a UUID and this body:

```json
{ "providerId": "p-001", "method": "mtn", "phone": "670000000" }
```

1. Validate the request and calculate its fingerprint. **Look for an existing idempotency key before any other business or rate-limit check.**
   - Same key and fingerprint: return the original payment, whatever its current state.
   - Same key but a different fingerprint: return `409 IDEMPOTENCY_KEY_REUSED`.
2. Check that the provider is published and the payment method is enabled.
3. If access is active, return `409 ACCESS_ALREADY_ACTIVE`.
4. Find any open payment for the same client and provider. If it is due, check its operator status, but do not let client requests bypass the minimum delay between checks. If it is still open, return `409 PAYMENT_UNRESOLVED` with its `reference`. If it was confirmed, return `409 ACCESS_ALREADY_ACTIVE`. Continue only if it definitely failed.
5. Apply the payment rate limits.
6. **In a short transaction, check access again** and create an `initializing` payment with `operatorStatus: not_sent`, `isOpen: true`, its first worker check and a lease for this request. Save the client-generated operator reference if the operator supports one. The unique indexes must decide concurrent requests. After a duplicate-key error, reload the records and return the correct idempotent or conflict response.
7. After the transaction commits, atomically change `operatorStatus` to `unknown`. Only the process that makes this change may send the operator request, and it must do so once and **outside any database transaction**. This records that a request may have been sent before it leaves the server.
8. Save the result:
   - **Accepted:** set `status` and `operatorStatus` to `pending`.
   - **Definitely rejected:** mark both as failed, save a safe reason and set `isOpen: false`.
   - **Unknown:** set `status: pending`, leave `operatorStatus: unknown` and keep `isOpen: true`.
   - This update must be conditional. It must not overwrite a newer webhook, worker or cancellation result. Save any operator reference that was returned, even if the status has changed.
9. Return `202` with the public payment. For a replay, return `200` with its current state.

`authorizationExpiresAt` is 90 seconds after the payment is created, to match the frontend countdown. The public payment contains:

```text
reference, provider (snapshot), amount, currency, method, payerPhoneMasked,
status, failureReason, isOpen, authorizationExpiresAt, createdAt, confirmedAt
```

### Cancellation, expiry and late success

The 90-second countdown **does not cancel the operator's request**. Neither does the cancel button. A client can still approve the prompt and be charged afterwards.

- If a payment is still `initializing` or `pending` after 90 seconds, set `status: failed` and `failureReason: expired`. Keep `isOpen: true` until the operator gives a final result. Apply this in the worker, and also during payment status reads so it does not depend on worker timing.
- If the client cancels an `initializing` or `pending` payment, set `status: cancelled` and `cancelRequestedAt`. If the operator request has definitely not been sent, close the payment atomically so that it cannot be sent later. Otherwise, keep `isOpen: true` and continue checking it.
- Repeated cancellation returns the current payment. Cancelling a confirmed or failed payment returns `409 PAYMENT_NOT_CANCELLABLE`.
- **A verified operator success always takes priority.** It can change any unconfirmed payment, including failed, cancelled or admin-resolved payments, to `confirmed` and grant access. Nothing can change a `confirmed` payment to another status.
- Operator failure closes the payment, but does not replace an existing `cancelled` or `expired` result shown to the client.
- The client cannot retry while `isOpen` is true. This is how Tekko prevents double charges. The frontend must explain that the previous request is still being checked.

### Confirming a payment

Use **one shared service** for checks from webhooks, the worker, status requests and admins. Every path must respect the minimum delay between operator checks.

1. Ask the operator for the payment's status using saved details, never a status supplied by a webhook or client.
2. For a success, check the operator reference, merchant reference, expected amount and currency. Use every identifier the operator provides, and require enough evidence to link the result to this exact payment. If anything does not match, do not grant access or close the payment. Set `needsReview: true` and log a security event without sensitive details.
3. In one MongoDB transaction, with majority write concern:
   - Change the payment from any unconfirmed status to `confirmed`, only if it has not already been confirmed. Set `operatorStatus: successful`, `confirmedAt` and `isOpen: false`, and clear `failureReason` and the worker schedule.
   - Create **one** unlock for the payment, with `expiresAt = grantedAt + 24 hours`.
   - Add the payment event.
   - If the client already had active access, flag the payment for possible refund. Do not add the remaining time to the new unlock.
   - If the provider is no longer published, flag both the payment and unlock. The access endpoint must still withhold the contact.
4. Make the transaction safe to retry and never call the operator inside it. Repeated or concurrent confirmations must produce the same single unlock.

To make suspension reliable, access checks must read the current provider status and unlock in a consistent snapshot. Confirming a payment and changing a provider's status must both write to a shared field on the provider, such as an internal revision number. This makes concurrent changes conflict and retry, so an unlock cannot miss its review flag.

### Webhooks

- Add `/api/webhooks/mobile-money/mtn`. Support only the HTTP methods in the official documentation. If the documentation is unclear, support both `POST` and `PUT` and explain why. Add the Orange webhook only once its contract is known.
- Verify webhook signatures if the operator provides them, using the raw body when required. Follow the documented acknowledgement rules. **Even a signed webhook is only a reason to check the status; it is not proof of payment.**
- Find the payment and save an earlier `nextCheckAt` before acknowledging the webhook. Duplicate webhooks must be harmless and must not bypass the minimum delay between checks. Return the same acknowledgement for known and unknown references. If a webhook cannot be saved because of a temporary database problem, return a response that makes the operator retry, if supported.

### Reconciliation worker

- The worker checks open payments whose `nextCheckAt` has passed, even if their business status is `failed` or `cancelled`. Claim each payment atomically with a lease and a unique owner token, so multiple workers can run safely. Use the same lease for checks started by a request, and require the owner token when saving the check schedule or releasing the lease. A verified success must still be processed if its lease has expired.
- Start with a check about every 5 seconds, then wait progressively longer with some random variation. Set a maximum delay, respect operator rate limits and recover expired leases after a crash.
- If a crashed request left a payment as `not_sent`, close it as failed with an atomic check that still requires `not_sent`. This ensures another process cannot send it at the same time. **Never resend a payment whose operator status is `unknown`.**
- A `not found` response for an `unknown` payment is not immediate proof of failure. Close the payment only if the operator's documentation says the result is final after a set waiting period. Otherwise, keep it open and flag it for review. If there is no operator reference and the operator cannot search by merchant reference, flag it immediately.
- If a payment is still unresolved after 24 hours, flag it for review. Keep checking it at the maximum delay whenever a status lookup is possible.
- Support running the worker inside the API (`RUN_WORKER=true`) or separately (`npm run worker`). Explain that hosting that sleeps when idle will delay payment checks.
- On shutdown, stop accepting requests and claiming payments. Give current work a limited time to finish, then close the database.

### Frontend states

| API result | Frontend result |
| --- | --- |
| `initializing` or `pending` | Keep waiting and polling |
| `confirmed` | Get the contact from `GET /access/:providerId` |
| `failed` + `refused`, `expired` or `error` | Show the matching error |
| `cancelled` | Show the cancellation message |
| `failed` or `cancelled` with `isOpen: true` | Show the message, block retry and keep polling slowly |

## 11. Configuration and seed data

Validate all environment variables at startup and show clear errors without printing secrets. Commit a complete `.env.example` with placeholders only. Make sure Git ignores real `.env` files but **not** `.env.example`.

```dotenv
NODE_ENV=development
PORT=3000
MONGODB_URI=
FRONTEND_URL=http://localhost:5173
CORS_ORIGINS=http://localhost:5173
TRUST_PROXY=
ENABLE_API_DOCS=true

JWT_ACCESS_SECRET=
JWT_ISSUER=tekko-api
JWT_AUDIENCE=tekko-web
FINGERPRINT_SECRET=
RATE_LIMIT_SECRET=
COOKIE_SAME_SITE=lax
TERMS_VERSION=

UNLOCK_PRICE_XAF=100
ACCESS_DURATION_HOURS=24
PAYMENT_AUTHORIZATION_SECONDS=90
PAYMENT_MODE=mock
ENABLED_PAYMENT_METHODS=mtn,orange
RUN_WORKER=true

MTN_BASE_URL=
MTN_SUBSCRIPTION_KEY=
MTN_API_USER=
MTN_API_KEY=
MTN_TARGET_ENVIRONMENT=
MTN_CALLBACK_URL=

EMAIL_TRANSPORT=console
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=
EMAIL_FROM=
```

- `PAYMENT_MODE` is `mock` or `live`. Mock mode can simulate both methods. In live mode, startup must fail if an enabled method is missing settings or has no complete adapter.
- Require strong, separate secrets. In production, require `NODE_ENV=production`, secure cookies and real email settings.
- Production must use a price of 100 XAF and 24 hours of access unless the owner approves a business change. Tests may use other values.
- Add Orange settings only after its official contract is known.

`npm run seed` must be repeatable, change only records marked `isDemo: true`, and **refuse to run in production**. It must never overwrite a real record that has the same ID, email or phone. Seed:

- The six categories. Leave existing categories unchanged.
- All **300 providers** from `mockProviders.js`: 12 featured and 288 generated, with 50 in each category. Keep their IDs, values and order. Copy the generation logic into the backend so the seed does not depend on the frontend.
- Fictional contacts in order, from `600000001` to `600000300`, labelled as demo data. **Do not generate random phone numbers**, because they could belong to real people. Never call or message seeded numbers.
- Demo verification results, clearly marked as fictional, so the seeded profiles can be published.
- The two clients in `mockUsers.js`, with their passwords hashed by the normal authentication code. Do not seed an admin.

The mock places `p-006` in Yassa, Yaoundé, although Yassa is generally known as a Douala neighbourhood. Keep the value so the data matches, and ask the owner to check it.

## 12. Tests

Use a real temporary MongoDB replica set for integration tests. Replace only external operator and email calls. Control time in expiry tests, and **do not rely on fixed delays**. Tests must never contact a real payment service. Cover at least the following:

**Authentication and permissions**
- Registration, normalized duplicates, concurrent duplicate registration, and login by email or phone
- Correct cookie lifetimes, token rotation, expiry, theft detection and simultaneous refresh from two tabs
- Disabled users, role changes, single-use password resets and session revocation
- Client/admin separation, and `404` responses for another client's payment

**Providers and privacy**
- Accents, punctuation, word order, `Akwa, Douala`, special regex characters and invalid query objects
- Every filter and sort, stable pagination, correct neighbourhood totals and neighbourhoods with the same name in different cities
- Publication rules, suspension and category rename/search updates
- **Recursive checks that contact fields and known seeded numbers never appear in disallowed responses, logs or audit entries**
- No contact returned before payment, after expiry, to another user or for a suspended provider
- Access denied exactly at `expiresAt`

**Payments**
- Server-controlled price, required idempotency key, replay, key reuse with a different body, and rate limits that replays do not use up
- Two simultaneous requests with the same key, and two with different keys: each case sends **only one** operator request
- Payment creation racing with confirmation of an earlier payment
- Refusal, expiry, technical error, timeout and cancellation
- Expired or cancelled payments that are still open block retry; **a late success still grants access**
- A webhook alone never grants access; duplicate webhooks are harmless
- Incorrect amount, currency or reference never grants access
- Simultaneous webhook, worker and status checks create only one unlock; a failed transaction leaves no partial confirmation
- Slow initial responses cannot overwrite newer results, and a cancelled `not_sent` payment is never sent later
- Crashes before and after the operator request, expired leases, missing operator references and `not found` responses
- Suspension racing with payment confirmation
- Mock mode and its development endpoint are unavailable in production

**Admin and operations**
- Changes and audit entries succeed or fail together; viewing a contact is always audited
- Admins cannot confirm payments or create unlocks; late success after `resolve-failed` still works
- Analytics use `Africa/Douala` day boundaries
- Invalid production settings prevent startup, health checks work, and the seed is repeatable and safe

Run adapter contract tests against saved, sanitized responses that match official documentation. Keep real sandbox tests separate and optional. Automated tests alone do not prove that live payments work.

## 13. Frontend integration guide

Create `docs/FRONTEND_INTEGRATION.md` with request and response examples and code samples based on the existing files. Include:

1. **API client:** keep `VITE_API_BASE_URL=http://localhost:3000/api`, set `withCredentials: true`, attach the in-memory access token, and unwrap response data and errors.
2. **Token refresh:** allow only one refresh at a time and retry the original request once. Do not try to refresh after a failed login, registration, refresh or logout request. On `REFRESH_RACE`, wait briefly and retry the refresh once. Never store tokens in `localStorage` or `sessionStorage`.
3. **Auth state:** replace the synchronous localStorage session with a refresh request when the app starts. Add a loading state so `ProtectedRoute` does not redirect too early. Keep the existing return-to-page behaviour after login.
4. **Login and registration:** both forms must `await` the API call. They currently call `login()` and `register()` without waiting, so async errors would be missed and success shown too early. Send `remember` and `acceptedTerms`, and map API errors to form fields.
5. **Admin routes:** send logged-out admins to `/admin/connexion`, and link the header to the right area for each role.
6. **Providers:** replace all direct mock imports, including those on the home and payment pages. Map the French URL parameters as shown in section 8. Use grouped results for the directory, and load all expanded group results page by page. Debounce searches and ignore outdated responses.
7. **Payments:** send `providerId`, `method`, `phone` and the idempotency key; the current service sends only `providerId`. Create a new key for each deliberate attempt, but reuse it if the same request must be sent again after a network error.
8. **Payment status:** poll at a reasonable rate, stop when the page closes, and recover by reference after a reload. Use `authorizationExpiresAt` for the countdown. Follow `isOpen` rules, and use the returned reference after `PAYMENT_UNRESOLVED`. Keep checking open payments after showing an expired or cancelled message.
9. **Contacts:** replace `DEMO_CONTACT` and browser-stored access with `GET /access/:providerId`. Use `whatsappUrl` and `tel:` links. Do not save the contact in browser storage, and clear it when access ends or the user logs out. Convert ISO dates to timestamps before using the current timer code.
10. **Demo content:** show simulation controls only in development mock mode. In live mode, remove the text saying that payments are simulated. Get enabled payment methods from the API.
11. **Remaining pages:** list the endpoints for each placeholder client, admin, provider details and password reset page. Connect the contact form. Note that the linked terms and privacy pages still need frontend routes and approved content, and that the support address still uses the old `servicelink.cm` domain.
12. **Displayed claims:** identify demo or unsupported figures, including provider totals, satisfaction rates and average arrival time. Show real data or remove the claim before launch.

## 14. Work phases

1. **Foundation:** project setup, config, database, logging, errors, health checks, test setup and CI.
2. **Authentication:** users, sessions, password reset, roles, rate limits and admin creation script.
3. **Directory:** categories, providers, separate contacts, search, grouped results, public endpoints and seed data.
4. **Payments and access:** payment models, mock adapter, confirmation service, webhook handling, worker, access endpoint and concurrency tests. **Do not start live adapters until these tests pass.**
5. **Client and admin APIs:** profile, history, dashboard, management, analytics, review tools and audit logs.
6. **Live integrations:** MTN from official documentation; Orange only with an official contract; production email.
7. **Release readiness:** OpenAPI, integration guide, README, security review and complete test run.

After each phase, run `npm run lint`, `npm run format:check` and `npm test`. Briefly report what you built, the actual check results, and any remaining risks or questions. Continue to the next phase unless you are blocked.

Provide these scripts: `dev`, `start`, `worker`, `lint`, `format`, `format:check`, `test`, `test:coverage`, `seed`, `admin:create` and `indexes:sync`. They must work on Windows, macOS and Linux. CI must install from the lockfile and run the lint, formatting and test checks.

## 15. Definition of done

The backend is complete when:

- [ ] Every required endpoint is implemented, validated, protected and included in OpenAPI.
- [ ] A new developer can set up, seed and run the project using only the README, on Windows or a Unix-like system.
- [ ] Mock payments work from the initial request through to contact access and expiry.
- [ ] Tests show that retries, simultaneous requests and late confirmations cannot create duplicate requests, unlocks or lost access.
- [ ] Contacts appear only in the two approved endpoints and never appear in logs or audit entries.
- [ ] Production refuses mock payments, unsafe settings, incomplete live adapters and demo seeding.
- [ ] Lint, formatting and test checks pass, with no skipped critical tests.
- [ ] The README covers architecture, configuration, database indexes, deployment, worker operation, backups and restores, secret rotation, unresolved payments and manual refunds.
- [ ] The frontend integration guide is complete.

In your final report, list what is **implemented**, **tested with mocks**, **tested in an operator sandbox** and **tested live**. Keep these categories separate. If credentials or documentation are missing, describe that integration as incomplete. Never invent test results, operator behaviour or credentials.

**Begin now:** review the frontend, briefly summarize your plan and any genuine blockers, then start Phase 1.
