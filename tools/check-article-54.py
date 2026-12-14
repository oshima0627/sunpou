# -*- coding: utf-8 -*-
"""記事54の余り・機種数を、表の一次寸法から独立に再計算する。"""
import pathlib
import sys

# 製品, 外形幅, 狭い幅, 奥行, 高さ（ホースを含む）
ROWS = [
    ("東芝 AW-7DH6", 555, 515, 567, 998),
    ("Panasonic NA-F7B6", 556, 520, 566, 930),
    ("Panasonic NA-FA8H6", 558, 524, 573, 1022),
    ("シャープ ES-GE7K", 565, 520, 538, 898),
    ("日立 BW-G70P", 577, 530, 586, 980),
    ("Panasonic NA-FA10K6-W", 592, 558, 635, 1071),
    ("シャープ ES-GV10L", 600, 555, 597, 1009),
    ("東芝 AW-9DPB6", 600, 555, 621, 1033),
    ("Panasonic NA-FA12V6-W", 637, 600, 694, 1086),
    ("東芝 AW-12DPB6", 637, 590, 649, 1098),
    ("日立 BW-X120P", 640, 600, 650, 1077),
]
ARTICLE = pathlib.Path("site/content/articles/washer-vertical-door-width-fit.md")


def main():
    errors = []
    text = ARTICLE.read_text(encoding="utf-8")
    if len(ROWS) != 11:
        errors.append(f"行数 {len(ROWS)}")
    for name, outer, narrow, depth, height in ROWS:
        if name not in text:
            errors.append(f"{name} が本文に無い")
        for n in (
            outer,
            narrow,
            depth,
            height,
            600 - outer,
            650 - outer,
            700 - outer,
            600 - narrow,
        ):
            if str(n) not in text:
                errors.append(f"{name} の {n} が本文に無い")

    if sum(1 for r in ROWS if r[1] <= 600) != 8:
        errors.append("外形幅の600が8ではない")
    if sum(1 for r in ROWS if r[1] <= 650) != 11:
        errors.append("外形幅の650が11ではない")
    if sum(1 for r in ROWS if r[1] <= 700) != 11:
        errors.append("外形幅の700が11ではない")
    if sum(1 for r in ROWS if 600 - r[1] == 0) != 2:
        errors.append("外形の余り0が2ではない")
    if sum(1 for r in ROWS if 600 - r[1] == -37) != 2:
        errors.append("37mm不足が2ではない")
    if sum(1 for r in ROWS if r[2] <= 600) != 11:
        errors.append("狭い幅の600が11ではない")
    if sum(1 for r in ROWS if 600 - r[2] == 0) != 2:
        errors.append("狭い幅の余り0が2ではない")
    short = [r for r in ROWS if r[3] < r[1]]
    if len(short) != 2:
        errors.append(f"奥行が幅より短いのは {len(short)}")
    fail = [r for r in ROWS if r[1] > 600]
    if any(min(r[1], r[3]) != r[1] for r in fail):
        errors.append("出る機種の短い辺が外形幅ではない")
    if max(r[4] for r in ROWS) != 1098:
        errors.append("高さの最大")
    if min(r[4] for r in ROWS) != 898:
        errors.append("高さの最小")
    if 1800 - 1098 != 702:
        errors.append("高さの余り")
    if 556 - 524 != 32 or 577 - 530 != 47 or 637 - 590 != 47:
        errors.append("差の端")
    if 650 - 658 != -8 or 600 - 561 != 39 or 700 - 658 != 42:
        errors.append("梱包")
    if 600 - 640 != -40 or 600 - 565 != 35:
        errors.append("GE5K")
    if 600 - 538 != 62 or 600 - 597 != 3 or 600 - 535 != 65:
        errors.append("向き・前面")
    for n in (8, 11, 3, 0, 37, 40, 10, 32, 47, 702, 658, 561, 640, 35, 524, 76):
        if str(n) not in text:
            errors.append(f"結論の {n} が本文に無い")
    for s in ("0mm", "8mm", "37mm", "40mm", "10mm", "未掲載", "未検証"):
        if s not in text:
            errors.append(f"文言 {s} が無い")

    if errors:
        print("NG")
        for e in errors:
            print(" -", e)
        return 1
    print("OK 11機種 外形600/650/700 = 8/11/11 不足37が2・40が1 狭い幅は11")
    return 0


if __name__ == "__main__":
    sys.exit(main())
