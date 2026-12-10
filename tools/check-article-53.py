# -*- coding: utf-8 -*-
"""記事53の余り・行数を、表の一次寸法から独立に再計算する。"""
import pathlib

# 製品, 全長, 上限, 下限（無ければ None）
ROWS = [
    ("NANGA AURORA TEX light 380DX ショート", 205, 167, None),
    ("NANGA AURORA TEX light 380DX レギュラー", 212, 180, None),
    ("NANGA AURORA TEX light 380DX ロング", 228, 187, None),
    ("NANGA DRYDRATE BAG 310DX ショート", 205, 167, None),
    ("NANGA DRYDRATE BAG 310DX レギュラー", 212, 180, None),
    ("NANGA DRYDRATE BAG 310DX ロング", 228, 187, None),
    ("NANGA ReVibe BAG 0", 225, 190, None),
    ("NANGA LEVEL8 -50", 224, 180, None),
    ("NANGA LEVEL8 -30", 215, 180, None),
    ("NANGA ZZZ BAG 5", 210, 178, None),
    ("NANGA AURORA TEX SQUARE FOOT 600", 210, 178, None),
    ("ISUKA パトロール ショート 1172", 190, 165, None),
    ("ISUKA ダウンプラス タトパニX 1468", 208, 185, 170),
]
HEIGHTS = (160, 170, 180)
ARTICLE = pathlib.Path("site/content/articles/sleeping-bag-height-limit-fit.md")


def fits(length_row, height):
    _name, _length, upper, lower = length_row
    if height > upper:
        return False
    if lower is not None and height < lower:
        return False
    return True


def main():
    errors = []
    text = ARTICLE.read_text(encoding="utf-8")
    if len(ROWS) != 13:
        errors.append(f"行数 {len(ROWS)}")
    gaps = []
    out180 = []
    for name, length, upper, lower in ROWS:
        gap = length - upper
        gaps.append(gap)
        if name not in text:
            errors.append(f"{name} が本文に無い")
        for n in (length, upper, gap):
            if str(n) not in text:
                errors.append(f"{name} の {n} が本文に無い")
        if lower is not None and str(lower) not in text:
            errors.append(f"{name} の下限 {lower} が本文に無い")
        over = 180 - upper
        if over > 0:
            out180.append((name, over))
            if f"出{over}" not in text:
                errors.append(f"{name} の出{over} が本文に無い")
    if sum(1 for r in ROWS if not fits(r, 180)) != 5:
        errors.append("180で出るのが5ではない")
    if sum(1 for r in ROWS if not fits(r, 170)) != 3:
        errors.append("170で出るのが3ではない")
    if sum(1 for r in ROWS if not fits(r, 160)) != 1:
        errors.append("160で出るのが1ではない")
    if min(gaps) != 23 or max(gaps) != 44:
        errors.append(f"余りの範囲 {min(gaps)}..{max(gaps)}")
    if sorted(over for _, over in out180) != [2, 2, 13, 13, 15]:
        errors.append(f"180の出方 {out180}")
    if text.count("入0") < 5:
        errors.append("入0が5未満")
    for n in ("2cm", "13cm", "15cm", "23", "44", "32", "10cm", "3cm", "5cm"):
        if n not in text:
            errors.append(f"{n} が本文に無い")
    for n in ("2000034772", "BD-105GY", "1517", "181.5", "233", "196", "84"):
        if n not in text:
            errors.append(f"未掲載の {n} が本文に無い")
    if "価格" in text or "在庫" in text or "¥" in text or "円" in text:
        errors.append("価格語がある")
    if errors:
        print("NG")
        for e in errors:
            print(" -", e)
        raise SystemExit(1)
    print("OK", len(ROWS), "rows", "gap", min(gaps), max(gaps))


if __name__ == "__main__":
    main()
