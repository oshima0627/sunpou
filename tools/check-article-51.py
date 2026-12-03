# -*- coding: utf-8 -*-
"""記事51の、収納最長辺と荷室・FDコンテナ50を独立に再計算する。"""
import pathlib
import sys

# (名前, 収納3辺mm, 荷台3辺mm, 荷台の高さが分かるか)
# コールマンの荷台は (h) を高さにする。最初の2辺は幅と奥行の語が無い。
# DX の荷台は軸の語が無い。コンテナ判定には使わない。
UNITS = [
    ("qc-cw80", (370, 210, 540), (800, 420, 320), True),
    ("ROSY", (500, 550, 190), (650, 375, 370), True),
    ("ペリー", (310, 250, 600), (910, 450, 320), True),
    ("NX", (260, 400, 620), (830, 420, 330), True),
    ("UL-1080", (180, 350, 620), (650, 300, 250), True),
    ("テスリン", (320, 200, 640), (800, 440, 400), True),
    ("アルミ", (300, 250, 690), (890, 480, 370), True),
    ("満載", (530, 690, 175), (750, 400, 400), True),
    ("UL-1055", (340, 220, 740), (800, 400, 300), True),
    ("ラゲージ", (530, 760, 180), (740, 410, 290), True),
    ("Trad", (320, 460, 810), (860, 400, 340), True),
    ("マックス", (355, 400, 840), (880, 420, 310), True),
    ("DX", (420, 300, 850), (820, 400, 440), False),
]

CARS = {"ヤリス": 630, "フィット": 640, "シエンタ": 840}
YARIS_BOX = (1000, 692, 630)
BOX = (530, 365)  # コンテナの床。正立
BOX_H = 335

ARTICLE = pathlib.Path("site/content/articles/carry-wagon-fold-cargo-bed-fit.md")


def longest(dims):
    return max(dims)


def fits_box(cargo, dims):
    c = tuple(sorted(cargo, reverse=True))
    d = tuple(sorted(dims, reverse=True))
    return all(x <= y for x, y in zip(d, c))


def floor_margin(bed):
    short = min(bed[0], bed[1])
    return short - BOX[1]


def main():
    errors = []
    if len(UNITS) != 13:
        errors.append(f"行数 {len(UNITS)}")

    by_car = {}
    for name, limit in CARS.items():
        inside = [u for u in UNITS if longest(u[1]) <= limit]
        by_car[name] = inside
        print(name, len(inside), [u[0] for u in inside])

    if len(by_car["ヤリス"]) != 5:
        errors.append(f"ヤリス {len(by_car['ヤリス'])}")
    if len(by_car["フィット"]) != 6:
        errors.append(f"フィット {len(by_car['フィット'])}")
    if len(by_car["シエンタ"]) != 12:
        errors.append(f"シエンタ {len(by_car['シエンタ'])}")

    # 余り0はフィットのテスリンとシエンタのマックス
    if longest(UNITS[5][1]) != 640:
        errors.append("テスリン最長")
    if longest(UNITS[11][1]) != 840:
        errors.append("マックス最長")
    if longest(UNITS[12][1]) - 840 != 10:
        errors.append("DXの10mm")

    oriented = [u for u in UNITS if fits_box(YARIS_BOX, u[1])]
    if len(oriented) != 13:
        errors.append(f"向き {len(oriented)} {[u[0] for u in UNITS if u not in oriented]}")

    # いちばん狭い向きの余り
    long_gap = min(YARIS_BOX[0] - longest(u[1]) for u in UNITS)
    if long_gap != 150:
        errors.append(f"長い辺の余り {long_gap}")

    labeled = [u for u in UNITS if u[3]]
    if len(labeled) != 12:
        errors.append("軸あり")
    both = []
    floor_only = []
    neither = []
    for u in labeled:
        bed = u[2]
        floor_ok = min(bed[0], bed[1]) >= BOX[1] and max(bed[0], bed[1]) >= BOX[0]
        height_ok = bed[2] >= BOX_H
        if floor_ok and height_ok:
            both.append(u[0])
        elif floor_ok:
            floor_only.append(u[0])
        else:
            neither.append(u[0])
    print("壁の中", both)
    print("床のみ", floor_only)
    print("床も出る", neither)
    if both != ["ROSY", "テスリン", "アルミ", "満載", "Trad"]:
        errors.append(f"壁の中 {both}")
    if len(floor_only) != 6 or len(neither) != 1:
        errors.append(f"床 {floor_only} 出る {neither}")

    # 境界
    expect = {
        "NX": (620 - 630, 330 - 335),  # ヤリス差, 高さ差
        "ROSY": (550 - 630, 370 - 335),
        "UL-1080": (min(650, 300) - 365, 250 - 335),
    }
    nx = next(u for u in UNITS if u[0] == "NX")
    if longest(nx[1]) - 630 != -10:
        errors.append("NXヤリス")
    if nx[2][2] - 335 != -5:
        errors.append("NX高さ")
    rosy = next(u for u in UNITS if u[0] == "ROSY")
    if floor_margin(rosy[2]) != 10:
        errors.append(f"ROSY床 {floor_margin(rosy[2])}")
    trad = next(u for u in UNITS if u[0] == "Trad")
    if trad[2][2] - 335 != 5:
        errors.append("Trad高さ")
    compact = next(u for u in UNITS if u[0] == "UL-1080")
    if floor_margin(compact[2]) != -65:
        errors.append("コンパクト床")
    if compact[2][2] - 335 != -85:
        errors.append("コンパクト高")

    text = ARTICLE.read_text(encoding="utf-8")
    needles = [
        "5機種", "6機種", "12機種", "13機種",
        "540mm", "550mm", "600mm", "620mm", "640mm", "850mm",
        "余り90mm", "余り80mm", "余り30mm", "余り10mm", "余り0mm",
        "10mm出る", "5mm出る", "15mm出る", "65mm出る", "85mm出る",
        "余り65mm", "余り35mm", "余り5mm", "余り55mm",
        "630mm", "640mm", "840mm", "692mm", "1,000mm", "1,055mm",
        "未検証", "未掲載",
    ]
    for n in needles:
        if n not in text:
            errors.append(f"本文に無い {n}")
    for bad in ("価格", "在庫", "送料", "セール", "割引", "安い", "¥", "円", "実測"):
        if bad in text:
            errors.append(f"禁止語 {bad}")

    if errors:
        print("FAIL")
        for e in errors:
            print(" -", e)
        sys.exit(1)
    print("OK")


if __name__ == "__main__":
    main()
