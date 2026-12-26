// Keep revisions in this tab only. Never send drafts to a server.
;(()=>{
const versions=[]
const drawer=$('versions')
const status=$('versionNote')
const button=(label,fn)=>{
 const b=document.createElement('button')
 b.type='button';b.className='link';b.textContent=label;b.onclick=fn;return b
}
function remember(){
 if(!current||example)return
 const r=current, id=r.focus?catalog.indexOf(r.focus):-1
 const prompt=r.focus?'':r.brief
 const same=v=>v.track===r.track&&v.id===id&&v.prompt===prompt
 const past=versions.find(same)
 if(!past||past.text!==r.cv){
  versions.unshift({text:r.cv,score:r.score,topic:r.topic,track:r.track,id,prompt,terms:[...r.found]})
  versions.length=Math.min(versions.length,10)
 }
 const v=versions.find(x=>same(x)&&x.text!==r.cv)
 const diff=v?r.score-v.score:0
 $('change').textContent=v?(diff>0?'+':'')+diff+' percentage points since the last draft for this goal.':'Edit and recheck to compare two drafts for this goal.'
 $('change').hidden=false
 update()
}
function loadVersion(v){
 if(reading)return
 if(($('cv').value.trim()&&$('cv').value.trim()!==v.text)||($('job').value&&$('job').value!==v.prompt)){
  if(!confirm('Replace the current text with this version? Unchecked edits will be lost.'))return
 }
 drawer.close()
 if(current)back()
 chooseTrack(tracks.indexOf(v.track),v.id)
 $('cv').value=v.text;$('job').value=v.prompt
 editing(true);count();note('Draft restored. You can edit it and check it again.')
 $('desk').scrollIntoView()
}
function getFile(v){
 const link=document.createElement('a')
 const u=URL.createObjectURL(new Blob([v.text],{type:'text/plain;charset=utf-8'}))
 link.href=u;link.download='draftwing-'+v.track.toLowerCase()+'-resume.txt';link.click()
 setTimeout(()=>URL.revokeObjectURL(u),3000)
}
function update(){
 const list=$('draftList')
 list.replaceChildren()
 const total=versions.length
 status.textContent=total?'Last '+total+' checked '+(total===1?'draft':'drafts')+' in this tab. Download copies before closing or refreshing.':'Check your own resume to start a version history. Sample reports stay out of this list.'
 for(const [i,v] of versions.entries()){
  const item=document.createElement('article')
  const head=document.createElement('h3')
  head.textContent='Draft '+(total-i)+' · '+v.track+' / '+v.topic+' · '+v.score+'%'
  const p=document.createElement('p')
  p.textContent=v.text.slice(0,115)+(v.text.length>115?'…':'')
  const row=document.createElement('div')
  row.append(button('Open draft',()=>loadVersion(v)),button('Save TXT',()=>getFile(v)))
  const other=versions.slice(i+1).find(t=>t.id===v.id&&t.track===v.track&&t.prompt===v.prompt)
  item.append(head,p)
  if(other){
   const note=document.createElement('p')
   const added=v.terms.filter(t=>!other.terms.includes(t))
   const lost=other.terms.filter(t=>!v.terms.includes(t))
   note.textContent='Previous coverage '+other.score+'%.'+(added.length?' Added matches include '+added.slice(0,4).map(displayTerm).join(', ')+'.':'')+(lost.length?' No longer matched — '+lost.slice(0,4).map(displayTerm).join(', ')+'.':'')
   item.append(note)
  }
  item.append(row);list.append(item)
 }
 $('clearHistory').hidden=!total
 document.querySelectorAll('[data-history]').forEach(b=>b.textContent='My drafts ('+total+')')
}
function clear(){versions.length=0;update();$('change').textContent='';$('change').hidden=true}
$('clearHistory').onclick=clear
$('closeVersions').onclick=()=>drawer.close()
document.querySelectorAll('[data-history]').forEach(b=>b.onclick=()=>{update();drawer.showModal()})
$('match').addEventListener('submit',()=>{if(current&&!example)remember()})
$('startover').addEventListener('click',clear)
$('tryCompare').onclick=()=>{
 const item=catalog[1],first=evaluateResume(item.before,item,'',item.track),last=evaluateResume(item.after,item,'',item.track)
 $('demoTitle').textContent=item.title+' · College'
 $('scoreA').textContent=first.score+'%';$('scoreB').textContent=last.score+'%'
 $('oldCopy').textContent=item.before;$('newCopy').textContent=item.after
 $('comparePreview').showModal()
}
$('closeDemo').onclick=()=>$('comparePreview').close()
$('tryProject').onclick=()=>{$('comparePreview').close();$('desk').scrollIntoView({behavior:paused?'instant':'smooth'})}
update()
})()
