# 0% Club
Static site (HTML + `backend.js`) with a Supabase backend. No build step.

## Deploy
Cloudflare Worker `zerouae` auto-deploys from this GitHub repository (`npx wrangler deploy`, see `wrangler.jsonc`).

## Supabase (project `Dubai0%`)
- Sign-in uses 6-digit email OTP codes (`signInWithOtp` + `verifyOtp`).
- Set **Site URL** to `https://zerouae.hridesh-dev.workers.dev` and **Redirect URLs** to `https://zerouae.hridesh-dev.workers.dev/**` (update both when moving to the final domain).
- Configure **Custom SMTP** (Gmail App Password for free testing, swap to Resend when domain DNS is ready).
- Paste `email/otp-code.html` into both **Magic Link** and **Confirm signup** email templates, and `email/approved-welcome.html` into the **Invite user** template.
- Admins are rows in `public.admins` (`role`: `super_admin` or `admin`). Approving an application calls the `admin-approve` Edge Function, creates the member, and sends the welcome email.

## Not connected yet
Invite codes, profile editing, uploads, payments, Cloudflare Turnstile (deferred until final domain).
