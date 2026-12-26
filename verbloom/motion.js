(()=>{
 const control=document.getElementById('motion'),mark=document.getElementById('bob'),hero=document.querySelector('.hero'),shadow=document.querySelector('.shadow')
 const media=matchMedia('(prefers-reduced-motion: reduce)')
 let still=media.matches,t=0,frame,prev=0,x=0,y=0,tx=0,ty=0,kick=0,velocity=0
 function tick(ms){
  const dt=Math.min(.04,(ms-prev)/1000)
  prev=ms;t+=dt
  x+=(tx-x)*dt*4;y+=(ty-y)*dt*4
  velocity-=dt*(120*kick+10*velocity);kick+=velocity*dt
  const lift=Math.sin(t*1.5)*8-8*kick
  mark.style.transform='translate3d('+x*16+'px,'+(y*10+lift)+'px,0) rotateX('+(-y*12+8*kick)+'deg) rotateY('+(x*14+Math.sin(t)*4)+'deg) rotate('+(3.5*Math.sin(t*1.15)+6*kick)+'deg)'
  shadow.style.transform='translate3d('+(-x*9)+'px,'+(-lift*.4)+'px,0) scale('+(1+lift*.002)+')'
  frame=requestAnimationFrame(tick)
 }
 function update(){
  cancelAnimationFrame(frame)
  control.querySelector('use').setAttribute('href',still?'#play':'#pause')
  control.title=still?'Play animation':'Pause animation'
  control.setAttribute('aria-label',control.title)
  if(!still&&!document.hidden&&!document.body.classList.contains('results'))frame=requestAnimationFrame(tick)
 }
 hero.onpointermove=e=>{const r=hero.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*2-1;ty=(e.clientY-r.top)/r.height*2-1}
 hero.onpointerleave=()=>{tx=ty=0}
 mark.onpointerdown=()=>{if(!still)velocity=24}
 control.onclick=()=>{still=!still;update()}
 media.onchange=e=>{still=e.matches;update()}
 document.addEventListener('visibilitychange',update)
 new MutationObserver(update).observe(document.body,{attributes:true,attributeFilter:['class']})
 update()
})()
