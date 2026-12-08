# Aditya Traders website

Public business website for Aditya Traders: who we are, the woods we supply in bulk, custom
beds and wooden decor, a "sell to us" page for sawmills, and quick enquiry on WhatsApp. It also
shows the business name, address and contact details Meta checks for WhatsApp Business verification.

## Architecture

```mermaid
flowchart LR
  Y["content/site.yaml<br/>business details, woods, products"] --> P["models.py<br/>Pydantic checks"]
  P --> J["templates/*.html<br/>Jinja"]
  S["static/<br/>CSS, JS, fonts, images"] --> O
  J --> O["Static site<br/>index, privacy, terms"]
  M["diagrams/*.mmd"] -->|"render_diagrams.py<br/>(only after editing)"| S
  O --> V["Visitor"]
  V -->|"form opens a prefilled chat"| W["WhatsApp"]
```

| Layer | Choice | Why |
|---|---|---|
| Content | YAML | Business details and product text are edited in one file, no code |
| Validation | Python, Pydantic | Wrong phone numbers, GSTIN or a missing field stop the build with a clear message |
| Pages | Python, Jinja | Same stack as the rest of this repository; the output is plain HTML that loads fast on phones and that Meta's checker and search engines can read |
| Animation | anime.js v5 (only the parts used, 22 KB) | Story animation, scroll reveals, sawdust cursor |
| Flow charts | Mermaid, rendered to SVG ahead of time | Visitors never download the 3 MB Mermaid library |
| Styling | Hand-written CSS | No framework needed for one site; nothing unused is shipped |
| Enquiries | WhatsApp click-to-chat (`wa.me`) | No server or database: nothing typed on the site is stored |

A Python web server (Django, FastAPI) is not used because the site has nothing to store or
compute per visitor. If enquiries should later be saved or sent automatically (WhatsApp Business
API), a small FastAPI service can be added next to this build without changing the pages.

## Common tasks

```
python -m aditya_site.build --check     # check content/site.yaml
python -m aditya_site.build             # build into dist/aditya-traders/
python -m pytest tests/test_aditya_site.py
```

`python build.py` (the whole repository) also builds this site into `dist/aditya-traders/`, so
merging to `main` publishes it with GitHub Pages at `/aditya-traders/`.

**GST details:** fill `legal_name`, `gstin` and `address` in `content/site.yaml` exactly as on the
GST certificate. Empty fields show as yellow striped placeholders.

**Flow charts:** edit `diagrams/*.mmd`, then `python -m aditya_site.render_diagrams path/to/mermaid.min.js`
(needs `pip install playwright`).

**Own domain (recommended for Meta):** create a Vercel project from this repository with build
command `pip install -r requirements.txt && python -m aditya_site.build --out public` and output
folder `public`, then add the domain. `static/vercel.json` sets security and cache headers.
