import React from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function TrainerDashboard() {
  const [user, setUser] = React.useState(null);
  const [profile, setProfile] = React.useState({ displayName: "", licenseId: "", instituteName: "", specialization: [] });
  const [slots, setSlots] = React.useState([]);
  const [newSlot, setNewSlot] = React.useState({ date: "", start: "", end: "", petType: "" });
  const [loading, setLoading] = React.useState(false);
  const navigate = useNavigate();
  const apiBase = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) || process.env.REACT_APP_API_URL || "http://localhost:5000";

  React.useEffect(() => {
    try {
      const u = JSON.parse(localStorage.getItem("user") || "null");
      setUser(u);
      if (!u || u.role !== "trainer") navigate("/trainer/login", { replace: true });
    } catch {
      navigate("/trainer/login", { replace: true });
    }
  }, []);

  React.useEffect(() => {
    if (!user?.id) return;
    axios.get(`${apiBase}/api/trainers/details/${user.id}`).then(res => {
      const d = res.data || {};
      setProfile({
        displayName: d.displayName || user.fullName || "",
        licenseId: d.licenseId || "",
        instituteName: d.instituteName || "",
        specialization: Array.isArray(d.specialization) ? d.specialization : []
      });
    }).catch(()=>{});
    axios.get(`${apiBase}/api/trainers/slots/${user.id}`).then(res => {
      setSlots(Array.isArray(res.data) ? res.data : []);
    }).catch(()=>{ setSlots([]); });
  }, [user?.id]);

  const saveProfile = async (e) => {
    e.preventDefault();
    if (!user?.id) return;
    setLoading(true);
    try {
      await axios.post(`${apiBase}/api/trainers/details`, { userId: user.id, ...profile });
      alert("Trainer details saved");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save trainer details");
    } finally {
      setLoading(false);
    }
  };

  const addSlot = async (e) => {
    e.preventDefault();
    if (!user?.id) return;
    if (!newSlot.date || !newSlot.start || !newSlot.end || !newSlot.petType) { alert("Fill all slot fields"); return; }
    setLoading(true);
    try {
      const res = await axios.post(`${apiBase}/api/trainers/slots`, { userId: user.id, ...newSlot });
      const saved = res.data || { ...newSlot, _id: Math.random().toString(36).slice(2) };
      setSlots((s) => [...s, saved]);
      setNewSlot({ date: "", start: "", end: "", petType: "" });
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add slot");
    } finally {
      setLoading(false);
    }
  };

  const deleteSlot = async (slotId) => {
    if (!user?.id) return;
    try {
      await axios.delete(`${apiBase}/api/trainers/slots/${slotId}`);
    } catch {}
    setSlots((s) => s.filter(x => (x._id || x.id) !== slotId));
  };

  return (
    <div style={{ padding: 18, maxWidth: 960, margin: "0 auto" }}>
      <h2 style={{ marginBottom: 12 }}>Trainer Dashboard</h2>

      <section style={card}>
        <h3>Profile</h3>
        <form onSubmit={saveProfile} style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))' }}>
          <input placeholder="Display Name" value={profile.displayName} onChange={(e)=>setProfile({...profile, displayName:e.target.value})} style={ipt} />
          <input placeholder="License ID" value={profile.licenseId} onChange={(e)=>setProfile({...profile, licenseId:e.target.value})} style={ipt} />
          <input placeholder="Institute Name" value={profile.instituteName} onChange={(e)=>setProfile({...profile, instituteName:e.target.value})} style={ipt} />
          <input placeholder="Add specialization (e.g., Dog)" onKeyDown={(e)=>{ if(e.key==='Enter'){ e.preventDefault(); const v=e.currentTarget.value.trim(); if(v) setProfile(p=>({...p, specialization:Array.from(new Set([...(p.specialization||[]), v]))})); e.currentTarget.value=''; } }} style={{...ipt, gridColumn:'1 / -1'}} />
          {Array.isArray(profile.specialization) && profile.specialization.length>0 && (
            <div style={{ gridColumn:'1 / -1', display:'flex', gap:6, flexWrap:'wrap' }}>
              {profile.specialization.map((s,i)=>(
                <span key={i} style={{ padding:'4px 8px', border:'1px solid #ddd', borderRadius:999 }}>
                  {s}
                </span>
              ))}
            </div>
          )}
          <button disabled={loading} style={btn}>{loading ? "Saving..." : "Save Profile"}</button>
        </form>
      </section>

      <section style={card}>
        <h3>Publish Free Time Slots</h3>
        <form onSubmit={addSlot} style={{ display:'grid', gap:10, gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))' }}>
          <input type="date" value={newSlot.date} onChange={(e)=>setNewSlot({...newSlot, date:e.target.value})} required style={ipt} />
          <input type="time" value={newSlot.start} onChange={(e)=>setNewSlot({...newSlot, start:e.target.value})} required style={ipt} />
          <input type="time" value={newSlot.end} onChange={(e)=>setNewSlot({...newSlot, end:e.target.value})} required style={ipt} />
          <input placeholder="Pet Type (e.g., Dog)" value={newSlot.petType} onChange={(e)=>setNewSlot({...newSlot, petType:e.target.value})} required style={ipt} />
          <button disabled={loading} style={btn}>{loading ? "Adding..." : "Add Slot"}</button>
        </form>

        <div style={{ marginTop: 12 }}>
          <h4>My Slots</h4>
          {slots.length === 0 ? <p>No slots yet.</p> : (
            <div style={{ display:'grid', gap:8 }}>
              {slots.map((s)=> {
                const id = s._id || s.id;
                return (
                  <div key={id} style={{ border:'1px solid #eee', borderRadius:8, padding:10, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                    <div>
                      <strong>{s.date}</strong> • {s.start} - {s.end} • {s.petType}
                      {s.isBooked ? <span style={{ color:'#e11d48', marginLeft:8 }}>(Booked)</span> : null}
                    </div>
                    <div style={{ display:'flex', gap:8 }}>
                      <button onClick={()=>deleteSlot(id)} style={{ ...btn, background:'#ef4444' }}>Delete</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

const card = { background:'#fff', border:'1px solid #eee', borderRadius:12, padding:12, marginBottom:12, boxShadow:'0 8px 22px rgba(0,0,0,.06)' };
const ipt = { padding: 10, borderRadius: 8, border: '1px solid #ddd' };
const btn = { padding: 10, borderRadius: 8, border: 'none', background: '#ff7043', color: '#fff', fontWeight: 700, cursor: 'pointer' };
