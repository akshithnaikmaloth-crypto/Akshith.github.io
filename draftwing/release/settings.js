'use strict'
;(()=>{
 const options=JSON.parse(document.getElementById('siteOptions').textContent)
 const put=(selector,value)=>document.querySelector(selector).textContent=value
 put('.intro p',options.intro)
 put('#kicker',options.label)
 const headline=document.querySelector('.intro h1')
 headline.firstChild.textContent=options.line1
 headline.querySelector('br').nextSibling.textContent=options.line2+' '
 headline.querySelector('em').firstChild.textContent=options.accent
 const fitHeading=()=>{
  headline.style.fontSize=''
  const style=getComputedStyle(headline), size=parseFloat(style.fontSize)
  const available=innerWidth>730?Math.min(innerWidth*.426,670):document.querySelector('.hero').clientWidth
  const meter=document.createElement('span')
  meter.setAttribute('aria-hidden','true')
  meter.style.cssText='display:inline-block;position:absolute;white-space:nowrap;visibility:hidden'
  for(const node of [...headline.childNodes])meter.append(node.cloneNode(true))
  headline.append(meter)
  const width=meter.getBoundingClientRect().width
  meter.remove()
  if(width>available)headline.style.fontSize=Math.floor(size*available/width)+'px'
 }
 document.fonts.ready.then(fitHeading)
 addEventListener('resize',fitHeading)
 put('.author p',options.about)
 const creator=document.querySelector('.creator')
 creator.lastChild.textContent=options.owner
 const initials=creator.querySelector('span')
 initials.textContent=options.owner.split(/\s+/).filter(Boolean).map(s=>s[0]).slice(0,1).join('').toUpperCase()+(options.owner.includes(' ')?options.owner.split(/\s+/).at(-1)[0].toUpperCase():'')
 if(options.photo&&/^data:image\/(?:png|jpeg|webp);base64,/.test(options.photo)){
  const photo=new Image()
  photo.alt='';photo.src=options.photo
  initials.replaceChildren(photo)
 }
 const profile=document.querySelector('.socials a')
 const safeURL=value=>{try{let u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}}
 if(safeURL(options.github)){
  creator.href=profile.href=safeURL(options.github)
  profile.setAttribute('aria-label',options.owner+' on GitHub')
 }else{
  creator.removeAttribute('href')
  profile.hidden=true
 }
 const contact=safeURL(options.portfolio)
 const link=document.getElementById('portfolio')
 if(contact){link.href=contact;link.hidden=false;link.setAttribute('aria-label',options.owner+' portfolio')}
 if(!options.plans){
  document.querySelectorAll('#pricing,[data-goto="pricing"]').forEach(el=>el.hidden=true)
 }
 const plan=yearly=>{
  $('monthly').setAttribute('aria-pressed',String(!yearly))
  $('yearly').setAttribute('aria-pressed',String(yearly))
  $('number').textContent=String(yearly?options.yearly:options.monthly)
  $('period').textContent=yearly?'/ year':'/ month'
  const delta=options.monthly*12-options.yearly
  $('priceNote').textContent=(yearly&&delta>0?'The proposed annual price saves INR '+delta+' over 12 months. ':'Plan preview. ')+'No sign-ups or payments.'
 }
 $('monthly').onclick=()=>plan(false)
 $('yearly').onclick=()=>plan(true)
 plan(false)
})()
