# Sapumal Factory Power Hub – Netlify Edition

This edition removes Firebase and Firestore. Shared factory status is stored in Netlify Blobs, and the admin login is verified inside a Netlify Function. The three existing app views (Diagram, My Department, Report / Admin) remain in `index.html`.

## Deploy to Netlify

1. Upload/push the **contents** of this folder to the GitHub repository connected to your Netlify site (keep `index.html`, `netlify.toml`, `package.json`, and the `netlify/functions/` folder at the repository root).
2. In Netlify, open **Site configuration → Environment variables** (or **Project configuration → Environment variables**).
3. Add these variables for the production deploy:
   - `ADMIN_PASSWORD` = your private administrator password (enter it only in Netlify; do not commit it to GitHub)
   - `ADMIN_SESSION_SECRET` = a long random secret of at least 32 characters. Example generation on Windows PowerShell: `-join ((1..64) | ForEach-Object { '{0:x}' -f (Get-Random -Maximum 256) })`
4. Trigger a fresh production deploy. Netlify Functions and Netlify Blobs are enabled automatically for a Netlify site; no Firebase project, Firebase config, Firestore rules, or manual database creation is needed.
5. Open the deployed website and test admin login, a status change, a supply-source change, an announcement, page refresh, and a second device.

## Security notes

- The password is never included in the public HTML. It is checked server-side using the `ADMIN_PASSWORD` environment variable.
- The admin session is an HttpOnly, SameSite=Strict cookie signed with `ADMIN_SESSION_SECRET` and expires after 8 hours.
- Only authenticated requests can update Netlify Blobs. Public visitors can read the status and use the existing WhatsApp report links.
- Do not put either environment variable in `index.html`, GitHub source code, or a public repository.
- The app polls the shared state every five seconds so other devices receive updates shortly after a change.

## Files

- `index.html` – responsive three-view factory power application.
- `netlify/functions/power-data.mjs` – secure login, public state read, authenticated updates, and Netlify Blobs storage.
- `netlify.toml` – Netlify publish and Functions configuration.
- `package.json` – Netlify Blobs dependency.
