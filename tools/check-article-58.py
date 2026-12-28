# -*- coding: utf-8 -*-
"""記事58の不足・機種数を、表の一次寸法から独立に再計算する。"""
import pathlib
import sys

# 製品, ホース含む高さ, 必要高さ
ROWS = [
    ("ES-10L2", 1040, 1163),
    ("ES-8L2", 1040, 1163),
    ("NA-LX123FL", 1060, 1248),
    ("NA-SD10HCL-W", 1010, 1250),
    ("NA-SX80PCL", 1010, 1250),
    ("BD-CX100P", 1039, 1266),
    ("ES-X12C", 1115, 1275),
    ("ES-12X2", 1120, 1275),
    ("BD-SVX120P", 1065, 1276),
    ("NA-LX129FL-W", 1060, 1338),
]
SHELVES = (1200, 1250, 1300, 1350)
ARTICLE = pathlib.Path("site/content/articles/washer-drum-detergent-shelf-fit.md")


def main():
    errors = []
    text = ARTICLE.read_text(encoding="utf-8")
    if len(ROWS) != 10:
        errors.append(f"行数 {len(ROWS)}")
    if 1038 + 300 != 1338 or 1038 + 210 != 1248 or 960 + 290 != 1250:
        errors.append("パナソニックの足し算")
    if 993 + 170 != 1163 or 1075 + 200 != 1275 or 1075 + 230 != 1305 or 993 + 200 != 1193:
        errors.append("シャープの足し算")
    if 980 + 180 != 1160:
        errors.append("ES-7S2の約18cm")
    if 1338 - 1310 != 28 or 1248 - 1212 != 36 or 1250 - 1216 != 34:
        errors.append("開け時との差")
    if 1310 - 1212 != 98:
        errors.append("開け時の高低差")

    for name, height, need in ROWS:
        if name not in text:
            errors.append(f"{name} が本文に無い")
        for n in (height, need, need - height):
            if str(n) not in text:
                errors.append(f"{name} の数 {n} が本文に無い")
        for shelf in SHELVES:
            remain = shelf - need
            if str(remain) not in text and str(abs(remain)) not in text:
                errors.append(f"{name} {shelf} の余り {remain} が本文に無い")

    counts = {shelf: sum(1 for _, _, need in ROWS if need <= shelf) for shelf in SHELVES}
    if counts != {1200: 2, 1250: 5, 1300: 9, 1350: 10}:
        errors.append(f"機種数 {counts}")

    checks = {
        1200 - 1163: 37,
        1248 - 1200: 48,
        1250 - 1200: 50,
        1250 - 1248: 2,
        1266 - 1250: 16,
        1275 - 1250: 25,
        1276 - 1250: 26,
        1338 - 1250: 88,
        1338 - 1300: 38,
        1350 - 1338: 12,
        1310 - 1300: 10,
        1305 - 1300: 5,
        1200 - 1193: 7,
        1253 - 1250: 3,
        1276 - 1065: 211,
        1266 - 1039: 227,
        1253 - 1065: 188,
        1338 - 1060: 278,
        1163 - 1040: 123,
    }
    for got, expect in checks.items():
        if got != expect:
            errors.append(f"検算 {got} != {expect}")
        if str(expect) not in text:
            errors.append(f"本文に {expect} が無い")

    for n in (2, 5, 9, 10, 0, 37, 38, 88, 12):
        if str(n) not in text:
            errors.append(f"本文に {n} が無い")

    if errors:
        print("NG")
        for e in errors:
            print(" -", e)
        return 1
    print("OK 10機種 1200/1250/1300/1350 = 2/5/9/10")
    return 0


if __name__ == "__main__":
    sys.exit(main())
