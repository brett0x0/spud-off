import { readdir,readFile,writeFile } from 'node:fs/promises'
const {packages}=JSON.parse(await readFile('package-lock.json','utf8'))
let notes='Spud Off! — third-party notices\n'
for(const [dir,data] of Object.entries(packages)){
 if(!dir || data.dev || /(@types|@webgpu)\//.test(dir))continue
 const name=dir.replace('node_modules/','')
 const source=(await readdir(dir)).find(f=>/^(licen[cs]e|ofl)(\.\w+)?$/i.test(f))
 notes+='\n'+name+' '+data.version+' ('+data.license+')\n'+'='.repeat(56)+'\n'
 notes+=source?await readFile(dir+'/'+source,'utf8'):'https://www.npmjs.com/package/'+name
 notes+='\n'
}
await writeFile('public/NOTICE.txt',notes)
