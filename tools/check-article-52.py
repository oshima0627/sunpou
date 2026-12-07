# -*- coding: utf-8 -*-
"""記事52の余り・機種数を、表の一次寸法から独立に再計算する。"""
import pathlib
import sys

# 製品, 本体幅, 外形幅, 奥行, 高さ（ホースを含む）
ROWS = [
    ("日立 BD-STX130M", 600, 630, 720, 1065),
    ("日立 BD-SV120M", 600, 638, 716, 1065),
    ("Panasonic NA-SD10UBL-W", 600, 639, 650, 1010),
    ("Panasonic NA-LX129FL-W", 604, 639, 732, 1060),
    ("シャープ ES-X12C", 596, 640, 739, 1115),
    ("シャープ ES-7S2", 598, 640, 600, 1039),
    ("シャープ ES-8L2", 598, 640, 600, 1040),
    ("シャープ ES-10L2", 598, 640, 650, 1040),
    ("東芝 TW-84GS5L", 599, 640, 633, 975),
    ("東芝 TW-127XP5L", 600, 645, 720, 1060),
]
LIMITS = (600, 650, 700)
ARTICLE = pathlib.Path("site/content/articles/washer-door-opening-width-fit.md")


def main():
    errors = []
    text = ARTICLE.read_text(encoding="utf-8")
    if len(ROWS) != 10:
        errors.append(f"行数 {len(ROWS)}")
    diffs = []
    for name, body, outer, depth, height in ROWS:
        diff = outer - body
        diffs.append(diff)
        if name not in text:
            errors.append(f"{name} が本文に無い")
        for n in (body, outer, depth, height, diff, 600 - outer, 650 - outer, 700 - outer, 600 - body):
            if str(n) not in text:
                errors.append(f"{name} の {n} が本文に無い")
        short = min(outer, depth)
        if depth < outer and str(600 - short) not in text:
            errors.append(f"{name} の短い辺余り {600 - short} が本文に無い")

    if sum(1 for r in ROWS if r[2] <= 600) != 0:
        errors.append("外形幅で600以下がある")
    if sum(1 for r in ROWS if r[2] <= 650) != 10:
        errors.append("外形幅の650が10ではない")
    if sum(1 for r in ROWS if r[2] <= 700) != 10:
        errors.append("外形幅の700が10ではない")
    if sum(1 for r in ROWS if r[1] <= 600) != 9:
        errors.append("本体幅の600が9ではない")
    if sum(1 for r in ROWS if 600 - r[1] == 0) != 4:
        errors.append("本体幅の余り0が4ではない")
    if min(diffs) != 30 or max(diffs) != 45:
        errors.append(f"差の範囲 {min(diffs)}..{max(diffs)}")
    by = {r[0]: r for r in ROWS}
    if 600 - by["日立 BD-STX130M"][2] != -30:
        errors.append("STX の600余り")
    if 650 - by["東芝 TW-127XP5L"][2] != 5:
        errors.append("TW-127 の650余り")
    if 700 - by["東芝 TW-127XP5L"][2] != 55:
        errors.append("TW-127 の700余り")
    if 600 - by["Panasonic NA-LX129FL-W"][1] != -4:
        errors.append("LX の本体余り")
    if 600 - by["東芝 TW-84GS5L"][1] != 1:
        errors.append("TW-84 の本体余り")
    if 600 - by["シャープ ES-7S2"][3] != 0:
        errors.append("ES-7S2 の奥行余り")
    if 600 - by["東芝 TW-84GS5L"][3] != -33:
        errors.append("TW-84 の奥行余り")
    short_fit = [r for r in ROWS if min(r[2], r[3]) <= 600]
    if len(short_fit) != 2:
        errors.append(f"短い辺で600以下は {len(short_fit)}")
    if 1800 - max(r[4] for r in ROWS) != 685:
        errors.append("高さの余り")
    if 650 - 665 != -15:
        errors.append("梱包幅")
    for n in (665, 765, 1110, 1100, 15, 685, 975, 1115, 980, 993, 1075):
        if str(n) not in text:
            errors.append(f"注記の {n} が本文に無い")

    if errors:
        print("NG")
        for e in errors:
            print(" -", e)
        return 1
    print("OK 10機種 外形600/650/700 = 0/10/10 本体幅600 = 9 差30〜45")
    return 0


if __name__ == "__main__":
    sys.exit(main())
