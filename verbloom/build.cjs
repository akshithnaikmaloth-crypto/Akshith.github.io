const fs=require('node:fs')
const path=require('node:path')
const target='site'
fs.mkdirSync(path.join(target,'vendor'),{recursive:true})
for(const f of fs.readdirSync('.')){
 if(/\.(html|js|css|webp|png)$/.test(f))fs.copyFileSync(f,path.join(target,f))
}
for(const f of ['build/pdf.min.mjs','build/pdf.worker.min.mjs','LICENSE']){
 fs.copyFileSync(path.join('node_modules/pdfjs-dist',f),path.join(target,'vendor',path.basename(f)))
}
