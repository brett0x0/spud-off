import { build } from 'vite'
import { readFile, writeFile, readdir } from 'node:fs/promises'
import { extname, resolve } from 'node:path'

const assets={}
const mime={'.png':'image/png','.webp':'image/webp','.mp3':'audio/mpeg'}
for (const dir of ['art','cast','audio']) {
 for(const name of await readdir('public/'+dir)){
  const path=dir+'/'+name
  assets['./'+path]='data:'+mime[extname(name)]+';base64,'+(await readFile('public/'+path)).toString('base64')
 }
}
const bundle=await build({configFile:false,base:'./',logLevel:'error',build:{
 write:false,assetsInlineLimit:100000, target:'es2022',
 rolldownOptions:{output:{codeSplitting:false}}
}})
const files=bundle.output
const js=files.find(e=>e.type==='chunk'&&e.isEntry).code
const inline=s=>s.replace(/<\/script/gi,'<\\/script')
const css=files.find(e=>e.fileName.endsWith('.css')).source.toString()
 .replaceAll(/(\.\.\/|\.\/|\/)art\/(street|cover)\.webp/g,(_,dir,key)=>assets['./art/'+key+'.webp'])
const html=(await readFile('index.html','utf8'))
 .replaceAll(/<link [^>]+>/g,'')
 .replace('</head>',()=>'<style>'+css+'</style></head>')
 .replace(/<script type="module".*?<\/script>/,()=>'<script>window.spudAssets='+JSON.stringify(assets)+'</script><script type="module">'+inline(js)+'</script>')
const notice=await readFile('public/NOTICE.txt','utf8')
const target=resolve(process.argv[2]||'Spud-Off.html')
await writeFile(target,html+'\n<!--\n'+notice.replaceAll('-->','-- >')+'\n-->')
console.log('Saved standalone game to',target)
