#!/usr/bin/env bash
# 重新生成 src/assets/fonts/ 下的静态 woff2 子集（由 Astro Fonts API 引用）。
#
# 为什么不用 variable font：站点只用到 Open Sans 400/600/700 和 Playfair 400/600，
# 一个 variable 文件要把 300-800 全部权重和 hinting 都打包，Open Sans 43KB /
# Playfair 38.5KB；按权重静态实例化 + 去 hinting 后每个只有 11.5KB / 18.7KB，
# 而且浏览器只下载当前页面真正用到的权重。
#
# 依赖（一次性）：
#   pip install fonttools brotlicffi      # brotlicffi 是 woff2 编解码需要的
#   # pyftsubset / fonttools 命令来自 fonttools
#
# 这不是构建步骤：产物已提交在 src/assets/fonts/，pnpm build 不会调用本脚本。
# Fonts API 的 local provider 只负责引用与输出，不裁字形（subsets 仅对远程
# provider 生效），所以只在换字重 / 升级原字体 / 改码位范围时跑一次。
#
# 用法：bash scripts/optimize-fonts.sh <原始字体目录>
#   默认取 ./fonts-src，放两个 variable 原件（fvar 完整，由脚本按字重实例化），
#   按 <family>-latin.woff2 命名：open-sans-latin / playfair-display-latin。
#   原件原在 public/fonts/，随 497dbfd 迁移删除，丢失时从历史恢复：
#     git show 497dbfd^:public/fonts/open-sans-latin.woff2 > fonts-src/open-sans-latin.woff2
#     git show 497dbfd^:public/fonts/playfair-display-latin.woff2 > fonts-src/playfair-display-latin.woff2
#   输出 open-sans-latin-<weight>.woff2 / playfair-display-latin-<weight>.woff2，
#   与已提交产物码位一致，字节差仅来自 fonttools 版本。
set -euo pipefail

SRC="${1:-./fonts-src}"
OUT="$(cd "$(dirname "$0")/.." && pwd)/src/assets/fonts"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# 站点实际使用到的字重。新增字重时同步 astro.config.mjs 里的 fonts.weights
# 与 options.variants。
OPEN_SANS_WEIGHTS=(400 600 700)
PLAYFAIR_WEIGHTS=(400 600)

# 只保留排版必需的特性，去掉 rlig/vert 之类的富文本特性（可再省 1-2KB/文件）。
FEATURES="kern,liga,calt,ccmp,mkmk,mark"

subset() { # <ttf> <out.woff2>
  pyftsubset "$1" \
    --flavor=woff2 \
    --layout-features="$FEATURES" \
    --unicodes='U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD' \
    --no-hinting \
    --output-file="$2"
}

build() { # <src.woff2> <basename> <weights...>
  local src="$1"; shift
  local base="$1"; shift
  python - "$src" "$TMP/$base.ttf" <<'PY'
import sys
from fontTools.ttLib import TTFont
f = TTFont(sys.argv[1]); f.flavor = None; f.save(sys.argv[2])
PY
  for w in "$@"; do
    python - "$TMP/$base.ttf" "$TMP/$base-$w.ttf" "$w" <<'PY'
import sys, subprocess
src, dst, w = sys.argv[1], sys.argv[2], sys.argv[3]
r = subprocess.run(['fonttools', 'varLib.instancer', src, f'wght={w}', '-o', dst], capture_output=True, text=True)
sys.exit(r.returncode)
PY
    subset "$TMP/$base-$w.ttf" "$OUT/$base-$w.woff2"
    printf '  %-40s %6d bytes\n' "$base-$w.woff2" "$(wc -c < "$OUT/$base-$w.woff2")"
  done
}

echo "Open Sans:"
build "$SRC/open-sans-latin.woff2" "open-sans-latin" "${OPEN_SANS_WEIGHTS[@]}"
echo "Playfair Display:"
build "$SRC/playfair-display-latin.woff2" "playfair-display-latin" "${PLAYFAIR_WEIGHTS[@]}"
echo "完成 → $OUT"
