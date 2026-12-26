const fs = require('node:fs')
const path = require('node:path')
const sharp = require('sharp')
const target = 'site'
async function build(){
 fs.mkdirSync(path.join(target,'vendor'),{recursive:true})
 for(const f of ['index.html','app.js','style.css','wing.svg','catalog.js','engine.js','coach.js','story.js','readers.js']){
  fs.copyFileSync(f,path.join(target,f))
 }
 for(const f of ['legacy/build/pdf.min.mjs','legacy/build/pdf.worker.min.mjs','LICENSE']){
  fs.copyFileSync(path.join('node_modules/pdfjs-dist',f),path.join(target,'vendor',path.basename(f)))
 }
 for(const [packageName,file,name] of [
  ['@fontsource-variable/manrope','manrope-latin-wght-normal.woff2','sans'],
  ['@fontsource/instrument-serif','instrument-serif-latin-400-italic.woff2','italic']
 ]){
  const src=path.join('node_modules',packageName)
  fs.copyFileSync(path.join(src,'files',file),path.join(target,name+'.woff2'))
  fs.copyFileSync(path.join(src,'LICENSE'),path.join(target,'vendor',name+'-license.txt'))
 }
 await sharp('flight.png').webp({quality:91}).toFile(path.join(target,'flight.webp'))
}
build().catch(e=>{console.error(e.message);process.exitCode=1})
