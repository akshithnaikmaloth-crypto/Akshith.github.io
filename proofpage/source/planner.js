'use strict'
;(()=>{
 const lists=[
  ['College','Check the college accepts a resume and note the page limit.','Include your school, subjects and expected graduation date.','Pick two activities and say what you contributed to each.','Verify the dates, hours and results against your records.','Preview the PDF and check the final upload in the portal.'],
  ['Scholarship','Confirm eligibility and the deadline in the provider’s time zone.','Match one real example to each selection criterion.','Explain who benefited and how you know the work helped.','Check the required documents and reference deadlines.','Review the submission and save your confirmation.'],
  ['Internship','Identify three requirements in the actual role description.','Put your most relevant project near the top.','Explain your role, the tools you used and what you delivered.','Test portfolio links in a signed-out browser.','Check your contact details and send the requested file type.']
 ]
 const states=lists.map(()=>({checked:new Set(),due:''}))
 const choices=[...document.querySelectorAll('[data-list]')]
 let active=0
 const notice=t=>$('listNotice').textContent=t
 const update=()=>{
  const n=states[active].checked.size
  $('doneCount').textContent=n===5?'All done':n+' of 5'
  $('meterBar').style.width=(n*20)+'%'
 }
 const render=i=>{
  active=i
  const [name,...items]=lists[i],state=states[i]
  choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  $('listName').textContent=name+' application'
  $('dueDate').value=state.due
  $('todo').replaceChildren()
  items.forEach((copy,j)=>{
   const label=document.createElement('label'),box=document.createElement('input'),span=document.createElement('span')
   span.textContent=copy;box.type='checkbox';box.checked=state.checked.has(j)
   box.onchange=()=>{if(box.checked)state.checked.add(j);else state.checked.delete(j);update();notice('')}
   label.append(box,span);$('todo').append(label)
  })
  update();notice('')
  if(!paused)$('todo').animate([{opacity:.5,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:280})
 }
 choices.forEach((b,i)=>b.onclick=()=>render(i))
 $('dueDate').oninput=()=>{states[active].due=$('dueDate').value;notice('')}
 const save=(ext,mime,content)=>{
  const link=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type:mime}))
  link.href=url;link.download='Proofpage-'+lists[active][0]+'.'+ext
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)
 }
 $('calendar').onclick=()=>{
  const {due}=states[active]
  if(!/^[1-9]\d{3}-\d\d-\d\d$/.test(due)||!$('dueDate').validity.valid){notice('Choose a deadline with a four-digit year first.');$('dueDate').focus();return}
  const now=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z')
  const start=due.replace(/-/g,''),type=lists[active][0]
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Proofpage//Student Planner//EN','BEGIN:VEVENT','UID:'+type+'-'+start+'-'+Date.now()+'@proofpage','DTSTAMP:'+now,'DTSTART;VALUE=DATE:'+start,'SUMMARY:'+type+' application deadline','DESCRIPTION:Check the exact cutoff time in the application portal.','BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:-P1D','DESCRIPTION:Application due tomorrow','END:VALARM','END:VEVENT','END:VCALENDAR','']
  save('ics','text/calendar;charset=utf-8',lines.join('\r\n'))
  notice('Open the .ics file in your calendar. It includes a one-day reminder. Confirm the exact cutoff time with the provider.')
 }
 $('saveChecklist').onclick=()=>{
  const [name,...items]=lists[active],state=states[active]
  const lines=['Proofpage | '+name+' application','Deadline: '+(state.due||'Not set'),'',...items.map((s,i)=>(state.checked.has(i)?'[x] ':'[ ] ')+s)]
  save('txt','text/plain;charset=utf-8',lines.join('\r\n'));notice('Checklist prepared for download.')
 }
 $('resetChecklist').onclick=()=>{states[active].checked.clear();states[active].due='';render(active)}
 $('startover').addEventListener('click',()=>{states.forEach(s=>{s.checked.clear();s.due=''});render(0)})
 render(0)
})()