# -*- coding: utf-8 -*-
"""記事55の五徳判定を、表の一次寸法から独立に再計算する。"""
import pathlib

BURNERS = [
    ("SOTO ST-310", 130, 47),
    ("SOTO SOD-300S", 112, 60),
    ("SOTO SOD-320", 106, 42),
]
POTS = [101, 120, 128, 140, 150, 156]
ARTICLE = pathlib.Path("site/content/articles/single-burner-gotoku-pot-fit.md")

# 内径が無い端。kind: outer=直径との差, band=(下限, 上限)
EXTRA = [
    ("ST-340の直径", 130, None),
    ("ST-340の推奨", None, (110, 190)),
    ("P-153のゴトク径", 148, None),
    ("SOD-311の直径", 145, None),
    ("CB-JCBの鍋底", 160, None),
    ("ST-350の上限", 190, None),
    ("GS-1000の上限", 310, None),
]


def judge(outer, inner, dia):
    if dia > outer:
        return "out", dia - outer
    if dia < inner:
        return "small", inner - dia
    return "fit", outer - dia


def main():
    errors = []
    text = ARTICLE.read_text(encoding="utf-8")
    fits = outs = smalls = 0
    for name, outer, inner in BURNERS:
        if name not in text:
            errors.append(f"{name} が本文に無い")
        for dia in POTS:
            kind, n = judge(outer, inner, dia)
            if kind == "fit":
                fits += 1
                token = f"載る{n}"
            elif kind == "out":
                outs += 1
                token = f"はみ出{n}"
            else:
                smalls += 1
                token = f"小{n}"
            if token not in text:
                errors.append(f"{name} × {dia} の {token} が本文に無い")
    if fits != 5 or outs != 13 or smalls != 0:
        errors.append(f"内訳 載る{fits} はみ出{outs} 小さ{smalls}")
    # 載る5組の内径まで
    inner_gaps = []
    for name, outer, inner in BURNERS:
        for dia in POTS:
            kind, n = judge(outer, inner, dia)
            if kind == "fit":
                gap = dia - inner
                inner_gaps.append(gap)
                if str(gap) not in text:
                    errors.append(f"内径まで {gap} が本文に無い")
    if sorted(inner_gaps) != [41, 54, 59, 73, 81]:
        errors.append(f"内径までの余り {inner_gaps}")
    for label, outer, band in EXTRA:
        if label not in text:
            errors.append(f"{label} が本文に無い")
        for dia in POTS:
            if band:
                lo, hi = band
                if dia < lo:
                    token = f"小{lo - dia}"
                elif dia > hi:
                    token = f"出{dia - hi}"
                else:
                    token = f"余{hi - dia}"
            else:
                if dia > outer:
                    token = f"出{dia - outer}"
                else:
                    token = f"余{outer - dia}"
            if token not in text:
                errors.append(f"{label} × {dia} の {token} が本文に無い")
    if "190" not in text or "60" not in text:
        errors.append("推奨上限190と、外径との差60が無い")
    # 19cm=190、ゴトク130。差は60。本文が両方を持つことだけ見る
    for ng in ("価格", "在庫", "送料", "セール", "割引", "安い", "¥"):
        if ng in text:
            errors.append(f"禁止語 {ng}")
    if "円" in text:
        errors.append("円 がある")
    import re
    for m in re.finditer("実測", text):
        after = text[m.end():m.end() + 12]
        if not after.startswith("ではありません"):
            errors.append(f"実測の主張: {text[m.start():m.end()+12]!r}")
    if "112mmm" not in text:
        errors.append("112mmm の原文が無い")
    if "未掲載" not in text or "未検証" not in text:
        errors.append("未掲載または未検証が無い")
    if errors:
        print("NG")
        for e in errors:
            print(" -", e)
        raise SystemExit(1)
    print(f"OK 載る{fits} はみ出{outs} 小さ{smalls} 内径まで{sorted(inner_gaps)}")


if __name__ == "__main__":
    main()
