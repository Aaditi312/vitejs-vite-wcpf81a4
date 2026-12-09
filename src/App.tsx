
import React, { useState } from "react";


  
const initialPatients = [
  {id:"CF-001",name:"Aarav Sharma",age:32,bed:"B-01",temp:36.8,days:3,visit:true,status:"Review eligible",history:[36.8,36.7,36.9]},
  {id:"CF-002",name:"Priya Mehta",age:27,bed:"B-02",temp:38.5,days:0,visit:false,status:"Fever",history:[37.1,37.8,38.5]},
  {id:"CF-003",name:"Rohan Patil",age:45,bed:"B-03",temp:null,days:0,visit:false,status:"Temperature pending",history:[]},
  {id:"CF-004",name:"Sneha Rao",age:36,bed:"B-04",temp:36.6,days:2,visit:true,status:"Monitoring",history:[36.5,36.6]},
  {id:"CF-005",name:"Kabir Shah",age:51,bed:"B-05",temp:37.0,days:3,visit:true,status:"Review eligible",history:[36.8,36.9,37.0]},
  {id:"CF-006",name:"Ananya Das",age:29,bed:"B-06",temp:37.4,days:1,visit:false,status:"Visit pending",history:[37.4]},
  ...Array.from({length:68},(_,i)=>({
    id:"CF-"+String(i+7).padStart(3,"0"),
    name:"Patient "+(i+7),
    age:30,
    bed:"B-"+String(i+7).padStart(2,"0"),
    temp:null,
    days:0,
    visit:false,
    status:"Temperature pending",
    history:[]
  }))
];



export default function App() {
  const [role,setRole] = useState("Head Doctor");
  const [patients,setPatients] = useState(initialPatients);
  const [selected,setSelected] = useState("All");
  const [message,setMessage] = useState("");
  const [newName,setNewName] = useState("");
  const [newTemp,setNewTemp] = useState("");
  const [tab,setTab] = useState("Dashboard");

  const occupied = patients.length;
  const available = 74-occupied;
  const pendingTemp = patients.filter(p=>p.temp===null).length;
  const pendingVisit = patients.filter(p=>!p.visit).length;
  const eligible = patients.filter(p=>p.days>=3 && p.temp!==null && p.status!=="Discharged").length;

  const update = (id:string, changes:any) => {
    setPatients(old=>old.map(p=>p.id===id?{...p,...changes}:p));
  };

  const recordTemp = (id:string) => {
    const value = Number(newTemp);
    if(!newTemp || value<30 || value>45){
      setMessage("Enter a valid temperature between 30°C and 45°C.");
      return;
    }
    const p = patients.find(x=>x.id===id);
    if(!p) return;
    if(p.temp!==null){
      setMessage("Today's temperature is already recorded for this patient.");
      return;
    }
    update(id,{temp:value,days:value>=38?0:Math.min(3,p.days+1),history:[...p.history,value],status:value>=38?"Fever":"Monitoring"});
    setNewTemp("");
    setMessage("Temperature recorded successfully.");
  };

  const completeVisit = (id:string) => {
    update(id,{visit:true});
    setMessage("Doctor visit marked complete.");
  };

  const approve = (id:string) => {
    const p=patients.find(x=>x.id===id);
    if(!p || p.days<3){
      setMessage("Patient has not met the 3-day fever-free criterion.");
      return;
    }
    update(id,{status:"Doctor approved"});
    setMessage("Discharge approved by doctor. Admin can now complete discharge.");
  };

  const discharge = (id:string) => {
    const p=patients.find(x=>x.id===id);
    if(p?.status!=="Doctor approved"){
      setMessage("Doctor approval is required before discharge.");
      return;
    }
    update(id,{status:"Discharged"});
    setMessage("Patient discharged. Bed released.");
  };

  const admit = () => {
    if(!newName.trim()){setMessage("Please enter the patient's name.");return;}
    if(available<=0){setMessage("All 74 beds are occupied. Admission unavailable.");return;}
    const id="CF-"+String(Date.now()).slice(-5);
    setPatients(old=>[...old,{id,name:newName,age:30,bed:"B-"+String(occupied+1).padStart(2,"0"),temp:null,days:0,visit:false,status:"Temperature pending",history:[]}]);
    setNewName("");
    setMessage("Patient admitted successfully.");
  };

  const visible=patients.filter(p=>selected==="All" || p.status===selected);

  const card=(label:string,value:any,sub:string)=>(
    <div className="stat"><div className="muted">{label}</div><div className="number">{value}</div><div className="small">{sub}</div></div>
  );

  return (
    <div className="app">
      <style>{`
        *{box-sizing:border-box}
        body{margin:0;font-family:Arial,sans-serif;background:#f4f7fb;color:#18243a}
        .app{min-height:100vh}
        .top{background:#102c4d;color:white;padding:17px 25px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px}
        .brand{font-size:22px;font-weight:800}.brand span{color:#61d6c5}
        .subbrand{font-size:11px;color:#b8c9d9;margin-top:4px}
        select,input{padding:10px;border:1px solid #d5deea;border-radius:7px;background:white;color:#18243a}
        .top select{background:#234362;color:white;border:1px solid #66819b}
        .layout{display:flex;min-height:calc(100vh - 72px)}
        .side{width:210px;background:white;padding:22px 12px;border-right:1px solid #e5ebf2;flex-shrink:0}
        .nav{display:block;width:100%;text-align:left;padding:12px;border:0;background:transparent;border-radius:8px;margin:4px 0;color:#52647a;cursor:pointer;font-size:14px}
        .nav.active,.nav:hover{background:#e9f5f5;color:#087e7b;font-weight:bold}
        .main{padding:26px;width:100%;max-width:1500px;margin:auto}
        h1{font-size:25px;margin:0 0 7px}.muted{color:#718096;font-size:13px}.small{font-size:11px;color:#8492a6;margin-top:8px}
        .stats{display:grid;grid-template-columns:repeat(4,minmax(130px,1fr));gap:15px;margin:24px 0}
        .stat,.panel{background:white;border:1px solid #e6edf4;border-radius:12px;padding:18px;box-shadow:0 2px 8px #1b35500a}
        .number{font-size:29px;font-weight:800;margin-top:10px;color:#183b59}
        .panel{margin-bottom:18px}.panel h2{font-size:17px;margin:0 0 16px}
        .tablewrap{overflow-x:auto}table{border-collapse:collapse;width:100%;min-width:700px}
        th,td{text-align:left;padding:13px 10px;border-bottom:1px solid #edf1f5;font-size:13px}
        th{color:#718096;font-weight:600;background:#f9fbfd}
        button{cursor:pointer;border:0;border-radius:7px;padding:9px 12px;background:#087f82;color:white;font-weight:600;font-size:12px;margin:2px}
        button.secondary{background:#e8eff5;color:#29435c}
        button.green{background:#16845d}button.orange{background:#b87518}
        .tag{display:inline-block;padding:5px 8px;border-radius:20px;background:#edf2f7;font-size:11px;color:#52647a}
        .tag.good{background:#e0f5e9;color:#147448}.tag.bad{background:#ffe9e8;color:#b33c35}.tag.warn{background:#fff3d9;color:#99630c}
        .actions{display:flex;gap:5px;flex-wrap:wrap}
        .notice{background:#e7f6f5;color:#126b6a;padding:12px;border-radius:8px;margin:15px 0;font-size:13px}
        .formrow{display:flex;gap:9px;flex-wrap:wrap;margin-top:12px}
        .formrow input{min-width:180px}
        .progress{height:9px;background:#e9eef4;border-radius:9px;overflow:hidden;margin-top:12px}
        .progress div{height:100%;background:#18a58e}
        .rolehint{font-size:12px;color:#b8c9d9}
        @media(max-width:750px){.layout{display:block}.side{width:100%;display:flex;overflow-x:auto;padding:8px}.nav{white-space:nowrap;width:auto}.main{padding:15px}.stats{grid-template-columns:repeat(2,1fr)}}
      `}</style>

      <header className="top">
        <div>
          <div className="brand">CareFlow <span>74</span></div>
          <div className="subbrand">SMART HOSPITAL OPERATIONS PLATFORM</div>
        </div>
        <div>
          <span className="rolehint">DEMO ROLE &nbsp;</span>
          <select value={role} onChange={e=>{setRole(e.target.value);setTab("Dashboard");setMessage("");}}>
            <option>Head Doctor</option><option>Nurse</option><option>Doctor</option><option>Admin</option>
          </select>
        </div>
      </header>

      <div className="layout">
        <aside className="side">
          {["Dashboard","Patients","Temperature Tracking","Doctor Visits","Discharge","Admissions"].map(x=>(
            <button key={x} className={"nav "+(tab===x?"active":"")} onClick={()=>{setTab(x);setMessage("");}}> {x==="Dashboard"?"▦":x==="Patients"?"♙":x==="Temperature Tracking"?"🌡":x==="Doctor Visits"?"✚":x==="Discharge"?"✓":"＋"} &nbsp; {x}</button>
          ))}
        </aside>

        <main className="main">
          <h1>{tab==="Dashboard"?role+" Dashboard":tab}</h1>
          <div className="muted">Daily patient care, clinical workflow and facility overview</div>

          {message && <div className="notice" onClick={()=>setMessage("")}>{message} &nbsp; ×</div>}

          {tab==="Dashboard" && <>
            <div className="stats">
              {card("Total Capacity","74 beds","Facility capacity")}
              {card("Occupied Beds",occupied,"Currently admitted")}
              {card("Available Beds",available,"Ready for admission")}
              {card("Discharge Reviews",eligible,"Three fever-free days")}
            </div>
            <div className="stats">
              {card("Temperature Pending",pendingTemp,"Patients needing today's check")}
              {card("Doctor Visits Pending",pendingVisit,"Visits not yet recorded")}
              {card("Fever Cases",patients.filter(p=>p.status==="Fever").length,"Require clinical attention")}
              {card("Patients Discharged",patients.filter(p=>p.status==="Discharged").length,"Completed discharges")}
            </div>
            <div className="panel">
              <h2>Facility Occupancy</h2>
              <b>{occupied} / 74 beds occupied</b>
              <div className="progress"><div style={{width:(occupied/74*100)+"%"}}/></div>
              <p className="muted">Occupancy is updated when patients are admitted or discharged.</p>
            </div>
            <div className="panel">
              <h2>Priority Actions</h2>
              <p>🌡️ {pendingTemp} patient(s) need temperature recording.</p>
              <p>🩺 {pendingVisit} patient(s) need a doctor visit.</p>
              <p>✓ {eligible} patient(s) meet the three-day criterion for doctor review.</p>
            </div>
          </>}

          {tab==="Patients" && <div className="panel">
            <h2>Patient Records</h2>
            <div className="formrow">
              <select value={selected} onChange={e=>setSelected(e.target.value)}>
                {["All","Fever","Temperature pending","Visit pending","Monitoring","Review eligible","Doctor approved","Discharged"].map(s=><option>{s}</option>)}
              </select>
            </div>
            <PatientTable patients={visible} role={role} recordTemp={recordTemp} completeVisit={completeVisit} approve={approve} discharge={discharge} setNewTemp={setNewTemp}/>
          </div>}

          {tab==="Temperature Tracking" && <div className="panel">
            <h2>Nurse – Daily Temperature Recording</h2>
            <p className="muted">Record one routine temperature reading per patient per day. Missing readings are not counted as fever-free days.</p>
            <PatientTable patients={patients.filter(p=>p.status!=="Discharged")} role={role} recordTemp={recordTemp} completeVisit={completeVisit} approve={approve} discharge={discharge} setNewTemp={setNewTemp}/>
          </div>}

          {tab==="Doctor Visits" && <div className="panel">
            <h2>Daily Doctor Rounds</h2>
            <p className="muted">Track doctor visits for every active patient.</p>
            {patients.filter(p=>p.status!=="Discharged").map(p=><div key={p.id} style={{padding:12,borderBottom:"1px solid #eee"}}>
              <b>{p.name}</b> <span className="tag">{p.id}</span>
              <span style={{float:"right"}}>{p.visit?<span className="tag good">Visit completed</span>:<><span className="tag warn">Pending</span> <button onClick={()=>completeVisit(p.id)}>Mark visit complete</button></>}</span>
            </div>)}
          </div>}

          {tab==="Discharge" && <div className="panel">
            <h2>Discharge Management</h2>
            <p className="muted">Three full consecutive fever-free days make a patient eligible for review, not automatic discharge.</p>
            {patients.filter(p=>p.status!=="Discharged").map(p=><div key={p.id} style={{padding:14,borderBottom:"1px solid #eee"}}>
              <b>{p.name}</b> <span className="tag">{p.id}</span>
              <p className="muted">Fever-free days: {p.days}/3 · Status: {p.status}</p>
              {role==="Doctor"||role==="Head Doctor"?p.days>=3 && p.status!=="Doctor approved" && <button className="green" onClick={()=>approve(p.id)}>Approve discharge</button>:null}
              {role==="Admin" && p.status==="Doctor approved" && <button className="green" onClick={()=>discharge(p.id)}>Complete discharge & release bed</button>}
              {p.status==="Doctor approved" && <span className="tag good">Doctor approved – awaiting admin</span>}
            </div>)}
          </div>}

          {tab==="Admissions" && <div className="panel">
            <h2>Register New Patient</h2>
            <p className="muted">Admin can admit patients while capacity is available.</p>
            <div className="formrow">
              <input value={newName} onChange={e=>setNewName(e.target.value)} placeholder="Enter patient full name"/>
              <button onClick={admit} disabled={available<=0}>Register & assign bed</button>
            </div>
            <p className="muted">Available beds: {available} / 74</p>
          </div>}

          <div className="small">CareFlow 74 · Prototype demonstration · Sample data only · Not for real clinical decisions.</div>
        </main>
      </div>
    </div>
  );
}

function PatientTable({patients,role,recordTemp,completeVisit,approve,discharge,setNewTemp}:any){
  return <div className="tablewrap"><table>
    <thead><tr><th>Patient</th><th>Bed</th><th>Temperature</th><th>Fever-free days</th><th>Doctor visit</th><th>Status</th><th>Actions</th></tr></thead>
    <tbody>{patients.map((p:any)=><tr key={p.id}>
      <td><b>{p.name}</b><br/><span className="muted">{p.id}</span></td>
      <td>{p.bed}</td>
      <td>{p.temp===null?"Not recorded":p.temp+"°C"}</td>
      <td>{p.days}/3</td>
      <td>{p.visit?<span className="tag good">Done</span>:<span className="tag warn">Pending</span>}</td>
      <td><span className={"tag "+(p.status==="Fever"?"bad":p.status==="Review eligible"||p.status==="Doctor approved"?"good":"warn")}>{p.status}</span></td>
      <td><div className="actions">
        {role==="Nurse" && p.temp===null && <><input style={{width:75,padding:7}} placeholder="°C" onChange={(e:any)=>setNewTemp(e.target.value)}/><button onClick={()=>recordTemp(p.id)}>Save</button></>}
        {(role==="Doctor"||role==="Head Doctor") && !p.visit && <button onClick={()=>completeVisit(p.id)}>Record visit</button>}
        {(role==="Doctor"||role==="Head Doctor") && p.days>=3 && p.status!=="Doctor approved" && p.status!=="Discharged" && <button className="green" onClick={()=>approve(p.id)}>Approve</button>}
        {role==="Admin" && p.status==="Doctor approved" && <button className="green" onClick={()=>discharge(p.id)}>Discharge</button>}
      </div></td>
    </tr>)}</tbody>
  </table></div>;
}
