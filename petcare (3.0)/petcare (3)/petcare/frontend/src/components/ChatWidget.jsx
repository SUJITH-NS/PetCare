import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";

function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState([{ from: 'bot', text: 'Hi! I can help with care, vaccines, and training.' }]);
  const [user, setUser] = useState(null);
  const [pets, setPets] = useState([]);
  const [vaccinations, setVaccinations] = useState([]);
  const [lifetimeByPet, setLifetimeByPet] = useState({});
  const apiBase = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) || process.env.REACT_APP_API_URL || "http://localhost:5000";

  useEffect(() => {
    try {
      const u = localStorage.getItem("user");
      const p = localStorage.getItem("pets");
      if (u) setUser(JSON.parse(u));
      if (p) setPets(JSON.parse(p));
    } catch {}
  }, []);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      try {
        const res = await axios.get(`${apiBase}/api/vaccinations/user/${user.id}`);
        const items = Array.isArray(res.data) ? res.data : [];
        setVaccinations(items);
        const uniquePetIds = [...new Set(items.map(r => r.petId?._id || r.petId).filter(Boolean))];
        const statsPairs = await Promise.all(uniquePetIds.map(async (pid) => {
          try {
            const s = await axios.get(`${apiBase}/api/lifetime/pet/${pid}`);
            return [pid, s.data];
          } catch {
            return [pid, null];
          }
        }));
        const map = {};
        for (const [pid, stat] of statsPairs) map[pid] = stat;
        setLifetimeByPet(map);
      } catch {}
    };
    load();
  }, [apiBase, user]);

  const ask = async () => {
    if (!input.trim()) return;
    const q = input.trim();
    setMsgs((m) => [...m, { from: 'user', text: q }]);
    setInput("");
    let reply = "Here to help!";
    if (/vaccine|vaccination|due|next|booster|benefit/i.test(q)) {
      if (pets.length) {
        const pet = pets[0];
        const schedule = await axios.get(`${apiBase}/api/vaccinations/schedule/${encodeURIComponent(pet.petType || 'Other')}`).then(r => r.data?.schedule || []).catch(()=>[]);
        const upcoming = vaccinations.filter(v => v.nextDueDate);
        if (upcoming.length) {
          const v = upcoming[0];
          const days = Math.ceil((new Date(v.nextDueDate).getTime() - Date.now())/(1000*60*60*24));
          reply = `${pet.petName} (${pet.petType}) next: ${v.vaccineName} in ${days} days. ${v.benefits ? 'Benefits: ' + v.benefits : ''}`;
        } else if (schedule.length) {
          reply = `Recommended for ${pet.petType}: ` + schedule.map(s => `${s.vaccineName} (${s.ageAtWeeks || '?'}w, booster ${s.boosterGapDays || '?'}d)`).join('; ') + '.';
        } else {
          reply = `No vaccinations found for ${pet.petType}.`;
        }
      } else {
        reply = 'Add a pet to see tailored vaccination details.';
      }
    } else if (/age|lifetime|senior/i.test(q)) {
      if (pets.length) {
        const p = pets[0];
        const pid = p._id || p.id;
        const stat = lifetimeByPet[pid];
        reply = stat ? `${p.petName} is ${stat.ageYears} yrs; ${stat.lifetimePercent}% of ${stat.lifetimeYears}yr lifetime. ${stat.isSenior ? 'Senior stage – extra checkups advised.' : ''}` : `${p.petName} is ${p.age} yrs old.`;
      } else {
        reply = 'Add a pet to compute lifetime stats.';
      }
    } else if (/medicine|med|tips|behavior|training/i.test(q)) {
      reply = "General tip: short positive sessions; consult your vet for exact dosages.";
    }
    setMsgs((m) => [...m, { from: 'bot', text: reply }]);
  };

  return (
    <>
      {!open && (
        <button onClick={() => setOpen(true)} style={{ position: 'fixed', right: 20, bottom: 20, width: 56, height: 56, borderRadius: '50%', border: 'none', background: 'linear-gradient(135deg, var(--accent-gold), var(--accent-gold-light))', color: '#fff', boxShadow: '0 10px 20px rgba(0,0,0,0.2)', cursor: 'pointer', zIndex: 3000 }}>💬</button>
      )}
      {open && (
        <div style={{ position: 'fixed', right: 20, bottom: 20, width: 340, height: 420, background: '#d81717ff', borderRadius: 16, boxShadow: '0 20px 40px rgba(0,0,0,0.25)', display: 'flex', flexDirection: 'column', overflow: 'hidden', zIndex: 3000 }}>
          <div style={{ padding: 12, background: 'linear-gradient(135deg, var(--primary-navy), var(--accent-gold))', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong>PetCare Assistant</strong>
            <button onClick={() => setOpen(false)} style={{ border: 'none', background: 'transparent', color: '#fff', cursor: 'pointer' }}>✖</button>
          </div>
          <div style={{ flex: 1, padding: 12, overflowY: 'auto', background: '#13e51aff' }}>
            {msgs.map((m, i) => (
              <div key={i} style={{ marginBottom: 8, display: 'flex', justifyContent: m.from === 'user' ? 'flex-end' : 'flex-start' }}>
                <div style={{ maxWidth: '80%', padding: '8px 10px', borderRadius: 10, background: m.from === 'user' ? '#dbeafe' : '#e5e7eb', color: '#111827' }}>{m.text}</div>
              </div>
            ))}
          </div>
          <div style={{ padding: 10, display: 'flex', gap: 8 }}>
            <input value={input} onChange={(e)=>setInput(e.target.value)} onKeyDown={(e)=>{ if(e.key==='Enter') ask(); }} placeholder="Ask about vaccines, care, training..." style={{ flex: 1, padding: 10, borderRadius: 10, border: '1px solid #d1d5db', outline: 'none' }} />
            <button onClick={ask} className="btn-primary" style={{ padding: '0 14px' }}>Send</button>
          </div>
        </div>
      )}
    </>
  );
}

export default ChatWidget;


