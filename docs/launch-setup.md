# Launch setup

The parts of the launch that need your own accounts. Do them in this order, after the new site is live on shivshaktikashi.com.

## 1. Before anything else

- [ ] Put the new site live. Search Console, Bing and the speed check all read the live address.
- [ ] If you deploy with the Hostinger workflow, add `- run: npm ci` before `- run: npm run build` in `.github/workflows/deploy-hostinger.yml`. The build now needs its packages installed.
- [ ] Get the full street address (building, lane, landmark). Update `address` and `postal` in `src/content/site.mjs`.

## 2. Google Search Console

1. Open https://search.google.com/search-console and add a property. Choose **Domain** and enter `shivshaktikashi.com`.
2. Copy the TXT record it shows into your domain's DNS settings, then press Verify.
   If you can't edit DNS, choose **URL prefix** and **HTML tag** instead. Paste the `content` value into `verify.google` in `src/content/site.mjs` and deploy.
3. Open **Sitemaps** and submit `https://shivshaktikashi.com/sitemap.xml`.
4. Use **URL inspection** on `/`, `/packages`, `/services` and your two or three most important service pages, and press Request indexing.

## 3. Bing Webmaster Tools

1. Open https://www.bing.com/webmasters and sign in.
2. Choose **Import from Google Search Console**. It copies the verification and the sitemap.

## 4. Microsoft Clarity and Google Analytics

1. Create a project at https://clarity.microsoft.com and copy the project ID.
2. Create a GA4 property at https://analytics.google.com and copy the measurement ID (`G-…`).
3. Paste both into `analytics` in `src/content/site.mjs`, set `policyDate` to that day, and deploy.

The cookie banner and the privacy policy wording appear on their own once an ID is set. Nothing loads until a visitor presses Allow. WhatsApp clicks, calls and the thank-you page are sent as `whatsapp_click`, `call_click` and `generate_lead`. In GA4, mark `generate_lead` as a key event.

## 5. Google Business Profile

Open https://business.google.com/create. Google will ask you to verify by video, phone or post.

| Field | What to enter |
|---|---|
| Business name | ShivShaktiKashi (add nothing else; extra keywords can get a profile suspended) |
| Main category | Tour operator |
| Other categories | Travel agency, Tour agency |
| Phone | +91 92190 23673 |
| Website | https://shivshaktikashi.com |
| Address | The full street address, if guests can visit. If not, hide it and set service areas. |
| Service areas | Varanasi, Ayodhya, Prayagraj |
| Logo | `src/assets/brand/profile-square-1024.png` |
| Cover photo | One of your own photos from `src/assets/trips` |
| Services | One per page under `/services`, using the same names |

Description (under 750 characters):

> ShivShaktiKashi arranges spiritual journeys from Kashi. We plan temple darshan, Ganga Aarti, morning boat rides and Sarnath in Varanasi, a one day Ram Mandir tour in Ayodhya, the Triveni Sangam in Prayagraj, and meditation journeys to Haidakhan, Kainchi Dham and the Mahavatar Babaji Cave in Kumaon. Founded in 2021 by D Asha and Shivgovind Patel. Our guide speaks Hindi, English, Telugu and Kannada. Message us on WhatsApp with your dates for an itinerary and a full price in writing.

## 6. Profiles on review sites

Use exactly the same name, phone, address, website, logo and description everywhere.

1. Google Business Profile (above). Most local customers will find you here.
2. Tripadvisor: https://www.tripadvisor.com/Owners
3. Justdial: https://www.justdial.com/Free-Listing
4. Facebook Page: turn on Reviews in the page settings
5. Trustpilot: https://business.trustpilot.com
6. Sulekha and IndiaMART, if you want enquiries from within India
7. GetYourGuide and Viator, if you want to sell to visitors from abroad (they charge commission)

Then add each profile link to `socials` in `src/content/site.mjs`. Ask every guest for an honest review after their journey. Don't offer anything in return, and don't post reviews yourself.

## 7. Speed

`.github/workflows/speed-check.yml` tests five pages every Monday and Thursday at 9:00 AM and fails if one scores under 80 or passes 1.5 MB. To test by hand, use https://pagespeed.web.dev.
