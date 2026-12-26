'use strict'
;(()=>{
 const strand=$('festoon')
 const ending=document.querySelector('.last')
 function winter(active){
  if(active===document.body.classList.contains('winter'))return
  document.body.classList.toggle('winter',active)
  document.querySelectorAll('.winterArt').forEach(node=>node.remove())
  if(!active)return
  const snowbank=`<svg class="bank" viewBox="0 0 1440 110" preserveAspectRatio="none">
   <path fill="#d7e2f6" d="M0 9Q80 39 134 34T290 57Q376 39 479 44T692 37T870 55Q986 50 1045 40T1204 46Q1360 33 1440 7V110H0Z"/>
   <path fill="#f8faff" d="M0 0Q94 52 218 48T478 63Q617 4 796 37T1079 58Q1184 20 1296 36T1440 15V110H0Z"/>
   <path fill="#e7edf9" d="M0 27Q113 71 224 56T474 67Q556 35 694 39Q522 49 469 87Q849 48 989 68Q1124 32 1277 51T1440 26V110H0Z"/>
   <path fill="#fff" d="M0 51Q71 48 176 71T432 82Q670 48 835 72T1100 71T1286 73Q1371 62 1440 35V110H0Z"/>
   <path fill="#eef2fc" d="M0 78Q224 106 433 88T806 96T1178 87T1440 70V110H0Z"/>
  </svg>`
  const fir=`<svg class="fir" viewBox="0 0 186 260">
    <defs>
     <linearGradient id="pine" x2=".8" y2=".65"><stop stop-color="#569888"/><stop offset=".5" stop-color="#1c655a"/><stop offset="1" stop-color="#123f3d"/></linearGradient>
     <g id="bough">
      <path fill="url(#pine)" d="M0 0Q-21 54-80 89L-55 91L-65 104Q-34 103-20 98L-25 108Q8 108 23 101L45 106L41 97Q59 102 76 98L61 88L81 87Q28 56 0 0Z"/>
      <path fill="#d9e5f3" d="M0 0Q-19 51-80 89Q-87 97-65 94Q-43 89-32 78Q-42 91-18 86Q2 80 14 67Q29 85 45 82Q66 97 80 91Q88 88 74 82Q26 51 0 0Z"/>
      <path fill="#fffafa" d="M0 0Q-17 45-78 87Q-56 85-34 71Q-26 88 11 60Q53 84 39 69Q60 84 76 85Q23 46 0 0Z"/>
     </g>
     <g id="bauble"><circle r="6" fill="#a32237"/><circle cx="-1" cy="-1" r="5" fill="#ff5d4d"/><circle cx="-3" cy="-3" r="1.6" fill="#fff4c4"/></g>
    </defs>
    <rect x="82" y="204" width="22" height="52" fill="#684139"/>
    <use href="#bough" transform="translate(93 125)"/>
    <use href="#bough" transform="translate(93 91) scale(.82 .9)"/>
    <use href="#bough" transform="translate(93 56) scale(.64 .84)"/>
    <use href="#bough" transform="translate(93 21) scale(.45 .72)"/>
    <g fill="none" stroke="#ffe899" stroke-width="2" stroke-linecap="round"><path d="M61 86Q94 103 124 84M51 126Q90 156 139 124M34 169Q90 202 151 169"/></g>
    <g class="fairy" fill="#ffe589"><circle cx="78" cy="93" r="4"/><circle cx="122" cy="87" r="4"/><circle cx="58" cy="130" r="4"/><circle cx="110" cy="137" r="4"/><circle cx="135" cy="127" r="4"/><circle cx="48" cy="176" r="4"/><circle cx="99" cy="185" r="5"/><circle cx="141" cy="174" r="4"/><circle cx="68" cy="220" r="5"/><circle cx="149" cy="220" r="4"/>
    <path fill="#ffde78" stroke="#fff4ba" d="M93 3L99 16L114 17L102 27L106 41L93 33L80 41L84 27L72 17L87 16Z"/></g>
    <use href="#bauble" x="102" y="95"/><use href="#bauble" x="78" y="139"/><use href="#bauble" x="119" y="182"/><use href="#bauble" x="67" y="183"/><use href="#bauble" x="43" y="219"/><use href="#bauble" x="99" y="226"/><use href="#bauble" x="134" y="216"/>
  </svg>`
  for(const target of [document.querySelector('.scene'),ending]){
   const layer=document.createElement('div')
   layer.className='winterArt'
   layer.setAttribute('aria-hidden','true')
   layer.innerHTML=(target===ending?fir:'')+snowbank
   for(const [count,size] of [[52,1.3],[20,2.6]]){
    const flakes=document.createElement('div')
    flakes.className='flurry'
    flakes.style.backgroundImage=Array.from({length:count},()=>{
     const r=(.42+Math.random()*.58)*size
     const pos=()=>Math.floor(4+Math.random()*312)+'px'
     return 'radial-gradient(circle at '+pos()+' '+pos()+',rgba(255,252,255,'+(.35+.6*Math.random())+') '+(r*.5)+'px,transparent '+(r*1.6)+'px)'
    }).join(',')
    layer.append(flakes)
   }
   target.append(layer)
  }
 }
 function decorate(){
  const now=new Date(),md=(now.getMonth()+1)*100+now.getDate()
  const holiday=md>=1201||md<=5
  winter(holiday)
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