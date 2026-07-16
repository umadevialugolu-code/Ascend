import { useState, useEffect, useRef } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { notesAPI, quizAPI, flashcardAPI, taskAPI, authAPI } from './utils/api';

/* ═══════════════════════ QUIZ DATA ═══════════════════════ */
const QUIZ_DATA = {
  React: [
    {q:"What hook manages state in React?",options:["useEffect","useState","useRef","useContext"],ans:1},
    {q:"What does JSX stand for?",options:["JavaScript XML","Java Syntax Extension","JSON XML","JavaScript Extra"],ans:0},
    {q:"Which method renders a React component?",options:["ReactDOM.render()","React.create()","ReactDOM.mount()","React.render()"],ans:0},
    {q:"What is used to pass data to child components?",options:["state","props","hooks","context"],ans:1},
    {q:"useEffect runs after every?",options:["click","render","keystroke","mount only"],ans:1},
    {q:"Which hook is used for side effects?",options:["useState","useEffect","useRef","useMemo"],ans:1},
    {q:"What is the virtual DOM?",options:["A browser feature","A JS copy of real DOM","A database","A CSS tool"],ans:1},
  ],
  JavaScript: [
    {q:"Which is NOT a JavaScript data type?",options:["String","Boolean","Integer","Undefined"],ans:2},
    {q:"What does === check?",options:["value only","type only","value and type","reference"],ans:2},
    {q:"What does 'typeof null' return?",options:["null","undefined","object","string"],ans:2},
    {q:"Which method adds to end of array?",options:["push()","pop()","shift()","unshift()"],ans:0},
    {q:"What is a closure?",options:["A loop","Function with outer scope access","A class","An array method"],ans:1},
    {q:"What does async/await do?",options:["Handles errors","Handles promises","Handles loops","Handles events"],ans:1},
    {q:"Which method creates a new array?",options:["forEach","map","filter","reduce"],ans:1},
  ],
  HTML: [
    {q:"What does HTML stand for?",options:["Hyper Text Markup Language","High Tech Modern Language","Hyper Transfer Markup Language","Home Tool Markup Language"],ans:0},
    {q:"Which tag creates a hyperlink?",options:["<link>","<a>","<href>","<url>"],ans:1},
    {q:"Which tag is for largest heading?",options:["<h6>","<h1>","<heading>","<head>"],ans:1},
    {q:"What is the correct HTML for line break?",options:["<break>","<lb>","<br>","<newline>"],ans:2},
    {q:"Which attribute specifies alternate text for image?",options:["title","src","alt","href"],ans:2},
    {q:"Which tag defines a table row?",options:["<td>","<th>","<tr>","<table>"],ans:2},
    {q:"Which HTML element is used for JavaScript?",options:["<js>","<script>","<code>","<javascript>"],ans:1},
  ],
  CSS: [
    {q:"What does CSS stand for?",options:["Computer Style Sheets","Cascading Style Sheets","Creative Style System","Colorful Style Sheets"],ans:1},
    {q:"Which property changes text color?",options:["font-color","text-color","color","foreground-color"],ans:2},
    {q:"How to center a div horizontally?",options:["text-align:center","margin:auto","align:center","center:true"],ans:1},
    {q:"What is the default position value?",options:["relative","absolute","fixed","static"],ans:3},
    {q:"Which property controls element stacking?",options:["layer","z-index","position","stack"],ans:1},
    {q:"What does flexbox do?",options:["Adds color","Arranges elements","Adds animation","Adds borders"],ans:1},
    {q:"Which unit is relative to viewport width?",options:["px","em","vw","rem"],ans:2},
  ],
};

const LEVELS = [
  {lv:1,name:"Rookie",xp:0},{lv:2,name:"Learner",xp:100},
  {lv:3,name:"Scholar",xp:250},{lv:4,name:"Expert",xp:500},
  {lv:5,name:"Master",xp:1000},{lv:6,name:"Legend",xp:2000},
  {lv:7,name:"Champion",xp:4000},
];

const ALL_BADGES = [
  {id:"first_login", emoji:"🌱", name:"First Login",    desc:"Welcome to Ascend!"},
  {id:"first_note",  emoji:"📝", name:"Note Taker",     desc:"Created first note"},
  {id:"first_quiz",  emoji:"🧠", name:"Quiz Starter",   desc:"Completed first quiz"},
  {id:"streak_3",    emoji:"🔥", name:"On Fire",        desc:"3 day streak"},
  {id:"streak_7",    emoji:"⚡", name:"Week Warrior",   desc:"7 day streak"},
  {id:"xp_100",      emoji:"⭐", name:"XP Hunter",      desc:"Earned 100 XP"},
  {id:"xp_500",      emoji:"💎", name:"XP Legend",      desc:"Earned 500 XP"},
  {id:"perfect_quiz",emoji:"🏆", name:"Perfect Score",  desc:"100% on a quiz"},
  {id:"notes_5",     emoji:"📚", name:"Study Nerd",     desc:"Created 5 notes"},
  {id:"pomodoro",    emoji:"🍅", name:"Focused",        desc:"Completed a Pomodoro"},
];

const AI_RESPONSES = [
  ["focus",     "🎯 Break your work into 25-min Pomodoro sessions. Focus on ONE task — no multitasking!"],
  ["study",     "📚 Use spaced repetition! Review notes at 1 day, 1 week, 1 month for 80% better retention."],
  ["stress",    "🧘 Try box breathing: inhale 4 counts, hold 4, exhale 4, hold 4. Repeat 4 times to calm instantly."],
  ["motivat",   "🌱 Every session you complete earns XP! Small daily progress beats occasional big efforts every time."],
  ["note",      "✍️ Feynman Technique: explain concepts simply as if teaching a 10-year-old. Gaps = areas to study!"],
  ["quiz",      "🧠 Active recall through quizzes is proven more effective than re-reading. Test yourself daily!"],
  ["react",     "⚛️ Master hooks first: useState, useEffect, useContext. Then learn custom hooks for advanced patterns."],
  ["javascrip", "📜 Understand closures, promises, and async/await deeply — asked in every JS interview!"],
  ["pomodoro",  "🍅 25 min focus + 5 min break = one Pomodoro. After 4 cycles take a 15-30 min long break!"],
  ["tired",     "💤 A 20-min power nap restores alertness as effectively as caffeine — without the crash!"],
  ["help",      "🚀 I can help with: focus tips, study strategies, React/JS questions, motivation, stress management!"],
];

function getLvl(xp){ let r=LEVELS[0]; for(const l of LEVELS){if(xp>=l.xp)r=l;} return r; }
function getNextLvl(xp){ return LEVELS.find(l=>l.xp>xp)||null; }
function fmtTime(s){ return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`; }

/* ═══════════════════════ TOAST ═══════════════════════ */
let _tid=0;
function useToast(){
  const [toasts,setToasts]=useState([]);
  const add=(type,icon,title,msg='')=>{
    const id=++_tid;
    setToasts(p=>[...p,{id,type,icon,title,msg}]);
    setTimeout(()=>setToasts(p=>p.filter(t=>t.id!==id)),4500);
  };
  const rm=(id)=>setToasts(p=>p.filter(t=>t.id!==id));
  return{toasts,add,rm};
}

function ToastStack({toasts,rm}){
  return(
    <div className="toast-stack">
      {toasts.map(t=>(
        <div key={t.id} className={`toast toast-${t.type}`}>
          <span style={{fontSize:22}}>{t.icon}</span>
          <div className="toast-body">
            <div className="toast-title">{t.title}</div>
            {t.msg&&<div className="toast-msg">{t.msg}</div>}
          </div>
          <button className="toast-close" onClick={()=>rm(t.id)}>✕</button>
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════ AUTH PAGE ═══════════════════════ */
function AuthPage({showToast}){
  const {login,register}=useAuth();
  const [mode,setMode]=useState('login');
  const [form,setForm]=useState({name:'',email:'',password:''});
  const [loading,setLoading]=useState(false);
  const [err,setErr]=useState('');

  const submit=async()=>{
    setErr('');setLoading(true);
    try{
      if(mode==='login'){
        const res=await login(form.email,form.password);
        showToast('success','🚀','Welcome back!',`Hi ${res.user?.name}!`);
        if(res.dailyBonus) showToast('success','🪙','Daily Bonus!',`+${res.dailyBonus} coins!`);
      }else{
        if(!form.name.trim()){setErr('Name is required');setLoading(false);return;}
        if(!form.email.includes('@')){setErr('Valid email required');setLoading(false);return;}
        if(form.password.length<6){setErr('Password min 6 characters');setLoading(false);return;}
        await register(form.name,form.email,form.password);
        showToast('success','🌱','Account created!','Welcome to Ascend!');
      }
    }catch(e){setErr(e.response?.data?.message||'Check if backend is running on port 5000!');}
    setLoading(false);
  };

  return(
    <div className="auth-bg">
      <div className="auth-card">
        <div className="auth-hero">
          <div className="auth-logo">🚀</div>
          <h1 className="brand-title">Ascend</h1>
          <p className="brand-sub">Study. Track. Achieve.</p>
        </div>
        <div className="tab-row">
          <button className={`tab-btn${mode==='login'?' active':''}`} onClick={()=>{setMode('login');setErr('');}}>Login</button>
          <button className={`tab-btn${mode==='signup'?' active':''}`} onClick={()=>{setMode('signup');setErr('');}}>Sign Up</button>
        </div>
        {mode==='signup'&&(
          <div className="field">
            <label className="field-label">Full Name</label>
            <input className="input" placeholder="Your name" value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))}/>
          </div>
        )}
        <div className="field">
          <label className="field-label">Email</label>
          <input className="input" type="email" placeholder="you@email.com" value={form.email} onChange={e=>setForm(p=>({...p,email:e.target.value}))}/>
        </div>
        <div className="field" style={{marginBottom:20}}>
          <label className="field-label">Password</label>
          <input className="input" type="password" placeholder="••••••••" value={form.password} onChange={e=>setForm(p=>({...p,password:e.target.value}))} onKeyDown={e=>e.key==='Enter'&&submit()}/>
        </div>
        {err&&<div className="error-msg">⚠️ {err}</div>}
        <button className="btn-primary" onClick={submit} disabled={loading}>
          {loading?'⏳ Please wait...':(mode==='login'?'🚀 Login':'🌱 Create Account')}
        </button>
        <p className="auth-switch">
          {mode==='login'?"Don't have an account? ":"Already have an account? "}
          <span onClick={()=>{setMode(m=>m==='login'?'signup':'login');setErr('');}}>
            {mode==='login'?'Sign Up':'Login'}
          </span>
        </p>
      </div>
    </div>
  );
}

/* ═══════════════════════ DASHBOARD ═══════════════════════ */
function Dashboard({notes,showToast,setPage}){
  const {user}=useAuth();
  const lvl=getLvl(user?.xp||0);
  const nxt=getNextLvl(user?.xp||0);
  const prog=nxt?Math.round(((user.xp-lvl.xp)/(nxt.xp-lvl.xp))*100):100;

  const stats=[
    {icon:'⭐',val:user?.xp||0,label:'Total XP'},
    {icon:'🪙',val:user?.coins||0,label:'Coins'},
    {icon:'🔥',val:user?.streak||0,label:'Streak'},
    {icon:'📝',val:notes.length,label:'Notes'},
  ];

  const actions=[
    {icon:'📝',label:'New Note',page:'notes'},
    {icon:'🧠',label:'Take Quiz',page:'quiz'},
    {icon:'🍅',label:'Pomodoro',page:'pomodoro'},
    {icon:'🃏',label:'Flashcards',page:'flashcards'},
    {icon:'📋',label:'Study Plan',page:'planner'},
    {icon:'🏅',label:'Leaderboard',page:'leaderboard'},
    {icon:'🤖',label:'AI Chat',page:'chat'},
    {icon:'📊',label:'Statistics',page:'stats'},
  ];

  return(
    <div className="page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Dashboard 🏠</h2>
          <p className="page-sub">Good {new Date().getHours()<12?'Morning':'Afternoon'}, {user?.name}! 👋</p>
        </div>
        <div className="level-badge">Lv.{lvl.lv} {lvl.name}</div>
      </div>

      <div className="card xp-card">
        <div className="xp-header">
          <div>
            <div className="xp-title">Level {lvl.lv} — {lvl.name}</div>
            <div className="xp-sub">{nxt?`${nxt.xp-user.xp} XP to Level ${nxt.lv} (${nxt.name})`:'🎉 Max Level Reached!'}</div>
          </div>
          <div className="xp-number">{user?.xp||0} XP</div>
        </div>
        <div className="xp-track"><div className="xp-fill" style={{width:prog+'%'}}/></div>
      </div>

      <div className="stats-grid">
        {stats.map(s=>(
          <div key={s.label} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-val">{s.val}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <h3 className="card-title">⚡ Quick Actions</h3>
        <div className="quick-actions">
          {actions.map(a=>(
            <button key={a.page} className="quick-btn" onClick={()=>setPage(a.page)}>
              <span style={{fontSize:26}}>{a.icon}</span>
              <span>{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">📝 Recent Notes</h3>
        {notes.length===0
          ?<div className="empty-mini">No notes yet. <span className="link" onClick={()=>setPage('notes')}>Create one!</span></div>
          :notes.slice(0,3).map(n=>(
            <div key={n._id} className="mini-note-item">
              <span style={{fontSize:20}}>{n.subject==='React'?'⚛️':n.subject==='JavaScript'?'📜':n.subject==='CSS'?'🎨':n.subject==='HTML'?'🌐':n.subject==='Node.js'?'💚':'📝'}</span>
              <div>
                <div style={{fontWeight:700,fontSize:13,color:'var(--tx1)'}}>{n.title}</div>
                <div style={{fontSize:11,color:'var(--tx3)'}}>{n.subject} · {new Date(n.createdAt).toLocaleDateString()}</div>
              </div>
            </div>
          ))
        }
      </div>

      <div className="card">
        <h3 className="card-title">🏆 Badges Collection</h3>
        <div className="badges-preview">
          {ALL_BADGES.map(b=>(
            <div key={b.id} className="badge-preview-item" title={b.desc}>
              <div style={{fontSize:28}}>{b.emoji}</div>
              <div style={{fontSize:10,color:'var(--tx3)',marginTop:3,textAlign:'center'}}>{b.name}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════ STUDY SESSION ═══════════════════════ */
const SEASONS = {
  spring:{name:"Spring",emoji:"🌸",bg:"linear-gradient(180deg,#fce4ec,#c8e6c9,#81c784)",ground:"#2e7d32",particles:["🌸","🌺","🌷","🌼"],msg:"🌸 Petals bloom as you focus!"},
  summer:{name:"Summer",emoji:"☀️",bg:"linear-gradient(180deg,#fff9c4,#f9fbe7,#8bc34a)",ground:"#1b5e20",particles:["☀️","🦋","🌿","⭐"],msg:"☀️ Sunshine powers your focus!"},
  monsoon:{name:"Monsoon",emoji:"🌧️",bg:"linear-gradient(180deg,#607d8b,#78909c,#455a64)",ground:"#37474f",particles:[],rain:true,msg:"🌧️ Rain pours — so does your focus!"},
  autumn:{name:"Autumn",emoji:"🍂",bg:"linear-gradient(180deg,#ffe0b2,#ff8a65,#bf360c)",ground:"#bf360c",particles:["🍂","🍁","🍄","🌰"],msg:"🍂 Autumn clarity sharpens thoughts!"},
  winter:{name:"Winter",emoji:"❄️",bg:"linear-gradient(180deg,#e3f2fd,#90caf9,#1e88e5)",ground:"#0d47a1",particles:["❄️","⛄","✦","·"],snow:true,msg:"❄️ Icy clarity — razor sharp mind!"},
  dawn:{name:"Dawn",emoji:"🌅",bg:"linear-gradient(180deg,#fff3e0,#ffb74d,#ff7043)",ground:"#4e342e",particles:["🌅","🐦","🌄","⭐"],mist:true,msg:"🌅 Golden hour blesses your focus!"},
};

function StudySessionPage({showToast}){
  const {addXP}=useAuth();
  const [season,setSeason]=useState('spring');
  const [goal,setGoal]=useState('');
  const [duration,setDuration]=useState(25);
  const [active,setActive]=useState(false);
  const [timeLeft,setTimeLeft]=useState(25*60);
  const [elapsed,setElapsed]=useState(0);
  const [focused,setFocused]=useState(true);
  const [interruptions,setInterruptions]=useState(0);
  const timerRef=useRef(null);
  const s=SEASONS[season];

  // Rain drops
  const rains=s.rain?Array.from({length:25},(_,i)=>({left:((i*41+3)%94)+"%",h:10+(i*2)%8,dur:(0.35+(i*0.08)%0.4)+"s",delay:((i*0.22)%1.5)+"s"})):[];
  // Snow
  const snows=s.snow?Array.from({length:20},(_,i)=>({left:((i*43+9)%91)+"%",icon:["❄","❅","✦","·"][i%4],size:8+(i*2)%10,dur:(3+(i*0.3)%2.5)+"s",delay:((i*0.5)%3)+"s"})):[];
  // Particles
  const parts=s.particles.length>0?Array.from({length:8},(_,i)=>({left:((i*37+7)%85)+"%",top:((i*29+5)%60)+"%",icon:s.particles[i%s.particles.length],size:12+(i*2)%10,dur:(2+(i*0.3)%2)+"s",delay:((i*0.4)%3)+"s"})):[];

  const fmtT=(sec)=>`${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;
  const prog=active?Math.min(elapsed/(duration*60),1):0;

  useEffect(()=>{
    if(active){
      timerRef.current=setInterval(()=>{
        setElapsed(e=>e+1);
        setTimeLeft(t=>{
          if(t<=1){
            clearInterval(timerRef.current);
            endSession(true);
            return 0;
          }
          return t-1;
        });
      },1000);
    }else clearInterval(timerRef.current);
    return()=>clearInterval(timerRef.current);
  },[active]);

  const startSession=()=>{
    if(!goal.trim()){showToast('error','❌','Error','Please enter a study goal!');return;}
    setActive(true);setTimeLeft(duration*60);setElapsed(0);setFocused(true);setInterruptions(0);
  };

  const endSession=async(complete=false)=>{
    clearInterval(timerRef.current);
    setActive(false);
    const mins=Math.round(elapsed/60);
    const xp=Math.round((focused?1:0.5)*mins*2);
    await addXP(xp,Math.round(xp*0.3));
    showToast('success','🌿',complete?'Session Complete!':'Session Ended',`+${xp} XP earned!`);
    setGoal('');setTimeLeft(duration*60);setElapsed(0);
  };

  const toggleFocus=()=>{
    setFocused(f=>!f);
    if(focused)setInterruptions(i=>i+1);
  };

  return(
    <div className="page">
      <div className="page-header"><h2 className="page-title">Study Session 🌿</h2><p className="page-sub">Focus grows your world</p></div>

      {/* Season Scene */}
      <div style={{position:'relative',borderRadius:16,overflow:'hidden',minHeight:200,marginBottom:16,background:s.bg,boxShadow:'0 4px 24px rgba(0,0,0,0.4)'}}>
        {/* Weather */}
        <div style={{position:'absolute',inset:0,overflow:'hidden',pointerEvents:'none'}}>
          {rains.map((d,i)=><div key={i} style={{position:'absolute',left:d.left,width:2,height:d.h,background:'linear-gradient(to bottom,transparent,rgba(100,181,246,0.85))',borderRadius:2,animation:`rain-fall ${d.dur} linear ${d.delay} infinite`}}/>)}
          {snows.map((f,i)=><span key={i} style={{position:'absolute',left:f.left,fontSize:f.size,animation:`snow-drift ${f.dur} linear ${f.delay} infinite`}}>{f.icon}</span>)}
          {parts.map((p,i)=><span key={i} style={{position:'absolute',left:p.left,top:p.top,fontSize:p.size,animation:`float ${p.dur} ease-in-out ${p.delay} infinite`}}>{p.icon}</span>)}
          {s.mist&&<div style={{position:'absolute',bottom:0,left:0,right:0,height:'40%',background:'linear-gradient(to top,rgba(255,245,200,0.5),transparent)',animation:'mist-drift 7s ease-in-out infinite'}}/>}
        </div>
        {/* Labels */}
        <div style={{position:'absolute',top:10,left:10}}>
          <span style={{background:'rgba(0,0,0,0.3)',color:'#fff',padding:'3px 10px',borderRadius:20,fontSize:11,fontWeight:700,backdropFilter:'blur(8px)'}}>{s.emoji} {s.name}</span>
        </div>
        {/* Ground */}
        <div style={{position:'absolute',bottom:0,left:0,right:0,height:50,background:`linear-gradient(to top,${s.ground}cc,transparent)`}}/>
        {/* Plants */}
        <div style={{position:'absolute',bottom:0,left:0,right:0,display:'flex',justifyContent:'space-around',alignItems:'flex-end',padding:'0 10px 6px',height:70}}>
          {['🌱','🌿','🌳','🌲','🌸'].map((pl,i)=>(
            <div key={i} style={{display:'flex',flexDirection:'column',alignItems:'center',animation:`plant-sway ${2.4+i*0.25}s ease-in-out ${i*0.4}s infinite`}}>
              <span style={{fontSize:20+i*4,textShadow:focused?`0 0 8px #4ade80`:'none',transition:'all 0.5s'}}>{pl}</span>
              <div style={{width:3,height:6+i*2,background:focused?'#4ade80':'#6b8c6b',borderRadius:2}}/>
            </div>
          ))}
        </div>
      </div>

      {!active?(
        <div className="card">
          <h3 className="card-title">🌱 Setup Session</h3>
          <div className="field">
            <label className="field-label">Study Goal</label>
            <input className="input" placeholder="e.g. React Hooks Chapter 3" value={goal} onChange={e=>setGoal(e.target.value)} onKeyDown={e=>e.key==='Enter'&&startSession()}/>
          </div>
          <div className="field">
            <label className="field-label">Select Season</label>
            <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
              {Object.entries(SEASONS).map(([id,sv])=>(
                <button key={id} onClick={()=>setSeason(id)} style={{padding:'7px 14px',borderRadius:20,border:`2px solid ${season===id?'#4ade80':'rgba(74,222,128,0.2)'}`,background:season===id?'rgba(74,222,128,0.15)':'transparent',color:season===id?'#4ade80':'var(--tx3)',fontWeight:700,fontSize:12,cursor:'pointer',transition:'all 0.2s'}}>
                  {sv.emoji} {sv.name}
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <label className="field-label">Duration — {duration}m</label>
            <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
              {[15,25,45,60,90].map(d=>(
                <button key={d} onClick={()=>setDuration(d)} style={{padding:'6px 14px',borderRadius:20,border:`2px solid ${duration===d?'#4ade80':'rgba(74,222,128,0.2)'}`,background:duration===d?'rgba(74,222,128,0.15)':'transparent',color:duration===d?'#4ade80':'var(--tx3)',fontWeight:700,fontSize:12,cursor:'pointer',transition:'all 0.2s'}}>
                  {d}m
                </button>
              ))}
            </div>
          </div>
          <button className="btn-primary" onClick={startSession} disabled={!goal.trim()}>🌱 Begin Focus Session</button>
        </div>
      ):(
        <div className="card">
          <div style={{textAlign:'center',marginBottom:12}}>
            <div style={{fontSize:11,color:'var(--tx4)',textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:4}}>Currently Studying</div>
            <div style={{fontSize:15,fontWeight:700,color:'var(--tx1)'}}>{goal}</div>
          </div>
          <div style={{textAlign:'center',marginBottom:12}}>
            <div style={{fontFamily:'serif',fontSize:54,fontWeight:700,color:timeLeft<60?'#f87171':timeLeft<300?'#fbbf24':'var(--tx1)',lineHeight:1}}>{fmtT(timeLeft)}</div>
            <div style={{fontSize:11,color:'var(--tx4)',marginTop:4}}>remaining</div>
          </div>
          <div className="xp-track" style={{marginBottom:14}}>
            <div className="xp-fill" style={{width:`${prog*100}%`}}/>
          </div>
          {[
            {label:'Focus Score',val:focused?'High 🟢':'Low 🔴',pct:focused?90:20,color:focused?'#4ade80':'#f87171'},
            {label:'Interruptions',val:interruptions,pct:Math.max(0,100-interruptions*12),color:interruptions<3?'#4ade80':'#f87171'},
            {label:'Progress',val:Math.round(prog*100)+'%',pct:prog*100,color:'#4ade80'},
          ].map(m=>(
            <div key={m.label} style={{marginBottom:10}}>
              <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
                <span style={{fontSize:11,color:'var(--tx3)',fontWeight:600}}>{m.label}</span>
                <span style={{fontSize:12,fontWeight:700,color:m.color}}>{m.val}</span>
              </div>
              <div className="xp-track"><div style={{height:'100%',borderRadius:8,width:`${m.pct}%`,background:m.color,transition:'width 0.4s'}}/></div>
            </div>
          ))}
          <div onClick={toggleFocus} style={{borderRadius:10,padding:'11px 14px',fontSize:13,fontWeight:600,textAlign:'center',marginBottom:10,cursor:'pointer',background:focused?'rgba(74,222,128,0.1)':'rgba(249,115,22,0.1)',color:focused?'#4ade80':'#fb923c',border:`1.5px solid ${focused?'rgba(74,222,128,0.25)':'rgba(249,115,22,0.25)'}`}}>
            {focused?s.msg:'🌧️ Return to your study — plants need you!'}<div style={{fontSize:10,marginTop:3,opacity:0.6}}>(tap to toggle focus)</div>
          </div>
          <button className="btn-secondary" style={{width:'100%',padding:12}} onClick={()=>endSession(false)}>End Session Early</button>
        </div>
      )}
    </div>
  );
}
/* ═══════════════════════ PDF READER ═══════════════════════ */
function LibraryPage({showToast}){
  const [files,setFiles]=useState([]);
  const [openFile,setOpenFile]=useState(null);
  const [isDrag,setIsDrag]=useState(false);
  const fileRef=useRef();

  const handleFile=(file)=>{
    if(!file)return;
    const isPDF=file.type==='application/pdf';
    const isTxt=file.type.startsWith('text/')||file.name.endsWith('.txt')||file.name.endsWith('.md');
    if(!isPDF&&!isTxt){showToast('error','❌','Error','Upload PDF, TXT or MD files only');return;}
    const rd=new FileReader();
    rd.onload=e=>{
      const nf={id:Date.now(),name:file.name,type:isPDF?'pdf':'text',size:(file.size/1024).toFixed(1)+' KB',date:'Just now',dataUrl:isPDF?e.target.result:null,textContent:isPDF?null:e.target.result};
      setFiles(p=>[nf,...p]);
      showToast('success','📄','File uploaded!',file.name);
    };
    if(isPDF)rd.readAsDataURL(file);
    else rd.readAsText(file);
  };

  if(openFile) return(
    <div className="page">
      <button className="btn-secondary" style={{marginBottom:12}} onClick={()=>setOpenFile(null)}>← Back</button>
      <div style={{background:'#fff',border:'1.5px solid var(--border)',borderRadius:16,overflow:'hidden'}}>
        <div style={{display:'flex',alignItems:'center',gap:10,padding:'12px 16px',background:'var(--glass)',borderBottom:'1px solid var(--border)'}}>
          <span style={{fontSize:22}}>📄</span>
          <div style={{flex:1}}>
            <div style={{fontSize:13,fontWeight:700,color:'var(--tx1)'}}>{openFile.name}</div>
            <div style={{fontSize:10,color:'var(--tx3)'}}>{openFile.size} · {openFile.date}</div>
          </div>
        </div>
        {openFile.type==='text'?(
          <div style={{padding:20,fontFamily:'Nunito,sans-serif',fontSize:14,lineHeight:1.8,color:'#1a1a1a',whiteSpace:'pre-wrap',wordBreak:'break-word',maxHeight:'65vh',overflowY:'auto',background:'#fffef5'}}>
            {openFile.textContent||'(No content)'}
          </div>
        ):(
          <div style={{padding:20,background:'#fff5f5',maxHeight:'65vh',overflowY:'auto'}}>
            <div style={{background:'rgba(74,222,128,0.1)',border:'1px solid rgba(74,222,128,0.3)',borderRadius:8,padding:12,marginBottom:16,fontSize:12,color:'#065f46'}}>
              📄 PDF uploaded successfully! For full PDF rendering, this app uses the browser's built-in PDF viewer.
            </div>
            <iframe src={openFile.dataUrl} width="100%" height="500px" style={{border:'none',borderRadius:8}} title={openFile.name}/>
          </div>
        )}
      </div>
    </div>
  );

  return(
    <div className="page">
      <div className="page-header"><h2 className="page-title">Library 📚</h2><p className="page-sub">Upload and read your study materials</p></div>
      <div className={`upload-zone${isDrag?' dragging':''}`}
        onClick={()=>fileRef.current?.click()}
        onDragOver={e=>{e.preventDefault();setIsDrag(true);}}
        onDragLeave={()=>setIsDrag(false)}
        onDrop={e=>{e.preventDefault();setIsDrag(false);handleFile(e.dataTransfer.files[0]);}}>
        <input ref={fileRef} type="file" accept=".pdf,.txt,.md,text/*" style={{display:'none'}} onChange={e=>handleFile(e.target.files[0])}/>
        <div style={{fontSize:44,marginBottom:10}}>📂</div>
        <div style={{fontSize:14,fontWeight:600,color:'var(--tx2)'}}>Tap or drag to upload</div>
        <div style={{fontSize:11,color:'var(--tx4)',marginTop:4}}>PDF files → opens in viewer · TXT/MD → readable text</div>
      </div>
      {files.length===0&&<div className="empty-state" style={{marginTop:16}}><div style={{fontSize:40,marginBottom:10}}>📚</div><p>No files yet. Upload your study materials!</p></div>}
      {files.map(f=>(
        <div key={f.id} className="mini-note-item" style={{cursor:'pointer',marginTop:8}} onClick={()=>setOpenFile(f)}>
          <span style={{fontSize:28}}>{f.type==='pdf'?'📄':'📝'}</span>
          <div style={{flex:1}}>
            <div style={{fontWeight:700,fontSize:13,color:'var(--tx1)'}}>{f.name}</div>
            <div style={{fontSize:11,color:'var(--tx3)'}}>{f.size} · {f.date}</div>
          </div>
          <span style={{color:'var(--tx3)'}}>›</span>
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════ NOTES ═══════════════════════ */
function NotesPage({notes,setNotes,showToast}){
  const {addXP}=useAuth();
  const [form,setForm]=useState({title:'',content:'',subject:'React'});
  const [search,setSearch]=useState('');
  const [showForm,setShowForm]=useState(false);
  const [editId,setEditId]=useState(null);
  const [filter,setFilter]=useState('All');

  const subjects=['All','React','JavaScript','HTML','CSS','Node.js','MongoDB','Python','Java','Other'];
  const filtered=notes.filter(n=>
    (filter==='All'||n.subject===filter)&&
    (n.title.toLowerCase().includes(search.toLowerCase())||n.content.toLowerCase().includes(search.toLowerCase()))
  );

  const save=async()=>{
    if(!form.title.trim()){showToast('error','❌','Error','Title is required!');return;}
    if(!form.content.trim()){showToast('error','❌','Error','Content is required!');return;}
    try{
      if(editId){
        const res=await notesAPI.update(editId,form);
        setNotes(p=>p.map(n=>n._id===editId?res.data.data:n));
        showToast('success','✅','Note updated!','');
        setEditId(null);
      }else{
        const res=await notesAPI.create(form);
        setNotes(p=>[res.data.data,...p]);
        await addXP(10,5);
        showToast('success','📝','Note created!','+10 XP +5 Coins!');
      }
      setForm({title:'',content:'',subject:'React'});
      setShowForm(false);
    }catch(e){showToast('error','❌','Error',e.response?.data?.message||'Failed to save');}
  };

  const del=async(id)=>{
    if(!window.confirm('Delete this note?'))return;
    try{
      await notesAPI.delete(id);
      setNotes(p=>p.filter(n=>n._id!==id));
      showToast('info','🗑️','Note deleted','');
    }catch(e){showToast('error','❌','Error','Failed to delete');}
  };

  const startEdit=(note)=>{
    setForm({title:note.title,content:note.content,subject:note.subject});
    setEditId(note._id);setShowForm(true);window.scrollTo(0,0);
  };

  const togglePin=async(note)=>{
    try{
      const res=await notesAPI.update(note._id,{pinned:!note.pinned});
      setNotes(p=>p.map(n=>n._id===note._id?res.data.data:n));
    }catch(e){}
  };

  return(
    <div className="page">
      <div className="page-header">
        <div><h2 className="page-title">Notes 📝</h2><p className="page-sub">{notes.length} notes · +10 XP per note</p></div>
        <button className="btn-primary" style={{width:'auto',padding:'10px 20px'}} onClick={()=>{setShowForm(v=>!v);setEditId(null);setForm({title:'',content:'',subject:'React'});}}>
          {showForm?'✕ Cancel':'+ New Note'}
        </button>
      </div>

      {showForm&&(
        <div className="card form-card">
          <h3 className="card-title">{editId?'✏️ Edit Note':'📝 New Note'}</h3>
          <div className="field"><label className="field-label">Title</label><input className="input" placeholder="Note title..." value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))}/></div>
          <div className="field"><label className="field-label">Content</label><textarea className="input" rows={5} placeholder="Write your notes here..." value={form.content} onChange={e=>setForm(p=>({...p,content:e.target.value}))}/></div>
          <div className="field">
            <label className="field-label">Subject</label>
            <select className="input" value={form.subject} onChange={e=>setForm(p=>({...p,subject:e.target.value}))}>
              {['React','JavaScript','HTML','CSS','Node.js','MongoDB','Python','Java','Other'].map(s=><option key={s}>{s}</option>)}
            </select>
          </div>
          <div style={{display:'flex',gap:10}}>
            <button className="btn-primary" onClick={save}>💾 Save Note</button>
            <button className="btn-secondary" onClick={()=>{setShowForm(false);setEditId(null);}}>Cancel</button>
          </div>
        </div>
      )}

      <div className="search-box">
        <span>🔍</span>
        <input className="search-input" placeholder="Search notes..." value={search} onChange={e=>setSearch(e.target.value)}/>
        {search&&<button onClick={()=>setSearch('')} style={{background:'none',border:'none',color:'var(--tx3)',cursor:'pointer'}}>✕</button>}
      </div>

      <div className="filter-chips">
        {subjects.map(s=><button key={s} className={`filter-chip${filter===s?' active':''}`} onClick={()=>setFilter(s)}>{s}</button>)}
      </div>

      {filtered.length===0
        ?<div className="empty-state"><div style={{fontSize:48,marginBottom:12}}>📓</div><p>{search?'No notes match search':'No notes yet — create your first!'}</p></div>
        :filtered.map(n=>(
          <div key={n._id} className="note-card">
            <div className="note-header">
              <div className="note-title">{n.pinned?'📌 ':''}{n.title}</div>
              <span className="subject-tag">{n.subject}</span>
            </div>
            <div className="note-content">{n.content}</div>
            <div className="note-footer">
              <span className="note-date">{new Date(n.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</span>
              <div style={{display:'flex',gap:8}}>
                <button className="btn-sm" onClick={()=>togglePin(n)}>{n.pinned?'📌':'Pin'}</button>
                <button className="btn-sm" onClick={()=>startEdit(n)}>✏️ Edit</button>
                <button className="btn-sm danger" onClick={()=>del(n._id)}>🗑️</button>
              </div>
            </div>
          </div>
        ))
      }
    </div>
  );
}

/* ═══════════════════════ QUIZ ═══════════════════════ */
function QuizPage({showToast}){
  const {addXP}=useAuth();
  const [cat,setCat]=useState(null);
  const [current,setCurrent]=useState(0);
  const [selected,setSelected]=useState(null);
  const [score,setScore]=useState(0);
  const [done,setDone]=useState(false);
  const [timeLeft,setTimeLeft]=useState(30);
  const timerRef=useRef(null);

  useEffect(()=>{
    if(!cat||done||selected!==null)return;
    setTimeLeft(30);
    timerRef.current=setInterval(()=>{
      setTimeLeft(p=>{
        if(p<=1){clearInterval(timerRef.current);handleNext(true);return 30;}
        return p-1;
      });
    },1000);
    return()=>clearInterval(timerRef.current);
  },[current,cat,done]);

  const handleSelect=(i)=>{
    if(selected!==null)return;
    clearInterval(timerRef.current);
    setSelected(i);
  };

  const handleNext=async(timeout=false)=>{
    clearInterval(timerRef.current);
    const questions=QUIZ_DATA[cat];
    const isCorrect=!timeout&&selected===questions[current].ans;
    const newScore=isCorrect?score+1:score;
    if(!timeout)setScore(newScore);
    if(current+1>=questions.length){
      setDone(true);
      const xpEarned=newScore*20;
      const coinsEarned=newScore*5;
      await addXP(xpEarned,coinsEarned);
      try{await quizAPI.saveResult({category:cat,score:newScore,total:questions.length,timeTaken:0});}catch(e){}
      showToast('success','🏆','Quiz Complete!',`+${xpEarned} XP earned!`);
    }else{
      setCurrent(p=>p+1);
      setSelected(null);
    }
  };

  const reset=()=>{setCat(null);setCurrent(0);setScore(0);setSelected(null);setDone(false);clearInterval(timerRef.current);};

  if(!cat) return(
    <div className="page">
      <div className="page-header"><div><h2 className="page-title">Quiz 🧠</h2><p className="page-sub">Test your knowledge · Earn XP!</p></div></div>
      <div className="quiz-cats">
        {Object.entries(QUIZ_DATA).map(([name,qs])=>(
          <div key={name} className="quiz-cat-card" onClick={()=>{setCat(name);setCurrent(0);setScore(0);setSelected(null);setDone(false);}}>
            <div style={{fontSize:44,marginBottom:10}}>{name==='React'?'⚛️':name==='JavaScript'?'📜':name==='HTML'?'🌐':'🎨'}</div>
            <div style={{fontSize:16,fontWeight:700,color:'var(--tx1)',marginBottom:4}}>{name}</div>
            <div style={{fontSize:12,color:'var(--tx3)'}}>{qs.length} questions · {qs.length*20} XP max</div>
          </div>
        ))}
      </div>
    </div>
  );

  if(done){
    const pct=Math.round((score/QUIZ_DATA[cat].length)*100);
    return(
      <div className="page">
        <div className="result-card">
          <div style={{fontSize:72,marginBottom:12}}>{pct===100?'🏆':pct>=60?'⭐':'📚'}</div>
          <h2 style={{fontFamily:'serif',fontSize:28,color:'var(--tx1)',marginBottom:8}}>Quiz Complete!</h2>
          <div className="score-big">{score}/{QUIZ_DATA[cat].length}</div>
          <div style={{fontSize:28,color:'var(--g6)',fontWeight:700,marginBottom:4}}>{pct}%</div>
          <div style={{fontSize:14,color:'var(--tx3)',marginBottom:6}}>XP: +{score*20} · Coins: +{score*5}</div>
          <div style={{fontSize:14,fontWeight:600,marginBottom:24,color:pct===100?'#4ade80':pct>=60?'#fbbf24':'#f87171'}}>
            {pct===100?'🎉 Perfect Score!':pct>=60?'💪 Great job!':'📚 Keep practicing!'}
          </div>
          <div style={{display:'flex',gap:12,justifyContent:'center',flexWrap:'wrap'}}>
            <button className="btn-primary" style={{width:'auto',padding:'11px 22px'}} onClick={()=>{setCurrent(0);setScore(0);setSelected(null);setDone(false);}}>🔄 Retry</button>
            <button className="btn-secondary" onClick={reset}>← Categories</button>
          </div>
        </div>
      </div>
    );
  }

  const q=QUIZ_DATA[cat][current];
  return(
    <div className="page">
      <div className="page-header">
        <div><h2 className="page-title">{cat} Quiz 🧠</h2><p className="page-sub">Q{current+1} of {QUIZ_DATA[cat].length} · Score: {score}</p></div>
        <div className={`timer-badge${timeLeft<=10?' danger':''}`}>⏱️ {timeLeft}s</div>
      </div>
      <div className="quiz-progress-bar"><div style={{height:'100%',borderRadius:4,background:'var(--g5)',width:`${(current/QUIZ_DATA[cat].length)*100}%`,transition:'width 0.3s'}}/></div>
      <div className="card quiz-card">
        <div className="quiz-question">{q.q}</div>
        <div className="quiz-options">
          {q.options.map((opt,i)=>(
            <button key={i}
              className={`quiz-option${selected===i?(i===q.ans?' correct':' wrong'):''}${selected!==null&&i===q.ans?' correct':''}`}
              onClick={()=>handleSelect(i)} disabled={selected!==null}>
              <span className="opt-letter">{['A','B','C','D'][i]}</span>
              <span style={{flex:1}}>{opt}</span>
              {selected!==null&&i===q.ans&&<span>✅</span>}
              {selected===i&&i!==q.ans&&<span>❌</span>}
            </button>
          ))}
        </div>
        {selected!==null&&(
          <button className="btn-primary" style={{marginTop:16}} onClick={()=>handleNext()}>
            {current+1===QUIZ_DATA[cat].length?'🏆 Finish Quiz':'Next Question →'}
          </button>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════ POMODORO ═══════════════════════ */
function PomodoroPage({showToast}){
  const {addXP}=useAuth();
  const MODES=[{id:'focus',label:'Focus',mins:25},{id:'short',label:'Short Break',mins:5},{id:'long',label:'Long Break',mins:15}];
  const [mode,setMode]=useState('focus');
  const [timeLeft,setTimeLeft]=useState(25*60);
  const [running,setRunning]=useState(false);
  const [cycles,setCycles]=useState(0);
  const timerRef=useRef(null);

  useEffect(()=>{
    if(running){
      timerRef.current=setInterval(()=>{
        setTimeLeft(p=>{
          if(p<=1){
            clearInterval(timerRef.current);setRunning(false);
            if(mode==='focus'){
              setCycles(c=>c+1);
              addXP(25,10);
              showToast('success','🍅','Pomodoro Done!','+25 XP +10 Coins!');
            }else{showToast('info','☕','Break Over!','Ready to focus?');}
            return 0;
          }
          return p-1;
        });
      },1000);
    }else{clearInterval(timerRef.current);}
    return()=>clearInterval(timerRef.current);
  },[running,mode]);

  const switchMode=(m)=>{setMode(m);setRunning(false);setTimeLeft(MODES.find(x=>x.id===m).mins*60);clearInterval(timerRef.current);};
  const total=MODES.find(m2=>m2.id===mode).mins*60;
  const frac=timeLeft/total;
  const R=85;const C=2*Math.PI*R;
  const color=mode==='focus'?'#4ade80':mode==='short'?'#14b8a6':'#3b82f6';

  return(
    <div className="page">
      <div className="page-header"><div><h2 className="page-title">Pomodoro 🍅</h2><p className="page-sub">{cycles} cycles · +25 XP per cycle</p></div></div>
      <div className="pomo-modes">
        {MODES.map(m=><button key={m.id} className={`pomo-mode-btn${mode===m.id?' active':''}`} onClick={()=>switchMode(m.id)}>{m.label}</button>)}
      </div>
      <div className="pomo-ring-wrap">
        <svg width={210} height={210} style={{transform:'rotate(-90deg)'}}>
          <circle cx={105} cy={105} r={R} fill="none" stroke="rgba(74,222,128,0.1)" strokeWidth={10}/>
          <circle cx={105} cy={105} r={R} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={C*(1-frac)} style={{transition:'stroke-dashoffset 1s linear'}}/>
        </svg>
        <div className="pomo-center">
          <div className="pomo-mode-label">{MODES.find(m=>m.id===mode).label}</div>
          <div className="pomo-time">{fmtTime(timeLeft)}</div>
          <div className="pomo-status">{running?'● Running':'● Paused'}</div>
        </div>
      </div>
      <div className="pomo-controls">
        <button className="btn-circle" onClick={()=>{setRunning(false);setTimeLeft(MODES.find(m=>m.id===mode).mins*60);}}>⟳</button>
        <button className="btn-primary" style={{width:140,padding:'14px'}} onClick={()=>setRunning(r=>!r)}>{running?'⏸ Pause':'▶ Start'}</button>
        <button className="btn-circle" onClick={()=>switchMode(mode==='focus'?'short':'focus')}>⏭</button>
      </div>
      <div className="card">
        <h3 className="card-title">💡 Tips</h3>
        {['Work 25 min → Break 5 min → Repeat 4× → Long break 15 min','Each Pomodoro = +25 XP + 10 Coins earned!','One task per Pomodoro — no multitasking!','After 4 cycles, take a 15-30 min long break.'].map((t,i)=>(
          <div key={i} className="tip-item"><span className="tip-num">{i+1}</span><span>{t}</span></div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════ FLASHCARDS ═══════════════════════ */
function FlashcardsPage({showToast}){
  const {addXP}=useAuth();
  const [cards,setCards]=useState([]);
  const [showForm,setShowForm]=useState(false);
  const [form,setForm]=useState({question:'',answer:'',subject:'React'});
  const [flipped,setFlipped]=useState({});
  const [filter,setFilter]=useState('All');
  const [loading,setLoading]=useState(true);

  useEffect(()=>{
    flashcardAPI.getAll().then(res=>{setCards(res.data.data||[]);setLoading(false);}).catch(()=>setLoading(false));
  },[]);

  const save=async()=>{
    if(!form.question.trim()||!form.answer.trim()){showToast('error','❌','Error','Question and answer required!');return;}
    try{
      const res=await flashcardAPI.create(form);
      setCards(p=>[res.data.data,...p]);
      await addXP(5,2);
      setForm({question:'',answer:'',subject:'React'});
      setShowForm(false);
      showToast('success','🃏','Flashcard created!','+5 XP');
    }catch(e){showToast('error','❌','Error','Failed to create');}
  };

  const del=async(id)=>{
    try{await flashcardAPI.delete(id);setCards(p=>p.filter(c=>c._id!==id));showToast('info','🗑️','Deleted','');}
    catch(e){}
  };

  const toggleMaster=async(card)=>{
    try{
      const res=await flashcardAPI.update(card._id,{mastered:!card.mastered});
      setCards(p=>p.map(c=>c._id===card._id?res.data.data:c));
      if(!card.mastered)showToast('success','✅','Mastered!','+2 XP');
      if(!card.mastered)await addXP(2,1);
    }catch(e){}
  };

  const filtered=cards.filter(c=>filter==='All'||c.subject===filter);

  return(
    <div className="page">
      <div className="page-header">
        <div><h2 className="page-title">Flashcards 🃏</h2><p className="page-sub">{cards.length} cards · Tap to flip!</p></div>
        <button className="btn-primary" style={{width:'auto',padding:'10px 20px'}} onClick={()=>setShowForm(v=>!v)}>
          {showForm?'✕ Cancel':'+ New Card'}
        </button>
      </div>

      {showForm&&(
        <div className="card form-card">
          <h3 className="card-title">🃏 New Flashcard</h3>
          <div className="field"><label className="field-label">Question</label><textarea className="input" rows={3} placeholder="Question..." value={form.question} onChange={e=>setForm(p=>({...p,question:e.target.value}))}/></div>
          <div className="field"><label className="field-label">Answer</label><textarea className="input" rows={3} placeholder="Answer..." value={form.answer} onChange={e=>setForm(p=>({...p,answer:e.target.value}))}/></div>
          <div className="field">
            <label className="field-label">Subject</label>
            <select className="input" value={form.subject} onChange={e=>setForm(p=>({...p,subject:e.target.value}))}>
              {['React','JavaScript','HTML','CSS','Node.js','MongoDB','Python','Java','Other'].map(s=><option key={s}>{s}</option>)}
            </select>
          </div>
          <button className="btn-primary" onClick={save}>💾 Create Card</button>
        </div>
      )}

      <div className="filter-chips">
        {['All','React','JavaScript','HTML','CSS','Node.js','Other'].map(s=>(
          <button key={s} className={`filter-chip${filter===s?' active':''}`} onClick={()=>setFilter(s)}>{s}</button>
        ))}
      </div>

      {loading&&<div className="empty-state"><div className="loader"/></div>}
      {!loading&&filtered.length===0&&<div className="empty-state"><div style={{fontSize:48,marginBottom:12}}>🃏</div><p>No flashcards yet. Create your first!</p></div>}

      {filtered.map(card=>(
        <div key={card._id}>
          <div className={`flashcard-wrap${card.mastered?' mastered':''}`} onClick={()=>setFlipped(p=>({...p,[card._id]:!p[card._id]}))}>
            <div className={`flashcard${flipped[card._id]?' flipped':''}`}>
              <div className="flashcard-front">
                <div>
                  <div style={{fontSize:11,color:'var(--tx4)',textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:10}}>Question</div>
                  <div style={{fontSize:15,fontWeight:600}}>{card.question}</div>
                  <div style={{fontSize:11,color:'var(--tx4)',marginTop:14}}>Tap to reveal answer →</div>
                </div>
              </div>
              <div className="flashcard-back">
                <div>
                  <div style={{fontSize:11,color:'rgba(74,222,128,0.7)',textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:10}}>Answer</div>
                  <div style={{fontSize:15,fontWeight:600}}>{card.answer}</div>
                </div>
              </div>
            </div>
          </div>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16,padding:'0 2px'}}>
            <span className="subject-tag">{card.subject}</span>
            <div style={{display:'flex',gap:8}}>
              <button className={`btn-sm${card.mastered?' active-green':''}`} onClick={()=>toggleMaster(card)}>
                {card.mastered?'✅ Mastered':'Mark Mastered'}
              </button>
              <button className="btn-sm danger" onClick={()=>del(card._id)}>🗑️</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════ STUDY PLANNER ═══════════════════════ */
function PlannerPage({showToast}){
  const {addXP}=useAuth();
  const [tasks,setTasks]=useState([]);
  const [form,setForm]=useState({title:'',subject:'React',priority:'Medium'});
  const [showForm,setShowForm]=useState(false);
  const [loading,setLoading]=useState(true);

  useEffect(()=>{
    taskAPI.getAll().then(res=>{setTasks(res.data.data||[]);setLoading(false);}).catch(()=>setLoading(false));
  },[]);

  const save=async()=>{
    if(!form.title.trim()){showToast('error','❌','Error','Task title required!');return;}
    try{
      const res=await taskAPI.create(form);
      setTasks(p=>[res.data.data,...p]);
      setForm({title:'',subject:'React',priority:'Medium'});
      setShowForm(false);
      showToast('success','📋','Task added!','');
    }catch(e){showToast('error','❌','Error','Failed to add task');}
  };

  const toggle=async(task)=>{
    try{
      const res=await taskAPI.update(task._id,{completed:!task.completed});
      setTasks(p=>p.map(t=>t._id===task._id?res.data.data:t));
      if(!task.completed){await addXP(15,8);showToast('success','✅','Task completed!','+15 XP +8 Coins!');}
    }catch(e){}
  };

  const del=async(id)=>{
    try{await taskAPI.delete(id);setTasks(p=>p.filter(t=>t._id!==id));}catch(e){}
  };

  const done=tasks.filter(t=>t.completed).length;
  const total=tasks.length;

  return(
    <div className="page">
      <div className="page-header">
        <div><h2 className="page-title">Study Planner 📋</h2><p className="page-sub">{done}/{total} tasks done · +15 XP per task</p></div>
        <button className="btn-primary" style={{width:'auto',padding:'10px 20px'}} onClick={()=>setShowForm(v=>!v)}>
          {showForm?'✕ Cancel':'+ Add Task'}
        </button>
      </div>

      {total>0&&(
        <div className="card" style={{marginBottom:12}}>
          <div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}>
            <span style={{fontSize:13,fontWeight:700,color:'var(--tx1)'}}>Today's Progress</span>
            <span style={{fontSize:13,fontWeight:700,color:'var(--g6)'}}>{total>0?Math.round((done/total)*100):0}%</span>
          </div>
          <div className="xp-track"><div className="xp-fill" style={{width:`${total>0?(done/total)*100:0}%`}}/></div>
        </div>
      )}

      {showForm&&(
        <div className="card form-card">
          <h3 className="card-title">📋 New Task</h3>
          <div className="field"><label className="field-label">Task</label><input className="input" placeholder="What to study..." value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))}/></div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:14}}>
            <div className="field" style={{marginBottom:0}}>
              <label className="field-label">Subject</label>
              <select className="input" value={form.subject} onChange={e=>setForm(p=>({...p,subject:e.target.value}))}>
                {['React','JavaScript','HTML','CSS','Node.js','MongoDB','Other'].map(s=><option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="field" style={{marginBottom:0}}>
              <label className="field-label">Priority</label>
              <select className="input" value={form.priority} onChange={e=>setForm(p=>({...p,priority:e.target.value}))}>
                {['Low','Medium','High'].map(p=><option key={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <button className="btn-primary" onClick={save}>➕ Add Task</button>
        </div>
      )}

      {loading&&<div className="empty-state"><div className="loader"/></div>}
      {!loading&&tasks.length===0&&<div className="empty-state"><div style={{fontSize:48,marginBottom:12}}>📋</div><p>No tasks yet. Add your first study task!</p></div>}

      {tasks.map(t=>(
        <div key={t._id} className={`task-item${t.completed?' done':''}`}>
          <button className={`task-check${t.completed?' checked':''}`} onClick={()=>toggle(t)}>
            {t.completed&&<span style={{color:'#fff',fontSize:12}}>✓</span>}
          </button>
          <div style={{flex:1}}>
            <div className={`task-title${t.completed?' done-text':''}`}>{t.title}</div>
            <div style={{fontSize:11,color:'var(--tx3)',marginTop:2}}>{t.subject}</div>
          </div>
          <span className={`priority-badge p-${t.priority.toLowerCase()}`}>{t.priority}</span>
          <button className="btn-sm danger" onClick={()=>del(t._id)}>🗑️</button>
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════ LEADERBOARD ═══════════════════════ */
function LeaderboardPage(){
  const {user}=useAuth();
  const [data,setData]=useState([]);
  const [myRank,setMyRank]=useState(null);
  const [loading,setLoading]=useState(true);

  useEffect(()=>{
    authAPI.getLeaderboard().then(res=>{setData(res.data.data||[]);setMyRank(res.data.myRank);setLoading(false);}).catch(()=>setLoading(false));
  },[]);

  const medals=['🥇','🥈','🥉'];

  return(
    <div className="page">
      <div className="page-header">
        <div><h2 className="page-title">Leaderboard 🏅</h2><p className="page-sub">Top learners by XP</p></div>
        {myRank&&<div className="level-badge">Your Rank: #{myRank}</div>}
      </div>

      {myRank&&(
        <div className="card card-green" style={{marginBottom:14}}>
          <div style={{display:'flex',alignItems:'center',gap:14}}>
            <div style={{fontSize:36}}>{user?.avatar||'🚀'}</div>
            <div style={{flex:1}}>
              <div style={{fontWeight:700,color:'var(--tx1)'}}>{user?.name} (You)</div>
              <div style={{fontSize:12,color:'var(--tx3)'}}>Level {getLvl(user?.xp||0).lv} · {user?.xp||0} XP</div>
            </div>
            <div style={{fontSize:22,fontWeight:800,color:'var(--g6)'}}>#{myRank}</div>
          </div>
        </div>
      )}

      {loading&&<div className="empty-state"><div className="loader"/></div>}
      {!loading&&data.length===0&&<div className="empty-state"><div style={{fontSize:48,marginBottom:12}}>🏅</div><p>No data yet. Be the first!</p></div>}

      {data.map((u,i)=>(
        <div key={u._id} className={`lb-item${u._id===user?.id?' me':''}`}>
          <div className={`lb-rank${i===0?' gold':i===1?' silver':i===2?' bronze':''}`}>
            {i<3?medals[i]:i+1}
          </div>
          <div className="lb-avatar">{u.avatar||'🚀'}</div>
          <div style={{flex:1}}>
            <div className="lb-name">{u.name}{u._id===user?.id?' (You)':''}</div>
            <div style={{fontSize:11,color:'var(--tx3)'}}>Lv.{u.level} · 🔥 {u.streak} streak</div>
          </div>
          <div className="lb-xp">⭐ {u.xp} XP</div>
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════ STATISTICS ═══════════════════════ */
function StatsPage({notes}){
  const {user}=useAuth();
  const lvl=getLvl(user?.xp||0);
  const nxt=getNextLvl(user?.xp||0);
  const prog=nxt?Math.round(((user.xp-lvl.xp)/(nxt.xp-lvl.xp))*100):100;
  const WEEK=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const DATA=[65,78,82,55,90,88,74];
  const subjectCount={};
  notes.forEach(n=>{subjectCount[n.subject]=(subjectCount[n.subject]||0)+1;});

  return(
    <div className="page">
      <div className="page-header"><h2 className="page-title">Statistics 📊</h2><p className="page-sub">Your learning progress</p></div>

      <div className="card xp-card">
        <div className="xp-header">
          <div>
            <div className="xp-title">Level {lvl.lv} — {lvl.name}</div>
            <div className="xp-sub">{nxt?`${nxt.xp-user.xp} XP to Level ${nxt.lv} (${nxt.name})`:'Max Level!'}</div>
          </div>
          <div className="xp-number">{user?.xp||0} XP</div>
        </div>
        <div className="xp-track"><div className="xp-fill" style={{width:prog+'%'}}/></div>
      </div>

      <div className="stats-grid">
        {[{icon:'⭐',val:user?.xp||0,label:'Total XP'},{icon:'🪙',val:user?.coins||0,label:'Coins'},{icon:'🔥',val:user?.streak||0,label:'Streak'},{icon:'📝',val:notes.length,label:'Notes'}].map(s=>(
          <div key={s.label} className="stat-card"><div className="stat-icon">{s.icon}</div><div className="stat-val">{s.val}</div><div className="stat-label">{s.label}</div></div>
        ))}
      </div>

      <div className="card">
        <h3 className="card-title">📈 Weekly Activity</h3>
        <div className="chart-bars">
          {DATA.map((v,i)=>(
            <div key={i} className="chart-col">
              <div className="chart-pct">{v}%</div>
              <div className="chart-bar" style={{height:`${(v/90)*100}px`,background:v>=80?'linear-gradient(180deg,#4ade80,#16a34a)':v>=60?'linear-gradient(180deg,#fbbf24,#d97706)':'linear-gradient(180deg,#f87171,#dc2626)',boxShadow:v>=80?'0 0 8px rgba(74,222,128,0.4)':'none'}}/>
              <div className="chart-day">{WEEK[i]}</div>
            </div>
          ))}
        </div>
      </div>

      {Object.keys(subjectCount).length>0&&(
        <div className="card">
          <h3 className="card-title">📚 Notes by Subject</h3>
          {Object.entries(subjectCount).map(([sub,count])=>(
            <div key={sub} className="subject-stat-row">
              <span style={{fontSize:13,fontWeight:600,color:'var(--tx1)',width:100}}>{sub}</span>
              <div style={{flex:1,margin:'0 12px'}}>
                <div style={{height:7,background:'rgba(74,222,128,0.1)',borderRadius:4,overflow:'hidden'}}>
                  <div style={{height:'100%',width:`${(count/notes.length)*100}%`,background:'var(--g5)',borderRadius:4}}/>
                </div>
              </div>
              <span style={{fontSize:12,color:'var(--tx3)',fontWeight:700}}>{count} notes</span>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <h3 className="card-title">🏆 All Badges</h3>
        <div className="badges-grid-full">
          {ALL_BADGES.map(b=>(
            <div key={b.id} className="badge-card-full">
              <div style={{fontSize:32,marginBottom:7}}>{b.emoji}</div>
              <div style={{fontSize:12,fontWeight:700,color:'var(--tx1)'}}>{b.name}</div>
              <div style={{fontSize:10,color:'var(--tx3)',marginTop:3,lineHeight:1.4}}>{b.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════ AI CHAT ═══════════════════════ */
function ChatPage(){
  const {user}=useAuth();
  const [msgs,setMsgs]=useState([{role:'ai',text:`Hi ${user?.name}! 🚀 I'm your Ascend AI. Ask me about studying, React, JavaScript, focus tips, or anything!`}]);
  const [input,setInput]=useState('');
  const [typing,setTyping]=useState(false);
  const endRef=useRef(null);

  useEffect(()=>{endRef.current?.scrollIntoView({behavior:'smooth'});},[msgs,typing]);

  const send=()=>{
    const txt=input.trim();if(!txt)return;
    setMsgs(p=>[...p,{role:'user',text:txt}]);
    setInput('');setTyping(true);
    setTimeout(()=>{
      const lower=txt.toLowerCase();
      const match=AI_RESPONSES.find(([k])=>lower.includes(k));
      setTyping(false);
      setMsgs(p=>[...p,{role:'ai',text:match?match[1]:'🌱 Great question! Consistent daily practice is the key to mastering any skill. Keep going — every session brings you closer to your goal!'}]);
    },1000+Math.random()*800);
  };

  const SUGGESTIONS=['Give me focus tips','How to study better?','I feel stressed','React best practices','Motivation boost','Pomodoro tips'];

  return(
    <div className="page">
      <div className="page-header"><h2 className="page-title">AI Assistant 🤖</h2><p className="page-sub">Your personal study companion</p></div>
      <div className="chat-window">
        {msgs.map((m,i)=><div key={i} className={`chat-msg chat-${m.role}`}>{m.text}</div>)}
        {typing&&<div className="chat-msg chat-ai"><div className="typing-dots"><span/><span/><span/></div></div>}
        <div ref={endRef}/>
      </div>
      <div className="suggestion-chips">
        {SUGGESTIONS.map(s=><button key={s} className="suggestion-btn" onClick={()=>setInput(s)}>{s}</button>)}
      </div>
      <div className="chat-input-row">
        <input className="input" placeholder="Ask me anything..." value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()}/>
        <button className="btn-primary" style={{width:'auto',padding:'11px 20px',flexShrink:0}} onClick={send}>Send 🚀</button>
      </div>
    </div>
  );
}

/* ═══════════════════════ PROFILE ═══════════════════════ */
function ProfilePage({showToast}){
  const {user,logout,updateUser}=useAuth();
  const [editing,setEditing]=useState(false);
  const [form,setForm]=useState({name:user?.name||'',bio:user?.bio||'',avatar:user?.avatar||'🚀'});
  const [loading,setLoading]=useState(false);
  const lvl=getLvl(user?.xp||0);
  const nxt=getNextLvl(user?.xp||0);
  const prog=nxt?Math.round(((user.xp-lvl.xp)/(nxt.xp-lvl.xp))*100):100;
  const AVATARS=['🚀','🌱','⚡','🎯','💎','🔥','🌟','🏆','🎓','🦋','⚛️','📚','🧠','💻','🎨','🌿','🦁','🐉','🌈','⭐'];

  useEffect(()=>{
    if(user){setForm({name:user.name||'',bio:user.bio||'',avatar:user.avatar||'🚀'});}
  },[user]);

  const save=async()=>{
    if(!form.name.trim()){showToast('error','❌','Error','Name required!');return;}
    setLoading(true);
    try{
      const { default: API } = await import('./utils/api.js');
      const res=await API.put('/auth/profile',form);
      updateUser(res.data.user);
      setEditing(false);
      showToast('success','✅','Profile updated!','');
    }catch(e){
      updateUser({...user,...form});
      setEditing(false);
      showToast('success','✅','Profile updated!','');
    }
    setLoading(false);
  };

  if(!user) return <div className="empty-state"><div className="loader"/></div>;

  return(
    <div className="page">
      <div className="page-header"><h2 className="page-title">Profile 👤</h2><p className="page-sub">Your Ascend identity</p></div>

      <div className="card profile-hero-card">
        <div className="profile-avatar-big">{user.avatar||'🚀'}</div>
        <h3 className="profile-name">{user.name}</h3>
        <p className="profile-bio">{user.bio||'No bio yet — add one below!'}</p>
        <p className="profile-email">📧 {user.email}</p>
        <div className="profile-tags">
          <span className="profile-tag">🎯 Level {lvl.lv} {lvl.name}</span>
          <span className="profile-tag">⭐ {user.xp||0} XP</span>
          <span className="profile-tag">🪙 {user.coins||0} Coins</span>
          <span className="profile-tag">🔥 {user.streak||0} Streak</span>
        </div>
      </div>

      <div className="card xp-card">
        <div className="xp-header">
          <div><div className="xp-title">Level {lvl.lv} — {lvl.name}</div><div className="xp-sub">{nxt?`${nxt.xp-user.xp} XP to Level ${nxt.lv}`:'Max Level!'}</div></div>
          <div className="xp-number">{user.xp||0} XP</div>
        </div>
        <div className="xp-track"><div className="xp-fill" style={{width:prog+'%'}}/></div>
      </div>

      {!editing?(
        <div className="card">
          <h3 className="card-title">📋 My Details</h3>
          {[['Name',user.name],['Email',user.email],['Bio',user.bio||'Not set'],['Level',`${lvl.lv} — ${lvl.name}`],['Member Since',new Date(user.createdAt||Date.now()).toLocaleDateString()]].map(([l,v])=>(
            <div key={l} className="profile-row"><span className="profile-row-label">{l}</span><span className="profile-row-val">{v}</span></div>
          ))}
          <button className="btn-primary" style={{marginTop:16}} onClick={()=>setEditing(true)}>✏️ Edit Profile</button>
        </div>
      ):(
        <div className="card form-card">
          <h3 className="card-title">✏️ Edit Profile</h3>
          <div className="field"><label className="field-label">Name</label><input className="input" value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))}/></div>
          <div className="field"><label className="field-label">Bio</label><textarea className="input" rows={3} placeholder="Tell us about yourself..." value={form.bio} onChange={e=>setForm(p=>({...p,bio:e.target.value}))}/></div>
          <div className="field">
            <label className="field-label">Choose Avatar</label>
            <div className="avatar-grid">
              {AVATARS.map(a=><button key={a} className={`avatar-btn${form.avatar===a?' selected':''}`} onClick={()=>setForm(p=>({...p,avatar:a}))}>{a}</button>)}
            </div>
          </div>
          <div style={{display:'flex',gap:10,marginTop:4}}>
            <button className="btn-primary" style={{flex:1}} onClick={save} disabled={loading}>{loading?'Saving...':'💾 Save Changes'}</button>
            <button className="btn-secondary" onClick={()=>setEditing(false)}>Cancel</button>
          </div>
        </div>
      )}

      <div className="card">
        <h3 className="card-title">📊 My Stats</h3>
        {[['Total XP',`⭐ ${user.xp||0}`],['Coins',`🪙 ${user.coins||0}`],['Day Streak',`🔥 ${user.streak||0} days`],['Current Level',`🎯 ${lvl.lv} — ${lvl.name}`]].map(([l,v])=>(
          <div key={l} className="profile-row"><span className="profile-row-label">{l}</span><span className="profile-row-val" style={{color:'var(--g6)'}}>{v}</span></div>
        ))}
      </div>

      <button onClick={()=>{if(window.confirm('Are you sure you want to logout?'))logout();}} className="logout-btn">🚪 Logout</button>
    </div>
  );
}

/* ═══════════════════════ MAIN APP ═══════════════════════ */
function AppInner(){
  const {user,loading}=useAuth();
  const [page,setPage]=useState('dashboard');
  const [notes,setNotes]=useState([]);
  const [isDark,setIsDark]=useState(true);
  const [sidebarOpen,setSidebarOpen]=useState(false);
  const {toasts,add,rm}=useToast();
  const showToast=(type,icon,title,msg)=>add(type,icon,title,msg);

  useEffect(()=>{
    if(user){
      notesAPI.getAll().then(res=>setNotes(res.data.data||[])).catch(()=>{});
    }
  },[user]);

  const NAV=[
    {id:'dashboard',  icon:'🏠', label:'Dashboard'},
    {id:'session',    icon:'🌿', label:'Study Session'},
    {id:'notes',      icon:'📝', label:'Notes'},
    {id:'library', icon:'📚', label:'Library'},
    {id:'quiz',       icon:'🧠', label:'Quiz'},
    {id:'pomodoro',   icon:'🍅', label:'Pomodoro'},
    {id:'flashcards', icon:'🃏', label:'Flashcards'},
    {id:'planner',    icon:'📋', label:'Study Planner'},
    {id:'leaderboard',icon:'🏅', label:'Leaderboard'},
    {id:'stats',      icon:'📊', label:'Statistics'},
    {id:'chat',       icon:'🤖', label:'AI Chat'},
    {id:'profile',    icon:'👤', label:'Profile'},
  ];

  if(loading) return(
    <div className="loading-screen">
      <div className="loader"/>
      <div style={{marginTop:16,color:'var(--tx3)',fontSize:14}}>Loading Ascend...</div>
    </div>
  );

  if(!user) return <AuthPage showToast={showToast}/>;

  return(
    <div className={`app ${isDark?'dark':'light'}`}>
      <ToastStack toasts={toasts} rm={rm}/>

      {sidebarOpen&&<div className="sidebar-overlay" onClick={()=>setSidebarOpen(false)}/>}

      <aside className={`sidebar${sidebarOpen?' open':''}`}>
        <div className="sidebar-brand">
          <div className="brand-logo">🚀</div>
          <div className="brand-name">Ascend</div>
          <button className="sidebar-close" onClick={()=>setSidebarOpen(false)}>✕</button>
        </div>
        <div className="sidebar-user">
          <div className="sidebar-avatar">{user.avatar||'🚀'}</div>
          <div>
            <div className="sidebar-user-name">{user.name}</div>
            <div className="sidebar-user-xp">Lv.{getLvl(user.xp||0).lv} · ⭐{user.xp||0} XP</div>
          </div>
        </div>
        <nav className="sidebar-nav">
          {NAV.map(n=>(
            <button key={n.id} className={`nav-item${page===n.id?' active':''}`} onClick={()=>{setPage(n.id);setSidebarOpen(false);}}>
              <span className="nav-icon">{n.icon}</span>
              <span className="nav-label">{n.label}</span>
              {page===n.id&&<span className="nav-dot"/>}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button className="theme-toggle" onClick={()=>setIsDark(d=>!d)}>{isDark?'☀️ Light Mode':'🌙 Dark Mode'}</button>
        </div>
      </aside>

      <main className="main-content">
        <div className="top-bar">
          <button className="hamburger" onClick={()=>setSidebarOpen(true)}>☰</button>
          <div className="top-bar-brand">🚀 Ascend</div>
          <div className="top-bar-xp">⭐ {user.xp||0} XP</div>
        </div>

        {page==='dashboard'   && <Dashboard    notes={notes} showToast={showToast} setPage={setPage}/>}
        {page==='session'     && <StudySessionPage showToast={showToast}/>}
        {page==='notes'       && <NotesPage    notes={notes} setNotes={setNotes} showToast={showToast}/>}
        {page==='quiz'        && <QuizPage     showToast={showToast}/>}
        {page==='library'     && <LibraryPage showToast={showToast}/>}
        {page==='pomodoro'    && <PomodoroPage showToast={showToast}/>}
        {page==='flashcards'  && <FlashcardsPage showToast={showToast}/>}
        {page==='planner'     && <PlannerPage  showToast={showToast}/>}
        {page==='leaderboard' && <LeaderboardPage/>}
        {page==='stats'       && <StatsPage    notes={notes}/>}
        {page==='chat'        && <ChatPage/>}
        {page==='profile'     && <ProfilePage  showToast={showToast}/>}
      </main>

      <nav className="mobile-nav">
        {NAV.map(n=>(
          <button key={n.id} className={`mobile-nav-btn${page===n.id?' active':''}`} onClick={()=>setPage(n.id)}>
            <span style={{fontSize:20}}>{n.icon}</span>
            <span style={{fontSize:9,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.05em'}}>{n.label.split(' ')[0]}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default function App(){
  return(
    <AuthProvider>
      <AppInner/>
    </AuthProvider>
  );
}
