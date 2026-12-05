# Brand outreach templates (Vegan Duniya)

**हिंदी में निर्देश**
- `{{...}}` वाली जगहें भेजने से पहले भर दें।
- हर ब्रांड को अलग से भेजें। एक मेल में कई ब्रांड को CC न करें।
- जवाब आने पर Supabase में ब्रांड का `outreach_status` बदलें: `contacted` → `replied` / `opted_out` / `approved_images`.
- अगर कोई ब्रांड opt-out करे, तो **48 घंटे के अंदर** उसके प्रोडक्ट हटा दें (Claude से कहें: "X ब्रांड हटाओ")।
- अगर कोई ब्रांड फ़ोटो की इजाज़त दे, तो उसके प्रोडक्ट में `image_permission` को `granted` करवाएँ।
- पहले ईमेल भेजें। 5–7 दिन में जवाब न आए तो Instagram DM भेजें, उसके बाद एक follow-up।

भरने वाली जगहें:
- `{{BRAND}}`: ब्रांड का नाम
- `{{NAME}}`: ब्रांड के संस्थापक/टीम का नाम (न पता हो तो "Team {{BRAND}}")
- `{{BRAND_PAGE}}`: हमारी साइट पर ब्रांड का पेज (नीचे टेबल में)
- `{{PRODUCT_LIST}}`: हमारी साइट पर उनके प्रोडक्ट के लिंक
- `{{YOUR_NAME}}`: आपका नाम
- `{{CONTACT_EMAIL}}`: Vegan Duniya का ईमेल (जैसे hello@veganduniya.com; पहले बनाना होगा)
- `{{INSTAGRAM}}`, `{{FACEBOOK}}`: अकाउंट बनने के बाद handle डालें। बनने तक वह पंक्ति हटा दें।

---

## 1. Email: listing announcement + opt-out

**Subject:** {{BRAND}} is now listed on Vegan Duniya 🌱

Hi {{NAME}},

Congratulations! {{BRAND}} is now featured on **Vegan Duniya** (https://veganduniya.com), a new directory that helps people in India find vegan fashion, accessories and beauty products from Indian brands.

Your listing is here: {{BRAND_PAGE}}

Products we have listed:
{{PRODUCT_LIST}}

**How it works**
- We don't sell anything. Every "Buy" button sends shoppers straight to your own website, so the sale, payment and delivery stay with you.
- Listing is free. There is no fee and no contract.
- Each product carries a vegan badge. Yours is currently marked **"Brand-declared"**, because it is based on the vegan material stated on your product pages.

**About the photos**
To show your products properly, we are currently displaying the product photos from your website, linked directly from your store and unedited. If you are happy with that, a short "yes" is all we need. If you'd prefer we use different images (or none), just tell us.

**Please check your listing**
We want every detail to be correct. Could you reply with any of the following?
1. Corrections to price, material, sizes or anything else on the listing.
2. Vegan certification, if you have any (for example PETA-Approved Vegan or The Vegan Society), with a link to your listing on the certifier's website. Certified products get a stronger badge.
3. Glue, thread, lining and dyes: are these animal-free too? This helps us move products to "Checked by us".
4. Other vegan products you would like us to add.
5. A short line about your brand (founder story, where you make your products) for your brand page.
6. Whether you run an affiliate or partner programme.

**Don't want to be listed?**
No problem at all. Just reply with "remove" and we will take down your brand and all its products within 48 hours, no questions asked.

Thank you for making vegan choices easier in India. We'd love to help more people discover {{BRAND}}.

Warm regards,
{{YOUR_NAME}}
Vegan Duniya
https://veganduniya.com · {{CONTACT_EMAIL}}
Instagram: {{INSTAGRAM}} · Facebook: {{FACEBOOK}}

---

## 2. Instagram / Facebook DM (short)

Hi {{BRAND}} team! 🌱 Congratulations, your products are now listed on **Vegan Duniya** (veganduniya.com), a free directory of vegan products from Indian brands.

👉 {{BRAND_PAGE}}

• Free, with no fees. Every "Buy" button goes straight to your website.
• We're showing photos from your site. Tell us if you'd like different ones.
• Something wrong or missing (price, material, certification)? Tell us and we'll fix it.
• Prefer not to be listed? Reply "remove" and we'll take it down within 48 hours.

We also emailed you at {{BRAND_EMAIL}}. Thank you for making vegan easier! 💚

---

## 3. Follow-up email (7 days after the first, if no reply)

**Subject:** Quick check on your Vegan Duniya listing

Hi {{NAME}},

Just following up on my earlier note. {{BRAND}} is listed on Vegan Duniya here: {{BRAND_PAGE}}

If everything looks right, you don't need to do anything. If you'd like to fix any details, share a vegan certificate, change the photos, or be removed, just reply to this email.

Thanks,
{{YOUR_NAME}}, Vegan Duniya

---

## 4. Reply templates

**Brand says "remove":**
> Done. We've removed {{BRAND}} and all its products from Vegan Duniya. Sorry for any trouble, and you're welcome back anytime. — {{YOUR_NAME}}

*(Remove it first, then send this reply.)*

**Brand says yes to the photos:**
> Thank you! We've noted your permission to use your product photos on Vegan Duniya. If you ever want them changed, just let us know.

*(Save the reply email as proof and set `image_permission` = `granted`.)*

**Brand sends a certificate:**
> Thank you! We'll check it on the certifier's website and upgrade your badge to "Certified" within a few days.

---

## 5. Brands to contact now

| Brand | Our brand page | Their website | Products listed |
|---|---|---|---|
| La Baggio | https://veganduniya.com/brand/la-baggio | https://labaggio.com | 5 |
| Rijac | https://veganduniya.com/brand/rijac | https://www.rijac.com | 6 |
| Ethik | https://veganduniya.com/brand/ethik | https://ethikonline.com | 4 |
| A Big Indian Story | https://veganduniya.com/brand/a-big-indian-story | https://www.abigindianstory.com | 4 |

Find each brand's contact email on the "Contact" page of its website. Don't guess an address.

---

## Before you send: checklist

- [ ] Create the Vegan Duniya email address (for example with Zoho Mail free or Google Workspace on veganduniya.com) and send from it, not from a personal Gmail.
- [ ] Create the Instagram and Facebook accounts, then add the handles to the template.
- [ ] Open each brand page and product link once to make sure it works.
- [ ] Add a "For brands: correct or remove a listing" contact line on the website (Claude can add this).
- [ ] Note who you contacted and when (`outreach_status` in Supabase).
