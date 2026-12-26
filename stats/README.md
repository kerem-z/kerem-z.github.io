# Statistics for the site

The site stays static. A small Cloudflare Worker receives two messages for each page view, keeps them in a D1 database, and serves a private panel.

    page (components/Count.tsx)  --POST /v-->  worker.js  -->  D1
    you, with the password       --------->    panel (public/) and /api

## Try it here

    node dev.mjs     # http://localhost:8788, password: local, invented numbers
    npm test         # needs Node 22.5 or later, installs nothing

## Put it online

You need a Cloudflare account. Run this in the folder `stats/`:

1. `npx wrangler login`
2. `npx wrangler d1 create site-stats`, then put the printed id into `wrangler.toml`
3. `npx wrangler d1 execute site-stats --remote --file schema.sql`
4. `node setup.mjs`, save the password, then `npx wrangler secret put PASSWORD_HASH` and paste the hash
5. `npx wrangler deploy`, which prints the address of the panel
6. Put this address into `lib/stats.ts`, between the last quotes, without a slash at the end. Build and publish the site.
7. Open the site once with `?count=off` in your own browsers, so that you are not counted.

Until step 6 the site sends nothing.

## What is stored

Path, name of the referring site, country, kind of device, browser, system, time, seconds visible, and scroll depth. Also a visitor hash: SHA-256 of a random salt, the address, and the user agent. The salt changes every day, and the old one is erased, so visitors cannot be followed from one day to the next. The address and the user agent are never stored. There are no cookies for visitors. Browsers that send Do Not Track or Global Privacy Control are not counted. Views are deleted after 760 days. Whether you need a notice for visitors (KVKK, GDPR) is a legal question that this file does not answer.

## What protects it

- The password is random with about 149 bits. Only its hash is on the server. Five wrong tries lock an address for 15 minutes.
- Sessions are random, stored as hashes, end after 7 days, and can all be ended with "Sign out everywhere".
- The cookie is `__Host-`, `HttpOnly`, `Secure`, `SameSite=Strict`, and actions check the origin.
- Every SQL value is bound. Texts from visitors are never put into the page as HTML, and the CSP allows no inline script.
- Limits: 30 views a minute for a visitor and 10,000 a day in total. If anything fails, visitors do not notice.

## What it cannot do

- Somebody who writes their own client can send false views. The limits keep the damage small, but no public counter can exclude this.
- Content blockers may stop the messages, so the real numbers are somewhat higher.
- A long range reads every view in it about twelve times. The free plan of D1 allows 5 million rows a day. With 50,000 views a year, that is about eight looks at a full year each day.

New password: repeat step 4, then "Sign out everywhere". Backup: "Download CSV", or `npx wrangler d1 export site-stats --remote --output backup.sql`.
