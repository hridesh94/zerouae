# 0% Club
Static site (HTML + `backend.js`) with a Supabase backend. No build step.

## Deploy
Cloudflare Worker `zerouae` builds from this repo with `npx wrangler deploy` (see wrangler.jsonc).

## Supabase (project `Dubai0%`)
- Sign-in uses emailed links. Set Site URL and Redirect URLs to https://zerouae.hridesh-dev.workers.dev
- Set up SMTP, then set Site URL to the deployed address.
- Admins are rows in `public.admins`; approving an application creates the member.

## Not connected yet
Invite codes, profile editing, uploads, payments, notification emails.
