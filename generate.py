#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
文物網站 · 資料生成程式
讀取「文物資料填寫表.csv」與「data/descriptions.json」，
自動產生網站資料 data/artifacts.json。
一般使用者請直接雙擊「更新網站.command」，不需執行此檔。
"""
import csv, json, os, re, sys

# 以本檔所在資料夾為基準，換電腦也能用
BASE = os.path.dirname(os.path.abspath(__file__))
ZONE_MAP = {"WOOD": "woodcarving", "PAINTING": "painting", "ARTIFACT": "vessel"}
BASE_OPTIONS = ["浮雕", "陰刻", "素平", "其他"]


def find_image(name):
    for ext in (".jpg", ".jpeg", ".png", ".JPG", ".JPEG", ".PNG"):
        if os.path.exists(os.path.join(BASE, "images", name + ext)):
            return "images/" + name + ext
    return None


def find_pdf(name):
    if os.path.exists(os.path.join(BASE, "pdfs", name + ".pdf")):
        return "pdfs/" + name + ".pdf"
    return None


def parse_craft(cell):
    cell = (cell or "").strip()
    options = list(BASE_OPTIONS)
    checked = []
    if not cell:
        return {"options": options, "checked": checked}
    for t in re.split(r"[、,]", cell):
        t = t.strip()
        if not t:
            continue
        m = re.match(r"^其他\s*[:：]\s*(.+)$", t)
        if m:
            label = "其他（%s）" % m.group(1).strip()
            options[3] = label
            checked.append(label)
        elif t == "其他":
            checked.append("其他")
        elif t in ("浮雕", "陰刻", "素平"):
            checked.append(t)
        else:
            label = "其他（%s）" % t
            options[3] = label
            checked.append(label)
    return {"options": options, "checked": checked}


def zone_of(name):
    return ZONE_MAP.get(name.split("_")[0])


def col(row, *names):
    for n in names:
        if n in row and row[n] is not None:
            return row[n]
    return ""


def main():
    csv_path = os.path.join(BASE, "文物資料填寫表.csv")
    if not os.path.exists(csv_path):
        print("✗ 找不到「文物資料填寫表.csv」，請確認檔案在網站資料夾內。")
        return 1

    artifacts, warnings = [], []
    with open(csv_path, encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            name_key = col(row, "檔名(不含副檔名)").strip()
            if not name_key:
                continue
            zone = zone_of(name_key)
            if not zone:
                warnings.append("檔名前綴不符（需 WOOD_/PAINTING_/ARTIFACT_）：%s" % name_key)
                continue
            img = find_image(name_key)
            pdf = find_pdf(name_key)
            if not img:
                warnings.append("找不到圖片：%s（images 資料夾）" % name_key)
            if not pdf:
                warnings.append("找不到 PDF：%s（pdfs 資料夾）" % name_key)
            fields = {
                "尺寸": col(row, "尺寸").strip(),
                "製作年代": col(row, "製作年代").strip(),
                "工藝形式": parse_craft(col(row, "工藝形式(可複選,用、分隔)", "工藝形式")),
            }
            item = {
                "id": name_key,
                "zone": zone,
                "name": col(row, "文物名稱").strip(),
                "image": img or ("images/" + name_key + ".jpg"),
                "fields": fields,
                "pdf": pdf or ("pdfs/" + name_key + ".pdf"),
            }
            cabinet = col(row, "展櫃").strip()
            if cabinet:
                item["cabinet"] = cabinet
            artifacts.append(item)

    # 併入介紹文字（獨立檔，重跑不會遺失）
    desc_path = os.path.join(BASE, "data", "descriptions.json")
    if os.path.exists(desc_path):
        with open(desc_path, encoding="utf-8") as f:
            descriptions = json.load(f)
        for a in artifacts:
            if descriptions.get(a["id"]):
                a["description"] = descriptions[a["id"]]

    # 保留原有的網站標題/副標/展區設定
    data_path = os.path.join(BASE, "data", "artifacts.json")
    with open(data_path, encoding="utf-8") as f:
        data = json.load(f)
    data["artifacts"] = artifacts
    with open(data_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")

    by_zone = {}
    for a in artifacts:
        by_zone[a["zone"]] = by_zone.get(a["zone"], 0) + 1
    zh = {"woodcarving": "木雕區", "painting": "彩繪區", "vessel": "器物區"}
    print("✓ 更新完成，共 %d 件文物" % len(artifacts))
    for k, v in by_zone.items():
        print("    %s：%d 件" % (zh.get(k, k), v))
    if warnings:
        print("\n⚠ 有 %d 個提醒，請檢查：" % len(warnings))
        for w in warnings:
            print("    - " + w)
    else:
        print("    圖片與 PDF 全部對應成功，沒有問題。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
