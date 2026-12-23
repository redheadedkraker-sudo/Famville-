# Builds famlife/index.html, one file with everything inside. Needs: npm i firebase esbuild @fontsource/lilita-one @fontsource-variable/nunito
import base64, os, subprocess
os.chdir(os.path.dirname(os.path.abspath(__file__)))
NM = os.environ.get('NM', '../node_modules')
subprocess.run([NM + '/.bin/esbuild', 'src/game.js', '--bundle', '--minify', '--format=iife', '--target=es2020', '--outfile=/tmp/fl.js', '--log-level=warning'], check=True, env={**os.environ, 'NODE_PATH': NM})
b = lambda p: base64.b64encode(open(NM + p, 'rb').read()).decode()
h = open('src/page.html').read().replace('__LIL__', b('/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2')).replace('__NUN__', b('/@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2')).replace('__JS__', open('/tmp/fl.js').read().replace('</script', '<\\/script'))
open('index.html', 'w').write(h); print(len(h) // 1024, 'KB')
