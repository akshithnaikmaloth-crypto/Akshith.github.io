'use strict'
const $=id=>document.getElementById(id)
let selected=0
const sample={
 cv:'Maya Chen\nJunior Data Analyst\n\nExperience\n• Responsible for creating weekly dashboards in Tableau.\n• Cleaned 8,000 records using Python and SQL.\n• Presented sales trends to three store managers.\n\nSkills\nExcel, visualization, reporting',
 job:'Junior Data Analyst\nRequired skills: SQL, Python, Tableau, Excel, data visualization and reporting.\nExperience with dashboards, forecasting, statistics and stakeholder communication.'
}
let current=null,example=false,token=0,reading=false
function note(text='',error=false){
 $('msg').classList.toggle('error',error)
 $('msg').textContent=text
}
function busy(state){
 reading=state;$('run').disabled=state
 $('drop').disabled=state;$('example').disabled=state
 $('switch').disabled=state
}
function count(){
 for(const id of ['cv','job']){
  const n=($(id).value.match(/\S+/g)||[]).length
  $(id+'Count').textContent=n+(n===1?' word':' words')
 }
 $('clearJob').hidden=!$('job').value
}
function editing(active,focus=false){
 $('typed').hidden=!active
 $('drop').hidden=active
 $('switch').querySelector('span').textContent=active?'Upload file':'Paste text'
 $('switch').querySelector('use').setAttribute('href',active?'#doc':'#paste')
 if(focus)(active?$('cv'):$('drop')).focus()
 count()
}
$('switch').onclick=()=>{
 note()
 if($('typed').hidden)editing(true,true)
 else $('file').click()
}
$('cv').oninput=()=>{++token;busy(false);note();count()}
$('job').oninput=()=>{if(!reading)note();count()}
$('clearJob').onclick=()=>{$('job').value='';$('job').oninput();$('job').focus()}
$('clearCV').onclick=()=>{$('cv').value='';$('cv').oninput();editing(false,true)}
const info=$('info')
function openInfo(id){
 for(let s of ['how','privacy','expanded'])$(s).hidden=s!==id
 $('dialogTitle').textContent=({how:'How it works',privacy:'Private by design',expanded:'Job description'})[id]
 info.showModal()
 if(id==='expanded')$('fullJob').focus()
}
document.querySelectorAll('[data-info]').forEach(b=>b.onclick=()=>openInfo(b.dataset.info))
$('closeInfo').onclick=()=>info.close()
info.onclick=e=>{if(e.target===info&&(!e.target.matches(':hover')||e.clientX<info.offsetLeft||e.clientX>info.offsetLeft+info.offsetWidth||e.clientY<info.offsetTop||e.clientY>info.offsetTop+info.offsetHeight))info.close()}
$('expand').onclick=()=>{$('fullJob').value=$('job').value;openInfo('expanded')}
$('done').onclick=()=>{$('job').value=$('fullJob').value;$('job').oninput();info.close()}
info.onclose=()=>{$('fullJob').value=''}
function highlight(word,el){
 document.querySelectorAll('.tags button').forEach(b=>b.removeAttribute('aria-pressed'))
 el.setAttribute('aria-pressed','true')
 const src=(example?careers[selected][4]:$('job').value).normalize('NFKC')
 const token=Array.from(src.matchAll(/\.net\b|[\p{L}\d]+(?:\.[\p{L}\d]+)*(?:\+\+|#)?/giu)).find(m=>m[0].toLowerCase()===word)
 if(!token)return
 const left=src.slice(0,token.index).split('\n').pop()
 const right=src.slice(token.index+token[0].length).split('\n')[0]
 const mark=document.createElement('mark');mark.textContent=token[0]
 $('excerpt').replaceChildren((left.length>90?'…':'')+left.slice(-90),mark,right.slice(0,140)+(right.length>140?'…':''))
 $('context').hidden=false; $('context').scrollIntoView({block:'nearest'})
}
function showTerms(id,arr,empty){
 $(id).replaceChildren()
 if(!arr.length)$(id).textContent=empty
 for(const word of arr){
  const el=document.createElement('button');el.textContent=displayTerm(word);el.onclick=()=>highlight(word,el);$(id).append(el)
 }
}
function display(r,isSample){
 current=r;example=isSample;window.openCoach();document.body.classList.add('results')
 $('score').textContent=r.score+'%'
 document.querySelector('.ring').style.setProperty('--score',r.score+'%')
 $('kind').textContent=isSample?'Sample · '+careers[selected][1]:'Keyword coverage'
 $('reportTitle').textContent=isSample?'Sample match report':'Your match report'
 $('explain').textContent=r.found.length+' of '+(r.found.length+r.missing.length)+' distinct job terms appear in the resume. This measures wording, not hiring chances.'
 showTerms('found',r.found,'No exact matches yet.')
 showTerms('missing',r.missing,'All terms are present.')
 $('tips').replaceChildren(...r.tips.map(text=>{const li=document.createElement('li');li.textContent=text;return li}))
 $('line').textContent=r.bullet?'Original · '+r.bullet:'Write a short example from your work or a project.'
 $('revision').textContent=r.draft
 $('checker').hidden=true;$('report').hidden=false
 $('back').querySelector('span').textContent=isSample?'Back to checker':'Edit inputs'
 $('example').hidden=true
 $('revise').textContent=isSample?($('cv').value||$('job').value?'Return to my draft':'Try these inputs'):'Edit and recheck'
 $('startover').hidden=isSample
 window.scrollTo(0,0);$('reportTitle').focus({preventScroll:true})
}
function back(){
 window.clearCoach()
 $('checker').hidden=false;$('report').hidden=true;$('example').hidden=false
 document.body.classList.remove('results');current=null;example=false;$('context').hidden=true;$('excerpt').replaceChildren()
 for(const id of ['score','found','missing','tips','line','revision','explain'])$(id).replaceChildren()
 window.scrollTo(0,0)
}
$('example').onclick=()=>{destination=0;selected=0;display(compare(sample.cv,sample.job),true)}
$('back').onclick=()=>{const pos=example?destination:0;back();window.scrollTo(0,pos)}
$('home').onclick=e=>{e.preventDefault();back()}
$('revise').onclick=()=>{
 if(example&&!$('cv').value&&!$('job').value){
  $('cv').value=careers[selected][3];$('job').value=careers[selected][4];note('Sample inputs loaded. Edit either text to see how the match changes.')
 }
 back();editing(true,true)
}
$('startover').onclick=()=>{
 ++token;$('match').reset();$('fullJob').value='';note();back();editing(false)
}
$('match').onsubmit=e=>{
 e.preventDefault()
 if(reading)return
 if($('cv').value.length>220000||$('job').value.length>65000){note('Trim the text to a single resume and job description.',true);return}
 if(!termList($('cv').value).length){note('Upload a text-based resume or paste your experience to start.',true);($('typed').hidden?$('drop'):$('cv')).focus();return}
 if(!termList($('job').value).length){note('Paste a job description with at least one specific skill or responsibility.',true);$('job').focus();return}
 note();display(compare($('cv').value,$('job').value),false)
}
$('download').onclick=()=>{
 if(!current)return
 const r=current
 const txt=['Verbloom | '+$('reportTitle').textContent,r.score+'% keyword coverage',$('explain').textContent,'Missing keywords\n'+(r.missing.map(displayTerm).join(', ')||'None'),'Matched keywords\n'+(r.found.map(displayTerm).join(', ')||'None'),'Suggested edits\n'+r.tips.map((v,i)=>(i+1)+'. '+v).join('\n'),$('line').textContent,'Draft\n'+r.draft,'Replace brackets with verified details.'].join('\n\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([txt],{type:'text/plain;charset=utf-8'}))
 a.download='Verbloom-'+(example?'sample-':'')+'report.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('print').onclick=()=>window.print()
async function pdfReader(){
 const pdf=await import('./vendor/pdf.min.mjs')
 pdf.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',document.baseURI).href
 return pdf
}
async function readFile(f){
 if(!f||reading)return
 const ver=++token
 let task
 try{
  busy(true)
  if(f.size>8*1024*1024)throw Error('Choose a file no larger than 8 MB.')
  note('Reading your file on this device…')
  let content=''
  if(/\.pdf$/i.test(f.name)){
   const pdf=await pdfReader()
   task=pdf.getDocument({data:await f.arrayBuffer(),isEvalSupported:false,useSystemFonts:true})
   const documentPdf=await task.promise
   if(documentPdf.numPages>15)throw Error('Choose a PDF with 15 pages or fewer.')
   const pages=[]
   for(let i=1;i<=documentPdf.numPages;i++){
    if(ver!==token)return
    const page=await documentPdf.getPage(i)
    pages.push((await page.getTextContent()).items.map(x=>(x.str||'')+(x.hasEOL?'\n':' ')).join(''))
   }
   content=pages.join('\n')
  }else content=await importText(f)
  if(content.length>220000)throw Error('Choose a shorter document or paste just the resume.')
  if(!content.trim())throw Error('No text found. For a scanned resume, paste the text instead.')
  if(ver===token){
   $('cv').value=content.trim();editing(true)
   note('Imported '+f.name+'. Check the text before comparing.')
  }
 }catch(err){
  if(ver===token)note(/^(Choose|No text|Try DOCX|This file)/.test(err.message)?err.message:'Could not extract the text. Try an unlocked DOCX or PDF, or paste the text.',true)
 }finally{
  if(ver===token)busy(false)
  if(task)await task.destroy().catch(()=>{})
 }
}
$('drop').onclick=()=>$('file').click()
$('file').onchange=e=>{const f=e.target.files[0];e.target.value='';readFile(f)}
for(const evt of ['dragenter','dragover','dragleave','drop'])$('drop').addEventListener(evt,e=>{
 e.preventDefault()
 $('drop').classList.toggle('drag',evt==='dragenter'||evt==='dragover')
 if(evt==='drop')readFile(e.dataTransfer.files[0])
})
editing(!!$('cv').value)

