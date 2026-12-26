'use strict'
const $=id=>document.getElementById(id)
let destination=0,trackIndex=0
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
 $('clearJob').hidden=$('jobBox').hidden||!$('job').value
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
 $('dialogTitle').textContent=({how:'How it works',privacy:'Private by design',expanded:'Application prompt'})[id]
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
 const src=(current.focus?current.cv:current.brief).normalize('NFKC')
 const group=current.cues?.get(word)
 $('sourceLabel').textContent=group?'Terms checked · '+group.map(displayTerm).join(', '):'From your prompt'
 if(group&&current.missing.includes(word)){
  $('excerpt').textContent='None of these terms appeared. Review your wording only if this topic fits your experience.'
  $('context').hidden=false;$('context').scrollIntoView({block:'nearest'});return
 }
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
 $('change').hidden=true;current=r;example=isSample;window.openCoach();document.body.classList.add('results')
 $('score').textContent=r.score+'%'
 document.querySelector('.ring').style.setProperty('--score',r.score+'%')
 const checklist=!!r.focus
 $('kind').textContent=(isSample?'Example · ':'')+r.track+(checklist?' / '+r.topic:'')
 $('reportTitle').textContent=checklist?'Topic coverage':'Keyword coverage'
 $('gapTitle').textContent=checklist?'Topics to review':'Missing keywords'
 $('hitTitle').textContent=checklist?'Topics found':'Matched keywords'
 $('tagHint').textContent=checklist?'Select a topic to see accepted terms and any matching line.':'Select a keyword to see it in the prompt.'
 $('explain').textContent=r.found.length+' of '+(r.found.length+r.missing.length)+(checklist?' practice topics have a matching term.':' distinct prompt terms appear in the resume.')+' This measures wording only. It cannot predict selection.'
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
 $('change').textContent='';$('checker').hidden=false;$('report').hidden=true;$('example').hidden=false
 document.body.classList.remove('results');current=null;example=false;$('context').hidden=true;$('excerpt').replaceChildren()
 for(const id of ['score','found','missing','tips','line','revision','explain'])$(id).replaceChildren()
 window.scrollTo(0,0)
}

const chosenFocus=()=>catalog[Number($('focusArea').value)]||null
function preview(i){
 if(reading)return
 const item=catalog[i]
 destination=scrollY
 display(evaluateResume('Student projects\n• '+item.after,item,'',item.track),true)
}
$('example').onclick=()=>preview(1)
$('back').onclick=()=>{const pos=example?destination:0;const sample=example;back();if(sample)window.scrollTo(0,pos);else $('desk').scrollIntoView()}
$('home').onclick=e=>{e.preventDefault();back();closeMenu()}
$('revise').onclick=()=>{
 if(example&&!$('cv').value&&!$('job').value){
  chooseTrack(tracks.indexOf(current.track),catalog.indexOf(current.focus))
  $('cv').value=current.cv;note('Example loaded. Replace the sample with your own experience.')
 }
 back();editing(!!$('cv').value);$('desk').scrollIntoView()
}
$('startover').onclick=()=>{
 ++token;$('match').reset();$('fullJob').value='';note();back();editing(false);chooseTrack(0);$('desk').scrollIntoView()
}
$('match').onsubmit=e=>{
 e.preventDefault()
 if(reading)return
 const cv=$('cv').value.trim(),focus=chosenFocus(),prompt=focus?'':$('job').value.trim()
 if(cv.length>220000||prompt.length>65000){note('Trim the text to one resume and one prompt.',true);return}
 if(termList(cv).length<3){note('Add a resume or a few details about a project or activity.',true);($('typed').hidden?$('drop'):$('cv')).focus();return}
 if(!focus&&termList(prompt).length>500){note('Choose a shorter excerpt with the most relevant requirements.',true);$('job').focus();return}
 if(!focus&&termList(prompt).length<3){note('Add more specific requirements or choose a practice checklist above.',true);$('job').focus();return}
 note();display(evaluateResume(cv,focus,prompt,tracks[trackIndex]),false)
}
$('download').onclick=()=>{
 if(!current)return
 const r=current
 const txt=['Proofpage | '+$('reportTitle').textContent,r.score+'% · '+$('kind').textContent,$('explain').textContent,$('gapTitle').textContent+'\n'+(r.missing.map(displayTerm).join(', ')||'None'),$('hitTitle').textContent+'\n'+(r.found.map(displayTerm).join(', ')||'None'),'Suggested edits\n'+r.tips.map((v,i)=>(i+1)+'. '+v).join('\n'),$('line').textContent,'Draft\n'+r.draft,'Replace brackets with verified details.'].join('\n\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([txt],{type:'text/plain;charset=utf-8'}))
 a.download='proofpage-'+(example?'sample-':'')+'report.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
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
