const esc=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const printed=n=>n-(n===90||n===122||n===176||n===212?1:n<232?2:n===232?3:n<=240?4:n===242?5:6)
const sampleKeys={74:'B',79:'AIR (AIRMAIL, AIRSTRIP, AIRSPACE, AIRLINE)',83:'Amy is eighteen, Ben is thirty-two, and Claire is twenty-four.',88:'Mr White was now matching Mr Green, who had started the day with a white tie. Mr White started with a grey tie, Mr Green with a white one, and Mr Grey with a green one.'}
Object.assign(extracts,{
74:'Sample picture puzzle: Building blocks\n\nWhich of the four sets of blocks could be used to assemble the structure shown at the top of the image? There should be no pieces left over.\n\nThere are lots of picture puzzles in the main puzzle sections. Look out for more ‘Building blocks’, but also ‘Cube counting’, ‘Fold and punch’, ‘Top-down view’, and ‘Tracing paper’ (among others).',
79:'Sample word puzzle: Add a word\n\nWhat one word can be added before all of these to create four new English words?\n\n• MAIL\n• STRIP\n• SPACE\n• LINE\n\nThe word puzzles in the main sections include ‘Add a word’ (as above), ‘Changed sets’, ‘Connected clues’, and ‘Word ladder’. You’ll also come across some more familiar types such as anagrams, crosswords, word circles, and wordsearches.',
83:'Sample number puzzle: Age puzzle\n\nAmy, Ben, and Claire are siblings of all different ages. Can you work out, from the clues below, how old each of them is?\n\n• Claire is not the youngest sibling\n• In four years, Ben will be twice as old as Amy is now\n• Claire is three-quarters of Ben’s current age\n• The oldest sibling is thirty-two years old\n\nAs well as more ‘Age puzzles’, the main puzzle chapters include other number puzzles. There is a clue in their names, so look out for ‘Number chains’, ‘Number darts’, ‘Number pyramid’, and ‘Number teaser’.',
88:'Sample logic and reasoning puzzle: Brainteaser\n\nThree men – Mr White, Mr Green, and Mr Grey – all work in the same building. They each wore a tie to work that day and, on one particular day, the three men were each wearing a different colour of tie: one wore white, one green, and the other grey.\n\nMr Green remarked that none of the three men was wearing a tie of a colour that matched their name.\n\nMr White looked in his briefcase and pulled out a white tie, which he kept in case of emergency. He replaced the grey tie he was wearing with the white one, and then remarked that he was now matching one of the other men’s ties, as well as his own name.\n\nWhich person was he now matching, and what colour did they each have on to start with?\n\nThere are a lot of logic and reasoning puzzles in The Brain Health Puzzle Book, including more ‘Brainteasers’ as well as ‘Complete the series’, ‘Crack the code’, and ‘Deductions’. The Japanese puzzles Sudoku, Calcudoku, and Futoshiki also rely very heavily on a logical approach.'})
const reviewed=[0,59,62,69,74,75,79,80,83,84,88,89,121,174,211]
function chapterText(id){
let t=extracts[id]
return '<article class="passage">'+(reviewed.includes(id)?'':'<div class="notice">Extracted by text recognition. Check unclear words and figures against the scan.</div>')+esc(t)+'</article>'
}
function read(id,list=reading,wide=false,textMode=list===reading&&reviewed.includes(id)&&id!==74){
let n=list.indexOf(id),title=list===reading?chapters[reading.slice(0,n+1).reverse().find(i=>chapters[i])]:id>=288?'Solutions · p. '+(id===288?287:id-2):'Original page'
window.turnBy=d=>read(list[n+d],list,false,textMode)
window.full=()=>read(id,list,!wide,false)
window.switchView=()=>read(id,list,false,!textMode)
modal.innerHTML='<div class="row"><b>'+title+'</b>'+btn('','modal.close()','','close','Close')+'</div><div class="actions">'+(list===reading?btn(textMode?'Scan':'Text','switchView()','outline','book'):'')+btn(wide?'Page':'Full photo','full()','outline')+btn('','magnify(-1)','','minus','Zoom out')+btn('','magnify(1)','','plus','Zoom in')+'</div><div class="reader">'+(textMode?chapterText(id):'<img alt="'+title+'">')+(sampleKeys[id]?'<details class="sample"><summary>Answer · p. 287</summary>'+esc(sampleKeys[id])+'</details>':'')+'</div><div class="row">'+(n>0?btn('Previous','turnBy(-1)','','back'):'<i></i>')+(list.length>1?n+1+' / '+list.length:'')+(n+1<list.length?btn('Next','turnBy(1)','','arrow'):btn('Done','modal.close()'))+'</div>'
let z=textMode?19:100;window.magnify=d=>{if(textMode)$('.passage').style.fontSize=(z=Math.min(36,Math.max(15,z+d*2)))+'px';else $('dialog img').style.width=(z=Math.max(100,Math.min(400,z+d*50)))+'%'}
if(!modal.open)modal.showModal()
if(textMode&&id===62){let article=$('.passage');article.innerHTML=article.innerHTML.replace('Memory puzzles','<strong>Memory puzzles</strong>');$('.reader').scrollTop=$('.passage strong').offsetTop-article.offsetTop}
if(!textMode)display($('dialog img'),wide?500+Math.floor(id/2):id)
}
const asText=p=>['Memory list','Memory facts','Anagrams','Number chains','Changed sets','Connected clues','Number teaser','Deductions','Hidden words','Start and end','Add a word','Age puzzle','Brainteaser'].includes(p.name)
function instructions(p,flip){
let t=flip?turnCopy[p.key]:copy[p.key]
return '<div class="paper"><div class="row"><small>Book · p. '+printed(flip?p.second:p.id)+'</small>'+btn('Original page','read(photo,[photo])','outline','book')+'</div><div class="question">'+esc(t)+'</div></div>'
}
function answerText(p){
let k=p.key,v=keyBook[k],auto=checks[k]
if(v.t)return v.t
if(boards[k])return boards[k].replaceAll(' ','\n')
if(auto){
let a=auto[1].split(' ').map(t=>t.replaceAll('_',' ')),l=labelMap[k]||auto[0].split(' ')
return a.length===1?a[0]:a.map((t,j)=>l[j]+'   ·   '+t).join('\n')
}
return ''
}
const crops={'4-0':[52,91,null,14,72],'5-2':[74,96,null,17,55],'8-0':[14,47,null,14,63],'9-0':[60,96,null,11,60],'9-1':[3,43,null,8,67],'9-2':[43,77,null,9,67],'10-2':[63,91,648,16,38],'15-0':[24,54,null,5,52],'16-2':[28,55,null,7,61],'19-0':[50,83,null,14,66],'20-0':[8,43,null,5,49],'20-1':[42,73,null,4,45],'20-2':[64,88,651,7,31],'21-2':[59,89,null,14,67],'26-0':[1,38,null,9,72],'27-2':[55,95,null,7,58],'30-0':[10,41,null,12,57],'31-0':[56,99],'31-1':[0,40],'31-2':[41,83],'32-2':[12,46,null,9,67],'37-0':[31,87],'38-2':[45,83,null,3,58],'41-0':[47,97,null,0,56],'42-0':[0,44,null,10,83],'42-1':[42,92,null,14,91],'42-2':[9,55],'43-2':[39,83,null,13,80]}
function solution(){
let p=current,k=p.key,v=keyBook[k],memory=!v.id,txt=answerText(p),crop=crops[k],picture=p.name==='Memory pictures'
let page=memory?p.id:v.id,num=memory?printed(page):page===288?287:page-2
let src=picture?p.id:crop?crop[2]||page:null
let block=''
if(src){
let [a,b,,x=0,r=100]=crop||[0,100],ratio=src>=500?.75:1390/900
block='<div class="snippet" style="aspect-ratio:'+(r-x)+' / '+((b-a)*ratio)+'"><img alt="Answer for '+p.name+'" style="width:'+10000/(r-x)+'%;left:'+(-100*x/(r-x))+'%;top:'+(-100*a/(b-a))+'%"></div>'
}
let study=memory&&!picture?'<details class="sample"><summary>Study text</summary><div class="question">'+esc(copy[k])+'</div></details>':''
modal.innerHTML='<div class="row"><small>Session '+p.s+' · Puzzle '+(p.i+1)+'</small>'+btn('','modal.close()','','close','Close')+'</div><div class="reader answer"><h2>'+p.name+'</h2><p class="muted">'+(memory?'From the study page':'Book p. '+printed(p.id)+'   →   Solutions')+' · p. '+num+(k==='26-2'?'–306':'')+'</p>'+(txt?'<div class="result '+(boards[k]?'matrix':'')+'">'+esc(txt)+'</div>':'')+block+study+'</div><div class="row">'+btn(memory?'Study page':'Answer page','read('+page+',['+page+(k==='26-2'?',308':'')+'])','outline','book')+btn('Back to puzzle','modal.close()','primary')+'</div>'
if(!modal.open)modal.showModal()
if(src)display($('.snippet img'),src)
}
function normal(v){return v.normalize('NFKD').toLowerCase().replace(/[\s’'.,–-]/g,'')}
function check(){
let p=current,k=p.key,correct=checks[k][1].split(' ').map(x=>x.replaceAll('_',' ')),c=0,inputs=[...document.querySelectorAll('.panel input')],editable=0
let seen=new Set()
inputs.forEach((el,i)=>{
if(el.readOnly)return
editable++
let a=normal(el.value),target=normal(correct[i]),ok=a===target
if(k==='12-0'){let g=i<3?0:3;ok=correct.slice(g,g+3).some(x=>normal(x)===a)&&!seen.has(a);seen.add(a)}
if(p.name==='Number darts'){
let nums=el.value.trim().split(/[+,\s]+/).map(Number),rs=rings[p.l]
ok=nums.length===3&&nums.reduce((a,b)=>a+b,0)===Number(labelMap[k][i])&&rs.every(r=>nums.some(x=>r.includes(x)))
}
if(p.name==='Number pyramid')ok=el.value.trim().split(/[,\s]+/).join(' ')===correct[i]
if(p.name==='Crack the code')ok=ok||a===keyBook[k].t.split(' ')[1].toLowerCase()
if(k==='22-4'&&a==='twice'||k==='37-2'&&['one','oneleaf','1leaf'].includes(a))ok=true
el.className=ok?'good':'bad';el.setAttribute('aria-invalid',!ok);if(ok)c++
})
$('#feedback').textContent=c+' of '+editable+' correct. '+(c===editable?'Lovely work! Finish when ready.':'Check the highlighted answers or open the solution.')
}
function formNote(p){
if(p.name==='Number darts')return 'Enter three numbers for each total, separated by +.'
if(p.name==='Number pyramid')return 'Enter each complete row from the top, with spaces between numbers.'
if(p.name==='Connected clues')return 'Enter each answer. Open Solutions to check the connection.'
if(p.name==='Age puzzle')return 'Enter each age in years using digits.'
if(p.s===12&&p.i===0)return 'Enter the three new names, then the three missing names, in any order within each group.'
return 'Enter your answers in book order.'
}
function indexBook(){
frame('<section><div class="row"><h2>Puzzle index</h2>'+btn('Download text & answers','downloadText()','outline','book')+btn('Back to chapters','library()','outline','back')+'</div><p>Find a puzzle by name, clue or printed page. Answers stay hidden until you open them.</p><input type="search" aria-label="Search puzzles" placeholder="Try flamingos, Sudoku or 104" oninput="filterIndex(this.value)"><div id="matches"></div></section>');filterIndex('')
}
function filterIndex(q){
let query=q.toLowerCase().trim()
let found=all.filter(p=>/^\d+$/.test(query)?printed(p.id)==query||p.second&&printed(p.second)==query:[p.name,copy[p.key],turnCopy[p.key],'Session '+p.s].join(' ').toLowerCase().includes(query))
$('#matches').innerHTML='<p>'+found.length+' puzzles</p>'+found.map(p=>'<div class="row indexRow"><div><small>Session '+p.s+' · p. '+printed(p.id)+'</small><br><b>'+p.name+'</b></div><div class="actions">'+btn('Play','play('+p.s+','+p.i+')','outline')+btn('Answer','current=sessions['+p.s+']['+p.i+'];solution()')+'</div></div>').join('')
}
function downloadText(){
let body=['The Brain Health Puzzle Book · Tim Beanland','Puzzle text and answers','The printed page numbers refer to the book. For diagrams, use the original page and its matched answer in the Puzzle Sketchbook. Memory answers come from the study pages. Transcription may contain errors.']
for(let p of all){
let k=p.key,v=keyBook[k],id=v.id
let source=id?'Solutions p. '+(id===288?287:id-2)+(k==='26-2'?'–306':''):'Study p. '+printed(p.id)
let prompt=copy[k]+(p.name==='Anagrams'?'\n'+checks[k][0].split(' ').join(' · '):'')
body.push('Session '+p.s+' · '+p.name+' · p. '+printed(p.id)+(p.second?'–'+printed(p.second):''),prompt)
if(p.second&&turnCopy[k]!==copy[k])body.push(turnCopy[k],labelMap[k]?.join(' · ')||checks[k]?.[0]||'')
body.push(source+'\n'+(answerText(p)||'See the diagram on this page.'))
}
for(let id of Object.keys(sampleKeys))body.push('p. '+printed(+id)+'\n'+extracts[id],'Solutions p. 287\n'+sampleKeys[id])
let link=document.createElement('a');link.download='Puzzle-Sketchbook-questions-and-answers.txt';link.href=URL.createObjectURL(new Blob([body.join('\n\n')],{type:'text/plain;charset=utf-8'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),15000)
}
