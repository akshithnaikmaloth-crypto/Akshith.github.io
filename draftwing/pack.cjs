const fs=require('node:fs'),path=require('node:path'),Zip=require('jszip')
const root='release'
const pdfModule=path.dirname(require.resolve('pdfjs-dist/package.json'))
for (const name of ['pdf.min.mjs','pdf.worker.min.mjs'])
 fs.copyFileSync(path.join(pdfModule,'legacy/build',name),path.join(root,'vendor',name))
fs.copyFileSync(path.join(pdfModule,'LICENSE'),path.join(root,'vendor','LICENSE'))
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'')
const b64=p=>fs.readFileSync(p).toString('base64')
const files=fs.readdirSync(root).filter(n=>n!=='vendor').concat(fs.readdirSync(root+'/vendor').map(n=>'vendor/'+n))
const archive=new Zip(),source={}
for(const n of files){
 const bytes=fs.readFileSync(root+'/'+n)
 archive.file(n,bytes)
 source[n]=bytes.toString('base64')
}
const outputs=path.resolve('out')
fs.mkdirSync(outputs,{recursive:true})
const css=read(root+'/style.css').replaceAll('flight.webp',()=> 'data:image/webp;base64,'+source['flight.webp']).replaceAll('sans.ttf',()=> 'data:font/ttf;base64,'+source['sans.ttf']).replaceAll('italic.ttf',()=> 'data:font/ttf;base64,'+source['italic.ttf'])
const reader='let library;\nasync function pdfReader(){\n'+
"if(!library){const moduleUrl=raw=>URL.createObjectURL(new Blob([Uint8Array.from(atob(raw),c=>c.charCodeAt(0))],{type:'text/javascript'}));\n"+
"library=await import(moduleUrl('"+source['vendor/pdf.min.mjs']+"'));\n"+
"library.GlobalWorkerOptions.workerSrc=moduleUrl('"+source['vendor/pdf.worker.min.mjs']+"');}\nreturn library;\n}\n"
const app=read(root+'/app.js').replace(/async function pdfReader\(\)[\s\S]*?(?=async function readFile)/,()=>reader)
source['@app']=Buffer.from(app).toString('base64')
source['@css']=Buffer.from(css).toString('base64')
const html=read('editor.html').replace('[[SANS]]',()=>source['sans.ttf']).replace('[[MARK]]',()=>read(root+'/wing.svg')).replace('[[SOURCES]]',()=>JSON.stringify(source)).replace('[[CODE]]',()=>read('editor.js'))
fs.writeFileSync(path.join(outputs,'Draftwing-Studio.html'),html)
const standalone=read(root+'/index.html').replace(/<link rel="preload".*?>/g,'').replace('href="wing.svg"',()=> 'href="data:image/svg+xml;base64,'+source['wing.svg']+'"')
.replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
.replace('vendor/LICENSE',()=> 'data:text/plain;base64,'+source['vendor/LICENSE'])
.replace(/<script src="(.*?)"><\/script>/g,(_,src)=>'<script>'+(src==='app.js'?app:read(root+'/'+src))+'</script>')
fs.writeFileSync(path.join(outputs,'Draftwing.html'),standalone)
archive.generateAsync({type:'nodebuffer',compression:'DEFLATE',compressionOptions:{level:6}}).then(data=>{
 fs.writeFileSync(path.join(outputs,'Draftwing-Hostinger.zip'),data)
 console.log('ZIP',data.length,files.length,'files. Studio',html.length,'offline',standalone.length)
})
