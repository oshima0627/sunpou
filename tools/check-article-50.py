# -*- coding: utf-8 -*-
"""記事50の余り・機種数を、表の一次寸法から独立に再計算する。"""
import pathlib
import sys

# 製品, 本体高さ, 上方あき, 最小設置高さ（シャープは公表の高さ、パナソニックは本体＋上方）
ROWS = [
    ("SJ-GD15S", 1203, 100, 1303),
    ("SJ-TD18S", 1353, 100, 1453),
    ("SJ-MF43R", 1750, 50, 1800),
    ("NR-C28BC3", 1750, 50, 1800),
    ("SJ-PW37R-H", 1755, 50, 1805),
    ("NR-F55WX3", 1828, 40, 1868),
    ("SJ-XW46R", 1834, 50, 1884),
    ("SJ-MF61R", 1855, 30, 1885),
    ("SJ-MF51R", 1838, 50, 1888),
    ("NR-F55HY3", 1850, 40, 1890),
    ("NR-C37WS2L-K", 1850, 50, 1900),
]
# 同じ最小設置高さ。11機種の数には入れない。
SAME = [
    ("SJ-PW37S", 1755, 50, 1805),
    ("SJ-MF46R", 1838, 50, 1888),
    ("SJ-MF55R", 1838, 50, 1888),
    ("NR-F60WX3", 1828, 40, 1868),
    ("NR-F65WX3", 1828, 40, 1868),
    ("NR-E45RY3", 1850, 40, 1890),
    ("NR-F49EY3", 1850, 40, 1890),
]
LIMITS = (1800, 1850, 1900)
ARTICLE = pathlib.Path("site/content/articles/fridge-upper-height-limit-fit.md")


def main():
    errors = []
    text = ARTICLE.read_text(encoding="utf-8")
    for name, body, top, minh in ROWS + SAME:
        if name.startswith("SJ-") or name.startswith("シャープ"):
            if minh - body != top:
                errors.append(f"{name} の上方 {minh - body} != {top}")
        else:
            if body + top != minh:
                errors.append(f"{name} の和 {body + top} != {minh}")
        if name not in text:
            errors.append(f"{name} が本文に無い")
        if str(minh) not in text:
            errors.append(f"{name} の最小設置高さ {minh} が本文に無い")

    for limit, want in ((1800, 4), (1850, 5), (1900, 11)):
        fit = [r for r in ROWS if r[3] <= limit]
        if len(fit) != want:
            errors.append(f"{limit}: {len(fit)} != {want}")
    if any(r[3] > 1900 for r in ROWS):
        errors.append("1900を超える行がある")

    checks = {
        "SJ-PW37R-H": {1800: -5, 1850: 45, 1900: 95},
        "NR-F55WX3": {1800: -68, 1850: -18, 1900: 32},
        "NR-C37WS2L-K": {1800: -100, 1850: -50, 1900: 0},
        "SJ-GD15S": {1800: 497, 1850: 547, 1900: 597},
        "SJ-MF43R": {1800: 0, 1850: 50, 1900: 100},
        "SJ-MF61R": {1800: -85, 1850: -35, 1900: 15},
    }
    by_name = {r[0]: r for r in ROWS}
    for name, remains in checks.items():
        minh = by_name[name][3]
        for limit, remain in remains.items():
            if limit - minh != remain:
                errors.append(f"{name} {limit} の余り {limit - minh} != {remain}")
            if str(remain) not in text and str(abs(remain)) not in text:
                errors.append(f"{name} の余り {remain} が本文に無い")

    if errors:
        print("NG")
        for e in errors:
            print(" -", e)
        return 1
    print("OK 11機種 1800/1850/1900 = 4/5/11 余り0は1800が2機種、1900が1機種")
    return 0


if __name__ == "__main__":
    sys.exit(main())
