const {questions,title,id,color}=window.quiz
document.title=title+' | Quick Quiz'
document.body.style.setProperty('--accent',color)
const key='quick-quiz:v1:'+id
const groups=[...new Set(questions.map(q=>q.subject))]
let historyRows=[],persistent=true,selected='',items,index,answers,start,interval
try{historyRows=JSON.parse(localStorage.getItem(key)||'[]')}catch{persistent=false}
const percent=a=>a.length?Math.round(100*a.filter(x=>x.ok).length/a.length)+'%':'未回答'
const time=s=>[Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')
function mascot(state,parent=panel){
  const image=document.createElement('img')
  image.className='qq-guga guga-mascot quiz-art'
  image.dataset.state=state
  image.src='mascot/hoshiguga/assets/'+state+'.png'
  image.alt=''
  image.decoding='async'
  parent.append(image)
}
function feedback(ok,q){
  const group=add('div','','answer-feedback')
  const lines=[
    [ok?'correct':'incorrect','h2',ok?'正解！':'不正解。正解は「'+q.answer+'」'],
    ['explanation','p',q.explanation||''],
  ]
  for(const [state,tag,text] of lines){
    const row=document.createElement('div')
    row.className='feedback-line'
    mascot(state,row)
    const message=document.createElement(tag)
    message.textContent=text
    row.append(message)
    group.append(row)
  }
}
function clear(){
  clearInterval(interval)
  panel.replaceChildren()
  window.scrollTo(0,0)
}
function home(){
  clear()
  add('small','資格対策　 /　 練習モード')
  add('h1',title)
  add('strong','出題分野を選択')
  for(const subject of ['',...groups]){
    const list=questions.filter(q=>!subject||q.subject===subject)
    const b=add('button',subject||'全分野',subject===selected?'chosen':'')
    const count=document.createElement('span')
    count.textContent=list.length+' 問'
    b.append(count)
    b.setAttribute('aria-pressed',subject===selected)
    b.onclick=()=>{selected=subject;home()}
  }
  add('p','◷　開始から最後の回答までの時間を計測','note')
  action('練習を始める　→',begin)
  add('button','成績表を見る','link').onclick=report
}
function begin(){
  items=questions.filter(q=>!selected||q.subject===selected)
  index=0
  answers=[]
  start=Date.now()
  show()
}
function show(){
  clear()
  const q=items[index]
  const clock=add('strong','','clock')
  const elapsed=()=>Math.max(0,Math.floor((Date.now()-start)/1000))
  const tick=()=>clock.textContent='◷ '+time(elapsed())
  tick()
  interval=setInterval(tick,500)
  add('small',q.subject+'　 /　 第 '+(index+1)+' 問 ・ 全 '+items.length+' 問')
  const bar=add('progress','')
  bar.max=items.length
  bar.value=index+1
  mascot('question')
  add('h1',q.question)
  const buttons=q.choices.map((choice,i)=>{
    const b=add('button',(i+1)+'　'+choice)
    b.onclick=()=>{
      const ok=choice===q.answer
      answers.push({subject:q.subject,ok})
      buttons.forEach((btn,j)=>{
        btn.disabled=true
        if(q.choices[j]===q.answer) btn.className='good'
        else if(btn===b) btn.className='bad'
      })
      feedback(ok,q)
      if(answers.length===items.length){
        clearInterval(interval)
        tick()
        historyRows.unshift({date:Date.now(),name:selected||'全分野',seconds:elapsed(),answers})
        try{localStorage.setItem(key,JSON.stringify(historyRows))}catch{persistent=false}
        action('結果を見る',result)
      }else action('次の問題へ　→',()=>{index++;show()})
      panel.lastElementChild.focus({preventScroll:true})
      panel.lastElementChild.scrollIntoView({block:'nearest'})
    }
    return b
  })
}
function stats(all){
  const correct=a=>a.filter(x=>x.ok).length
  add('div',percent(all),'score')
  add('strong',all.length+' 問中 '+correct(all)+' 問正解')
  for(const subject of groups){
    const a=all.filter(x=>x.subject===subject)
    if(!a.length&&all===answers) continue
    const row=add('div',subject,'row')
    const value=document.createElement('b')
    value.textContent=a.length?correct(a)+' / '+a.length+'　'+percent(a):'未回答'
    row.append(value)
    const bar=add('progress','')
    bar.max=a.length||1
    bar.value=correct(a)
  }
}
function result(){
  clear()
  const r=historyRows[0]
  add('small','今回の結果　 /　 '+r.name)
  mascot('results')
  add('div','◷ '+time(r.seconds),'clock')
  stats(r.answers)
  if(!persistent)add('p','成績はこの画面を閉じるまで保持されます。')
  action('成績表を見る',report)
  add('button','分野選択に戻る','link').onclick=home
}
function report(){
  clear()
  add('small',title)
  add('h1','成績表')
  mascot('results')
  add('strong','全分野の累計正答率')
  stats(historyRows.flatMap(r=>r.answers))
  add('h2','受験履歴','history')
  if(!historyRows.length)add('p','練習を完了すると、ここに記録されます。')
  for(const r of historyRows){
    const d=new Date(r.date)
    add('div',d.toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+'　'+r.name+'　'+percent(r.answers)+'　'+time(r.seconds),'entry')
  }
  add('p',persistent?'このブラウザに完了した練習を保存します。':'保存できないため、閉じると記録が消えます。','note')
  action('分野選択に戻る',home)
}
const invalid=questions.findIndex(q=>!q.subject?.trim()||!q.question?.trim()||!Array.isArray(q.choices)||q.choices.length<2||new Set(q.choices).size!==q.choices.length||!q.choices.includes(q.answer))
if(invalid>=0||!questions.length||!id) panel.textContent='quiz.js のIDと問題データを確認してください。'+(invalid>=0?' 第'+(invalid+1)+'問':'')
else home()
