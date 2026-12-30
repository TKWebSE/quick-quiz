const {questions,title,id,color}=window.quiz
document.title=title+' | Quick Quiz'
document.body.style.setProperty('--accent',color)
const key='quick-quiz:v1:'+id
const groups=[...new Set(questions.map(q=>q.subject))]
let historyRows=[],persistent=true,selected='',items,index,answers,start,interval
const nativeScores=window.AndroidScores
let screenName='home'
try{historyRows=JSON.parse((nativeScores?nativeScores.read(key):localStorage.getItem(key))||'[]')}catch{persistent=false}
const percent=a=>a.length?Math.round(100*a.filter(x=>x.ok).length/a.length)+'%':'未回答'
const time=s=>[Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')
const quietMotion=matchMedia('(prefers-reduced-motion: reduce)')
function resultScene(rows){
  const tier=rows.every(a=>a.ok)?10:Math.min(9,Math.floor(parseInt(percent(rows),10)/10))
  scene(tier===10?'sunset':'score'+Math.floor(tier/5),tier)
}
function scene(name,tier){
  const frame=add('div','','scene')
  const picture=new Image()
  picture.alt='ほしぐがちゃんとペンギンたち'
  picture.src='mascot/hoshiguga/assets/'+name+'.png'
  if(tier!==undefined){
    frame.dataset.score=tier*10
    if(tier<10){
      picture.style.height='504%'
      picture.style.transform='translateY(-'+((tier%5)*20+.4)+'%)'
    }
  }
  frame.append(picture)
  panel.prepend(frame)
  frame.onclick=()=>{
    if(quietMotion.matches)return
    for(let i=0;i<9;i++){
      const star=document.createElement('i')
      star.style.left=(10+i*10)+'%'
      star.style.top=(30+35*(i%2))+'%'
      frame.append(star)
      star.animate([{opacity:0,transform:'translateY(12px) scale(0)'},{opacity:1,offset:.35},{opacity:0,transform:'translateY(-36px) rotate(150deg)'}],{duration:800,delay:i*35}).onfinish=()=>star.remove()
    }
  }
}
function mascot(state,parent=panel){
  const stage=document.createElement('div')
  stage.className='guga-stage'
  stage.dataset.scene=state
  const image=new Image()
  image.className='qq-guga guga-mascot quiz-art'
  image.dataset.state=state
  image.alt='ほしぐがちゃん'
  image.src='mascot/hoshiguga/assets/'+state+'.png'
  stage.append(image)
  parent.append(stage)

  function play(){
    if(quietMotion.matches || !stage.isConnected)return
    stage.getAnimations({subtree:true}).forEach(a=>a.cancel())
    stage.querySelectorAll('i').forEach(el=>el.remove())

    const jump=state==='correct'
    const burst=jump
    const delay=state==='explanation'?420:0
    if(jump){
      image.animate([
        {transform:'none',offset:0},
        {transform:'scale(1.08,.89) rotate(-4deg)',offset:.15,easing:'ease-out'},
        {transform:'translateY(-32%) rotate(9deg)',offset:.39,easing:'ease-in'},
        {transform:'translateY(0) scale(1.08,.91)',offset:.63,easing:'ease-out'},
        {transform:'translateY(-9%) rotate(-5deg)',offset:.78,easing:'ease-in'},
        {transform:'scale(1.03,.97)',offset:.93},
        {transform:'none'}
      ],850)
      stage.querySelector('span').animate([{opacity:.18},{opacity:.04,transform:'scaleX(.45)',offset:.39},{opacity:.18,offset:.63},{opacity:.18}],850)
    }
    if(!jump){
      const poses={
        incorrect:['none','rotate(-9deg)','rotate(6deg)','rotate(-4deg)','none'],
        explanation:['none','rotate(6deg) translateY(4%)','none','rotate(4deg) translateY(3%)','none']
      }
      image.animate(poses[state].map(transform=>({transform,easing:'ease-in-out'})),{duration:850,delay})
    }
    if(!burst&&state!=='explanation')return
    const count=burst?10:2
    for(let i=0;i<count;i++){
      const star=document.createElement('i')
      star.setAttribute('aria-hidden','true')
      star.style.background=['#ffb319','#9165fa','#ff7795','#16bfb1'][i%4]
      stage.append(star)
      const angle=Math.PI*(1.13+.74*i/(count-1))
      const radius=stage.clientWidth*(i%2?.72:.82)
      const x=Math.cos(angle)*radius,y=Math.sin(angle)*radius
      const anim=star.animate([
        {opacity:0,transform:'scale(0)'},
        {opacity:1,transform:'translate('+x*.84+'px,'+y*.84+'px) rotate(70deg)',offset:.48},
        {opacity:0,transform:'translate('+x+'px,'+(y+10)+'px) rotate(155deg) scale(.2)'}
      ],{duration:780,delay:delay+110+(i%3)*55,easing:'ease-out'})
      anim.onfinish=()=>star.remove()
    }
  }
  stage.prepend(document.createElement('span'))
  image.onload=()=>play()
}
function feedback(ok,q){
  const group=add('div','','answer-feedback')
  group.dataset.correct=ok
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
function scatterStars(floor){
  // Keep at most two bursts alive, even during repeated taps.
  if(floor.querySelectorAll('.stardust').length>=2)floor.querySelector('.stardust').remove()
  const layer=document.createElement('div')
  layer.className='stardust'
  layer.setAttribute('aria-hidden','true')
  floor.append(layer)
  const rx=Math.min(155,floor.clientWidth/2-16)
  const ry=Math.min(125,floor.clientHeight/2-14)
  const phase=Math.random()*.35
  for(let n=0;n<20;n++){
    const star=document.createElement('i')
    const small=n%2===1
    star.className=small?'glint':'gold'
    const size=small?12+n%5:21+n%9
    star.style.width=star.style.height=size+'px'
    layer.append(star)
    const a=n*Math.PI/10+phase
    const distance=small?.74:.97
    const x=Math.cos(a)*rx*distance
    const y=Math.sin(a)*ry*distance
    const turn=n%4<2?1:-1
    const frame=(t,scale,opacity,fall=0)=>({
      opacity,transform:'translate('+x*t+'px,'+(y*t+fall)+'px) rotate('+turn*145*t+'deg) scale('+scale+')'
    })
    const animation=star.animate([
      {...frame(.15,.2,0),offset:0},
      {...frame(.61,1.15,1),offset:.18},
      {...frame(.93,1,1),offset:.46},
      {...frame(1,.8,.92,ry*.09),offset:.68},
      frame(1.05,.08,0,ry*.35)
    ],{duration:small?720:930,delay:small?95:0,fill:'both'})
    animation.onfinish=()=>{
      star.remove()
      if(!layer.childElementCount)layer.remove()
    }
  }
}
// A near pointer gently enlarges the existing tappable mascot (Gaussian falloff).
// Keep the button's hit box, scoring, scrolling, and touch behavior unchanged.
function danceProximity(floor,tap){
  if(!window.CSS?.supports('scale','1'))return ()=>{}
  const precise=matchMedia('(any-hover: hover) and (any-pointer: fine)')
  let target=1,scale=1,frame=0,last=0
  function reset(){
    if(frame)cancelAnimationFrame(frame)
    frame=0;last=0;target=1;scale=1
    tap.style.removeProperty('--guga-proximity')
  }
  function allowed(){return precise.matches&&!quietMotion.matches&&tap.isConnected&&!tap.hidden}
  function step(now){
    frame=0
    if(!allowed()){reset();return}
    const elapsed=last?Math.min(100,now-last):16.7
    last=now
    // Exponential decay, not a fixed number of pixels per frame. Stop at rest.
    scale=target+(scale-target)*Math.exp(-elapsed/65)
    if(Math.abs(scale-target)<.0005){
      scale=target;last=0
    }else frame=requestAnimationFrame(step)
    if(scale===1)tap.style.removeProperty('--guga-proximity')
    else tap.style.setProperty('--guga-proximity',scale.toFixed(4))
  }
  function aim(value){
    if(!allowed()){reset();return}
    target=value
    if(!frame&&Math.abs(scale-target)>=.0005)frame=requestAnimationFrame(step)
  }
  function move(e){
    if(e.pointerType!=='mouse'||tap.classList.contains('spin')){aim(1);return}
    if(!allowed()){reset();return}
    // Measure the stable floor, never an animated sprite's box.
    const r=floor.getBoundingClientRect()
    const sigma=Math.max(24,tap.offsetWidth*.62)
    const d2=(e.clientX-r.left-r.width/2)**2+(e.clientY-r.top-r.height/2)**2
    aim(d2>9*sigma*sigma?1:1+.1*Math.exp(-d2/(2*sigma*sigma)))
  }
  const settle=()=>aim(1)
  floor.addEventListener('pointermove',move,{passive:true})
  floor.addEventListener('pointerleave',settle)
  floor.addEventListener('pointercancel',reset)
  floor.addEventListener('pointerdown',reset,{passive:true})
  window.addEventListener('blur',reset)
  window.addEventListener('resize',reset)
  document.addEventListener('visibilitychange',reset)
  precise.addEventListener?.('change',reset)
  quietMotion.addEventListener?.('change',reset)
  return ()=>{
    floor.removeEventListener('pointermove',move)
    floor.removeEventListener('pointerleave',settle)
    floor.removeEventListener('pointercancel',reset)
    floor.removeEventListener('pointerdown',reset)
    window.removeEventListener('blur',reset)
    window.removeEventListener('resize',reset)
    document.removeEventListener('visibilitychange',reset)
    precise.removeEventListener?.('change',reset)
    quietMotion.removeEventListener?.('change',reset)
    reset()
  }
}
let disposeDance
function dance(){
  const floor=add('div','','dance-floor')
  const tap=document.createElement('button')
  tap.className='dancer'
  tap.setAttribute('aria-label','ほしぐがちゃんと踊る')
  floor.append(tap)
  const poses=[0,1,2].map(n=>{
    const img=new Image()
    img.alt=''
    img.src='mascot/hoshiguga/assets/dance'+n+'.png'
    tap.append(img)
    return img
  })
  // Each sheet contains three columns and two rows.
  const sheets=['encore','festival']
  const encore=document.createElement('span')
  encore.className='encore'
  encore.setAttribute('aria-hidden','true')
  tap.append(encore)
  const count=poses.length+6*sheets.length
  let pose=(index+count-6)%count
  function switchPose(){
    poses.forEach((img,n)=>img.hidden=n!==pose)
    const tile=pose-poses.length
    encore.hidden=tile<0
    if(tile>=0){
      encore.style.backgroundImage='url("mascot/hoshiguga/assets/'+sheets[Math.floor(tile/6)]+'.png")'
      encore.style.backgroundPosition=(tile%3)*50+'% '+(Math.floor(tile/3)%2)*100+'%'
    }
    tap.dataset.pose=pose
  }
  switchPose()
  const beat=setInterval(()=>{
    if(!quietMotion.matches && !tap.classList.contains('spin')){
      pose=(pose+1)%count
      switchPose()
    }
  },2400)
  function fit(){
    const space=window.innerHeight-floor.getBoundingClientRect().top-window.scrollY-14
    floor.style.height=Math.max(0,space)+'px'
    tap.hidden=space<60
    tap.style.width=Math.min(145,Math.floor(space*.72))+'px'
  }
  fit()
  const observer=new ResizeObserver(fit)
  observer.observe(panel)
  window.addEventListener('resize',fit)
  tap.onclick=()=>{
    pose=(pose+1)%count
    switchPose()
    if(quietMotion.matches)return
    tap.classList.remove('spin')
    void tap.offsetWidth
    tap.classList.add('spin')
    scatterStars(floor)
  }
  tap.onanimationend=e=>{if(e.target===tap)tap.classList.remove('spin')}
  const disposeProximity=danceProximity(floor,tap)
  disposeDance=()=>{
    disposeProximity()
    observer.disconnect()
    window.removeEventListener('resize',fit)
    clearInterval(beat)
    floor.remove()
    disposeDance=null
  }
}
function dock(...buttons){
  const bar=add('nav','','dock')
  bar.append(...buttons)
}
function clear(){
  disposeDance?.()
  clearInterval(interval)
  panel.dataset.page=screenName
  delete panel.dataset.answered
  panel.replaceChildren()
  window.scrollTo(0,0)
}
// V1 stored only subject and correctness. Its bundled exercises had a fixed order.
const originalOrder=[
  ['数学','fe-binary','fe-coin','fe-mean'],
  ['アルゴリズム','fe-stack','fe-search'],
  ['データベース','fe-where','fe-primary'],
  ['ネットワーク','fe-dns'],
  ['マネジメント','fe-path'],
  ['ストラテジ','fe-swot']
].flatMap(([subject,...ids])=>ids.map(questionId=>({subject,questionId})))

function legacyOrder(row){
  if(id!=='fe-a-sample-v1'||row.answers.some(a=>a.questionId))return []
  const order=originalOrder.filter(q=>row.name==='全分野'||row.name===q.subject)
  if(order.length!==row.answers.length||order.some((q,i)=>q.subject!==row.answers[i].subject))return []
  return order
}
const questionId=q=>q?.id||JSON.stringify([q?.subject,q?.question])
function weakQuestions(){
  const latest=new Map()
  for(const row of historyRows){
    const legacy=legacyOrder(row)
    row.answers.forEach((a,i)=>{
      const key=a.questionId||legacy[i]?.questionId
      if(key&&!latest.has(key))latest.set(key,a.ok)
    })
  }
  return questions.filter(q=>latest.get(questionId(q))===false)
}
let reviewing=false
function reviewButton(){
  const pending=weakQuestions()
  const b=add('button',pending.length?'苦手問題　'+pending.length+'問を解く　→':'苦手問題　0問','weak')
  b.disabled=!pending.length
  b.onclick=()=>begin(pending)
  return b
}
function home(){
  screenName='home'
  clear()
  scene('morning')
  add('h1',title)
  reviewButton()
  const grid=add('div','','subjects')
  for(const subject of ['',...groups]){
    const list=questions.filter(q=>!subject||q.subject===subject)
    const b=add('button',subject||'全分野',subject===selected?'chosen':'')
    const count=document.createElement('span')
    count.textContent=list.length+' 問'
    b.append(count)
    grid.append(b)
    b.setAttribute('aria-pressed',subject===selected)
    b.onclick=()=>{
      if(subject===selected)return begin()
      selected=subject
      for(const option of grid.children){
        option.classList.toggle('chosen',option===b)
        option.setAttribute('aria-pressed',option===b)
      }
    }
  }
  action('練習を始める',()=>begin())
  add('button','成績表を見る','link').onclick=report
  dock(...panel.querySelectorAll(':scope > .action,:scope > .link'))
}
function begin(pending){
  reviewing=Boolean(pending)
  items=pending||questions.filter(q=>!selected||q.subject===selected)
  index=0
  answers=[]
  start=Date.now()
  show()
}
function show(){
  screenName='show'
  clear()
  const q=items[index]
  const clock=add('strong','','clock')
  const elapsed=()=>Math.max(0,Math.floor((Date.now()-start)/1000))
  const tick=()=>clock.textContent='◷ '+time(elapsed())
  tick()
  interval=setInterval(tick,500)
  add('small',(reviewing?'苦手・':'')+q.subject+'　 /　 第 '+(index+1)+' 問 ・ 全 '+items.length+' 問')
  const bar=add('progress','')
  bar.max=items.length
  bar.value=index+1
  scene('day')
  const answerBanner=new Image()
  answerBanner.alt='黒板で解説するほしぐがちゃん'
  answerBanner.src='mascot/hoshiguga/assets/answer.png'
  add('h1',q.question)
  const buttons=q.choices.map((choice,i)=>{
    const b=add('button',choice)
    b.dataset.choice=i+1
    const badge=document.createElement('b')
    badge.setAttribute('aria-hidden','true')
    b.setAttribute('aria-label','選択肢'+(i+1)+'番、'+choice)
    badge.textContent=i+1
    b.prepend(badge)
    b.onclick=()=>{
      const ok=choice===q.answer
      answers.push({questionId:questionId(q),subject:q.subject,ok})
      buttons.forEach((btn,j)=>{
        btn.disabled=true
        if(q.choices[j]===q.answer) btn.className='good'
        else if(btn===b) btn.className='bad'
        if(btn.className){
          const right=btn.className==='good'
          btn.firstElementChild.textContent=right?'✓':'×'
          btn.setAttribute('aria-label',(right?'正解':'不正解')+'、選択肢'+(j+1)+'番、'+q.choices[j])
        }
      })
      panel.dataset.answered='true'
      disposeDance?.()
      panel.querySelector('.scene img').replaceWith(answerBanner)
      feedback(ok,q)
      if(answers.length===items.length){
        clearInterval(interval)
        tick()
        historyRows.unshift({date:Date.now(),name:reviewing?'苦手問題':selected||'全分野',seconds:elapsed(),answers})
        try{
          if(nativeScores){
            if(!nativeScores.save(key,JSON.stringify(historyRows[0])))persistent=false
          }else localStorage.setItem(key,JSON.stringify(historyRows))
        }catch{persistent=false}
        action('結果を見る',result)
      }else action('次の問題へ　→',()=>{index++;show()})
      const advance=panel.lastElementChild
      const readyAt=performance.now()+260
      advance.addEventListener("click",e=>{if(e.detail && performance.now()<readyAt)e.stopImmediatePropagation()},true)
      panel.lastElementChild.focus({preventScroll:true})
    }
    return b
  })
  dance()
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
  screenName='result'
  clear()
  const r=historyRows[0]
  add('small','今回の結果　 /　 '+r.name)
  resultScene(r.answers)
  add('div','◷ '+time(r.seconds),'clock')
  stats(r.answers)
  if(weakQuestions().length)reviewButton()
  else if(reviewing)add('p','苦手問題をすべてクリア！','tip')
  if(!persistent)add('p','成績はこの画面を閉じるまで保持されます。')
  action('成績表を見る',report)
  add('button','分野選択に戻る','link').onclick=home
}
function report(){
  screenName='report'
  clear()
  add('h1','成績表')
  scene('night')
  reviewButton()
  const attempts=historyRows.flatMap(r=>r.answers)
  const misses=attempts.filter(a=>!a.ok)
  const suggestion=groups.map(name=>({name,n:misses.filter(a=>a.subject===name).length})).sort((a,b)=>b.n-a.n)[0]
  if(misses.length){
    add('button','「'+suggestion.name+'」を一緒に復習しよう！ →','tip').onclick=()=>{
      selected=suggestion.name
      begin()
    }
  }else add('p',attempts.length?'ここまで全問正解！ すごいね！':'まずは好きな分野を選んでみよう！','tip')
  add('strong','全分野の累計正答率')
  stats(historyRows.flatMap(r=>r.answers))
  const log=add('details','')
  const label=document.createElement('summary')
  label.textContent='受験履歴（'+historyRows.length+'件）'
  log.append(label)
  if(!historyRows.length)add('p','練習を完了すると、ここに記録されます。')
  for(const r of historyRows){
    const d=new Date(r.date)
    log.append(add('div',d.toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+'　'+r.name+'　'+percent(r.answers)+'　'+time(r.seconds),'entry'))
  }
  log.append(add('p',persistent?'完了した練習はこの端末に保存されます。':'保存できないため、閉じると記録が消えます。','note'))
  action('分野選択に戻る',home)
  dock(panel.lastElementChild)
}
const invalid=questions.findIndex(q=>!q.subject?.trim()||!q.question?.trim()||!Array.isArray(q.choices)||q.choices.length<2||new Set(q.choices).size!==q.choices.length||!q.choices.includes(q.answer))
if(new Set(questions.map(questionId)).size!==questions.length)panel.textContent='問題IDが重複しています。quiz.js を確認してください。'
else if(invalid>=0||!questions.length||!id) panel.textContent='quiz.js のIDと問題データを確認してください。'+(invalid>=0?' 第'+(invalid+1)+'問':'')
else home()

function quizBack(){
  if(screenName==='home')return false
  if(screenName==='show' && answers.length<items.length &&
     !confirm('練習を終了しますか？ 途中の回答は保存されません。'))return true
  home()
  return true
}
