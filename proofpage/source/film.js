'use strict'
;(()=>{
 const options=JSON.parse($('siteOptions').textContent)
 const fit=()=>{
 const h=document.querySelector('.intro h1');h.style.fontSize=''
 if(!h.offsetWidth)return
 const avail=document.querySelector('.hero').clientWidth*(innerWidth>730?.54:1)
 if(h.offsetWidth>avail)h.style.fontSize=Math.floor(parseFloat(getComputedStyle(h).fontSize)*avail/h.offsetWidth)+'px'
 }
 document.fonts.ready.then(fit);addEventListener('resize',fit)
 new ResizeObserver(fit).observe(document.querySelector('.hero'))
 const plan=yearly=>{
  $('monthly').setAttribute('aria-pressed',String(!yearly))
  $('yearly').setAttribute('aria-pressed',String(yearly))
  $('number').textContent=String(yearly?options.yearly:options.monthly)
  $('period').textContent=yearly?'/ year':'/ month'
  const saved=options.monthly*12-options.yearly
  $('priceNote').textContent=yearly&&saved>0?'The yearly preview is ₹'+saved+' less than 12 monthly payments.':'Preview only. No payments or renewals.'
  if(!paused)$('amount').animate([{opacity:.2,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:360})
 }
 $('monthly').onclick=()=>plan(false);$('yearly').onclick=()=>plan(true);plan(false)
 const edits=[
  ['Coursework','Wrote a research paper.','Audited energy use in ','12 classrooms',' and flagged lights left on overnight.'],
  ['Projects','Worked on a robot.','Built a robot that avoided obstacles in ','18 of 20 trials',' using an ultrasonic sensor.'],
  ['Volunteering','Helped at a book drive.','Organized a book drive that collected ','340 books',' for two local libraries.']
 ]
 const tabs=Array.from(document.querySelectorAll('[data-film]')),art=document.querySelector('.draftArt')
 let manual=false,index=0,last=0,elapsed=0,tick=0,visible=false
 function paint(i){
  const [topic,before,prefix,focus,suffix]=edits[i],highlight=document.createElement('mark')
  highlight.textContent=focus
  $('polish').replaceChildren(prefix,highlight,suffix)
  $('rough').textContent=before
  $('filmLabel').textContent=$('sheetTopic').textContent=topic
  tabs.forEach((btn,n)=>{btn.setAttribute('aria-pressed',String(n===i));btn.firstChild.style.transform='scaleX(0)'})
  index=i;elapsed=0
  if(art.getAnimations)art.getAnimations({subtree:true}).filter(a=>['redraw','revealLine','freshSheet'].includes(a.animationName)).forEach(a=>{a.currentTime=0})
 }
 const frame=now=>{
  tick=0
  if(manual||paused||!visible||document.hidden)return
  elapsed+=last?Math.min(now-last,100):0;last=now
  if(elapsed>=8500)paint((index+1)%edits.length)
  tabs[index].firstChild.style.transform='scaleX('+elapsed/8500+')'
  tick=requestAnimationFrame(frame)
 }
 const sync=()=>{
  if(tick)cancelAnimationFrame(tick)
  last=0
  if(!manual&&!paused&&visible&&!document.hidden)tick=requestAnimationFrame(frame)
 }
 tabs.forEach((btn,i)=>btn.onclick=()=>{manual=true;sync();paint(i);tabs[i].firstChild.style.transform='scaleX(1)'});paint(0)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe($('stage'))
 document.addEventListener('visibilitychange',sync)
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 reduce.addEventListener('change',()=>{paused=reduce.matches;setMotion();sync()})
 const fields=['did','method','impact'].map($)
 const demo=['Built a book exchange for my school','using a shared spreadsheet','students swapped 42 books in a month']
 const makeLine=()=>{
  const [what,how,impact]=fields.map(el=>el.value.trim().replace(/[.,;:!\s]+$/g,''))
  return [what,how].filter(Boolean).join(' ')+(impact?(what||how?' — ':'')+impact:'')
 }
 function render(){
  const line=makeLine()
  $('resultLine').textContent=line?line+'.':'Your draft will appear here as you type.'
  $('sampleLine').disabled=fields.some(f=>f.value.trim())
  $('lineStatus').textContent=fields.some((f,i)=>f.value.trim()===demo[i])?'Example only. Replace the sample details with your own.':''
 }
 function clearLine(){fields.forEach(f=>f.value='');render()}
 $('sampleLine').onclick=()=>{fields.forEach((f,i)=>f.value=demo[i]);render()}
 $('resetLine').onclick=()=>{clearLine();fields[0].focus()}
 $('builder').oninput=render
 $('startover').addEventListener('click',clearLine)
 $('builder').onsubmit=e=>{
  e.preventDefault()
  if(reading){$('lineStatus').textContent='Wait for your file to finish importing.';return}
  if(!fields[0].value.trim()||!fields[2].value.trim()){$('lineStatus').textContent='Add an action and a result.';return}
  if(fields.some((f,i)=>f.value.trim()===demo[i])){render();return}
  const line=makeLine()+'.'
  if(!$('cv').value.includes(line))$('cv').value=[$('cv').value.trimEnd(),'• '+line].filter(Boolean).join('\n')
  $('cv').oninput();editing(true);clearLine()
  $('desk').scrollIntoView({behavior:paused?'instant':'smooth'})
  $('cv').focus({preventScroll:true})
  note('Your line is in the draft. Choose a goal, then check it.')
 }
 $('home').addEventListener('click',()=>scrollTo({top:0,behavior:paused?'instant':'smooth'}))
})()