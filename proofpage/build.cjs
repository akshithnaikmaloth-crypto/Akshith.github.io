'use strict'
const fs=require('node:fs'), path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=path.join(process.cwd(),'source')
const out=path.join(process.cwd(),'dist')
const read=file=>fs.readFileSync(path.join(src,file),'utf8')
const html=read('index.html')
const js=fs.readdirSync(src).filter(p=>p.endsWith('.js'))
const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])
assert.equal(ids.length,new Set(ids).size,'Duplicate identifiers')
for(const tag of ['planner','stage','checker','pricing','starter','desk','examples','tryCompare','sheetTopic','mail','instagram','monthly','yearly','todo','calendar'])assert.ok(ids.includes(tag),tag+' missing')
for(const m of html.matchAll(/data-goto="([^"]+)"/g))assert.ok(ids.includes(m[1]),'Missing section '+m[1])
for(const m of html.matchAll(/<script src="([^"]+)"/g))assert.ok(js.includes(m[1]),'Missing script '+m[1])
for(const file of js)new vm.Script(read(file),{filename:file})
for(const f of ['index.html','style.css','app.js','film.js','planner.js'])assert.doesNotMatch(read(f),/chatgpt\.site|draftwing|verbloom|flight\.webp/i)
const samples=vm.runInNewContext(read('catalog.js')+';catalog')
const {evaluateResume}=require('./source/engine.js')
assert.equal(samples.length,60)
for(const s of samples){
 assert.equal(s.groups.length,6)
 assert.equal(evaluateResume(s.groups.map(g=>g[0]).join(' '),s,'',s.track).score,100)
}
const el=new Map(),links=[]
function tag(name){return {children:[],style:{},dataset:{},setAttribute(key,val){this[key]=val},replaceChildren(...c){this.children=c},append(...c){this.children.push(...c)},remove(){},click(){if(this.href)links.push(this);else this.onclick()}}}
for(const name of ids)el.set(name,tag(name))
const $=id=>el.get(id),tabs=[tag(),tag(),tag()]
$('startover').addEventListener=(e,fn)=>{$('startover').resetPlanner=fn}
$('dueDate').validity={valid:true}
const document={querySelectorAll:()=>tabs,body:tag(),createElement:tag}
vm.runInNewContext(read('planner.js'),{$,document,paused:true,Blob,URL,setTimeout:fn=>fn()})
assert.equal($('todo').children.length,5)
const item=$('todo').children[0].children[0];item.checked=true;item.onchange()
assert.equal($('doneCount').textContent,'1 of 5')
tabs[1].click();assert.equal($('doneCount').textContent,'0 of 5')
tabs[0].click();assert.equal($('doneCount').textContent,'1 of 5')
$('dueDate').value='2027-05-20';$('dueDate').oninput()
$('calendar').click();$('saveChecklist').click()
assert.equal(links.length,2)
assert.match(links[0].download,/\.ics$/);assert.match(links[1].download,/\.txt$/)
$('startover').resetPlanner()
assert.equal($('dueDate').value,'');assert.equal($('doneCount').textContent,'0 of 5')
assert.ok(ids.includes('festoon')&&!ids.includes('motion'))
const current=evaluateResume('Built a Python application for students',null,'Python SQL design','Internship')
const window={}
vm.runInNewContext([read('engine.js'),read('catalog.js'),read('coach.js')].join('\n;\n'),{$,document,window,current})
window.openCoach()
function ask(prompt,expected){
 $('query').value=prompt
 $('coachForm').onsubmit({preventDefault(){}})
 const reply=$('messages').children.at(-1)
 assert.equal(reply.className,'reply')
 assert.match(reply.textContent,expected)
}
ask('Test a line',/proposed line/)
ask('Tested queries with SQL',/New matches · SQL/)
assert.equal(current.score,33)
ask('Rewrite: I was responsible for organizing 4 events',/Organized 4 events/)
ask('Add a result',/What changed/)
ask('10 teams joined',/4 events.*10 teams/)
window.clearCoach()
assert.equal($('messages').children.length,0)
const pdf=path.dirname(require.resolve('pdfjs-dist/package.json'))
fs.cpSync(src,out,{recursive:true})
fs.mkdirSync(path.join(out,'vendor'),{recursive:true})
for(const f of ['pdf.min.mjs','pdf.worker.min.mjs'])fs.copyFileSync(path.join(pdf,'legacy/build',f),path.join(out,'vendor',f))
fs.copyFileSync(path.join(pdf,'LICENSE'),path.join(out,'vendor/LICENSE'))
for(const [file,bytes] of [['sans.ttf',164700],['italic.ttf',71592]])assert.equal(fs.statSync(path.join(out,file)).size,bytes)
console.log('Passed 60 resume cases, navigation, file checks, planner, coach, export and reset tests.')