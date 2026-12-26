'use strict'
const all=JSON.parse(document.getElementById('source').textContent)
const by=id=>document.getElementById(id)
const form=by('settings'),frame=document.querySelector('iframe')
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
const plain=f=>new TextDecoder().decode(decode(all[f]))
const base=plain('index.html')
const defaults=JSON.parse(base.match(/<script id="siteOptions" type="application\/json">(.+?)<\/script>/)[1])
let photo='',mobile=innerWidth<760,timer=0
const encoding=new TextEncoder()
const say=t=>by('notice').textContent=t
const clean=raw=>{
 const out={}
 for(const [key,def] of Object.entries(defaults)){
  const val=raw[key]
  if(key==='photo'){
   if(val&&(!/^data:image\/(?:png|jpeg|webp);base64,[a-zA-Z0-9+/]+=*$/.test(val)||val.length>280000))throw Error('Choose a smaller PNG, WebP or JPEG photo.')
  }else if(typeof def==='string'){
   const field=form.elements[key]
   if(typeof val!=='string'||val.length>field.maxLength||(field.required&&!val.trim()))throw Error('Please fill in '+field.parentElement.firstChild.textContent.toLowerCase()+'.')
   if(field.type==='url'&&val){
    let parsed
    try{parsed=new URL(val)}catch{}
    if(!parsed||parsed.protocol!=='https:'||parsed.username||parsed.password)throw Error('Public links must start with https:// and contain no credentials.')
   }
  }else if(typeof def==='number'){
   const field=form.elements[key]
   if(!Number.isInteger(val)||val<+field.min||val>+field.max)throw Error('Use a positive whole number within the price range.')
  }else if(typeof def!==typeof val)throw Error('Choose a valid Draftwing settings file.')
  out[key]=typeof val==='string'?val.trim():val
 }
 return out
}
function values(){
 let o={photo}
 for(const [key,def] of Object.entries(defaults)){
  if(key==='photo')continue
  const f=form.elements[key]
  o[key]=typeof def==='boolean'?f.checked:typeof def==='number'?f.valueAsNumber:f.value
 }
 return clean(o)
}
function populate(input){
 const opts=clean(input)
 for(const [key,val] of Object.entries(opts)){
  if(key==='photo'){photo=val;by('photo').value='';continue}
  if(typeof val==='boolean')form.elements[key].checked=val
  else form.elements[key].value=val
 }
 render()
}
function setHTML(opts){
 return base.replace(/(<script id="siteOptions" type="application\/json">)(.+?)(<\/script>)/,(_,a,b,c)=>a+JSON.stringify(opts).replaceAll('<','\\u003c')+c)
}
function updateScreen(){
 const box=by('viewport'),width=mobile?Math.min(390,box.clientWidth):Math.max(1240,box.clientWidth)
 const scale=Math.min(1,box.clientWidth/width)
 frame.style.width=width+'px';frame.style.height=Math.ceil(box.clientHeight/scale)+'px'
 frame.style.transform='scale('+scale+')'
 by('narrow').setAttribute('aria-pressed',String(mobile))
 by('wide').setAttribute('aria-pressed',String(!mobile))
}
function render(){
 try{
  const html=setHTML(values())
  frame.srcdoc=html.replace(/<link rel="preload".*?>/g,'')
   .replace('href="wing.svg"',()=> 'href="data:image/svg+xml;base64,'+all['wing.svg']+'"')
   .replace('href="style.css"',()=> 'href="data:text/css;base64,'+all['@css']+'"')
   .replace(/<script src="(.*?)"><\/script>/g,(_,name)=>'<script src="data:text/javascript;base64,'+(name==='app.js'?all['@app']:all[name])+'"><\/script>')
   .replace('href="vendor/LICENSE"',()=> 'href="data:text/plain;base64,'+all['vendor/LICENSE']+'"')
  updateScreen()
  say('Changes appear only here. Save your edits before closing this tab.')
 }catch(e){say(e.message)}
}
function download(name,data){
 const url=URL.createObjectURL(data),a=document.createElement('a')
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),20000)
}
function archive(html){
 // Store ZIP records uncompressed. All paths come from the built-in manifest.
 const chunks=[],central=[]
 let offset=0,total=0
 const table=Uint32Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0);return n>>>0})
 const crc=b=>{let x=0xffffffff;for(const n of b)x=table[(n^x)&255]^(x>>>8);return (~x)>>>0}
 const now=new Date(),date=(now.getFullYear()-1980)*512+(now.getMonth()+1)*32+now.getDate()
 const time=now.getHours()*2048+now.getMinutes()*32+(now.getSeconds()>>1)
 for(const [key,s] of Object.entries(all)){
  if(key.startsWith('@'))continue
  const name=encoding.encode(key)
  const content=key==='index.html'?encoding.encode(html):decode(s)
  const head=new Uint8Array(30+name.length),cent=new Uint8Array(46+name.length)
  const h=new DataView(head.buffer),c=new DataView(cent.buffer)
  h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,2048,true)
  h.setUint16(10,time,true);h.setUint16(12,date,true);h.setUint32(14,crc(content),true)
  h.setUint32(18,content.length,true);h.setUint32(22,content.length,true)
  h.setUint16(26,name.length,true);head.set(name,30)
  c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true)
  cent.set(head.slice(4,30),6);c.setUint32(42,offset,true);cent.set(name,46)
  chunks.push(head,content);central.push(cent);offset+=head.length+content.length;total+=cent.length
 }
 const end=new Uint8Array(22),e=new DataView(end.buffer)
 e.setUint32(0,0x06054b50,true);e.setUint16(8,central.length,true);e.setUint16(10,central.length,true)
 e.setUint32(12,total,true);e.setUint32(16,offset,true)
 return new Blob([...chunks,...central,end],{type:'application/zip'})
}
by('save').onclick=()=>{try{
 download('Draftwing-edits.json',new Blob([JSON.stringify(values(),null,2)],{type:'application/json'}))
 say('Settings file prepared. Keep it with this editor to resume later.')
}catch(e){say(e.message)}}
by('zip').onclick=()=>{try{
 download('Draftwing-Hostinger.zip',archive(setHTML(values())))
 say('ZIP prepared. The editor and any resume text in the preview are excluded.')
}catch(e){say(e.message)}}
by('load').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 try{if(f.size>350000)throw Error('This file is too large for a settings file.');populate(JSON.parse(await f.text()));say('Edits loaded.')}catch{say('Choose a valid Draftwing edits JSON file.')}
 finally{e.target.value=''}
}
by('photo').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 try{
  if(f.size>6000000||!['image/png','image/jpeg','image/webp'].includes(f.type))throw Error()
  const pic=await createImageBitmap(f)
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=256
  const d=Math.min(pic.width,pic.height)
  sheet.getContext('2d').drawImage(pic,(pic.width-d)/2,(pic.height-d)/2,d,d,0,0,256,256)
  pic.close()
  photo=sheet.toDataURL('image/webp',.9)
  render()
 }catch{say('Choose a PNG, WebP or JPEG under 6 MB.')}
}
by('clearPhoto').onclick=()=>{photo='';by('photo').value='';render()}
by('reset').onclick=()=>{if(confirm('Reset this preview? Downloaded settings files will be unchanged.'))populate(defaults)}
form.onsubmit=e=>e.preventDefault()
form.oninput=e=>{if(e.target.type!=='file'){clearTimeout(timer);timer=setTimeout(render,340)}}
by('narrow').onclick=()=>{mobile=true;updateScreen()}
by('wide').onclick=()=>{mobile=false;updateScreen()}
const expand=()=>{by('expand').textContent=document.body.classList.toggle('large')?'Back to editor':'Full screen';updateScreen()}
by('expand').onclick=expand;by('large').onclick=expand
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('large'))expand()})
new ResizeObserver(updateScreen).observe(by('viewport'))
populate(defaults)
