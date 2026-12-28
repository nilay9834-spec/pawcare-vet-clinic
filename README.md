# PawCare – Veterinary Clinic Website + Admin Panel

A booking website and clinic admin panel.

| Part | Folder | Runs on |
|---|---|---|
| Website + admin screens (React, Vite) | `client/` | Netlify |
| API (Node, Express) | `server/` | Render |
| Database | – | MongoDB Atlas |
| Photos | – | Cloudinary |

Admin panel: `https://your-domain/admin`

## 1. MongoDB Atlas
1. Create a free cluster, then a database user (Database Access).
2. Network Access: allow `0.0.0.0/0` (Render's IPs change).
3. Copy the connection string into `MONGODB_URI` (keep `/pawcare` as the database name).

## 2. Cloudinary
Dashboard > Settings > API Keys. Copy the cloud name, API key and API secret.
Uploads are signed by the API, so only a signed-in admin can upload.

## Email alerts (Resend)
- Create a free account at resend.com, then API Keys > Create. Put it in `RESEND_API_KEY` (on Render, never in the code).
- The doctor gets an email for every new booking (`ALERT_EMAIL`, or `ADMIN_EMAIL` if empty). Customers who gave an email get a "request received" mail, then another when the booking is approved, rejected, cancelled or rescheduled.
- Testing: with `MAIL_FROM` empty, Resend only delivers to the email you signed up with.
- Going live: Resend > Domains > add the clinic's domain and paste the DNS records it shows into the domain provider. Then set `MAIL_FROM=PawCare <bookings@yourclinic.com>`.
- If `RESEND_API_KEY` is empty, emails are simply skipped. A failed email never blocks a booking.

## 3. Run it on your computer first
```bash
cd server
cp .env.example .env      # fill in the values
npm install
npm run dev               # API on http://localhost:4000

# second terminal
cd client
npm install
npm run dev               # website on http://localhost:5173 (/api is proxied to the API)
```
Sign in at `http://localhost:5173/admin` with `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

## 4. Deploy the API on Render
- New > Web Service > this repo, **Root Directory:** `server`, Build `npm install`, Start `npm start`
  (or use `render.yaml` as a Blueprint).
- Add the environment variables from `server/.env.example`, plus `NODE_ENV=production`.
- Use a paid instance. On the free plan the service sleeps and the first visitor waits 30–50 seconds.
- Check `https://YOUR-SERVICE.onrender.com/healthz` returns `{"ok":true,"db":true}`.
- The first time the server starts on an empty database, it adds the demo services, gallery pictures, FAQs and doctor text automatically. Set `AUTO_SEED=false` to turn that off.

## 5. Deploy the website on Netlify
- Add new site > this repo, **Base directory:** `client`, Build `npm run build`, Publish `dist`.
- Edit `client/netlify.toml`: replace `YOUR-SERVICE-NAME.onrender.com` with your Render URL.
  This forwards `/api/*` through Netlify, so the website and API share one domain and the admin login cookie works on every phone and browser.
- Domain settings > add the clinic's custom domain.
- Update `client/public/robots.txt` and `sitemap.xml` with the real domain.

## About the demo pictures
The website, doctor and gallery pictures that appear after the first start are the original demo images, hosted by Fillout (Zite's image host). They show immediately, but you do not control that host. Before a real clinic goes live, replace them with the clinic's own photos in the admin panel (Website Content, Services & Pricing, Image Gallery). Uploaded photos are stored on your Cloudinary.

## Before handing over to a clinic
- Sign in at `/admin` > **Website Content** and **Services & Pricing**: set the real doctor, address, phone, hours, prices and photos.
- Delete demo records (test appointments, sample gallery images).
- Set a strong `ADMIN_PASSWORD`; change it in Render's environment whenever staff leave.
- In MongoDB Atlas, enable backups (paid tiers) or export the database regularly.

## What changed from the Zite version
- Zite runtime, `zitejs` packages, `.zite` folders, and the "Made with Zite" badge are gone.
- The database calls now live in `server/src/rpc.js` (MongoDB via Mongoose). The website calls them through `client/src/lib/api.ts`.
- Image uploads go from the admin panel straight to Cloudinary (`client/src/lib/upload.ts`).
- The site is a single-page app, so the page title and Google preview text come from `client/index.html`. Edit the clinic name there.

## Known limits (not changed in this migration)
- Booking uses a date picker only, with no time slots or double-booking check.
- New requests appear in the admin panel, but there is no automatic email/WhatsApp alert yet.
- "Digital vaccine card" is mentioned on the website but not built.
- Login is one shared admin account; the Staff list is a record only.

## WhatsApp automation
See `WHATSAPP.md` for the templates, settings and addresses.
