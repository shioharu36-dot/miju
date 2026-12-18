#!/usr/bin/env python3
"""src/ の部品を1つの index.html にまとめる。使い方: python3 build.py  (構文チェックも行う)
- src/template.html : HTMLの骨組み(@@CSS@@ と @@JS@@ の位置に差し込む)
- src/style.css     : 見た目
- src/js/NN_*.js    : ゲームのプログラム。番号順に連結する(順番は元のまま。入れ替えない)
- src/data/*/NN_*.js: 数値の表(調整・追加はここだけ)。01_values.js のすぐ後に、フォルダ順・番号順で連結する
"""
import glob, os, subprocess, sys, tempfile
here = os.path.dirname(os.path.abspath(__file__))
rd = lambda p: open(p, encoding='utf-8').read().rstrip('\n')
tpl = rd(f'{here}/src/template.html')
css = rd(f'{here}/src/style.css')
code_files = sorted(glob.glob(f'{here}/src/js/*.js'))
data_files = sorted(glob.glob(f'{here}/src/data/*/*.js'))
k = [os.path.basename(f) for f in code_files].index('01_values.js') + 1   # 表は、V()を定義した01_valuesの直後に置く(表はV()だけに依存する)
files = code_files[:k] + data_files + code_files[k:]
js = '\n'.join(rd(f) for f in files)
out = tpl.replace('@@CSS@@', css).replace('@@JS@@', js)
out += '\n'
open(f'{here}/index.html', 'w', encoding='utf-8').write(out)
print(f'index.html を作成 ({len(out.encode())} bytes, コード{len(code_files)}個+表{len(data_files)}個)')
with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as t:
    t.write(js)
r = subprocess.run(['node', '--check', t.name], capture_output=True, text=True)
os.unlink(t.name)
print('構文チェック: OK' if r.returncode == 0 else '構文エラー:\n' + r.stderr)
if r.returncode == 0:   # 表のIDの書き間違いを調べる(警告だけ。index.htmlは作る)
    c = subprocess.run(['node', f'{here}/check_data.js', f'{here}/index.html'], capture_output=True, text=True)
    print(c.stdout.rstrip() or c.stderr.rstrip())
sys.exit(r.returncode)
