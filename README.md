# Listen in

A small Cloudflare Worker (free plan) that lets the Hexara admin hear one of Jess's calls while it's happening. Twilio sends the sound to `/in/<key>`, the page listens on `/out/<key made from it>`. Nothing is saved. Cloudflare publishes this branch on its own with `npx wrangler deploy`.
