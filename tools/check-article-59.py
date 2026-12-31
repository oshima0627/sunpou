# -*- coding: utf-8 -*-
"""記事59の載る通り数と余りを、表の一次寸法から独立に再計算する。"""
import pathlib
import sys

TABLES = [
    ("ライダーズRX", 440, 330),
    ("焚き火テーブル", 550, 350),
    ("ロゴス6040", 600, 400),
    ("パズルミニ", 700, 400),
    ("ソロリチューボー", 910, 400),
    ("焚き火L", 700, 450),
    ("LV-100TR", 846, 496),
    ("NX/90", 900, 600),
    ("グッドラック", 1000, 600),
    ("パズル90", 900, 700),
    ("カルカル", 1200, 600),
    ("オサマリー", 1200, 600),
    ("NX/120", 1200, 600),
    ("2FD12060", 1200, 600),
    ("パズル120", 1200, 700),
]
BURNERS = [
    ("ST-528", 473, 252),
    ("US-1900", 540, 325),
    ("ST-527", 545, 330),
    ("GS-230", 563, 293),
    ("LP II", 640, 325),
    ("413H", 670, 460),
]
ARTICLE = pathlib.Path("site/content/articles/camp-table-burner-fit.md")


def fits(bw, bd, tw, td):
    return (bw <= tw and bd <= td) or (bw <= td and bd <= tw)


def main():
    errors = []
    text = ARTICLE.read_text(encoding="utf-8")
    if len(TABLES) != 15 or len(BURNERS) != 6:
        errors.append("母集団の数が違う")
    n_fit = sum(1 for _, tw, td in TABLES for _, bw, bd in BURNERS if fits(bw, bd, tw, td))
    n_413 = sum(1 for _, tw, td in TABLES if fits(670, 460, tw, td))
    n_all = sum(1 for _, tw, td in TABLES if all(fits(bw, bd, tw, td) for _, bw, bd in BURNERS))
    n_rider = sum(1 for _, bw, bd in BURNERS if fits(bw, bd, 440, 330))
    if n_fit != 76:
        errors.append(f"載る通り {n_fit}")
    if 90 - n_fit != 14:
        errors.append("載らない通りが14ではない")
    if n_413 != 9 or n_all != 9 or n_rider != 0:
        errors.append(f"413H {n_413} 全台 {n_all} ライダーズ {n_rider}")
    checks = {
        "76通り": "76通り" in text,
        "14通り": "14通り" in text,
        "90通り": "90通り" in text,
        "9台": "9台" in text,
        "60": "60" in text,
        "10": "10" in text,
        "36": "36" in text,
        "5": "5" in text,
        "13": "13" in text,
        "40": "40" in text,
        "33": "33" in text,
        "18": "18" in text,
        "86": "86" in text,
    }
    for label, ok in checks.items():
        if not ok:
            errors.append(f"{label} が本文に無い")
    for name, a, b in TABLES + BURNERS:
        if str(a) not in text or str(b) not in text:
            errors.append(f"{name} の寸法が本文に無い")
    if 550 - 545 != 5 or 496 - 460 != 36 or 460 - 400 != 60 or 460 - 450 != 10:
        errors.append("固定の検算が合わない")
    if 473 - 440 != 33 or 563 - 550 != 13 or 640 - 600 != 40 or 514 - 496 != 18:
        errors.append("超過の検算が合わない")
    if 600 - 514 != 86 or 15 * 6 != 90:
        errors.append("スタンドと通り数の検算が合わない")
    if errors:
        print("\n".join(errors))
        return 1
    print("ok", n_fit, n_413, n_all)
    return 0


if __name__ == "__main__":
    sys.exit(main())
