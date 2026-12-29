import glob
s=open('index.html').read().replace('<link rel="stylesheet" href="./style.css">','<style>'+open('style.css').read()+'</style>')
js=open(glob.glob('dist/assets/*.js')[0]).read()
open('../index.html','w').write(s.replace('<script type="module" src="./main.jsx"></script>','<script type="module">'+js.replace('</script','<\\/script')+'</script>'))
