# Careers applications → where they go

Every application submitted on `/careers` is:

1. **Emailed** to `careers@intivindia.in` via FormSubmit (same as the Contact and Partner forms).
   The subject line includes the role, e.g. `New Job Application: AI Engineer - IntivIndia`.
2. **Saved as a row in a Google Sheet**, once you complete the one-time setup below (optional but recommended).

## One-time Google Sheet setup (≈5 minutes)

1. Create a new Google Sheet, e.g. "Intiv Careers Applications".
2. In the sheet: **Extensions → Apps Script**. Delete the sample code and paste:

```js
const HEADERS = [
  "submittedAt", "roleTitle", "name", "email", "phone", "city",
  "experience", "education", "resume", "portfolio", "about",
]

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0]
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS)
  const p = e.parameter || {}
  // Ignore bot submissions that filled the hidden honeypot
  if (p._honey) return ContentService.createTextOutput("ignored")
  sheet.appendRow(HEADERS.map((h) => p[h] || ""))
  return ContentService.createTextOutput("ok")
}
```

3. Click **Deploy → New deployment** → type **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Authorize, then copy the **Web app URL** (ends in `/exec`).
5. Add it as a build-time environment variable:
   - Locally: create `.env.local` in the project root with
     `NEXT_PUBLIC_CAREERS_SHEET_URL=https://script.google.com/macros/s/XXXX/exec`
   - On Vercel: Project → Settings → Environment Variables → same name and value, then redeploy.

Because the site is a static export, the variable is baked in at build time; rebuild after changing it.

## FormSubmit note (action needed once)

`careers@intivindia.in` is a new address for FormSubmit. The **first** application submitted after deploy
triggers an activation email from FormSubmit to `careers@intivindia.in`. Click **Activate Form** in that
email; from then on every application is delivered. (The first application itself is held until activation.)
