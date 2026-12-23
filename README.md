# Khan MultiServices & CSC Center 2.0

Modern, responsive, multilingual React + TypeScript + Tailwind CSS platform for **Khan MultiServices & CSC Center** (Near Nasib Tea House, Main Road, Badnapur, District Jalna, Maharashtra – 431202).

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, Lucide Icons
- **CSV Engine:** Papa Parse (UTF-8, RFC-4180 quoted commas, multiline fields, Devanagari support)
- **Persistence:** `src/data/services.json` seed + browser `localStorage` adapter behind a repository interface (`src/services/storage/`)
- **Optional Remote Sync:** Google Apps Script Web App (`google-apps-script/khan-services-sheet.gs`)
- **Testing:** Vitest + React Testing Library + jsdom

---

## Installation & Development

### Prerequisites
- Node.js 20+ (LTS) and npm

### Setup
```bash
npm install
cp .env.example .env.local
```

### Run Development Server
```bash
npm run dev
```

### Run Automated Tests
```bash
npm test
```

### Production Build & Preview
```bash
npm run build
npm run preview
```

---

## Admin Setup & Security Notes

- Admin routes: `/admin/login` and `/admin`
- **Local Demo Mode:** By default (when `VITE_ADMIN_PASSWORD_HASH` is empty and `VITE_ADMIN_DEMO_MODE=true`), the admin dashboard uses a clearly labeled **Demo Authentication Mode** stored in browser `sessionStorage` with a 60-minute expiry. **This demo mode is NOT production-grade backend security.**
- **SHA-256 Password Verification (Static Hosting Option):** Set `VITE_ADMIN_DEMO_MODE=false`, `VITE_ADMIN_USERNAME`, and `VITE_ADMIN_PASSWORD_HASH` in `.env.local` or CI environment variables:
  ```bash
  node -e "console.log(require('crypto').createHash('sha256').update('YOUR_STRONG_PASSWORD').digest('hex'))"
  ```
- Never place private API secrets or database service-role keys in `VITE_*` variables.

---

## Storage Limitations (Important)

By default, changes made inside `/admin` (services, categories, FAQs, testimonials, gallery, and homepage content) are saved in **browser `localStorage` on your current device and browser only**.

- Other visitors on different devices will see the bundled seed files (`src/data/services.json`, `categories.json`, `siteContent.json`) unless you:
  1. Export your updated catalog via CSV/JSON and commit it to the repository, **or**
  2. Connect a real backend database (e.g., Supabase) or the optional Google Sheets Apps Script integration.

---

## CSV Format Documentation

The CSV Importer/Exporter (`Admin -> CSV Import / Export`) uses these exact 15 columns:

```text
id,name,slug,category,description,price,priceType,requiredDocuments,eligibility,processingTime,image,whatsappMessage,status,featured,sortOrder
```

| Column | Required | Allowed / Format | Example |
|---|---|---|---|
| `id` | Yes | 2–48 chars (`A-Za-z0-9_-`), unique | `S001` |
| `name` | Yes | Service title (EN / मराठी / हिंदी) | `PAN Card Application` |
| `slug` | Recommended | URL slug (auto-generated if blank) | `pan-card` |
| `category` | Yes | Category display name | `PAN Card Services` |
| `description` | Yes | Supports commas & newlines when quoted | `"New PAN assistance"` |
| `price` | Conditional | Numeric if `priceType` is `fixed` or `starting_from` | `150` |
| `priceType` | No | `fixed`, `starting_from`, `contact`, `varies` | `contact` |
| `requiredDocuments` | No | Pipe-separated (`\|`) list | `Aadhaar Card\|Photo\|Mobile Number` |
| `eligibility` | No | Plain text | `As applicable` |
| `processingTime` | No | Plain text | `As per portal timelines` |
| `image` | No | `https://`, `http://`, or `/...` path | `""` |
| `whatsappMessage` | No | Custom enquiry override | `I want info about PAN Card` |
| `status` | Yes | `active` or `inactive` | `active` |
| `featured` | No | `true` or `false` | `true` |
| `sortOrder` | No | Non-negative integer | `1` |

### CSV Workflow Guarantees
- **Preview before save:** Nothing is modified until you review New / Update / Invalid rows and click **Apply**.
- **Duplicate detection:** Duplicate `id` or colliding `slug` rows inside a CSV are flagged per row.
- **Error reports:** Download a CSV error report for invalid rows.
- **Safe backups:** Export a dated CSV backup or full JSON snapshot before bulk edits.

---

## Optional Google Sheets Integration

1. Open [sheets.new](https://sheets.new) and open **Extensions → Apps Script**.
2. Paste the contents of [`google-apps-script/khan-services-sheet.gs`](./google-apps-script/khan-services-sheet.gs).
3. Run `createTemplateSheet()` once.
4. Deploy as **Web App** (`Execute as: Me`, `Who has access: Anyone`).
5. Paste the `/exec` URL into **Admin → Sheets & Backup** (or `VITE_GOOGLE_SHEETS_WEBAPP_URL`) and click **Test & Sync Sheet**.

---

## Future Cloud Backend Integration (e.g., Supabase)

All data loading/saving flows through `StorageAdapter` in `src/services/storage/types.ts` and `cmsRepository` in `src/services/storage/repository.ts`. To migrate to Supabase:
1. Create a `SupabaseAdapter` implementing `StorageAdapter` using `@supabase/supabase-js` and Row Level Security (RLS).
2. Replace browser demo auth in `src/services/auth/authService.ts` with Supabase Auth (`supabase.auth.signInWithPassword`).
3. Swap `cmsRepository` in `src/services/storage/repository.ts`.

---

## Deployment

Build static assets with `npm run build` (outputs to `dist/`). Deploy `dist/` to GitHub Pages, Vercel, Netlify, or Cloudflare Pages. Ensure SPA fallback routing (`404.html` or host rewrite to `index.html`) is enabled for direct links such as `/services/pan-card-services` and `/admin`.
