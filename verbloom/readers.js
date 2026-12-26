// Local document import. Never run macros, embedded HTML, or links in a document.
const badDoc=()=>{throw Error('This file is encrypted, damaged or unsupported. Save as DOCX or paste the text.')}
function decode(bytes,charset='utf-8'){
 if(bytes[0]===255&&bytes[1]===254)charset='utf-16le'
 if(bytes[0]===254&&bytes[1]===255)charset='utf-16be'
 return new TextDecoder(charset).decode(bytes)
}
const limit=12*1024*1024
async function xmlDocument(data,ext){
 const a=new DataView(data.buffer,data.byteOffset,data.length)
 const u16=i=>a.getUint16(i,true), u32=i=>a.getUint32(i,true)
 let e=data.length-22
 while(e>=Math.max(0,data.length-65557)&&u32(e)!==0x06054b50)e--
 if(e<0||u32(e)!==0x06054b50||u16(e+10)>4096)badDoc()
 let p=u32(e+16),total=0,parts=[]
 for(let j=0;j<u16(e+10);j++){
  if(u32(p)!==0x02014b50)badDoc()
  const len=u16(p+28),name=decode(data.subarray(p+46,p+46+len))
  if(ext==='odt'?name==='content.xml':/^word\/(document|header\d+|footer\d+)\.xml$/.test(name)){
   const method=u16(p+10),expected=u32(p+24),off=u32(p+42)
   if(u32(off)!==0x04034b50||u16(p+8)&1||expected>limit||parts.length>30)badDoc()
   const start=off+30+u16(off+26)+u16(off+28)
   const chunk=data.subarray(start,start+u32(p+20))
   if(method!==8&&method!==0)badDoc()
   let stream=new Blob([chunk]).stream()
   if(method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'))
   const reader=stream.getReader(),arr=[]
   for(;;){
    const {value,done}=await reader.read()
    if(done)break
    total+=value.length
    if(total>limit){await reader.cancel();badDoc()}
    arr.push(value)
   }
   const xml=await new Blob(arr).text()
   if(/<!DOCTYPE|<!ENTITY/i.test(xml))badDoc()
   const doc=new DOMParser().parseFromString(xml,'application/xml')
   if(doc.querySelector('parsererror'))badDoc()
   const text=[]
   for(const el of doc.getElementsByTagName('*')){
    if(ext==='odt'?(el.localName==='p'||el.localName==='h'):el.localName==='p'){
     const out=[]
     for(const child of el.getElementsByTagName('*')){
      if(child.localName==='t')out.push(child.textContent)
      if(['tab','br','cr','line-break','s'].includes(child.localName))out.push(' ')
     }
     const line=ext==='odt'?el.textContent:out.join('')
     if(line.trim())text.push(line.trim())
    }
   }
   parts.push({order:name.includes('header')?0:name.includes('footer')?2:1,text:text.join('\n')})
  }
  p+=46+len+u16(p+30)+u16(p+32)
 }
 if(!parts.length)badDoc()
 return parts.sort((a,b)=>a.order-b.order).map(p=>p.text).join('\n')
}
// Read the WordDocument stream, then resolve the character-piece table in the selected table stream.
function binaryWord(bytes){
 const view=b=>new DataView(b.buffer,b.byteOffset,b.length),head=view(bytes)
 const u32=(v,p)=>v.getUint32(p,true),u16=(v,p)=>v.getUint16(p,true)
 if(u32(head,0)!==0xe011cfd0||u32(head,4)!==0xe11ab1a1)badDoc()
 let size=2**u16(head,30),small=2**u16(head,32)
 if(![512,4096].includes(size)||small!==64)badDoc()
 const sector=i=>{let p=(i+1)*size;if(p+size>bytes.length)badDoc();return bytes.subarray(p,p+size)}
 const ints=b=>{const v=view(b);return Array.from({length:b.length/4},(_,i)=>u32(v,i*4))}
 const ids=ints(bytes.subarray(76,512))
 let ix=u32(head,68),seen=new Set()
 while(ix<0xfffffffa){
  if(seen.has(ix)||seen.size>40)badDoc()
  seen.add(ix)
  let next=ints(sector(ix));ix=next.pop();ids.push(...next)
 }
 const fat=[]
 for(const id of ids.slice(0,u32(head,44))){if(fat.length>bytes.length/size+size)badDoc();fat.push(...ints(sector(id)))}
 function chain(i,cap=bytes.length,index=fat,get=sector){
  if(cap>bytes.length)badDoc()
  let out=[],len=0,visited=new Set()
  while(i<0xfffffffa&&len<cap){
   if(visited.has(i)||i>=index.length)badDoc()
   visited.add(i);const b=get(i)
   if(!b.length)badDoc()
   out.push(b);len+=b.length;i=index[i]
  }
  const buf=new Uint8Array(len)
  let at=0
  for(const b of out){buf.set(b,at);at+=b.length}
  return buf.subarray(0,cap)
 }
 const dir=chain(u32(head,48)),entries=new Map()
 for(let i=0;i<=dir.length-128;i+=128){
  const v=view(dir.subarray(i,i+128)),n=u16(v,64)
  if(!n||n>64)continue
  entries.set(decode(dir.subarray(i,i+n-2),'utf-16le'),{id:u32(v,116),len:u32(v,120)})
 }
 let mini,miniFat
 function read(name){
  const entry=entries.get(name);if(!entry)badDoc()
  if(entry.len>=4096)return chain(entry.id,entry.len)
  const root=entries.get('Root Entry')
  mini??=chain(root.id,root.len)
  miniFat??=ints(chain(u32(head,60)))
  return chain(entry.id,entry.len,miniFat,i=>mini.subarray(i*small,(i+1)*small))
 }
 const doc=read('WordDocument'),d=view(doc),flags=u16(d,10)
 if(flags&0x8100||u16(d,0)!==0xa5ec)badDoc()
 const tab=read(flags&512?'1Table':'0Table'),v=view(tab)
 let i=u32(d,418),bound=i+u32(d,422)
 if(bound>tab.length)badDoc()
 while(i<bound&&tab[i]===1)i+=3+u16(v,i+1)
 if(tab[i]!==2)badDoc()
 const count=(u32(v,i+1)-4)/12
 if(!Number.isInteger(count)||count<1||count>50000)badDoc()
 i+=5
 const bodyLen=u32(d,76)
 let pieces=[],sum=0
 for(let j=0;j<count;j++){
  const cp=u32(v,i+4*j),len=Math.min(bodyLen,u32(v,i+4*j+4))-cp
  if(cp>=bodyLen)break
  const raw=u32(v,i+4*(count+1)+8*j+2),compressed=!!(raw&0x40000000)
  const start=(raw&0x3fffffff)/(compressed?2:1),end=start+len*(compressed?1:2)
  if(len<0||end>doc.length||(sum+=len)>limit)badDoc()
  pieces.push(decode(doc.subarray(start,end),compressed?'windows-1252':'utf-16le'))
 }
 return pieces.join('').replace(/\x13[^\x14\x15]*\x14/g,'').replace(/[\x07\x0b\x0c\r]/g,'\n').replace(/[\x00-\x08\x0e-\x1f]/g,'')
}
function readRTF(data){
 const src=decode(data,'windows-1252')
 if(!src.startsWith('{\\rtf'))badDoc()
 let s={skip:false,uc:1},stack=[],out=[],ignore=0
 const re=/\\([a-z]+)(-?\d+)? ?|\\'([0-9a-f]{2})|\\(.)|([{}])|([^{}\r\n\\]+)/gi
 let m
 while((m=re.exec(src))){
  const [,key,num,hex,sym,group,plain]=m
  if(group==='{'){if(stack.length>500)badDoc();stack.push(s);s={...s};continue}
  if(group==='}'){if(!stack.length)badDoc();s=stack.pop();continue}
  if(key==='bin'){if(+num<0||!num)badDoc();re.lastIndex+=+num;continue}
  if(sym==='*'||/^(fonttbl|colortbl|stylesheet|info|pict|object|fldinst|listtable|listoverridetable|generator|datastore|themedata|xmlnstbl|shp|nonshppict)$/.test(key)){s.skip=true;continue}
  if(s.skip)continue
  if(key==='uc'){s.uc=Math.max(0,Math.min(10,+num));continue}
  if(key==='u'){out.push(String.fromCharCode(Number(num)&65535));ignore=s.uc;continue}
  let str=plain||''
  if(hex)str=decode(Uint8Array.of(parseInt(hex,16)),'windows-1252')
  else if(sym)str=sym==='~'?' ':sym
  else if(key)str=({par:'\n',line:'\n',row:'\n',cell:' ',tab:' ',emdash:'—',endash:'–',bullet:'•',rquote:'’',lquote:'‘'})[key]||''
  if(typeof str!=='string')continue
  if(ignore){let cut=Math.min(str.length,ignore);str=str.slice(cut);ignore-=cut}
  if(str)out.push(str)
 }
 return out.join('')
}
async function importText(f){
 const ext=f.name.toLowerCase().split('.').pop(),data=new Uint8Array(await f.arrayBuffer())
 if(!data.length)throw Error('This file is empty. Choose a different file or paste the text.')
 if(['docx','docm','odt'].includes(ext)||(ext==='doc'&&data[0]===80&&data[1]===75))return xmlDocument(data,ext)
 if(ext==='rtf'||(ext==='doc'&&decode(data.slice(0,5))==='{\\rtf'))return readRTF(data)
 if(ext==='doc')return binaryWord(data)
 if(['md','txt'].includes(ext)){
  let str=decode(data)
  if(str.includes('\uFFFD'))str=decode(data,'windows-1252')
  if(str.includes('\0'))badDoc()
  return str
 }
 throw Error('Try DOCX, DOC, PDF, ODT, RTF, TXT or Markdown, or paste the text.')
}
