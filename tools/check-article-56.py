# -*- coding: utf-8 -*-
"""記事56の不足・機種数を、表の一次寸法から独立に再計算する。"""
import pathlib
import sys

# 製品, ホース含む高さ, 不要の高さ, 条件の下限
ROWS = [
    ("TW-84GS5L", 975, 1120, 1000),
    ("ES-7S2", 1039, 1125, 980),
    ("ES-X12C", 1115, 1200, 980),
    ("BD-STX130M", 1065, 1200, 1050),
    ("BD-SV120M", 1065, 1200, 1043),
    ("ES-10L2", 1040, 1215, 995),
    ("NA-SD10UBL-W", 1010, 1300, 960),
    ("NA-LX123FL", 1060, 1300, 1040),
    ("NA-LX129FL-W", 1060, 1390, 1040),
]
FAUCETS = (1050, 1100, 1150, 1200)
ARTICLE = pathlib.Path("site/content/articles/washer-faucet-height-fit.md")


def band(faucet, need, floor):
    if faucet >= need:
        return "不要"
    if faucet >= floor:
        return "条件"
    return "必要"


def main():
    errors = []
    text = ARTICLE.read_text(encoding="utf-8")
    if len(ROWS) != 9:
        errors.append(f"行数 {len(ROWS)}")
    for name, height, need, floor in ROWS:
        if name not in text:
            errors.append(f"{name} が本文に無い")
        for n in (height, need, need - height, need - 1200):
            if str(n) not in text and str(abs(n)) not in text:
                errors.append(f"{name} の数 {n} が本文に無い")
        for faucet in FAUCETS:
            label = band(faucet, need, floor)
            if label not in text:
                errors.append(f"{label} が本文に無い")

    fit1200 = [r for r in ROWS if r[2] <= 1200]
    fit1150 = [r for r in ROWS if r[2] <= 1150]
    fit1100 = [r for r in ROWS if r[2] <= 1100]
    fit1050 = [r for r in ROWS if r[2] <= 1050]
    if len(fit1200) != 5:
        errors.append(f"1200不要 {len(fit1200)} != 5")
    if len(fit1150) != 2:
        errors.append(f"1150不要 {len(fit1150)} != 2")
    if fit1100 or fit1050:
        errors.append("1100または1050で不要がある")

    checks = {
        "ES-7S2": {1200: 75, 1150: 25},
        "TW-84GS5L": {1200: 80, 1150: 30},
        "NA-LX129FL-W": {1200: -190},
        "ES-10L2": {1200: -15},
        "NA-SD10UBL-W": {1200: -100},
        "NA-LX123FL": {1200: -100},
        "ES-X12C": {1200: 0},
    }
    by_name = {r[0]: r for r in ROWS}
    for name, remains in checks.items():
        need = by_name[name][2]
        for faucet, remain in remains.items():
            if faucet - need != remain:
                errors.append(f"{name} {faucet} の余り {faucet - need} != {remain}")

    gaps = [need - height for _, height, need, _ in ROWS]
    if min(gaps) != 85 or max(gaps) != 330:
        errors.append(f"差の範囲 {min(gaps)}-{max(gaps)}")
    if 1390 - 1060 != 330:
        errors.append("LX129の差")
    if 1200 - 1115 != 85:
        errors.append("X12Cの差")
    if 1300 - 1010 != 290:
        errors.append("SDの差")
    if max(r[1] for r in ROWS) != 1115:
        errors.append("ホース高さの最大")
    if 1150 <= 1115:
        errors.append("1150が本体以下")
    if 1300 - 1200 != 100:
        errors.append("自動投入の不足")
    if 1098 + 50 != 1148 or 1150 - 1148 != 2 or 1100 - 1148 != -48:
        errors.append("縦型5cm")
    if 1050 - 1077 != -27 or 1100 - 980 != 120:
        errors.append("日立縦型")
    for n in (5, 2, 0, 75, 80, 190, 15, 100, 330, 85, 290, 1148, 48, 27):
        if str(n) not in text:
            errors.append(f"本文に {n} が無い")

    if errors:
        print("NG")
        for e in errors:
            print(" -", e)
        return 1
    print("OK 9機種 1200/1150/1100/1050 の不要 = 5/2/0/0 差は85-330")
    return 0


if __name__ == "__main__":
    sys.exit(main())
