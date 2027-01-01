# Will It Match? — Try before you buy

Before you buy it, see how many outfits it actually unlocks — then try it on with Clothsy AI.

**Problem:** Impulse buys sit unworn. Shoppers can't tell whether a new item works with what they already own, or how it will look on them.

**What it does**
1. Pick a candidate item (dress, hoodie, blazer, skirt).
2. The app scores it against your wardrobe: new outfits unlocked (ΔOutfits), duplication rate, estimated cost-per-wear, best matching partners, and a BUY / THINK / SKIP verdict.
3. Upload a full-length photo (18+ consent checkbox), or use the demo model photo, and get a **real Clothsy AI virtual try-on** of that exact item, labelled "AI-generated try-on", shown next to the wardrobe score for a final buy / don't-buy decision.

**How we use the Clothsy AI API**
- A Cloudflare Worker proxy (`worker.js`) holds the API key as a Worker secret — it never reaches the browser or this repo.
- `POST /api/v1/images` uploads the shopper photo and the garment image, returning `img_` ids.
- `POST /api/v1/tryons/sync` with `{personImageId, garmentImageId, title, consent:true}` and an `Idempotency-Key` returns the finished try-on (`status:"success"`, `resultUrl`); on `202` the Worker polls `GET /api/v1/tryons/{id}`.
- Verified end-to-end on 2027-01-01 with a generated model photo + burgundy knit dress (result in `app/assets/tryon-result.jpg`).

**Run it:** open `app/index.html` (static, no build). Set `WORKER` in `index.html` to your deployed Worker URL; deploy `worker.js` with secret `CLOTHSY_API_KEY`.

**What's next:** real wardrobe photo import, size/fit notes from try-on, price-drop alerts for high-score items, retailer embed widget.

Built for HackTheFashion Global '26.


**Live demo:** https://jamorantai.github.io/will-it-match/
**Demo video:** https://youtu.be/6L6pmCRXaoI
