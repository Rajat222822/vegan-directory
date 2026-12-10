# Brand listing email kit (the banner template used for Rijac, La Baggio, Ethik, Ambriona, Hello Tempayy, Protein Pantry)

Banner = green hero image: logo on white plate, "YOU'RE LISTED", "Congratulations, <Brand>!", "See your listing" button, 3 chips. Below it is real HTML text (products, "Help us get it right", remove line).

## For each new brand
1. `node docs/email/kit/render-hero.mjs <slug> "<Brand Name>"` -> `public/email/hero-<slug>.jpg`. Open and LOOK at it.
2. Write a small JSON like `example-brand.json` (brand, slug, photos: "none" or "hotlink", questions, products). Leave `products` empty for big brands.
3. `node docs/email/kit/build-body.mjs <json>` -> subject/body/htmlBody.
4. Gmail `create_draft` (drafts only; the owner sends):
   - `attachments`: the hero JPG as an INLINE attachment at index 0 (`inline: true`, filename `vegan-duniya-hero.jpg`, mimeType `image/jpeg`). Use the file-reference form `sha256:<hex>:<absolute path>` for the content; never type base64.
   - htmlBody uses `<img src="cid:att0">`.
5. After the owner says it was sent: set the brand's `outreach_status='contacted'`.

## Gotchas learned the hard way
- The Gmail tool REMOVES any `<img>` that is not `cid:attN` of an inline attachment. A hosted URL image silently vanishes.
- `update_draft` removes attachments. To change a draft that has an image, create a new draft and delete the old one.
- Gmail tools cannot show the draft's images, so the owner must look at it in Gmail before sending.
- The only contact email is hello.veganduniya@gmail.com. No Instagram handle (not confirmed).
- Email wording about photos: hotlinked brands say "we are showing photos from your website"; new products have no photos.
