# GJ Practice — Psychological Testing Suite

GJ Practice is a browser-based psychological preparation simulator designed for candidates preparing for the Pakistan Armed Forces Inter Services Selection Board (ISSB) examinations, including Word Association Test (WAT), Picture Story (TAT / PPDT), and Pointer Story tests.

---

> [!CAUTION]
> ### 🚨 CRITICAL SECURITY NOTICE: IMMEDIATE SECRET ROTATION REQUIRED
> **Attention Developers & Maintainers:**
> Previous versions of this codebase contained **hardcoded EmailJS credentials** (`publicKey`, `templateId`, `serviceId`) committed directly into `app.js`.
>
> 1. **Rotate Credentials Immediately**:
>    - Even though these hardcoded string literals have been removed from the current working tree, **any previously committed secrets remain accessible in git commit history forever** unless explicitly purged.
>    - Log into the **EmailJS Dashboard** immediately and rotate/regenerate your Public Key, Template ID, and Service ID.
> 2. **Purge Git History Before Publishing**:
>    - If this repository was previously committed or pushed to a remote git server (GitHub, GitLab, Bitbucket), use `git-filter-repo` or [BFG Repo-Cleaner](https://rtyley.github.io/bfg-repo-cleaner/) to completely scrub historical commits:
>      ```bash
>      # Example using git-filter-repo to scrub former secrets
>      git filter-repo --replace-text expressions.txt
>      ```
> 3. **Never Hardcode Secrets**:
>    - No secret, token, private key, or credential should ever be committed to version control. Always use environment variables.

---

## 🔐 Environment Configuration & Secret Management

All environment-specific configuration must be supplied via environment variables.

### 1. Configuration Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Populate `.env` with your actual configuration values:
   ```env
   EMAILJS_PUBLIC_KEY=your_rotated_public_key_here
   EMAILJS_TEMPLATE_ID=your_emailjs_template_id_here
   EMAILJS_SERVICE_ID=your_emailjs_service_id_here
   CONTACT_EMAIL=contact.gjpractice@gmail.com
   ```
3. For local browser development without a build pipeline, copy `config.example.js` to `config.local.js`:
   ```bash
   cp config.example.js config.local.js
   ```
   > Note: `config.local.js` and `.env` are listed in `.gitignore` and must never be committed.

### 2. Runtime Environment Resolution

`app.js` resolves configuration at runtime with the following precedence:
1. `window.__ENV__` (injected via `config.js` / deployment server / CI/CD).
2. `window.ENV` (alternative global registry).
3. `process.env` (for bundled environments like Vite, Webpack, Next.js, or Create React App, supporting `VITE_`, `NEXT_PUBLIC_`, and `REACT_APP_` prefixes).

---

## 🛡️ Secret Safety Rules & Standards

To ensure security across current and future services:

### 1. Client-Side vs Server-Side Secrets
| Category | Client-Safe (Public) | Server-Side Only (STRICTLY PRIVATE) |
| :--- | :--- | :--- |
| **EmailJS** | `EMAILJS_PUBLIC_KEY`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_SERVICE_ID` (Restricted via domain allowlist in EmailJS dashboard) | EmailJS Private API Key (Used strictly for server REST calls) |
| **Supabase** | `SUPABASE_ANON_KEY` (**ONLY** if Row Level Security (RLS) is enabled on **every** table) | `SUPABASE_SERVICE_ROLE_KEY` (Bypasses RLS; **NEVER** expose to frontend) |
| **Stripe** | `STRIPE_PUBLISHABLE_KEY` (`pk_live_...` / `pk_test_...`) | `STRIPE_SECRET_KEY` (`sk_live_...`), `STRIPE_WEBHOOK_SECRET` |
| **Databases** | None | PostgreSQL, MongoDB, MySQL, Redis connection strings (Environment variable only, never hardcoded) |
| **Auth / Tokens** | None | `JWT_SECRET`, OAuth client secrets |
| **Third-Party APIs** | None | OpenAI (`sk-...`), SendGrid (`SG....`), Twilio, AWS credentials (`AKIA...`) |

### 2. Frontend Exposure Protection
- In frameworks like Next.js or React, variables prefixed with `NEXT_PUBLIC_` or `REACT_APP_` are embedded into the client-side JavaScript bundle.
- **Never** add these prefixes to private keys, secret tokens, or database connection strings.

### 3. Error Handling and Console Sanitization
- Never pass raw error objects containing API responses, request headers, or database errors directly to `console.log` or browser alert dialogues.
- Error handlers in `app.js` route through `SecurityPrivacy` to redact emails (`[REDACTED_EMAIL]`), phone numbers (`[REDACTED_PHONE]`), and auth tokens (`[REDACTED_TOKEN]`), replacing any raw error objects with sanitized fallback messages (`[REDACTED]`).

---

## 🔒 Privacy & Personal Data Security Architecture

Following a comprehensive privacy audit, GJ Practice adheres to strict data protection and governance principles:

### 1. Data Movement & Minimization
- **Client-Side Simulation**: Word Association (WAT), Picture Story (TAT/PPDT), and Pointer Story tests run 100% in local browser memory. Typed responses and session scores are never transmitted to external cloud databases.
- **Third-Party Integrations**:
  - **EmailJS**: Contact form data is strictly minimized. Redundant duplicate fields have been removed; only essential fields (`from_name`, `from_email`, `category`, `message`) are transmitted to `api.emailjs.com`.
  - **Unused SDK Removal**: Unused CDN dependencies (such as `tesseract.js`) have been completely purged from HTML bundles to minimize third-party tracking, reduce supply chain exposure, and eliminate unnecessary network requests.
  - **Local Client PDF Generation**: `jsPDF` operates entirely client-side; no candidate responses leave the user's device during PDF export.

### 2. Password Handling Standards
- GJ Practice strictly prohibits plaintext passwords, MD5, or standalone SHA256 hashing.
- For any authentication service, passwords must be hashed using adaptive, salted algorithms: **bcrypt** (work factor $\ge 12$), **Argon2id**, or **scrypt**.
- Plaintext passwords and password hashes must **never** be stored in client-side storage, logged to browser developer tools, or returned in API response bodies.

### 3. Storage & Cookie Security
- **No PII in localStorage**: Browser `localStorage` is guarded by `SecurityPrivacy.SafeStorage`. Only allowlisted, non-PII settings (`gj_practice_theme`) may be saved.
- **Cookie Security Rules**: Any sensitive session tokens must be issued server-side with `HttpOnly; Secure; SameSite=Strict` flags.

### 4. API Response Filtering
- All external API responses are passed through `SecurityPrivacy.filterApiResponse()`, enforcing field-level allowlisting and stripping dangerous properties (`password`, `password_hash`, `token`, `secret`, `internal_id`, `ssn`, etc.).

### 5. Candidate Data Deletion & Privacy Controls
- Candidates have full control over their data:
  - **1-Click Local Data Deletion**: Available on the Review Screen, Terms of Services page, and Footer navigation (`🗑️ Clear & Delete Data`).
  - **Complete Memory & Cache Wipe**: Clicking delete instantly wipes `state.userResponses`, custom word banks, DOM review tables, and clears all `localStorage` and `sessionStorage`.
  - **GDPR / Anonymization Requests**: Candidates can submit data deletion and anonymization requests directly through the Contact Form dropdown (`data_deletion`).

---

## 🚀 Deployment & Custom Domain
- **Primary Domain**: [https://gjpractice.com](https://gjpractice.com)
- **Deployment Alias / Mirror**: [https://gjpractice.pages.dev](https://gjpractice.pages.dev)

### Cloudflare Pages Custom Domain Setup:
1. In the **Cloudflare Dashboard** under Pages > Custom Domains, attach `gjpractice.com`.
2. Cloudflare automatically generates the SSL/TLS certificate and provisions HTTPS for both `gjpractice.com` and `www.gjpractice.com`.
3. The previous free domain `gjpractice.pages.dev` continues to function seamlessly in parallel as an alias.
4. Set the environment variables in your hosting provider's dashboard:
   - `EMAILJS_PUBLIC_KEY`
   - `EMAILJS_TEMPLATE_ID`
   - `EMAILJS_SERVICE_ID`
   - `CONTACT_EMAIL`
5. If deploying as static HTML/JS without a bundler, ensure `config.js` is generated during your build command or inject `window.__ENV__` into `index.html`.

---

## 📄 License & Attribution
GJ Practice is an independent educational simulator. Please refer to [Terms of Service](/?page=terms) for usage guidelines.

