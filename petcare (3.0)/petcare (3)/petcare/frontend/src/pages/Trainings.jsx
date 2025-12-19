import React from "react";
import axios from "axios";

export default function Trainings() {
  // Show trainers directory (Free Resources)
  const [trainers, setTrainers] = React.useState([]);
  const [slotsByTrainer, setSlotsByTrainer] = React.useState({}); // trainerId -> slots[]
  const [loading, setLoading] = React.useState(true);
  const [pets, setPets] = React.useState([]);
  const [user, setUser] = React.useState(null);
  const apiBase = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) || process.env.REACT_APP_API_URL || "http://localhost:5000";

  React.useEffect(() => {
    try {
      const u = JSON.parse(localStorage.getItem("user") || "null");
      setUser(u);
      const pRaw = u?.id ? (localStorage.getItem(`pets:${u.id}`) || localStorage.getItem("pets")) : localStorage.getItem("pets");
      setPets(pRaw ? JSON.parse(pRaw) : []);
    } catch {}
  }, []);

  React.useEffect(() => {
    setLoading(true);
    axios.get(`${apiBase}/api/trainers/details`)
      .then(res => setTrainers(Array.isArray(res.data) ? res.data : []))
      .catch(()=> setTrainers([]))
      .finally(()=> setLoading(false));
  }, []);

  const loadSlots = async (trainerId) => {
    if (!trainerId) return;
    try {
      const res = await axios.get(`${apiBase}/api/trainers/slots/${trainerId}`);
      setSlotsByTrainer((m) => ({ ...m, [trainerId]: Array.isArray(res.data) ? res.data : [] }));
    } catch {
      setSlotsByTrainer((m) => ({ ...m, [trainerId]: [] }));
    }
  };

  const book = async (trainer, slot, petId) => {
    if (!user?.id) { alert("Please login to book"); return; }
    if (!petId) { alert("Select pet"); return; }
    try {
      // 1) Create a booking entry for consultation
      const bookingDate = slot?.date;
      const start = slot?.start || "10:00";
      await axios.post(`${apiBase}/api/bookings`, {
        userId: user.id,
        petId,
        serviceType: "Trainer Consultation",
        bookingDate,
        details: { trainerId: trainer.userId || trainer._id, start, end: slot?.end }
      });
      // 2) Mark the slot as booked
      const slotId = slot._id || slot.id;
      await axios.patch(`${apiBase}/api/trainers/slots/${slotId}`, { isBooked: true, bookedBy: user.id, petId }).catch(()=>{});
      // 3) UI update
      setSlotsByTrainer((m) => {
        const arr = [...(m[trainer.userId] || m[trainer._id] || [])];
        const i = arr.findIndex(s => (s._id || s.id) === slotId);
        if (i >= 0) arr[i] = { ...arr[i], isBooked: true };
        return { ...m, [trainer.userId || trainer._id]: arr };
      });
      alert("Consultation booked");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to book");
    }
  };

  return (
    <div style={{ padding: 18, maxWidth: 1100, margin: "0 auto" }}>
      <h2 style={{ marginBottom: 8 }}>Free Resources • Trainer Directory</h2>
      <p style={{ color: "#475569", marginBottom: 16 }}>Find certified trainers/consultants and book free consultation slots for your pet.</p>

      {loading ? <p>Loading...</p> : trainers.length === 0 ? <p>No trainers available.</p> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 12 }}>
          {trainers.map((t, idx) => {
            const id = t.userId || t._id || idx;
            const slots = slotsByTrainer[id] || [];
            return (
              <div key={id} style={{ border: "1px solid #eee", borderRadius: 12, background: "#fff", padding: 12, boxShadow: "0 8px 22px rgba(0,0,0,.06)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <div>
                    <strong style={{ fontSize: 16 }}>{t.displayName || t.fullName || "Trainer"}</strong>
                    <div style={{ fontSize: 12, color: "#64748b" }}>{t.instituteName || "-"}</div>
                  </div>
                  <div style={{ fontSize: 12, color: "#334155" }}>License: <strong>{t.licenseId || "-"}</strong></div>
                </div>
                {Array.isArray(t.specialization) && t.specialization.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                    {t.specialization.map((s,i)=>(
                      <span key={i} style={{ padding:"4px 8px", border:"1px solid #e5e7eb", borderRadius: 999, fontSize: 12 }}>{s}</span>
                    ))}
                  </div>
                )}

                <div style={{ marginTop: 10 }}>
                  <button className="btn-small" onClick={() => loadSlots(id)}>Show Free Slots</button>
                </div>

                {slots.length > 0 && (
                  <div style={{ marginTop: 8, display: "grid", gap: 8 }}>
                    {slots.map((s) => {
                      const sid = s._id || s.id;
                      return (
                        <div key={sid} style={{ border: "1px solid #f1f5f9", borderRadius: 10, padding: 10, display: "grid", gap: 6 }}>
                          <div><strong>{s.date}</strong> • {s.start} - {s.end} • {s.petType}</div>
                          {s.isBooked ? (
                            <div style={{ color: "#e11d48", fontSize: 12 }}>(Booked)</div>
                          ) : (
                            <div style={{ display: "flex", gap: 8 }}>
                              <select defaultValue="" style={{ padding: 8, borderRadius: 8, border: "1px solid #ddd" }} id={`pet-${sid}`}>
                                <option value="">Select Pet</option>
                                {pets.map((p)=>(<option key={p._id} value={p._id}>{p.petName} ({p.petType})</option>))}
                              </select>
                              <button
                                className="btn-small"
                                onClick={() => {
                                  const el = document.getElementById(`pet-${sid}`);
                                  const petId = el ? el.value : "";
                                  book(t, s, petId);
                                }}
                              >
                                Book
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
