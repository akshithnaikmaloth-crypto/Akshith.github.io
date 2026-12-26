'use strict'
function setFocus(){
 const item=chosenFocus()
 $('jobBox').hidden=!!item
 $('promptCard').hidden=!item
 $('focusQuestion').textContent=item?item.question:''
 if(!reading)note()
 count()
}
function chooseTrack(n,focusIndex){
 trackIndex=n
 document.querySelectorAll('[data-track]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
 const select=$('focusArea')
 select.replaceChildren()
 catalog.forEach((t,i)=>{if(t.track===tracks[n])select.add(new Option(t.title,i))})
 select.add(new Option('Paste my own requirements','-1'))
 if(focusIndex!==undefined)select.value=String(focusIndex)
 setFocus()
}
document.querySelectorAll('[data-track]').forEach((b,i)=>b.onclick=()=>{if(i!==trackIndex)chooseTrack(i)})
$('focusArea').onchange=setFocus
$('customize').onclick=()=>{$('focusArea').value='-1';setFocus();$('job').focus()}
chooseTrack(0)
let active=0
catalog.forEach(({track,title},i)=>$('browse').add(new Option(track+'  /  '+title,i)))
function slide(n){
 const direction=Math.sign(n-active)||1
 active=(n+catalog.length)%catalog.length
 const item=catalog[active]
 $('browse').value=String(active)
 $('counter').textContent=(active+1)+' / '+catalog.length
 $('before').textContent=item.before
 $('after').textContent=item.after
 if(!paused)$('story').animate([{transform:'translateX('+(direction*52)+'px)',opacity:.4},{transform:'translateX(0)',opacity:1}],{duration:350,easing:'ease-out'})
}
$('prev').onclick=()=>slide(active-1)
$('next').onclick=()=>slide(active+1)
$('browse').onchange=()=>slide(Number($('browse').value))
$('caseReport').onclick=()=>preview(active)
const tray=document.querySelector('.carousel')
let drag=null
tray.onkeydown=e=>{
 if(e.target.tagName==='SELECT')return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();slide(active+(e.key==='ArrowRight'?1:-1))}
}
tray.onpointerdown=e=>{
 if(e.target.closest('select,button')||e.button!==0)return
 drag=[e.clientX,e.clientY]
 tray.setPointerCapture(e.pointerId)
}
tray.onpointerup=e=>{
 if(!drag)return
 const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
 if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.3)slide(active+(dx<0?1:-1))
 drag=null
}
tray.onpointercancel=()=>drag=null
function setPlan(yearly){
 $('monthly').setAttribute('aria-pressed',String(!yearly))
 $('yearly').setAttribute('aria-pressed',String(yearly))
 $('number').textContent=yearly?'899':'99'
 $('period').textContent=yearly?'/ year':'/ month'
 $('priceNote').textContent=(yearly?'Proposed annual plan.':'Proposed monthly plan.')+' Sign-ups and payments are closed.'
}
$('monthly').onclick=()=>setPlan(false)
$('yearly').onclick=()=>setPlan(true)
function closeMenu(){
 $('menuButton').setAttribute('aria-expanded','false')
 $('menu').classList.remove('open')
}
$('menuButton').onclick=()=>$('menuButton').setAttribute('aria-expanded',String($('menu').classList.toggle('open')))
addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()})
document.addEventListener('click',e=>{if(!e.target.closest('header'))closeMenu()})
document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>{
 if(current)back()
 closeMenu()
 $(b.dataset.goto).scrollIntoView({behavior:paused?'instant':'smooth',block:'start'})
})
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
function setMotion(){
 document.body.classList.toggle('paused',paused)
 const action=paused?'Play animation':'Pause animation'
 $('motion').ariaLabel=action
 $('motion').title=action
 $('motion').querySelector('use').setAttribute('href',paused?'#play':'#pause')
}
$('motion').onclick=()=>{paused=!paused;setMotion()}
for(let i=1;i<=60;i++){
 const point=document.createElement('i')
 point.style.cssText='left:'+(i*47.63%100)+'%;top:'+(i*69.28%68)+'%;animation-delay:-'+(i*.39)+'s'
 $('stars').append(point)
}
setMotion()
slide(0)

if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue
   observer.unobserve(entry.target)
   if(!paused)entry.target.animate([{opacity:.4,transform:'translateY(26px)'},{opacity:1,transform:'translateY(0)'}],{duration:540,easing:'cubic-bezier(.2,.7,.25,1)'})
  }
 },{threshold:.08})
 document.querySelectorAll('.steps article,.carousel,.plans article,#faq,.last h2').forEach(el=>observer.observe(el))
}
