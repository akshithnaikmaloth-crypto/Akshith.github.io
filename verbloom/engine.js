// Keyword coverage is deliberately deterministic. No text leaves the browser.
const filler=new Set(('a an and are as at be by can for from has have in is it of on or our that the this to we will with you your looking experience required using work role years skills must should join team ability strong knowledge job responsibilities requirements preferred candidate working year plus who able including into looking need needs about like has us seeking company minimum least good such essential within other more than highly understanding related candidates use qualifications have would excellent excellent using also ideal well all hiring support across both do fit passionate someone based bonus if they their not some any very each every new familiar familiarity desired want responsible description position key including want it what how own so may able get seeking actively time part day provide tools demonstrated proven').split(' '))
const labels=new Map('SQL C++ C# C R API APIs GitHub AWS JavaScript TypeScript CSS HTML Git Python Excel Tableau Java Figma Linux UI UX AI PowerPoint MySQL PostgreSQL SEO CRM KPI KPIs Docker Swift PHP Canva Photoshop Adobe Jira AutoCAD SAP Salesforce Zoom Go Azure GCP npm Rust MATLAB SQL JSON .NET HTML STEM Arduino ESP32 GitHub CAD IBDP GPA DaVinci React Angular Vue Node.js PowerBI Pandas NumPy PyTorch TensorFlow'.split(' ').map(w=>[w.toLowerCase(),w]))
const titles=new Set('junior senior lead associate mid level entry specialist staff manager engineer analyst designer architect consultant developer intern assistant director principal head officer programmer professional internship opportunity employer remote onsite full time hybrid location contract salary benefits years degree field equivalent bachelor master monday friday preferred essential demonstrated responsibilities ideal looking roles positions hiring motivated tasks please join apply applicants collaborate etc'.split(' '))
const displayTerm=w=>labels.get(w)||w
const priority=w=>labels.has(w)?3:/ing$|tion$|sis$|ment$|ics$|ity$|ship$/.test(w)?2:1
const termList=s=>[...new Set((s.normalize('NFKC').toLowerCase().match(/\.net\b|[\p{L}\d]+(?:\.[\p{L}\d]+)*(?:\+\+|#)?/gu)||[]).filter(w=>(w.length>1||w==='r'||w==='c')&&!filler.has(w)&&!/^\d+(\.\d+)?$/.test(w)))]
const action=/^(built|created|mentored|interviewed|edited|recorded|compared|earned|prototyped|programmed|captained|ran|tutored|published|organised|designed|implemented|developed|led|improved|reduced|managed|tested|delivered|wrote|automated|analysed|analyzed|shipped|maintained|trained|organized|increased|optimized|optimised|launched|coordinated|deployed|taught|performed|conducted|produced|collaborated|collected|cleaned|prepared|reviewed|supported|reported|facilitated|maintained|streamlined|established|revised|planned|presented|documented|monitored|researched|engineered|contributed)\b/i
function compare(a,b){
 const x=new Set(termList(a)),y=termList(b)
 if(!x.size||!y.length)return null
 const found=y.filter(w=>x.has(w)),missing=y.filter(w=>!x.has(w)),freq=w=>w.length>1&&w.match(/\p{L}/u)
 const lines=a.split(/[\r\n•▪]+/).map(s=>s.trim().replace(/^[-–*]\s*/, '')).filter(s=>s.length>15&&s.length<260&&s.split(/\s+/).length>=4&&!/@|https?:\/\/|(?:\d[ -]?){8,}/.test(s))
 const foundSet=new Set(found),hits=line=>termList(line).filter(w=>foundSet.has(w)&&freq(w))
 // Choose an experience statement before skills lists and contact lines.
 const rank=line=> (action.test(line)?4:0)+(/^(responsible for|worked on|helped with)/i.test(line)?7:0)+Math.min(4,hits(line).length)-(/^[^:]{1,22}:/.test(line)?3:0)
 const bullet=lines.sort((a,b)=>rank(b)-rank(a))[0]||''
 const tips=[]
 const phrase=words=>words.map(w=>'“'+displayTerm(w)+'”').join(' and ')
 const relevant=words=>words.filter(w=>!titles.has(w)).sort((a,b)=>priority(b)-priority(a))
 const gaps=relevant(missing), matches=relevant(found)
 const used=new Set(lines.filter(s=>action.test(s)).flatMap(hits))
 const unshown=matches.filter(w=>!used.has(w))
 if(gaps.length)tips.push('Review '+phrase(gaps.slice(0,2))+'. If you have that experience, mention it in the project where you used it.')
 else if(missing.length)tips.push('Check whether the unmatched terms are titles or general labels. Keep your actual title accurate.')
 else tips.push('Every prompt term appears in your resume. Check that the top three requirements each have a concrete example.')
 if(unshown.length)tips.push('Connect '+phrase(unshown.slice(0,2))+' to a specific task. Explain what you made, changed or delivered.')
 if(!found.length)tips.push('Check the prompt and look for synonyms. A different vocabulary or a scanned document can hide relevant experience.')
 if(/^(responsible for|worked on|helped with)\s+/i.test(bullet))tips.push('Replace the opening phrase with a direct action verb. Name the audience or decision your work supported.')
 if(!lines.some(s=>/\d+(?:\.\d+)?(?:%|\s+(?:users|people|hours|students|customers|records|reports|files|clients|days|teams|minutes|projects|rows|requests|members|schools|weekly|daily|monthly|applications|pages|orders|events|employees|stores|dashboards|products|patients|sessions|samples|tests)\b)/i.test(s)))tips.push('Add a detail you can verify, such as how many people used your work or how often you delivered it.')
 if(tips.length<3)tips.push('Move the project that best fits the prompt near the top. Keep the first bullet focused on what changed because of your work.')
 const core=bullet.replace(/[.!?]+$/,'')
 const weak=/^(?:responsible for|worked on|helped with)\s+/i
 let draft='[Action verb] [specific task] using '+(matches.length?displayTerm(matches[0]):'[tool you used]')+' for [audience], resulting in [verified outcome].'
 if(weak.test(core)){
  let rest=core.replace(weak,'')
  let verbs={building:'Built',creating:'Created',designing:'Designed',testing:'Tested',managing:'Managed',writing:'Wrote',maintaining:'Maintained',preparing:'Prepared',analysing:'Analysed',analyzing:'Analyzed',developing:'Developed',organizing:'Organized',tracking:'Tracked',updating:'Updated',collecting:'Collected'}
  let word=rest.split(/\s/)[0].toLowerCase()
  draft=(verbs[word]?verbs[word]+rest.slice(word.length):'[Your action] '+rest)+' for [audience or purpose], resulting in [verified outcome].'
 }else if(action.test(core))draft=core+' — [specific result or benefit for the people involved].'
 return {score:Math.round(100*found.length/y.length),found,missing,tips:tips.slice(0,3),bullet,draft}
}


function evaluateResume(cv,focus,prompt,track){
 const words=new Set(cv.normalize('NFKC').toLowerCase().match(/\.net\b|[\p{L}\d]+(?:\.[\p{L}\d]+)*(?:\+\+|#)?/gu)||[])
 const brief=focus?focus.groups.flat().join(' '):prompt
 const result=compare(cv,brief)
 if(!result)return null
 const topic=focus?focus.title:track+' prompt'
 Object.assign(result,{focus,topic,track,cv,brief})
 if(!focus)return result
 const found=[],missing=[]
 const cues=new Map()
 for(const group of focus.groups){
  const match=group.find(word=>words.has(word))
  const key=match||group[0]
  ;(match?found:missing).push(key)
  cues.set(key,group)
 }
 const tips=[focus.question]
 if(missing.length)tips.push('Consider '+missing.slice(0,2).map(displayTerm).join(' or ')+'. If relevant, describe where you used it. Leave out anything you cannot show.')
 else tips.push('Choose the two most relevant topics and give one example of what you personally did for each.')
 if(!cv.split(/[\r\n•▪]+/).some(line=>action.test(line.trim().replace(/^[-–*]\s*/,''))))tips.push('Start a bullet with your action. For example, replace “member of” with the task you actually completed.')
 else if(!/\b\d+\s*(?:%|hours|students|members|books|weeks|participants|users|projects|visitors|times|sessions|teams|days|people|events|responses|items|trials)/i.test(cv))tips.push('Give the reader a sense of scale. How often did you do this, or who used the result? Use only figures you can verify.')
 else tips.push('Check your numbers. Explain what they measure and how you know the outcome.')
 return Object.assign(result,{found,missing,tips,cues,score:Math.round(found.length*100/focus.groups.length)})
}
if(typeof module!=='undefined')module.exports={compare,evaluateResume}
