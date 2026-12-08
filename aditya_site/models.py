"""The shape of content/site.yaml. A typo or a bad phone number stops the build
with a clear message instead of reaching the live site."""

from __future__ import annotations

import re
from datetime import date

from pydantic import BaseModel, ConfigDict, Field, field_validator

GSTIN = re.compile(r"^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$")
EMAIL = re.compile(r"^[^@\s]+@[^@\s]+\.[a-z]{2,}$", re.I)


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)


def indian_mobile(v: str) -> str:
    digits = re.sub(r"\D", "", v)
    if len(digits) == 10:
        digits = "91" + digits
    if not (len(digits) == 12 and digits.startswith("91") and digits[2] in "6789"):
        raise ValueError(f"{v!r} is not an Indian mobile number like +91 98765 43210")
    return f"+91 {digits[2:7]} {digits[7:]}"


class Business(Strict):
    trade_name: str
    legal_name: str | None = None
    gstin: str | None = None
    address: str | None = None
    state: str
    phone: str
    whatsapp: str
    email: str
    hours: str | None = None
    nature: str

    _phones = field_validator("phone", "whatsapp")(classmethod(lambda cls, v: indian_mobile(v)))

    @field_validator("gstin")
    @classmethod
    def check_gstin(cls, v: str | None) -> str | None:
        if v and not GSTIN.match(v.strip().upper()):
            raise ValueError(f"{v!r} is not a valid 15-character GSTIN")
        return v.strip().upper() if v else v

    @field_validator("email")
    @classmethod
    def check_email(cls, v: str) -> str:
        if not EMAIL.match(v):
            raise ValueError(f"{v!r} is not an email address")
        return v

    @property
    def wa_digits(self) -> str:
        return re.sub(r"\D", "", self.whatsapp)

    @property
    def tel(self) -> str:
        return "+" + re.sub(r"\D", "", self.phone)

    @property
    def wa_link(self) -> str:
        return f"https://wa.me/{self.wa_digits}"

    @property
    def missing(self) -> list[str]:
        """GST details Meta will compare against, still empty."""
        return [k for k in ("legal_name", "gstin", "address", "hours") if not getattr(self, k)]


class Wood(Strict):
    name: str
    title: str
    text: str
    supply: str
    colors: tuple[str, str]
    logs: bool = False


class Product(Strict):
    id: str = Field(pattern=r"^[a-z-]+$")
    title: str
    text: str


class Benefit(Strict):
    title: str
    text: str


class Site(Strict):
    business: Business
    team_size: int = Field(gt=0)
    policy_updated: date
    woods: list[Wood] = Field(min_length=1)
    products: list[Product] = Field(min_length=1)
    sawmill_benefits: list[Benefit]
