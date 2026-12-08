# Aditya Traders website

Public business website for Aditya Traders: who we are, the woods we supply in bulk,
custom beds and wooden decor, and quick enquiry by WhatsApp. It also gives Meta the
business name, address and contact details it checks for WhatsApp Business verification.

Files live in `apps/aditya-traders/`. Plain HTML, CSS and a little JavaScript; no build step.

## Page plan

| Section | Goal |
|---|---|
| Hero + story animation | Show the whole process in 20 seconds: cut at the mill, truck arranged, loaded and counted, on the road to North India, crafted into furniture |
| Trust strip | Mill network, full truckloads, piece counting, North India delivery |
| About | Who we are, team of about 30, Srikakulam to East Godavari, domestic trade |
| Woods | Teak, Mango, Acacia, Firewood, each with an "Order in bulk" button |
| Quick bulk order | Short form that opens a ready-to-send WhatsApp message |
| Custom work | Custom beds, hydraulic storage beds, home decor, office pieces, booking form |
| How we work | Flow charts (Mermaid, pre-rendered to SVG) |
| For sawmills | Sawmill owners can offer their wood |
| Export note | Future plan, open to early partners |
| Contact + business details | Legal name, GSTIN, address, phone, email (for Meta verification) |
| Privacy policy, Terms | Separate pages, linked in the footer |

## How it fits together

```mermaid
flowchart LR
  V["Visitor on phone or desktop"] --> P["index.html<br/>static page"]
  P --> A["anime.js<br/>story + reveals"]
  P --> F["Enquiry forms"]
  F -->|"prefilled message"| W["WhatsApp chat<br/>with our number"]
  F -->|"fallback"| E["Email"]
  D["diagrams/*.mmd"] -->|"render-diagrams.mjs"| P
```

Nothing typed into the forms is stored by the website: the form builds a message and opens
WhatsApp (or email) on the visitor's own device.

## Filling in the business details

1. In `apps/aditya-traders/index.html`, set the numbers on `<body>`:
   `data-wa="91XXXXXXXXXX"` (WhatsApp, digits only), `data-phone="+91XXXXXXXXXX"`, `data-email="..."`.
2. Search the three HTML files for `class="ph"` and replace each placeholder text with the exact
   value from the GST certificate. Remove the `ph` class once filled.
3. Add the full address to the JSON-LD block at the top of `index.html`.

## Updating the flow charts

Edit `docs/aditya-traders/diagrams/*.mmd`, then run:

```
npm pack mermaid && tar xzf mermaid-*.tgz
node docs/aditya-traders/render-diagrams.mjs package/dist/mermaid.min.js
```

The script needs Playwright with Chromium. It writes the SVGs into `index.html`.

## Hosting

- GitHub Pages: merged to `main`, the site is served at `/aditya-traders/` on this site.
- Custom domain (recommended for Meta): deploy the `apps/aditya-traders` folder as its own
  Vercel project (root directory `apps/aditya-traders`) and add the domain there.
  `vercel.json` sets security and cache headers.
