'use strict'
;(()=>{
 const strand=$('festoon')
 function decorate(){
  const now=new Date(),md=(now.getMonth()+1)*100+now.getDate()
  const holiday=md>=1201||md<=5
  if(!holiday){strand.hidden=true;strand.replaceChildren();return}
  strand.hidden=false
  const count=Math.max(2,Math.ceil(innerWidth/310))
  const lights=['#ffcf70','#ff8170','#fff2bc','#a7e0b6','#ffb962','#ffe7ac']
  strand.replaceChildren(...Array.from({length:count},(_,i)=>{
   const span=document.createElement('span')
   for(let j=0;j<6;j++){
    const x=(j+.5)/6,bulb=document.createElement('i')
    bulb.style.left=(x*100)+'%'
    bulb.style.top=100*Math.sqrt(1-(2*x-1)**2)+'%'
    bulb.style.color=lights[(i*3+j)%lights.length]
    bulb.style.setProperty('--lag',(-.47*(j+6*i))+'s')
    bulb.style.setProperty('--tilt',Math.round(34*(x-.5))+'deg')
    span.append(bulb)
   }
   return span
  }))
 }
 decorate()
 let w=innerWidth
 addEventListener('resize',()=>{if(w!==innerWidth){w=innerWidth;decorate()}})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)decorate()})
 setInterval(decorate,3600000)
 const parts=[...document.querySelectorAll('#checker > .section,.last')]
 function shift(){
  const h=innerHeight
  for(const el of parts){
   const r=el.getBoundingClientRect()
   if(!r.height||r.top>h+50||r.bottom< -50)continue
   const dy=paused?0:Math.round(90*((h-r.top)/(h+r.height)-.5))
   el.style.setProperty('--drift',dy+'px')
  }
 }
 let frame=0
 function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;shift()})}
 addEventListener('scroll',schedule,{passive:true})
 addEventListener('resize',schedule)
 matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',schedule)
 shift()
 new IntersectionObserver(entries=>{for(const e of entries)e.target.classList.toggle('onscreen',e.isIntersecting)}).observe($('starter'))
})()