"""生成自托管字体子集（Xiaolai、Noto Serif SC 与 Instrument Serif）。

用法（在 christmas-app 目录或任意目录执行均可）：
    python scripts/subset-fonts.py
    python scripts/subset-fonts.py --refresh   # 强制重新下载源字体

依赖：pip install fonttools brotli
原理：从 index.html、src/**/*.{ts,tsx}、src/data/*.json 提取全部实际字符，
再补充 ASCII 可打印字符与常用中文标点/界面反馈汉字，用 fontTools 裁剪为 woff2。
"""
from __future__ import annotations

import argparse
import json
import re
import tempfile
import urllib.request
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

APP_ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = APP_ROOT / 'public' / 'fonts'

FONTS = [
    ('Xiaolai', 'xiaolai.woff2'),
    ('Noto+Serif+SC:wght@400', 'noto-serif-sc-400.woff2'),
    ('Noto+Serif+SC:wght@600', 'noto-serif-sc-600.woff2'),
    ('Instrument+Serif', 'instrument-serif-400.woff2'),
]

# 常用界面反馈汉字与中文标点（自由输入回退之外的提示文字预留）
EXTRA_TEXT = (
    '开启关闭确认取消提交发送错误失败成功加载中请稍候重试返回继续完成下一步上一步'
    '保存编辑删除搜索输入密码口令验证通过不正确超时网络断开连接静音开启播放暂停停止'
    '正在连接录音权限麦克风扬声器音量调节已经提示信息清空重置新建选择确定'
    '0123456789'
    '，。！？；：、“”‘’（）【】《》〈〉〔〕—…～％＋－×÷¥＄＃＠＆＊℃'
    '·•…‥°±→←↑↓✓✕'
)

ASCII_PRINTABLE = ''.join(chr(code) for code in range(0x20, 0x7F))


def collect_source_text() -> str:
    chunks: list[str] = [ASCII_PRINTABLE, EXTRA_TEXT]
    html_file = APP_ROOT / 'index.html'
    if html_file.exists():
        chunks.append(html_file.read_text(encoding='utf-8'))
    for pattern in ('src/**/*.ts', 'src/**/*.tsx', 'src/data/*.json'):
        for file in APP_ROOT.glob(pattern):
            chunks.append(file.read_text(encoding='utf-8'))
    manifest = APP_ROOT / 'public' / 'manifest.json'
    if manifest.exists():
        chunks.append(manifest.read_text(encoding='utf-8'))
    return ''.join(chunks)


def fetch_ttf_url(css_query: str) -> str:
    if css_query == 'Xiaolai':
        return 'https://github.com/lxgw/kose-font/releases/download/v3.126/Xiaolai-Regular.ttf'
    url = f'https://fonts.googleapis.com/css2?family={css_query}&display=swap'
    css = urllib.request.urlopen(url, timeout=60).read().decode('utf-8')
    match = re.search(r'url\((https://[^)]+\.ttf)\)', css)
    if not match:
        raise RuntimeError(f'未能从 Google Fonts 获取 TTF 直链: {css_query}\n{css[:300]}')
    return match.group(1)


def download_source(css_query: str, cache_dir: Path, refresh: bool) -> Path:
    cache_dir.mkdir(parents=True, exist_ok=True)
    dest = cache_dir / f'{css_query.replace("+", "_").replace(":", "_").replace("@", "_")}.ttf'
    if dest.exists() and dest.stat().st_size > 0 and not refresh:
        return dest
    url = fetch_ttf_url(css_query)
    print(f'下载源字体: {url}')
    data = urllib.request.urlopen(url, timeout=120).read()
    dest.write_bytes(data)
    return dest


def build_subset(source_path: Path, out_path: Path, text: str) -> None:
    unicodes = sorted({ord(ch) for ch in text if ord(ch) >= 0x20 and ch not in '\x7f'})
    font = TTFont(str(source_path), recalcBBoxes=False, recalcTimestamp=False)
    options = subset.Options()
    options.hinting = False
    options.layout_features = ['kern', 'liga']
    options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]  # 保留版权与许可证字段
    options.notdef_outline = True
    options.recommended_glyphs = True
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes=unicodes)
    subsetter.subset(font)
    font.flavor = 'woff2'
    out_path.parent.mkdir(parents=True, exist_ok=True)
    font.save(str(out_path))


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--refresh', action='store_true', help='忽略缓存重新下载源字体')
    args = parser.parse_args()

    text = collect_source_text()
    unique_chars = sorted({ch for ch in text if ord(ch) >= 0x20})
    print(f'提取字符总数（含补充标点与反馈字）：{len(unique_chars)} 个')
    cache_dir = Path(tempfile.gettempdir()) / 'christmas-font-subset-cache'

    for css_query, filename in FONTS:
        source = download_source(css_query, cache_dir, args.refresh)
        out_path = OUT_DIR / filename
        build_subset(source, out_path, text)
        if css_query != 'Instrument+Serif':
            with TTFont(out_path) as font:
                cmap = font.getBestCmap()
                missing = sorted({c for c in text if '\u4e00' <= c <= '\u9fff' and ord(c) not in cmap})
                if missing:
                    raise ValueError(f"{filename} 缺少汉字：{''.join(missing)}")
        kb = out_path.stat().st_size / 1024
        print(f'已生成 {out_path.relative_to(APP_ROOT)}：{kb:.1f} KB')


if __name__ == '__main__':
    main()
