import { useState, useMemo, useCallback, useEffect } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:3001";
const C="#C5141A",BK="#0A0A0A",WH="#FFFFFF",GO="#C9A84C";
const PC={P:"#DC2626",C:"#F59E0B","1B":"#10B981","2B":"#3B82F6","3B":"#8B5CF6",SS:"#EC4899",LF:"#06B6D4",CF:"#F97316",RF:"#14B8A6",Bench:"#555"};
const TEAM=["Ian","Marcus","Leslie","Jordan","Kirsten"];
const INNINGS=["1st","2nd","3rd","4th","5th","6th"];
const POS_OPTS=["P","C","1B","2B","3B","SS","LF","CF","RF","Bench"];

// --- COMPONENTS ---

function PB({pos}){
  const c=PC[pos]||PC.Bench; const b=pos==="Bench";
  return <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",minWidth:b?36:26,height:18,borderRadius:3,background:b?"rgba(80,80,80,0.3)":`${c}20`,color:b?"#666":c,fontSize:8.5,fontWeight:700,letterSpacing:.3,fontFamily:"'JetBrains Mono',monospace",border:b?"1px dashed #444":`1px solid ${c}40`}}>{b?"—":pos}</span>;
}

function PlayerCard({player,si,delay}){
  const act=si===null||player.positions[si]!=="Bench";
  const ap=si!==null?player.positions[si]:null;
  return <div style={{display:"grid",gridTemplateColumns:"36px 1fr",gap:10,alignItems:"center",padding:"8px 12px",background:act?"#161616":"#0F0F0F",borderRadius:8,borderLeft:`3px solid ${act?C:"#333"}`,opacity:act?1:.35,transition:"all .25s",animation:`cs .3s ease ${delay}s both`}}>
    <div style={{width:30,height:30,borderRadius:"50%",background:player.battingOrder<=5?C:"#333",display:"flex",alignItems:"center",justifyContent:"center",color:WH,fontFamily:"'Fraunces',serif",fontSize:12,fontWeight:800,boxShadow:player.battingOrder<=5?"0 2px 8px rgba(197,20,26,.3)":"none"}}>{player.battingOrder}</div>
    <div>
      <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:3}}>
        <span style={{fontFamily:"'Fraunces',serif",fontSize:13.5,fontWeight:600,color:WH}}>{player.name}</span>
        {ap&&ap!=="Bench"&&<span style={{fontSize:8.5,padding:"1px 5px",borderRadius:3,background:`${PC[ap]}20`,color:PC[ap],fontWeight:700,fontFamily:"'JetBrains Mono',monospace"}}>{ap}</span>}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:2}}>
        {player.positions.map((p,i)=><div key={i} style={{opacity:si===null||si===i?1:.2,transition:"opacity .2s"}}><PB pos={p}/></div>)}
      </div>
    </div>
  </div>;
}

function FieldView({players,inning}){
  if(inning===null)return <div style={{textAlign:"center",padding:40,color:"#555",fontFamily:"'JetBrains Mono',monospace",fontSize:12}}>Select an inning to see field positions</div>;
  const fp={P:[50,62],C:[50,88],"1B":[72,55],"2B":[60,40],"3B":[28,55],SS:[40,40],LF:[20,22],CF:[50,12],RF:[80,22]};
  const act=players.filter(p=>p.positions[inning]!=="Bench").map(p=>({...p,pos:p.positions[inning]}));
  return <div style={{width:"100%",maxWidth:320,margin:"0 auto"}}>
    <div style={{textAlign:"center",marginBottom:8}}><span style={{fontSize:10,color:C,fontFamily:"'JetBrains Mono',monospace",fontWeight:700,letterSpacing:1}}>{INNINGS[inning]} INNING</span></div>
    <svg viewBox="0 0 100 100" style={{width:"100%",borderRadius:10}}>
      <defs><radialGradient id="fg" cx="50%" cy="60%" r="55%"><stop offset="0%" stopColor="#2D5A27"/><stop offset="100%" stopColor="#1A3E16"/></radialGradient></defs>
      <rect width="100" height="100" fill="url(#fg)"/>
      <polygon points="50,30 70,55 50,80 30,55" fill="none" stroke="rgba(255,255,255,.2)" strokeWidth=".4"/>
      {[[48.5,78,50,79.5],[68.5,53,70,54.5],[48.5,28,50,29.5],[28.5,53,30,54.5]].map(([x,y,cx,cy],i)=><rect key={i} x={x} y={y} width="3" height="3" fill="white" transform={`rotate(45,${cx},${cy})`}/>)}
      <circle cx="50" cy="55" r="1.2" fill="rgba(255,255,255,.3)"/>
      {act.map(p=>{const[x,y]=fp[p.pos]||[50,50];return <g key={p.name}><circle cx={x} cy={y} r="4" fill={C} stroke="white" strokeWidth=".5"/><text x={x} y={y+1.2} textAnchor="middle" fill="white" fontSize="3" fontWeight="bold" fontFamily="sans-serif">{p.pos}</text><text x={x} y={y-5.5} textAnchor="middle" fill="white" fontSize="2.6" fontWeight="600" fontFamily="sans-serif">{p.name}</text></g>;})}
    </svg>
    <div style={{marginTop:8}}><div style={{fontSize:8,color:"#555",fontFamily:"'JetBrains Mono',monospace",letterSpacing:1,marginBottom:3}}>BENCH</div>
      <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>{players.filter(p=>p.positions[inning]==="Bench").map(p=><span key={p.name} style={{padding:"2px 7px",borderRadius:4,background:"#1A1A1A",fontSize:10,color:"#666",fontFamily:"'Fraunces',serif",border:"1px solid #2A2A2A"}}>#{p.battingOrder} {p.name}</span>)}</div>
    </div>
  </div>;
}

function CompareTable({weekData,perspectives}){
  const allP=[...new Set(perspectives.flatMap(p=>weekData[p]?.players?.map(x=>x.name)||[]))];
  return <div style={{overflowX:"auto",borderRadius:10,border:"1px solid #222"}}>
    <table style={{width:"100%",borderCollapse:"collapse",fontFamily:"'Fraunces',serif",fontSize:12}}>
      <thead><tr>
        <th style={{position:"sticky",left:0,background:"#111",color:WH,padding:"10px 12px",textAlign:"left",fontSize:9,textTransform:"uppercase",letterSpacing:1.5,zIndex:2}}>Player</th>
        {perspectives.map(p=><th key={p} style={{background:"#111",color:GO,padding:"10px 12px",textAlign:"center",fontSize:9,textTransform:"uppercase",letterSpacing:1,minWidth:85}}>{p}</th>)}
      </tr></thead>
      <tbody>{allP.map((player,ri)=><tr key={player}>
        <td style={{position:"sticky",left:0,background:ri%2===0?"#0D0D0D":"#111",padding:"8px 12px",fontWeight:600,color:WH,borderBottom:"1px solid #1A1A1A",zIndex:1}}>{player}</td>
        {perspectives.map(pers=>{
          const e=weekData[pers]?.players?.find(x=>x.name===player);
          if(!e)return <td key={pers} style={{padding:"8px",textAlign:"center",color:"#333",borderBottom:"1px solid #1A1A1A"}}>—</td>;
          return <td key={pers} style={{padding:"6px 8px",borderBottom:"1px solid #1A1A1A"}}>
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:2}}>
              <span style={{width:20,height:20,borderRadius:"50%",background:e.battingOrder<=5?C:"#333",color:WH,display:"inline-flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:800}}>{e.battingOrder}</span>
              <div style={{display:"flex",gap:1,flexWrap:"wrap",justifyContent:"center"}}>
                {e.positions.map((pos,pi)=><span key={pi} style={{fontSize:7,fontWeight:600,padding:"0 2px",borderRadius:2,background:pos==="Bench"?"#1A1A1A":`${PC[pos]}15`,color:pos==="Bench"?"#444":PC[pos],fontFamily:"'JetBrains Mono',monospace"}}>{pos==="Bench"?"·":pos}</span>)}
              </div>
            </div>
          </td>;
        })}
      </tr>)}</tbody>
    </table>
  </div>;
}

function SubmitPanel({week,onSuccess}){
  const [who,setWho]=useState("");
  const [pin,setPin]=useState("");
  const [rows,setRows]=useState(Array.from({length:14},()=>({name:"",positions:["Bench","Bench","Bench","Bench","Bench","Bench"]})));
  const [msg,setMsg]=useState("");
  const [msgType,setMsgType]=useState("");
  const [saving,setSaving]=useState(false);

  const addRow=()=>setRows(p=>[...p,{name:"",positions:["Bench","Bench","Bench","Bench","Bench","Bench"]}]);
  const updateName=(i,v)=>setRows(p=>p.map((r,j)=>j===i?{...r,name:v}:r));
  const updatePos=(i,pi,v)=>setRows(p=>p.map((r,j)=>j===i?{...r,positions:r.positions.map((x,k)=>k===pi?v:x)}:r));
  const removeRow=(i)=>setRows(p=>p.filter((_,j)=>j!==i));

  const iSt={padding:"6px 8px",borderRadius:4,border:"1px solid #333",background:"#111",color:WH,fontFamily:"'JetBrains Mono',monospace",fontSize:10};

  const handleSubmit=async()=>{
    if(!who){setMsg("Select your name");setMsgType("err");return;}
    if(pin.length<4){setMsg("PIN must be at least 4 characters");setMsgType("err");return;}
    const valid=rows.filter(r=>r.name.trim());
    if(valid.length<1){setMsg("Add at least one player");setMsgType("err");return;}
    const lineup={players:valid.map((r,i)=>({battingOrder:i+1,name:r.name.trim(),positions:r.positions}))};
    setSaving(true);setMsg("");
    try{
      const res=await fetch(`${API}/api/lineup`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:who,pin,week,lineup})});
      const data=await res.json();
      if(!res.ok){setMsg(data.error||"Error saving");setMsgType("err");}
      else{setMsg(data.message);setMsgType("ok");if(onSuccess)onSuccess();}
    }catch(e){setMsg("Network error — is the API running?");setMsgType("err");}
    setSaving(false);
  };

  return <div style={{animation:"fu .25s ease"}}>
    <div style={{fontSize:10,color:"#888",fontFamily:"'JetBrains Mono',monospace",marginBottom:10,lineHeight:1.6}}>
      Enter your lineup privately. Your PIN locks your entry — only you can update it.
    </div>
    <div style={{display:"flex",gap:8,marginBottom:10,flexWrap:"wrap"}}>
      <select value={who} onChange={e=>setWho(e.target.value)} style={{...iSt,flex:1,minWidth:100}}>
        <option value="">Who are you?</option>
        {TEAM.map(t=><option key={t} value={t}>{t}</option>)}
      </select>
      <input value={pin} onChange={e=>setPin(e.target.value)} placeholder="Your PIN (4+ chars)" type="password" style={{...iSt,width:120}}/>
      <input value={week} disabled style={{...iSt,flex:1,minWidth:100,opacity:.6}}/>
    </div>

    <div style={{display:"flex",gap:4,marginBottom:6,padding:"0 2px"}}>
      <span style={{width:24,fontSize:7,color:"#555",fontFamily:"'JetBrains Mono',monospace"}}>#</span>
      <span style={{flex:1,fontSize:7,color:"#555",fontFamily:"'JetBrains Mono',monospace"}}>PLAYER</span>
      {INNINGS.map(l=><span key={l} style={{width:52,fontSize:7,color:"#555",fontFamily:"'JetBrains Mono',monospace",textAlign:"center"}}>{l}</span>)}
      <span style={{width:20}}/>
    </div>

    <div style={{display:"flex",flexDirection:"column",gap:4,maxHeight:400,overflowY:"auto"}}>
      {rows.map((row,i)=><div key={i} style={{display:"flex",gap:3,alignItems:"center"}}>
        <span style={{width:24,fontSize:10,color:"#555",fontFamily:"'JetBrains Mono',monospace",textAlign:"center"}}>{i+1}</span>
        <input value={row.name} onChange={e=>updateName(i,e.target.value)} placeholder="Name" style={{...iSt,flex:1,minWidth:70}}/>
        {row.positions.map((p,pi)=><select key={pi} value={p} onChange={e=>updatePos(i,pi,e.target.value)} style={{...iSt,width:52,padding:"4px 2px",fontSize:9}}>
          {POS_OPTS.map(o=><option key={o} value={o}>{o}</option>)}
        </select>)}
        <button onClick={()=>removeRow(i)} style={{width:20,height:20,borderRadius:4,border:"none",background:"#222",color:"#555",fontSize:12,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}>×</button>
      </div>)}
    </div>

    <div style={{display:"flex",gap:8,marginTop:10,flexWrap:"wrap"}}>
      <button onClick={addRow} style={{padding:"6px 14px",borderRadius:6,border:"1px dashed #333",background:"transparent",color:"#666",fontFamily:"'JetBrains Mono',monospace",fontSize:10,cursor:"pointer"}}>+ Player</button>
      <button onClick={handleSubmit} disabled={saving} style={{padding:"6px 20px",borderRadius:6,border:"none",background:WH,color:C,fontFamily:"'JetBrains Mono',monospace",fontSize:11,fontWeight:700,letterSpacing:.8,cursor:"pointer",opacity:saving?.5:1}}>{saving?"Saving...":"SUBMIT LINEUP"}</button>
    </div>
    {msg&&<div style={{marginTop:8,fontSize:10,color:msgType==="err"?"#EF4444":GO,fontFamily:"'JetBrains Mono',monospace"}}>{msg}</div>}
  </div>;
}

// --- MAIN APP ---

export default function App(){
  const [data,setData]=useState({});
  const [view,setView]=useState("lineup");
  const [week,setWeek]=useState("");
  const [pers,setPers]=useState("");
  const [inn,setInn]=useState(null);
  const [loading,setLoading]=useState(true);

  const fetchLineups=useCallback(async()=>{
    try{
      const res=await fetch(`${API}/api/lineups`);
      const json=await res.json();
      setData(json);
      const weeks=Object.keys(json);
      if(weeks.length>0&&!week){
        setWeek(weeks[0]);
        const perps=Object.keys(json[weeks[0]]);
        if(perps.length>0)setPers(perps[0]);
      }
    }catch(e){console.error("Failed to fetch lineups:",e);}
    setLoading(false);
  },[]);

  useEffect(()=>{fetchLineups();},[fetchLineups]);

  const weeks=Object.keys(data);
  const perspectives=useMemo(()=>data[week]?Object.keys(data[week]):[],[data,week]);
  const cur=data[week]?.[pers];

  const btn=(active)=>({
    padding:"5px 14px",borderRadius:6,cursor:"pointer",
    border:active?`2px solid ${WH}`:"2px solid #333",
    background:active?WH:"transparent",
    color:active?C:"#888",
    fontFamily:"'JetBrains Mono',monospace",fontSize:10,fontWeight:active?700:500,letterSpacing:.8,
  });

  if(loading)return <div style={{minHeight:"100vh",background:BK,display:"flex",alignItems:"center",justifyContent:"center"}}><div style={{color:"#555",fontFamily:"'JetBrains Mono',monospace",fontSize:12}}>Loading lineups...</div></div>;

  return <div style={{minHeight:"100vh",background:BK,fontFamily:"'Fraunces',Georgia,serif",color:WH}}>
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:wght@400;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
      @keyframes cs{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
      @keyframes fu{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
      *{box-sizing:border-box;margin:0;padding:0}
      ::-webkit-scrollbar{height:4px;width:4px}
      ::-webkit-scrollbar-thumb{background:rgba(197,20,26,.3);border-radius:3px}
      ::-webkit-scrollbar-track{background:#111}
      button,select{cursor:pointer}
      textarea:focus,input:focus,select:focus{outline:1px solid rgba(197,20,26,.4)}
    `}</style>

    {/* HEADER */}
    <div style={{background:"linear-gradient(145deg,#0D0D0D,#1A1A1A)",padding:"16px 18px 12px",borderBottom:`3px solid ${C}`}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <img src="/logo.png" alt="Crimson Crush" style={{height:42,objectFit:"contain"}} />
          <div style={{fontFamily:"'Fraunces',serif",fontSize:22,fontWeight:900,color:WH,letterSpacing:1}}>Crimson<span style={{color:C}}> Crush</span></div>
        </div>
        <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:8,color:WH,letterSpacing:2.5,textTransform:"uppercase"}}>Lineup Tracker</div>
      </div>
      <div style={{display:"flex",gap:5,marginTop:10,flexWrap:"wrap"}}>
        {weeks.map(w=><button key={w} onClick={()=>{setWeek(w);setPers(Object.keys(data[w])[0]||"");setInn(null);}} style={{...btn(week===w),borderRadius:14,padding:"4px 12px"}}>{w}</button>)}
      </div>
    </div>

    {/* TABS */}
    <div style={{display:"flex",background:"#111",borderBottom:"1px solid #1A1A1A"}}>
      {[{id:"lineup",label:"Lineup"},{id:"field",label:"Field"},{id:"compare",label:"Compare"},{id:"submit",label:"Submit"}].map(t=>
        <button key={t.id} onClick={()=>setView(t.id)} style={{flex:1,padding:"10px 0",border:"none",background:"transparent",borderBottom:view===t.id?`3px solid ${C}`:"3px solid transparent",color:view===t.id?WH:"#555",fontFamily:"'JetBrains Mono',monospace",fontSize:9.5,fontWeight:700,letterSpacing:1.2,textTransform:"uppercase"}}>{t.label}</button>
      )}
    </div>

    {/* PERSPECTIVE + INNING SELECTORS */}
    {(view==="lineup"||view==="field")&&<>
      <div style={{padding:"10px 18px",display:"flex",gap:5,flexWrap:"wrap",borderBottom:"1px solid #1A1A1A"}}>
        {perspectives.map(p=><button key={p} onClick={()=>setPers(p)} style={btn(pers===p)}>{p}</button>)}
      </div>
      <div style={{padding:"8px 18px",display:"flex",gap:3,alignItems:"center"}}>
        <span style={{fontSize:8,color:"#555",fontFamily:"'JetBrains Mono',monospace",letterSpacing:1,marginRight:3}}>INN:</span>
        <button onClick={()=>setInn(null)} style={{...btn(inn===null),padding:"3px 8px",borderRadius:4}}>ALL</button>
        {[0,1,2,3,4,5].map(i=><button key={i} onClick={()=>setInn(inn===i?null:i)} style={{...btn(inn===i),width:24,height:24,padding:0,borderRadius:4,display:"flex",alignItems:"center",justifyContent:"center"}}>{i+1}</button>)}
      </div>
    </>}

    {/* CONTENT */}
    <div style={{padding:"10px 18px 28px",animation:"fu .25s ease"}}>
      {view==="lineup"&&cur&&<div style={{display:"flex",flexDirection:"column",gap:4}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:2}}>
          <span style={{fontSize:9,color:"#555",fontFamily:"'JetBrains Mono',monospace",letterSpacing:1.5,textTransform:"uppercase"}}>{pers} · {week}</span>
          <div style={{display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:1}}>
            {INNINGS.map((l,i)=><span key={i} style={{fontSize:7,color:inn===i?C:"#444",fontFamily:"'JetBrains Mono',monospace",fontWeight:inn===i?700:400,textAlign:"center",minWidth:22}}>{l}</span>)}
          </div>
        </div>
        {cur.players.map((p,i)=><PlayerCard key={p.name+i} player={p} si={inn} delay={i*.025}/>)}
      </div>}

      {view==="field"&&cur&&<FieldView players={cur.players} inning={inn}/>}

      {view==="compare"&&<div>
        <div style={{fontSize:9,color:"#555",fontFamily:"'JetBrains Mono',monospace",letterSpacing:1.5,textTransform:"uppercase",marginBottom:8}}>Side-by-Side · {week}</div>
        {perspectives.length>1?<CompareTable weekData={data[week]} perspectives={perspectives}/>
        :<div style={{textAlign:"center",padding:"40px 20px",background:"#111",borderRadius:10,border:"1px solid #222"}}>
          <div style={{fontSize:28,marginBottom:10,color:"#333"}}>+</div>
          <div style={{fontSize:13,color:"#666",fontFamily:"'Fraunces',serif",maxWidth:280,margin:"0 auto",lineHeight:1.5}}>
            {perspectives.length===0?"No lineups for this week yet.":"Need 2+ perspectives to compare."} Head to the <strong style={{color:C}}>Submit</strong> tab to add yours.
          </div>
        </div>}
      </div>}

      {view==="submit"&&<SubmitPanel week={week} onSuccess={fetchLineups}/>}

      {!cur&&(view==="lineup"||view==="field")&&<div style={{textAlign:"center",padding:"40px 20px"}}>
        <div style={{fontSize:28,marginBottom:8,color:"#333"}}>⚾</div>
        <div style={{fontSize:13,color:"#666",fontFamily:"'Fraunces',serif",maxWidth:260,margin:"0 auto",lineHeight:1.5}}>
          {perspectives.length===0?"No lineups submitted yet for this week. Hit the ":"Select a perspective above, or hit the "}<strong style={{color:C}}>Submit</strong>{" tab to add yours."}
        </div>
      </div>}
    </div>

    <div style={{padding:"10px 18px 18px",textAlign:"center"}}>
      <div style={{fontSize:7,color:"#333",fontFamily:"'JetBrains Mono',monospace",letterSpacing:2.5,textTransform:"uppercase"}}>Crimson Crush · Season 2026 · Big C's, not the little ones!</div>
    </div>
  </div>;
}
