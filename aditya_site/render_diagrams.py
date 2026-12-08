"""Render the flow charts in diagrams/*.mmd to static SVG files in static/assets/diagrams/.

Visitors get plain SVG, so the 3 MB Mermaid library never loads on their phones.
Run it only after editing a .mmd file:

    pip install playwright
    python -m aditya_site.render_diagrams path/to/mermaid.min.js

Get mermaid.min.js with `npm pack mermaid` (package/dist/mermaid.min.js) or from the
jsDelivr CDN. Set CHROMIUM_PATH if Playwright should use an existing Chromium.
"""

from __future__ import annotations

import os
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE / "static" / "assets" / "diagrams"

CONFIG = {
    "startOnLoad": False, "securityLevel": "strict", "theme": "base", "look": "classic", "htmlLabels": False,
    "flowchart": {"htmlLabels": False, "curve": "basis", "nodeSpacing": 34, "rankSpacing": 44, "padding": 14},
    "themeVariables": {
        "fontFamily": "Inter, system-ui, sans-serif", "fontSize": "15px",
        "primaryColor": "#fff8ec", "primaryBorderColor": "#b85c14", "primaryTextColor": "#2a1d12",
        "lineColor": "#8a5a2b", "secondaryColor": "#e9f2ec", "tertiaryColor": "#fff",
        "edgeLabelBackground": "#f6efe3",
    },
}


def shrink(svg: str) -> str:
    """Round long decimals (Mermaid writes 12 digits) to keep each file small."""
    svg = svg.replace("<svg ", '<svg focusable="false" ', 1)
    return re.sub(r"-?\d+\.\d{2,}", lambda m: f"{round(float(m.group()), 1):g}", svg)


def main(mermaid_js: str) -> int:
    from playwright.sync_api import sync_playwright

    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None)
        page = browser.new_page()
        page.set_content("<html><body></body></html>")
        page.add_script_tag(path=mermaid_js)
        page.evaluate("cfg => window.mermaid.initialize(cfg)", CONFIG)
        for src in sorted((HERE / "diagrams").glob("*.mmd")):
            svg = page.evaluate(
                "async ([id, code]) => (await window.mermaid.render(id, code)).svg",
                ["dg-" + src.stem, src.read_text(encoding="utf-8")],
            )
            (OUT / f"{src.stem}.svg").write_text(shrink(svg), encoding="utf-8")
            print(f"rendered {src.stem}")
        browser.close()
    return 0


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print(__doc__)
        sys.exit(1)
    sys.exit(main(sys.argv[1]))
