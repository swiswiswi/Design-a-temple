#!/bin/bash
# 一鍵更新：雙擊此檔即可，把「文物資料填寫表.csv」的內容套用到網站
cd "$(dirname "$0")"

echo "==================================="
echo "   文物網站 · 一鍵更新"
echo "==================================="
echo ""

# 找得到 python3 就用它
if command -v python3 >/dev/null 2>&1; then
  python3 generate.py
else
  echo "✗ 這台電腦還沒有安裝 Python3，無法自動更新。"
  echo ""
  echo "  解決方式（擇一）："
  echo "  1. 把要修改的內容告訴網站維護者，請對方更新。"
  echo "  2. 在「終端機」執行： xcode-select --install  安裝後再試一次。"
fi

echo ""
echo "-----------------------------------"
echo "完成後，回到瀏覽器按 Command + Shift + R 重新整理即可看到更新。"
echo "可以關閉這個視窗了。"
echo ""
read -n 1 -s -r -p "按任意鍵關閉…"
