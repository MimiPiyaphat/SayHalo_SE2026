import React,{useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {ChevronLeft,ChevronRight,Settings,Check,SlidersHorizontal,Mic,ChartNoAxesColumn,LockKeyhole,Flame,Trophy,Zap,X,Headphones} from 'lucide-react'
import './style.css'

const places=[
 ['ห้องประชุม Pitch',500,'#8199ba','Pitch your idea in one minute.'],
 ['ประชุมออนไลน์',300,'#7089a2','Can you hear me clearly?'],
 ['ห้องสัมภาษณ์',150,'#ab5540','Tell me about yourself.'],
 ['ห้องเรียน (Classroom)',0,'#dfa354','What is your favorite subject?'],
 ['จุดประชาสัมพันธ์ (Info)',0,'#437fab','Where is the information desk?'],
 ['ร้านกาแฟ (Cafe)',0,'#b65932','Could I have an iced latte?']
]
function House({i}){
 const color=places[i][2], cafe=i===5, booth=i===4
 return <svg className="house" viewBox="0 0 150 145" aria-hidden="true">
 <ellipse cx="76" cy="113" rx="71" ry="24" fill="#797831" opacity=".33"/>
 <g transform={booth?'translate(20 30) scale(.74)':'translate(0 0)'} stroke="#84492f" strokeWidth="1.5" strokeLinejoin="round">
 <path d="M7 108L89 78L144 105L63 140Z" fill="#d7b68e"/>
 <path d="M15 52L65 75V132L15 108Z" fill={i===2?'#aa5539':'#dfa56a'}/>
 <path d="M65 75L136 45V103L65 132Z" fill={i===2?'#dd7950':'#ffe1a0'}/>
 {[0,1].map(side=><g key={side} transform={side?'translate(69 79) skewY(-22)':'translate(18 59) skewY(25)'}>
 {[0,1].map(row=>Array.from({length:side?3:2},(_,n)=>
 <g key={row*3+n} transform={'translate('+ (n*21+2)+' '+(row*24)+')'}>
 {side&&row&&n===1?<><rect width="16" height="27" fill="#874739"/><rect x="3" y="3" width="10" height="14" fill="#96caca"/><path d="M-3 27H19L23 32H-1Z" fill="#ead2ab"/></>:<>
 <rect width="16" height="19" rx="2" fill="#ffedbf"/><rect x="2" y="2" width="12" height="14" fill={i===1?'#63b3cb':'#558799'}/><path d="M8 2V17M2 9H14" stroke="#ffda9e"/><path d="M0 19H16" strokeWidth="3"/></>}
 </g>))}
 </g>)}
 <path d="M6 51L82 20L143 46L65 81Z" fill={color}/>
 <path d="M6 51L34 15L106 4L143 46L65 76Z" fill={color}/>
 <path d="M6 51L34 15L65 76Z" fill="#ffdb96"/>
 <path d="M34 15L106 4L143 46L65 76Z" fill="#fff" opacity=".15"/>
 {[1,2,3,4,5,6].map(j=><path key={j} d={'M'+(34+j*10)+' '+(15-j*1.55)+'l'+(31+j*.8)+' '+(61-j*2.7)} opacity=".28"/>)}
 <path d="M6 51L34 15L65 76L143 46" stroke="#fff0c8" strokeWidth="5" fill="none"/>
 {i===0&&<><ellipse cx="76" cy="43" rx="40" ry="17" fill="#ffe0af"/><path d="M40 41Q42 -2 76 6Q111 4 112 41Q78 63 40 41" fill={color}/><path d="M76 6Q53 20 59 48M76 6Q99 20 94 48M76 6V50" stroke="#ffe2b6" fill="none"/><circle cx="76" cy="6" r="5" fill="#ffca52"/></>}
 {cafe&&Array.from({length:8},(_,j)=><path key={j} transform={'translate('+(64+j*9)+' '+(77-j*3.7)+')'} d="M0 0L9 -4L17 9Q17 19 8 13Z" fill={j%2?'#fff0cb':'#f67938'}/>)}
 <circle cx="34" cy="43" r="10" fill="#fff4cf"/>{booth?<text x="31" y="49" fontSize="16">i</text>:<path d="M34 36V43L39 46" fill="none"/>}
 </g></svg>
}
function Park(){
 const road="M204 -30 Q320 48 166 120 T190 257 T170 395 T190 530 T170 662 T125 842"
 return <svg className="park" viewBox="0 0 360 800" aria-hidden="true">
 <defs>
 <linearGradient id="grass" x2="0" y2="1"><stop stopColor="#ffe69f"/><stop offset=".35" stopColor="#dae87c"/><stop offset="1" stopColor="#afd566"/></linearGradient>
 <radialGradient id="leaf" cx=".3" cy=".2" r=".8"><stop stopColor="#bee45a"/><stop offset="1" stopColor="#428449"/></radialGradient>
 <pattern id="stones" width="40" height="26" patternUnits="userSpaceOnUse"><rect width="40" height="26" fill="#ffedb7"/><path d="M0 1H40M0 14H40M10 1V14M30 14V27" stroke="#efd492" fill="none"/></pattern>
 </defs>
 <rect width="360" height="800" fill="url(#grass)"/>
 {Array.from({length:260},(_,j)=><path key={j} transform={'translate('+j*113%361+' '+j*79%799+')'} d="M0 0l-2 -5 4 3 3 -4 -1 6" fill="#87b34d" opacity=".46"/>)}
 {[76,69,61].map((w,j)=><path key={w} d={road} fill="none" stroke={['#cebb69','#fff6ca','url(#stones)'][j]} strokeWidth={w}/>)}
 {Array.from({length:14},(_,j)=><g key={j} transform={'translate('+(j%2?350:10)+' '+(86+j*53)+')'}>
 <rect x="-4" width="9" height="34" fill="#966039"/>
 <path d="M-25 8Q-38 -8 -21 -19Q-18 -46 4 -39Q24 -38 23 -16Q43 3 20 16Q-4 29 -25 8" fill="url(#leaf)"/>
 </g>)}
 {Array.from({length:12},(_,j)=><g key={j} transform={'translate('+([120,326,34,240][j%4])+' '+(191+Math.floor(j/2)*111)+')'}>
 {[0,1,2].map(k=><g key={k}><circle cx={k*10} cy={k%2*-6} r="10" fill="url(#leaf)"/><circle cx={k*10} cy={k%2*-6} r="3" fill={['#ffa1ad','#fff9cf','#ffbf46'][k]}/></g>)}</g>)}
 </svg>
}
function Building({i,open,labels}){
 const [name,cost]=places[i]
 return <button className={'place '+(i%2?'left':'right')} style={{top:(9+i*13.85)+'%'}} aria-label={name} onClick={()=>open(i)}>
 <House i={i}/>
 {labels&&<span className="tag"><strong>{cost?<LockKeyhole size={13}/>:<b style={{color:i===3?'#d95412':'green'}}>●</b>} {name}</strong>
 <small>{cost?cost+' EXP':<><em>{i===3?'กลาง':'ง่าย'}</em> <span style={{color:'#ec7700'}}>{'★'.repeat(i-3)}</span>{'★'.repeat(6-i)}</>}</small></span>}
 </button>
}
const worlds=[
 {
  title:'โลกฝึกซ้อม',
  subtitle:'Practice World • เล่นเป็นด่าน พักเสียงได้',
  image:'/planets/practice.webp',
  benefits:[
   [Check,'เล่นเป็นด่านบนแผนที่ 2D ตามสถานการณ์จริง'],
   [Check,'กดพักเสียง (Pause) ได้ ซ้อมสบายไม่กดดัน'],
   [Check,'สะสม EXP เพื่อปลดล็อกด่านระดับสูง']
  ],
  action:'เข้าสู่ดินแดนภารกิจ →'
 },
 {
  title:'โลกพรีเซนต์จริง',
  subtitle:'Open Presentation • ซ้อมเสมือนจริง',
  image:'/planets/presentation.webp',
  benefits:[
   [SlidersHorizontal,'กำหนดหัวข้อ เวลา และคำสำคัญ (Keywords) ได้เอง'],
   [Mic,'บันทึกต่อเนื่องไร้ปุ่มหยุด จำลองเวทีนำเสนอจริง'],
   [ChartNoAxesColumn,'ดูรายงานวิเคราะห์และติดตามผลผ่าน Dashboard']
  ],
  action:'ลุยซ้อมพรีเซนต์ →'
 }
]

function WorldSheet({close}){
 const [presentation,select]=useState(true)
 const start=useRef(null)
 const [drag,setDrag]=useState(null)
 const progress=drag ?? Number(presentation)

 function move(event){
  const origin=start.current
  if(origin?.id!==event.pointerId) return
  const dx=event.clientX-origin.x
  const dy=event.clientY-origin.y
  if(Math.abs(dx)<=Math.abs(dy)) return
  const offset=dx/event.currentTarget.clientWidth
  setDrag(Math.max(0,Math.min(1,Number(presentation)-offset)))
 }

 function cancelSwipe(){
  start.current=null
  setDrag(null)
 }

 function swipe(event){
  const origin=start.current
  if(origin?.id!==event.pointerId) return
  const dx=event.clientX-origin.x
  const dy=event.clientY-origin.y
  if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)) select(dx<0)
  cancelSwipe()
 }

 return <section className="worldSheet"
  onPointerDown={event=>{
   if(!event.isPrimary || event.button!==0 || event.target.closest('button')) return
   event.currentTarget.setPointerCapture(event.pointerId)
   start.current={id:event.pointerId,x:event.clientX,y:event.clientY}
  }}
  onPointerMove={move} onPointerUp={swipe} onPointerCancel={cancelSwipe}
  onKeyDown={event=>{
   if(event.key==='ArrowLeft') select(false)
   if(event.key==='ArrowRight') select(true)
  }}>
  <button className="close" aria-label="ปิด" onClick={close}><X/></button>
  <div className="worldTrack" data-dragging={drag!==null}
   style={{transform:`translateX(${-100*progress}%)`}}>
   {worlds.map(({title,subtitle,image,benefits,action},index)=>
    <div className="spotlight" key={title} inert={presentation!==Boolean(index)}>
     <div className="sky">
      <img src={image} alt="" draggable={false}
       style={{transform:`rotate(${(index-progress)*150}deg)`}}/>
     </div>
     <div className="details">
      <h1>{title}</h1>
      <p>{subtitle}</p>
      <ul>{benefits.map(([Icon,label])=><li key={label}><Icon/>{label}</li>)}</ul>
      <button disabled={Boolean(index)} onClick={close}>{action}</button>
     </div>
    </div>)}
  </div>
  <button className={presentation?'worldArrow previous':'worldArrow next'}
   aria-label={presentation?'ไปโลกฝึกซ้อม':'ไปโลกพรีเซนต์จริง'}
   onClick={()=>select(!presentation)}>
   {presentation?<ChevronLeft/>:<ChevronRight/>}
  </button>
  <div className="worldDots">
   {['โลกฝึกซ้อม','โลกพรีเซนต์จริง'].map((label,index)=>
    <button key={label} aria-label={label} aria-pressed={presentation===Boolean(index)}
     onClick={()=>select(Boolean(index))}/>)}
  </div>
 </section>
}

function App(){
 const dialog=useRef()
 const [active,set]=useState(5),[labels,toggle]=useState(true)
 const open=id=>{set(id);dialog.current.showModal()}
 const [name,cost,,phrase]=places[active]||[]
 return <main><Park/>
 {places.map(([key],i)=><Building key={key} {...{i,open,labels}}/>)}
 <header><div className="profile"><span className="avatar">🧑🏻</span><div>Arm0217　<em>Lv.3</em>　<em>🔥 3</em><div className="bar"/><small>150/300 EXP • Available 150</small></div></div>
 <button aria-label="สถิติ" onClick={()=>open('สถิติ')}><ChartNoAxesColumn/></button>
 <button aria-label="ตั้งค่า" onClick={()=>open('ตั้งค่า')}><Settings/></button></header>
 <span className="event"><Trophy/> Event x1.2</span>
 <footer><button onClick={()=>open('ฝึกอิสระ')}><Zap color="#cd5500"/> ฝึกอิสระ</button><button className="world" onClick={()=>open('โลกพรีเซนต์จริง')}><img src={worlds[1].image} alt={worlds[1].title} draggable={false}/>
 <span className="worldHint" aria-hidden="true">{worlds[1].title}</span>
 </button></footer>
 <dialog className={active==='โลกพรีเซนต์จริง'?'worldDialog':''} aria-label={active==='โลกพรีเซนต์จริง'?'เลือกโลก':undefined} ref={dialog} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
 {active==='โลกพรีเซนต์จริง'?<WorldSheet close={()=>dialog.current.close()}/>:<article><button aria-label="ปิด" className="close" onClick={()=>dialog.current.close()}><X/></button>
 {name&&<House i={active}/>}<h2>{name||active}</h2>
 {cost?<p>🔒 ใช้ {cost} EXP เพื่อปลดล็อก<br/>คุณมี 150 EXP</p>:active==='สถิติ'?<p>Lv.3 · 150/300 EXP<br/>ฝึกต่อเนื่อง 3 วัน</p>:active==='ตั้งค่า'?<label><input type="checkbox" checked={labels} onChange={()=>toggle(!labels)}/> แสดงป้ายชื่อตึก</label>:<>
 <p>ลองพูดประโยคนี้</p><h3 lang="en">{phrase||'How was your day?'}</h3>
 {'speechSynthesis' in window&&<button onClick={()=>{speechSynthesis.cancel();const voice=new SpeechSynthesisUtterance(phrase||'How was your day?');voice.lang='en-US';speechSynthesis.speak(voice)}}><Headphones/> ฟังตัวอย่าง</button>}</>}
 </article>}</dialog></main>
}
createRoot(document.getElementById('root')).render(<App/>)
