# Hexara share links

When someone types a business name on a Marketplace website and taps Share, the link points here, for example `go.hexara.net/roofing/Smith-Roofing`. The `go` record for hexara.net is at Squarespace, and it points to the Cloudflare Pages project `gethexara`.

- The page tells Messages, Facebook and the rest to show a picture of that website with their name on it. Whoever taps the link goes straight to hexara.net with the name already typed in.
- `functions/[[path]].js` answers the link. `functions/pic.wasm` draws the name on the picture. `public/d/` holds the pictures and letters it draws with. `functions/sites.json` holds the titles.
- `functions/v/[n].js` answers Twilio when somebody calls a number back, and rings the phone in the address.
- When a person opens a link, the page tells `/o`, and `/o` tells the script behind the admin page, so the admin can say who looked. Only which website and the name in the link. Previews, robots and Joe's own computers don't count.
- Cloudflare Pages publishes this branch on its own: no build command, output folder `public`. It runs on the free plan.
- The rest of the site is on the `main` branch.
