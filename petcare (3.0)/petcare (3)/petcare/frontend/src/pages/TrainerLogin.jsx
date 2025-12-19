import React from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function TrainerLogin() {
  const [tab, setTab] = React.useState("login"); // 'login' | 'register'
  const [login, setLogin] = React.useState({ email: "", password: "" });
  const [reg, setReg] = React.useState({
    fullName: "",
    email: "",
    password: "",
    mobile: "",
    licenseId: "",
    instituteName: "",
    specialization: []
  });
  const [petType, setPetType] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const navigate = useNavigate();
  const apiBase = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) || process.env.REACT_APP_API_URL || "http://localhost:5000";

  const saveUser = (user) => {
    try {
      localStorage.setItem("user", JSON.stringify(user));
    } catch {}
  };

  const onLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Prefer dedicated trainer login if available
      let res = await axios.post(`${apiBase}/api/auth/trainer/login`, login);
      const user = res.data?.user || { id: res.data?.id, email: login.email, role: "trainer" };
      saveUser({ ...user, role: "trainer" });
      navigate("/trainer", { replace: true });
    } catch {
      try {
        // Fallback: generic login then enforce role to trainer client-side
        const res2 = await axios.post(`${apiBase}/api/auth/login`, login);
        const user2 = res2.data?.user || { id: res2.data?.id, email: login.email };
        saveUser({ ...user2, role: "trainer" });
        navigate("/trainer", { replace: true });
      } catch (err) {
        alert(err.response?.data?.message || "Trainer login failed");
      }
    } finally {
      setLoading(false);
    }
  };

  const onRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Create auth user with role 'trainer'
      const payload = { ...reg, role: "trainer" };
      await axios.post(`${apiBase}/api/auth/signup`, payload);
      // Save trainer details
      await axios.post(`${apiBase}/api/trainers/details`, {
        userId: undefined, // backend infers from auth or returns in signup; optional if not needed
        displayName: reg.fullName,
        licenseId: reg.licenseId,
        instituteName: reg.instituteName,
        specialization: reg.specialization
      }).catch(() => {});
      alert("Trainer registered. Please login.");
      setTab("login");
    } catch (err) {
      alert(err.response?.data?.message || "Trainer registration failed");
    } finally {
      setLoading(false);
    }
  };

  const addSpec = () => {
    if (!petType) return;
    setReg((r) => ({ ...r, specialization: Array.from(new Set([...(r.specialization||[]), petType])) }));
    setPetType("");
  };

  return (
    <div style={{ minHeight: '70vh', display: 'grid', placeItems: 'center', padding: 24 }}>
      <div style={{ width: 480, maxWidth: '94vw', background: '#fff', border: '1px solid #eee', borderRadius: 12, boxShadow: '0 12px 32px rgba(0,0,0,.08)', padding: 16 }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          <button onClick={() => setTab("login")} style={{ flex: 1, padding: 10, borderRadius: 8, border: '1px solid #ddd', background: tab==='login'?'#ffedd5':'#fff' }}>Trainer Login</button>
          <button onClick={() => setTab("register")} style={{ flex: 1, padding: 10, borderRadius: 8, border: '1px solid #ddd', background: tab==='register'?'#ffedd5':'#fff' }}>Register as Trainer</button>
        </div>

        {tab === "login" ? (
          <form onSubmit={onLogin} style={{ display: 'grid', gap: 10 }}>
            <input placeholder="Email" value={login.email} onChange={(e)=>setLogin({...login, email:e.target.value})} required style={ipt} />
            <input placeholder="Password" type="password" value={login.password} onChange={(e)=>setLogin({...login, password:e.target.value})} required style={ipt} />
            <button disabled={loading} style={btn}>{loading ? "Please wait..." : "Login"}</button>
          </form>
        ) : (
          <form onSubmit={onRegister} style={{ display: 'grid', gap: 10 }}>
            <input placeholder="Full Name" value={reg.fullName} onChange={(e)=>setReg({...reg, fullName:e.target.value})} required style={ipt} />
            <input placeholder="Email" type="email" value={reg.email} onChange={(e)=>setReg({...reg, email:e.target.value})} required style={ipt} />
            <input placeholder="Password" type="password" value={reg.password} onChange={(e)=>setReg({...reg, password:e.target.value})} required style={ipt} />
            <input placeholder="Mobile" value={reg.mobile} onChange={(e)=>setReg({...reg, mobile:e.target.value})} required style={ipt} />
            <input placeholder="License ID" value={reg.licenseId} onChange={(e)=>setReg({...reg, licenseId:e.target.value})} required style={ipt} />
            <input placeholder="Institute Name" value={reg.instituteName} onChange={(e)=>setReg({...reg, instituteName:e.target.value})} required style={ipt} />
            <div style={{ display:'flex', gap:8 }}>
              <input placeholder="Add specialization pet type (e.g., Dog)" value={petType} onChange={(e)=>setPetType(e.target.value)} style={{...ipt, flex:1}} />
              <button type="button" onClick={addSpec} style={{ ...btn, width: 120 }}>Add</button>
            </div>
            {Array.isArray(reg.specialization) && reg.specialization.length>0 && (
              <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                {reg.specialization.map((s,i)=>(<span key={i} style={{ padding:'4px 8px', border:'1px solid #ddd', borderRadius:999 }}>{s}</span>))}
              </div>
            )}
            <button disabled={loading} style={btn}>{loading ? "Please wait..." : "Register"}</button>
          </form>
        )}
      </div>
    </div>
  );
}

const ipt = { padding: 12, borderRadius: 8, border: '1px solid #ddd' };
const btn = { padding: 12, borderRadius: 8, border: 'none', background: '#ff7043', color: '#fff', fontWeight: 700, cursor: 'pointer' };
