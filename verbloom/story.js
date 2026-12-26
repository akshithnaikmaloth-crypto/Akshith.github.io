const careers=[
 ['First role','Data analyst','Connect class projects to a reporting role.',sample.cv,sample.job],
 ['Changing careers','Customer success','Translate teaching experience into customer onboarding.','Morgan Lee\nTeacher\nLed onboarding workshops for 24 new teachers.\nCreated training materials and tracked feedback in Excel.','Customer success associate\nOnboarding, training, feedback, workshops and customer retention. Familiarity with Excel and Salesforce.'],
 ['Experienced professional','Operations manager','Show what you owned and what improved.','Sam Rao\nOperations manager\nLed inventory planning for three stores and reduced stockouts by 18%.\nManaged scheduling and weekly reports.','Operations manager\nOwn inventory planning across three stores and reduce stockouts. Scheduling, forecasting, logistics and supplier management.'],
 ['Team leadership','Engineering director','Make your leadership visible alongside your technical work.','Robin Kaur\nEngineering director\nManaged six platform teams. Led reliability reviews and capacity planning. Reduced deployment time by 24%.','Engineering director\nPlatform reliability, deployment automation, capacity planning, hiring, mentoring, budgeting and technical strategy.']
]
let card=0,stageIndex=-1,lastY=-1
const panels=[...document.querySelectorAll('.paper')], steps=[...document.querySelectorAll('[data-step]')]
function step(i){
 if(stageIndex===i)return
 stageIndex=i
 panels.forEach((p,j)=>{p.hidden=j!==i;steps[j].setAttribute('aria-pressed',String(i===j))})
 document.querySelector('.track i').style.transform='scaleX('+((i+1)/3)+')'
}
const moving=()=>$('motion').getAttribute('aria-label')==='Pause animation'
function scrollView(){
 if(lastY===scrollY||document.body.classList.contains('results'))return
 lastY=scrollY
 const box=$('journey').getBoundingClientRect(), pin=document.querySelector('.stick')
 const proportion=Math.max(0,Math.min(1,(pin.offsetTop===0?-box.top:innerHeight*.06-box.top)/Math.max(1,box.height-pin.offsetHeight)))
 if(moving()){
  if(box.height-pin.offsetHeight>80)step(Math.min(2,Math.floor(proportion*3)))
  const progress=Math.min(1,scrollY/Math.max($('stage').clientHeight,300))
  document.querySelector('.art').style.transform='translateY('+(progress*44)+'px) rotate('+(progress*13)+'deg)'
  document.querySelector('.pitch i').style.translate=(progress*-8)+'% 0'
 }
}
step(0)
addEventListener('scroll',scrollView,{passive:true})
steps.forEach((el,i)=>el.onclick=()=>{step(i);if(moving()){const box=$('journey').getBoundingClientRect();const pin=document.querySelector('.stick');const d=box.height-pin.offsetHeight;if(d>80)window.scrollTo({top:scrollY+box.top-innerHeight*.06+d*(i+.5)/3,behavior:'instant'})}})
document.querySelectorAll('[data-goto]').forEach(el=>el.onclick=()=>{
 if(document.body.classList.contains('results'))back()
 $(el.dataset.goto).scrollIntoView({behavior:moving()?'smooth':'instant',block:el.dataset.goto==='match'?'center':'start'})
})
const rail=$('rail'),tray=rail.parentElement
let destination=0
careers.forEach(([tag,title,summary,cv,job],i)=>{
 const r=compare(cv,job)
 const slide=document.createElement('article')
 slide.innerHTML='<div class="spec"><div class="over">'+tag+'</div><h3>'+title+'</h3><p>'+summary+'</p><button class="caseBtn">View sample report <svg class="i"><use href="#open"/></svg></button></div><div class="caseScore"><strong>'+r.score+'%</strong><span>Keyword coverage</span></div>'
 slide.querySelector('button').onclick=()=>{
   if(reading)return
   destination=scrollY
   selected=i
   display(r,true)
 }
 rail.appendChild(slide)
})
function go(n){
 card=(n+careers.length)%careers.length
 rail.style.transform='translate3d('+(-100*card)+'%,0,0)'
 Array.from(rail.children).forEach((el,i)=>{el.inert=card!==i})
 $('counter').textContent=(card+1)+' / '+careers.length
}
$('prev').onclick=()=>go(card-1)
$('next').onclick=()=>go(card+1)
tray.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(card+(e.key==='ArrowRight'?1:-1))}}
let startX,startY
tray.addEventListener('touchstart',e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY},{passive:true})
tray.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))go(card-Math.sign(dx))},{passive:true})
go(0)
const obs=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting)entry.target.classList.add('entered')})},{threshold:.05})
document.querySelectorAll('#examples,#faq').forEach(e=>obs.observe(e))
function mode(){
 document.documentElement.classList.toggle('nomotion',!moving())
 if(!moving())document.querySelector('.art').style.transform=''
}
mode()
new MutationObserver(mode).observe($('motion'),{attributeFilter:['aria-label']})
