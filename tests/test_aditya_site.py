"""Aditya Traders website: content is valid, pages build, and every link points somewhere real."""

import re
from html.parser import HTMLParser

import pytest
from pydantic import ValidationError

from aditya_site.build import build, load
from aditya_site.models import Business


@pytest.fixture(scope="module")
def out(tmp_path_factory):
    folder = tmp_path_factory.mktemp("aditya")
    build(folder)
    return folder


class Refs(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.hrefs, self.srcs = set(), [], []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids.add(a["id"])
        if tag == "a" and a.get("href"):
            self.hrefs.append(a["href"])
        for key in ("src", "href"):
            if tag in ("script", "link", "img") and a.get(key):
                self.srcs.append(a[key])


def parse(path):
    r = Refs()
    r.feed(path.read_text(encoding="utf-8"))
    return r


def test_content_is_valid():
    site = load()
    assert site.business.trade_name == "Aditya Traders"
    assert {w.name for w in site.woods} >= {"Teak", "Mango", "Acacia", "Firewood"}


def test_builds_all_pages(out):
    for page in ("index.html", "privacy.html", "terms.html", "robots.txt", "assets/js/main.js"):
        assert (out / page).is_file(), page


def test_contact_details_are_on_every_page(out):
    biz = load().business
    for page in ("index.html", "privacy.html", "terms.html"):
        html = (out / page).read_text(encoding="utf-8")
        assert biz.email in html and biz.phone in html, page
    assert f'data-wa="{biz.wa_digits}"' in (out / "index.html").read_text(encoding="utf-8")


def test_in_page_links_and_files_exist(out):
    index = parse(out / "index.html")
    for page in ("index.html", "privacy.html", "terms.html"):
        r = parse(out / page)
        for href in r.hrefs:
            if href.startswith("#"):
                assert href[1:] in r.ids, f"{page}: {href}"
            elif href.startswith("./#"):
                assert href[3:] in index.ids, f"{page}: {href}"
            elif not re.match(r"^(https://|mailto:|tel:)", href):
                assert (out / href).is_file(), f"{page}: {href}"
        for src in r.srcs:
            assert (out / src).is_file(), f"{page}: {src}"


def test_diagrams_are_inline_svg(out):
    html = (out / "index.html").read_text(encoding="utf-8")
    assert len(re.findall(r'<svg [^>]*id="dg-', html)) == 3
    assert "mermaid.min.js" not in html


def test_bad_details_are_refused():
    good = load().business.model_dump()
    with pytest.raises(ValidationError):
        Business(**{**good, "phone": "12345"})
    with pytest.raises(ValidationError):
        Business(**{**good, "gstin": "NOT-A-GSTIN"})
    assert Business(**{**good, "phone": "9876543210"}).phone == "+91 98765 43210"
