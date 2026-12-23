import base64,subprocess
subprocess.run("npx esbuild src/main.js --bundle --minify --format=iife --target=es2019 --outfile=/tmp/b.js".split(),check=True)
f=base64.b64encode(open("node_modules/@fontsource/baloo-2/files/baloo-2-latin-700-normal.woff2","rb").read()).decode()
js=open("/tmp/b.js").read().replace("</script","<\\/script")
h=open("src/page.html").read().replace("__FONT__",f).replace("__JS__",js)
open("index.html","w").write(h);print(len(h))
