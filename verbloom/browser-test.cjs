// Linux CI smoke tests use only fictional data on the local build.
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const chromium=require('@sparticuz/chromium')
const puppeteer=require('puppeteer-core')
const http=require('node:http')
const types={html:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',svg:'image/svg+xml',webp:'image/webp',woff2:'font/woff2'}
const server=http.createServer((req,res)=>{
 const url=req.url==='/'?'index.html':req.url.slice(1)
 if(!/^(vendor\/)?[a-zA-Z0-9_.-]+$/.test(url)||url.includes('..'))return res.writeHead(404).end()
 fs.readFile(path.join('site',url),(err,data)=>{
  if(err)return res.writeHead(404).end()
  res.writeHead(200,{'Content-Type':types[url.split('.').pop()]||'text/plain'})
  res.end(data)
 })
})
async function check(){
 const browser=await puppeteer.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:true})
 try{
 const page=await browser.newPage()
 const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'draftwing-test-'))
 const {Document,Packer,Paragraph}=require('docx')
 page.setDefaultTimeout(4600)
 const errors=[]
 page.on('console',msg=>{if(['error','warning'].includes(msg.type()))console.log('Preview issue',msg.text().slice(0,300))})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(url))errors.push('unexpected network request')})
 const url='http://127.0.0.1:'+server.address().port+'/'
 const click=s=>page.click(s)
 const read=s=>page.$eval(s,e=>e.innerText)
 const draft='Built a Python app for the school library. Tested the search page with 12 students.'
 for(const width of [1440,1100,768,390,320]){
  await page.setViewport({width,height:900})
  await page.goto(url,{waitUntil:'load'})
  const layout=await page.evaluate(async()=>{
   await document.fonts.ready
   const heading=document.querySelector('.intro h1')
   const elem=s=>document.querySelector(s).getBoundingClientRect()
   return {overflow:document.body.scrollWidth-innerWidth,lines:Math.round(heading.getBoundingClientRect().height/parseFloat(getComputedStyle(heading).lineHeight)),ctaGap:Math.abs(elem('.heroActions button').top-elem('#example').top),header:elem('header').height,hero:elem('#stage').height,artwork:performance.getEntriesByType('resource').some(e=>e.name.endsWith('flight.webp')),fonts: [...document.fonts].map(f=>f.status)}
  })
  console.log('Layout',width,JSON.stringify(layout))
  assert.equal(layout.overflow,0)
  assert.equal(layout.lines,2)
  assert.equal(layout.ctaGap,0)
  assert.ok(layout.artwork)
  assert.ok(layout.fonts.every(s=>s==='loaded'))
  if(process.env.PREVIEW_CAPTURE==='1'&&[1440,390].includes(width)){
   await page.evaluate(()=>document.getAnimations().filter(a=>a.animationName==='enter').forEach(a=>a.finish()))
   const jpg=await page.screenshot({type:'jpeg',quality:75})
   fs.writeFileSync('site/layout-'+width+'.txt',Buffer.from(jpg).toString('base64'))
  }
  if(![1440,390].includes(width))continue
  await click('#motion')
  if(process.env.PREVIEW_CAPTURE==='1'&&width===1440){
   const sharp=require('sharp')
   const jpg=await page.screenshot({type:'jpeg',quality:80,fullPage:true})
   fs.writeFileSync('site/sections.txt',(await sharp(jpg).resize({width:820}).jpeg({quality:75}).toBuffer()).toString('base64'))
  }
  await click('#example')
  assert.equal(await read('#score'),'67%')
  if(process.env.PREVIEW_CAPTURE==='1'&&width===1440){
   const sharp=require('sharp')
   const jpg=await page.screenshot({type:'jpeg',quality:80,fullPage:true})
   fs.writeFileSync('site/report.txt',(await sharp(jpg).resize({width:900}).jpeg({quality:75}).toBuffer()).toString('base64'))
  }
  await click('#suggest button:nth-child(3)')
  assert.match(await read('#messages'),/Question 1 of 3/)
  await click('#back')
  await click('#switch')
  await page.type('#cv',draft,{delay:0})
  await page.select('#focusArea','1')
  await click('#run')
  assert.equal(await read('#score'),'67%')
  await click('#found button')
  assert.match(await read('#excerpt'),/Python/)
  await click('#suggest button:nth-child(4)')
  assert.match(await read('#messages'),/statement/)
  assert.equal(await page.evaluate(()=>document.body.scrollWidth-innerWidth),0)
  await click('#revise')
  await click('[data-track="1"]')
  await click('#run')
  assert.match(await read('#kind'),/Scholarship/i)
  await click('#back')
  await click('[data-track="2"]')
  await click('#customize')
  await page.type('#job','Python SQL library')
  await click('#run')
  assert.equal(await read('#score'),'67%')
  await click('#suggest button:nth-child(4)')
  assert.match(await read('#messages'),/hiring manager/)
  await click('#back')
  await click('#next')
  assert.equal(await read('#counter'),'2 / 36')
  await click('#caseReport')
  await click('#revise')
  assert.equal(await page.$eval('#cv',e=>e.value),draft)
  await click('#yearly')
  assert.equal(await read('#amount'),'₹899')
  await click('#monthly')
  assert.equal(await read('#amount'),'₹99')
  await click('#run')
  await click('#startover')
  assert.equal(await page.$eval('#cv',e=>e.value),'')
  assert.equal(await page.$eval('#job',e=>e.value),'')
  const input=await page.$('#file')
  fs.writeFileSync(path.join(tmp,'resume.txt'),draft)
  const formats=['txt']
  if(width===1440){
   const doc=new Document({sections:[{children:[new Paragraph(draft)]}]})
   fs.writeFileSync(path.join(tmp,'resume.docx'),await Packer.toBuffer(doc))
   const fixture=await browser.newPage()
   await fixture.setContent('<p>'+draft+'</p>')
   await fixture.pdf({path:path.join(tmp,'resume.pdf')})
   await fixture.close()

   fs.writeFileSync(path.join(tmp,'resume.rtf'),'{\\rtf1\\ansi '+draft+'}')
   fs.writeFileSync(path.join(tmp,'resume.md'),'## Example\n'+draft)
   formats.push('docx','pdf','md','rtf')
  }
  for(const ext of formats){
   await input.uploadFile(path.join(tmp,'resume.'+ext))
   await page.waitForFunction(()=>document.querySelector('#cv').value.includes('Python')||document.querySelector('#msg.error'),{timeout:10000})
   assert.match(await page.$eval('#cv',e=>e.value),/Python/,ext+' '+await read('#msg'))
   await click('#clearCV')
   console.log('Read '+ext+' file')
  }
  fs.writeFileSync(path.join(tmp,'bad.docx'),'bad data')
  await input.uploadFile(path.join(tmp,'bad.docx'))
  await page.waitForSelector('#msg.error')
  assert.equal(await page.$eval('#cv',e=>e.value),'')
  await click('[data-info="privacy"]')
  assert.ok(await page.$eval('#info',e=>e.open))
  await click('#closeInfo')
  assert.deepEqual(errors,[])
 }
 console.log('Desktop and phone checks passed')
 } finally {await browser.close()}
}
server.listen(0,'127.0.0.1',()=>check().catch(e=>{console.error(e.stack);process.exitCode=1}).finally(()=>server.close()))
