"""Build the Aditya Traders website.

    python -m aditya_site.build                  build into dist/aditya-traders/
    python -m aditya_site.build --out public     build into another folder (e.g. for Vercel)
    python -m aditya_site.build --check          check content/site.yaml only

content/site.yaml -> Pydantic (models.py) -> Jinja templates -> plain HTML + static/
The output is static files: fast on phones, readable by search engines and Meta's checker.
"""

from __future__ import annotations

import argparse
import json
import shutil
import sys
from pathlib import Path

import yaml
from jinja2 import Environment, FileSystemLoader, StrictUndefined, select_autoescape
from markupsafe import Markup
from pydantic import ValidationError

from .models import Site

HERE = Path(__file__).resolve().parent
PAGES = {"index.html": "", "privacy.html": "./", "terms.html": "./"}


def load(path: Path = HERE / "content" / "site.yaml") -> Site:
    return Site.model_validate(yaml.safe_load(path.read_text(encoding="utf-8")))


def json_ld(site: Site) -> str:
    b = site.business
    data = {
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        "name": b.trade_name,
        "description": "Timber trading: bulk " + ", ".join(w.name for w in site.woods)
        + " from sawmills in Andhra Pradesh, delivered to North India. Custom beds, hydraulic beds and wooden decor.",
        "telephone": b.tel,
        "email": b.email,
        "areaServed": "India",
        "address": {"@type": "PostalAddress", "addressRegion": b.state, "addressCountry": "IN",
                    **({"streetAddress": b.address} if b.address else {})},
    }
    if b.legal_name:
        data["legalName"] = b.legal_name
    if b.gstin:
        data["taxID"] = b.gstin
    # Escape "<" so the JSON can never close the <script> tag early.
    return json.dumps(data, ensure_ascii=False).replace("<", "\\u003c")


def build(out: Path, site: Site | None = None) -> list[Path]:
    site = site or load()
    static = HERE / "static"
    env = Environment(loader=FileSystemLoader(HERE / "templates"), autoescape=select_autoescape(("html", "svg")),
                      undefined=StrictUndefined, trim_blocks=True, lstrip_blocks=True)
    env.globals["diagram"] = lambda name: Markup((static / "assets" / "diagrams" / f"{name}.svg").read_text(encoding="utf-8"))

    if out.exists():
        shutil.rmtree(out)
    shutil.copytree(static, out)
    ctx = dict(biz=site.business, woods=site.woods, products=site.products, team_size=site.team_size,
               sawmill_benefits=site.sawmill_benefits, json_ld=json_ld(site),
               updated=f"{site.policy_updated.day} {site.policy_updated:%B %Y}")
    written = []
    for page, home in PAGES.items():
        html = env.get_template(page).render(home=home, **ctx)
        (out / page).write_text(html, encoding="utf-8")
        written.append(out / page)
    return written


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("--out", type=Path, default=HERE.parent / "dist" / "aditya-traders")
    p.add_argument("--check", action="store_true")
    args = p.parse_args(argv)
    try:
        site = load()
    except ValidationError as e:
        print("[FAIL] content/site.yaml has problems:")
        for err in e.errors():
            print(f"  - {'.'.join(map(str, err['loc']))}: {err['msg']}")
        return 1
    if site.business.missing:
        print("[note] Still empty (shown as placeholders): " + ", ".join(site.business.missing))
    if args.check:
        print("[ok] Content valid")
        return 0
    pages = build(args.out, site)
    print(f"[ok] Built {len(pages)} pages into {args.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
