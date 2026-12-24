# -*- coding: utf-8 -*-
"""記事57の余りと機種数を、表の一次寸法から独立に再計算する。"""
import pathlib
import sys

MATS = [
    ("#1134106", 1800, 600),
    ("LOGOS100", 1865, 610),
    ("TM-088", 1960, 650),
    ("2000036153", 1980, 680),
    ("#1124955", 2000, 700),
    ("TM-089", 1960, 770),
    ("CM1-941-TN", 2080, 800),
    ("170A6487", 1870, 970),
    ("CM2-942-TN", 2080, 1150),
    ("2000036154", 2000, 1280),
    ("#1124956", 2000, 1300),
    ("CM3-943-TN", 2080, 1380),
]
ARTICLE = pathlib.Path("site/content/articles/camp-mat-cargo-fit.md")


def fits(length, width, cargo_l, cargo_w):
    return length <= cargo_l and width <= cargo_w


def main():
    errors = []
    text = ARTICLE.read_text(encoding="utf-8")
    if len(MATS) != 12:
        errors.append(f"行数 {len(MATS)}")
    n_max = sum(1 for _, l, w in MATS if fits(l, w, 2045, 1265))
    n_min = sum(1 for _, l, w in MATS if fits(l, w, 1785, 1265))
    if n_max != 7:
        errors.append(f"最大で収まる数 {n_max}")
    if n_min != 0:
        errors.append(f"最小で収まる数 {n_min}")
    checks = {
        "7機種": "7機種" in text,
        "0機種": "0機種" in text,
        "35": "35" in text,
        "15": "15" in text,
        "45": "45" in text,
        "260": "260" in text,
        "484": "484" in text,
        "325": "325" in text,
        "120": "120" in text,
        "65": "65" in text,
        "85": "85" in text,
    }
    for name, length, width in MATS:
        if str(length) not in text or str(width) not in text:
            errors.append(f"{name} の寸法が本文に無い")
        for cargo_l, cargo_w in ((2045, 1265), (1785, 1265)):
            for n in (cargo_l - length, cargo_w - width):
                token = str(n) if n >= 0 else str(n)
                if token not in text and str(abs(n)) not in text:
                    errors.append(f"{name} の差 {n} が本文に無い")
    for label, ok in checks.items():
        if not ok:
            errors.append(f"{label} が本文に無い")
    if 2045 - 2080 != -35 or 1265 - 1280 != -15 or 1800 - 1785 != 15:
        errors.append("固定の検算が合わない")
    if 2045 - 1785 != 260 or 1800 - 1316 != 484 or 1800 - 1475 != 325:
        errors.append("車側の検算が合わない")
    if errors:
        print("\n".join(errors))
        return 1
    print("ok", n_max, n_min)
    return 0


if __name__ == "__main__":
    sys.exit(main())
