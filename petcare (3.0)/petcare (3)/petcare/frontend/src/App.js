import React from "react";
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import LandingNavbar from "./components/LandingNavbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import About from "./pages/About";
import Services from "./pages/Services";
import Contact from "./pages/Contact";
import Login from "./pages/Login";    // ✅ Added
import Signup from "./pages/Signup";  // ✅ Added
import SearchCenters from "./pages/SearchCenters";
import Booking from "./pages/Booking";
import ServiceDetail from "./pages/ServiceDetail";
import Dashboard from "./pages/Dashboard";
import Trainings from "./pages/Trainings";
import TrainingDetail from "./pages/TrainingDetail";
import Adoption from "./pages/Adoption";
import Community from "./pages/Community";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Landing from "./pages/Landing";
import DashboardVaccinations from "./pages/1";
import { useAuth } from "./context/AuthContext";
import axios from "axios";
import TrainerLogin from "./pages/TrainerLogin";
import TrainerDashboard from "./pages/TrainerDashboard";
import AdminTrainers from "./pages/admin/AdminTrainers";

const PET_ACCENTS = {
  Cat:"#f97316",Rabbit:"#a855f7",Parrot:"#22c55e",Fish:"#06b6d4",Horse:"#8b5cf6",Cow:"#f59e0b",
  Goat:"#10b981",Duck:"#0ea5e9",Hen:"#ef4444",Pig:"#ec4899",Hamster:"#f97316",Pigeon:"#64748b","Guinea Pig":"#84cc16",Tortoise:"#16a34a"
};
const SERVICE_NAMES = {
  Cat: ["Vaccination", "Deworming", "Grooming", "Bath", "Nail Clipping", "Ear Cleaning", "Health Checkup", "Behavior Training"],
  Dog: ["Vaccination", "Deworming", "Grooming", "Bath", "Nail Clipping", "Ear Cleaning", "Health Checkup", "Behavior Training"],
  Rabbit: ["Vaccination", "Deworming", "Grooming", "Nail Clipping", "Ear Cleaning", "Health Checkup"],
  "Guinea Pig": ["Vaccination", "Deworming", "Grooming", "Nail Clipping", "Ear Cleaning", "Health Checkup"],
  Parrot: ["Vaccination", "Deworming", "Grooming", "Nail Clipping", "Beak Trimming", "Feather Cleaning", "Health Checkup"],
  Hamster: ["Vaccination", "Deworming", "Grooming", "Nail Clipping", "Ear Cleaning", "Health Checkup"],
  Fish: ["Tank Cleaning", "Water Change", "Filter Maintenance", "Health Checkup"],
  Tortoise: ["Vaccination", "Deworming", "Shell Cleaning", "Nail Clipping", "Health Checkup"],
  Horse: ["Vaccination", "Deworming", "Teeth Cleaning", "Hoof Care", "Health Checkup"],
  Cow: ["Vaccination", "Deworming", "Teeth Cleaning", "Hoof Care", "Milk Extraction", "Health Checkup"],
  Goat: ["Vaccination", "Deworming", "Hoof Care", "Milk Extraction", "Health Checkup"],
  Duck: ["Vaccination", "Deworming", "Feather Trimming", "Nail Clipping", "Health Checkup"],
  Hen: ["Vaccination", "Deworming", "Feather Trimming", "Nail Clipping", "Health Checkup"],
  Pig: ["Vaccination", "Deworming", "Teeth Cleaning", "Hoof Care", "Health Checkup"],
};

function addMonths(date, months) {
  const d = new Date(date);
  const n = new Date(d.getTime());
  n.setMonth(n.getMonth() + months);
  // handle month overflow (e.g., Jan 31 + 1m)
  if (n.getDate() !== d.getDate()) n.setDate(0);
  return n;
}
function inferAgeYears(pet) {
  if (!pet) return 1;
  const v = pet.petAge ?? pet.age ?? pet.ageYears ?? pet.ageYear ?? null;
  if (typeof v === "number") return v;
  if (typeof v === "string") {
    const s = v.trim().toLowerCase();
    const m = s.match(/(\d+(\.\d+)?)/);
    if (!m) return 1;
    const num = parseFloat(m[1]);
    if (s.includes("month")) return Math.max(0, num / 12);
    return num; // assume years
  }
  if (pet.dob) {
    const dob = new Date(pet.dob);
    const diff = (Date.now() - dob.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
    return Math.max(0, diff);
  }
  return 1;
}

// Add: safe date parser
const safeDate = (v) => {
  const d = v instanceof Date ? v : new Date(v);
  return isNaN(d.getTime()) ? null : d;
};

function NotificationBell() {
  const [open, setOpen] = React.useState(false);
  const [items, setItems] = React.useState([]);
  const [showToast, setShowToast] = React.useState(false);
  const [toastMsg, setToastMsg] = React.useState("");
  const [showCheckin, setShowCheckin] = React.useState(false);
  const [checkin, setCheckin] = React.useState(null);
  const [toastVariant, setToastVariant] = React.useState("ok");
  const { user } = useAuth();
  const apiBase = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) || process.env.REACT_APP_API_URL || "http://localhost:5000";

  React.useEffect(() => {
    const userId = user?.id || "anon";
    const ns = (k) => `vacc:${userId}:${k}`;

    // Load pets for this user only
    let pets = [];
    try {
      const perUserPets = user?.id ? localStorage.getItem(`pets:${user.id}`) : null;
      const p = perUserPets || localStorage.getItem("pets");
      if (p) pets = JSON.parse(p);
      if (Array.isArray(pets) && user?.id) {
        pets = pets.filter(pt => (pt.userId || pt.ownerId) ? ((pt.userId || pt.ownerId) === user.id) : true);
      }
    } catch {}

    const today = new Date();

    const computeFromRecords = (records) => {
      return (pets || []).map((pet) => {
        const rec = (records || []).find(r => r.petId === pet._id || r.petName === pet.petName);
        const years = inferAgeYears(pet);
        const period = years < 1 ? 3 : 6;
        const last = rec?.lastVaccinationDate ? safeDate(rec.lastVaccinationDate) : null;
        const base = last || today;
        const next = rec?.nextVaccinationDate ? safeDate(rec.nextVaccinationDate) : addMonths(base, period);
        const dueDate = safeDate(next);
        const daysLeft = dueDate ? Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24)) : Number.POSITIVE_INFINITY;
        return {
          id: pet._id || pet.id || pet.petName || Math.random().toString(36).slice(2),
          petId: pet._id || pet.id || null,
          petName: pet.petName || "Pet",
          petType: pet.petType || "",
          lastDate: last,
          dueDate,
          daysLeft,
          period,
          years,
          completedDoseCount: rec?.completedDoseCount ?? rec?.dosesCompleted ?? 0,
          recordId: rec?._id || rec?.id || null,
        };
      });
    };

    const finalize = async (list) => {
      // ...existing validation and setItems...
      const valid = (list || []).filter(x => x.dueDate instanceof Date && !isNaN(x.dueDate.getTime()));
      setItems(valid);
      if (!valid.length) return;

      // Auto-complete for >=1y (namespaced)
      const toComplete = valid.filter(x => x.years >= 1 && (x.completedDoseCount ?? 0) < 4 && x.petId);
      if (toComplete.length && user?.id) {
        const toCompleteIds = new Set(toComplete.map(x => x.petId));
        setItems(curr => curr.map(x => toCompleteIds.has(x.petId) ? { ...x, completedDoseCount: 4 } : x));
        const mapKey = ns("completedMap");
        let completedMap = {};
        try { completedMap = JSON.parse(localStorage.getItem(mapKey)) || {}; } catch {}
        toComplete.forEach(u => {
          completedMap[u.petId] = { count: 4, updatedAt: Date.now(), petName: u.petName };
          window.dispatchEvent(new CustomEvent("vaccination:completed-update", { detail: { userId, petId: u.petId, count: 4 } }));
        });
        localStorage.setItem(mapKey, JSON.stringify(completedMap));
        Promise.allSettled(
          toComplete.map((u) => {
            const payload = {
              userId: user.id,
              petId: u.petId,
              petName: u.petName,
              completedDoseCount: 4,
              status: "completed",
            };
            return u.recordId
              ? axios.patch(`${apiBase}/api/pets/vaccinations/${u.recordId}`, payload)
              : axios.post(`${apiBase}/api/pets/vaccinations`, payload);
          })
        ).catch(() => {});
      }

      // Snapshot completed list (namespaced)
      try {
        const completedList = valid
          .filter(x => (x.completedDoseCount ?? 0) >= 4)
          .map(x => ({
            petId: x.petId,
            petName: x.petName,
            petType: x.petType,
            lastDate: x.lastDate ? x.lastDate.toISOString() : null,
            completedDoseCount: x.completedDoseCount
          }));
        localStorage.setItem(ns("completedList"), JSON.stringify(completedList));
      } catch {}

      // Nearest + toast/checkin (unchanged)
      const nearest = [...valid].sort((a, b) => a.dueDate - b.dueDate)[0];
      setToastMsg(`Next vaccination due: ${nearest.petName} on ${nearest.dueDate.toLocaleDateString()}`);
      setShowToast(true);
      setCheckin({
        petName: nearest.petName,
        petType: nearest.petType,
        dueDate: nearest.dueDate,
        daysLeft: Number.isFinite(nearest.daysLeft) ? nearest.daysLeft : 0,
        period: nearest.period
      });
      setToastVariant(nearest.daysLeft <= 0 ? "overdue" : nearest.daysLeft <= 7 ? "soon" : "ok");

      // Process bookings and upsert (namespaced + userId in event)
      try {
        if (user?.id) {
          const bk = await axios.get(`${apiBase}/api/bookings/${user.id}`);
          const bookings = Array.isArray(bk.data) ? bk.data : [];
          const vaccBookings = bookings.filter((b) => {
            const t = String(b.serviceType || b.service?.name || b.title || "").toLowerCase();
            return t.includes("vaccin");
          });
          if (vaccBookings.length) {
            const petsLocal = (() => { 
              try { 
                const perUser = localStorage.getItem(`pets:${user.id}`);
                return (perUser && JSON.parse(perUser)) || JSON.parse(localStorage.getItem("pets") || "[]"); 
              } catch { return []; } 
            })();
            const today = new Date();
            await Promise.allSettled(
              vaccBookings.map(async (b) => {
                const petId = b.petId?._id || b.petId || null;
                if (!petId) return;
                const pet = petsLocal.find(p => (p._id || p.id) === petId) || {};
                const years = inferAgeYears(pet);
                const period = years < 1 ? 3 : 6;

                const bookingDate = safeDate(b.bookingDate || b.date || b.startDate);
                const consideredDone = (String(b.status || "").toLowerCase() === "completed") ||
                  (String(b.status || "").toLowerCase() === "confirmed" && bookingDate && bookingDate <= today);

                const existing = (valid || []).find(x => x.petId === petId);
                const prevCount = existing?.completedDoseCount ?? 0;
                const completedDoseCount = consideredDone ? Math.max(prevCount + 1, 1) : prevCount;

                const lastVaccinationDate = consideredDone && bookingDate ? bookingDate : (existing?.lastDate || null);
                const base = lastVaccinationDate || bookingDate || today;
                const nextVaccinationDate = addMonths(base, period);

                const payload = {
                  userId,
                  petId,
                  petName: pet?.petName || b.petId?.petName || "Pet",
                  completedDoseCount,
                  lastVaccinationDate: lastVaccinationDate ? lastVaccinationDate.toISOString() : null,
                  nextVaccinationDate: nextVaccinationDate.toISOString(),
                  status: consideredDone ? "completed" : "scheduled",
                };

                if (existing?.recordId) {
                  await axios.patch(`${apiBase}/api/pets/vaccinations/${existing.recordId}`, payload);
                } else {
                  await axios.post(`${apiBase}/api/pets/vaccinations`, payload);
                }

                // Optimistically update NotificationBell items
                setItems((curr) => {
                  const idx = curr.findIndex(x => x.petId === petId);
                  const next = {
                    ...(idx >= 0 ? curr[idx] : {}),
                    id: (idx >= 0 ? curr[idx].id : (petId || Math.random().toString(36).slice(2))),
                    petId,
                    petName: payload.petName,
                    petType: pet.petType || "",
                    lastDate: lastVaccinationDate || null,
                    dueDate: nextVaccinationDate,
                    period,
                    years,
                    completedDoseCount
                  };
                  const arr = [...curr];
                  if (idx >= 0) arr[idx] = next; else arr.push(next);
                  return arr;
                });

                // Persist namespaced snapshots + event with userId
                try {
                  const mapKey = ns("completedMap");
                  const listKey = ns("completedList");
                  let completedMap = {};
                  let completedList = [];
                  try { completedMap = JSON.parse(localStorage.getItem(mapKey)) || {}; } catch {}
                  try { completedList = JSON.parse(localStorage.getItem(listKey)) || []; } catch {}

                  if (completedDoseCount >= 1) {
                    completedMap[petId] = { count: completedDoseCount, updatedAt: Date.now(), petName: payload.petName };
                    const entry = { petId, petName: payload.petName, petType: pet.petType || "", lastDate: lastVaccinationDate ? lastVaccinationDate.toISOString() : null, completedDoseCount };
                    const i2 = completedList.findIndex(x => x.petId === petId);
                    if (i2 >= 0) completedList[i2] = entry; else completedList.push(entry);
                    localStorage.setItem(mapKey, JSON.stringify(completedMap));
                    localStorage.setItem(listKey, JSON.stringify(completedList));
                    window.dispatchEvent(new CustomEvent("vaccination:records-updated", { detail: { userId, petId, completedDoseCount } }));
                  }
                } catch {}

                // Booking toast
                setToastMsg(`Vaccination ${consideredDone ? 'recorded' : 'scheduled'}: ${payload.petName}`);
                setToastVariant(consideredDone ? "ok" : "soon");
                setShowToast(true);
                setTimeout(() => setShowToast(false), 4000);
              })
            );
          }
        }
      } catch {}

      // Daily gating + snooze (namespaced)
      const todayKey = new Date().toISOString().slice(0, 10);
      const lastShown = localStorage.getItem(ns('lastShown'));
      const snoozeUntil = parseInt(localStorage.getItem(ns('snoozeUntil')) || '0', 10);
      const canShow = Date.now() >= snoozeUntil && lastShown !== todayKey;
      if (canShow) {
        setShowCheckin(true);
        localStorage.setItem(ns('lastShown'), todayKey);
      }
      const t1 = setTimeout(() => setShowToast(false), 6000);
      const t2 = setTimeout(() => setShowCheckin(false), 12000);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    };

    // Fetch for this user only; reruns when userId changes
    if (user?.id) {
      axios
        .get(`${apiBase}/api/pets/vaccinations/${user.id}`)
        .then(res => finalize(computeFromRecords(res.data || [])))
        .catch(() => finalize(computeFromRecords([])));
    } else {
      finalize(computeFromRecords([]));
    }
  }, [user?.id]);

  const snooze = (mins = 120) => {
    const userId = user?.id || "anon";
    const ns = (k) => `vacc:${userId}:${k}`;
    localStorage.setItem(ns('snoozeUntil'), String(Date.now() + mins * 60 * 1000));
    setShowCheckin(false);
  };

  // progress ring safe compute
  const ringPct = React.useMemo(() => {
    if (!checkin || !(checkin.dueDate instanceof Date)) return 0;
    const start = addMonths(checkin.dueDate, -checkin.period);
    const total = Math.max(1, checkin.dueDate - start);
    const elapsed = Math.min(Math.max(0, Date.now() - start), total);
    return Math.min(1, elapsed / total);
  }, [checkin]);
  const C = 2 * Math.PI * 18;
  const ringAccent = checkin
    ? (checkin.daysLeft <= 0 ? "#ef4444" : checkin.daysLeft <= 7 ? "#f59e0b" : "#10b981")
    : "#ff7043";

  // ADD: compute urgent count and guard for empty items
  const urgentCount = React.useMemo(
    () => (items || []).filter(x => Number.isFinite(x.daysLeft) && x.daysLeft <= 7).length,
    [items]
  );
  if (!items || items.length === 0) return null;

  return (
    <>
      <button
        className={`notif-bell ${urgentCount > 0 ? 'has-urgent' : ''}`}
        aria-label="Vaccination notifications"
        title="Vaccination notifications"
        onClick={() => setOpen((v) => !v)}
      >
        {/* bell icon */}
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M9 17a3 3 0 0 0 6 0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        {urgentCount > 0 && <span className="notif-badge">{urgentCount}</span>}
      </button>

      {open && (
        <div className="notif-popover" role="dialog" aria-label="Vaccination due dates">
          <div className="notif-popover-header">
            <strong>Vaccination due dates</strong>
            <button className="notif-close" onClick={() => setOpen(false)}>✕</button>
          </div>
          <ul className="notif-list">
            {items.map((n) => (
              <li
                key={n.id}
                className={`notif-item ${n.daysLeft <= 0 ? 'notif-item--overdue' : n.daysLeft <= 7 ? 'notif-item--soon' : 'notif-item--ok'}`}
              >
                <div className="notif-title">
                  {n.petName} {n.petType ? `(${n.petType})` : ""}
                </div>
                <div className="notif-sub">
                  {n.lastDate ? `Last: ${n.lastDate.toLocaleDateString()} • ` : ""}
                  Next: {n.dueDate.toLocaleDateString()} • Every {n.period} months
                  {n.daysLeft <= 0 ? " • Overdue!" : n.daysLeft <= 7 ? " • Due soon" : ` • ${n.daysLeft} days left`}
                </div>
                <a href="/booking/vaccination" className="btn-small" style={{ marginTop: 6, display: 'inline-block' }}>
                  Book
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {showToast && (
        <div className={`notif-toast ${toastVariant}`} role="status" aria-live="polite">
          {toastMsg}
          <button className="notif-toast-close" onClick={() => setShowToast(false)}>Close</button>
        </div>
      )}

      {showCheckin && checkin && (
        <div className={`checkin-toast status-${checkin.daysLeft <= 0 ? 'overdue' : checkin.daysLeft <= 7 ? 'soon' : 'ok'}`} role="dialog" aria-label="Vaccination reminder">
          <div className="checkin-header">
            <span className="checkin-chip">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M9 17a3 3 0 0 0 6 0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Reminder
            </span>
          </div>

          <div className="checkin-ring">
            <svg width="48" height="48" viewBox="0 0 48 48">
              <circle cx="24" cy="24" r="18" stroke="#eee" strokeWidth="6" fill="none" />
              <circle
                cx="24" cy="24" r="18"
                stroke={ringAccent} strokeWidth="6" fill="none"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={Math.max(0, C - C * ringPct)}
                style={{ transition: "stroke-dashoffset .6s ease" }}
              />
            </svg>
            <div className="checkin-days">
              {checkin.daysLeft <= 0 ? "0" : checkin.daysLeft}
            </div>
          </div>
          <div className="checkin-content">
            <div className="checkin-title">
              {checkin.daysLeft <= 0 ? "Vaccination overdue" : `Vaccination in ${checkin.daysLeft} days`}
            </div>
            <div className="checkin-sub">
              {checkin.petName}{checkin.petType ? ` (${checkin.petType})` : ""} • {checkin.dueDate.toLocaleDateString()}
            </div>

            <div className="checkin-progress" aria-hidden="true">
              <div
                className="checkin-progress-fill"
                style={{ width: `${Math.round((Number.isFinite(ringPct) ? ringPct : 0) * 100)}%` }}
              />
            </div>

            <div className="checkin-actions">
              <a href="/dashboard/vaccinations" className="btn-small">View</a>
              <a href="/booking/vaccination" className="btn-small" style={{ background: "#ffd7c4" }}>Book</a>
              <button type="button" className="checkin-snooze" onClick={() => snooze(120)}>Remind later</button>
            </div>
          </div>
          <button className="checkin-close" onClick={() => setShowCheckin(false)} aria-label="Close">✕</button>
        </div>
      )}
    </>
  );
}

function ServicesExplorer() {
  const pets = Object.keys(SERVICE_NAMES);
  const [activePet, setActivePet] = React.useState("Cat");
  const [modal, setModal] = React.useState(null);
  const services = React.useMemo(() => buildPetServices(activePet), [activePet]);
  const accent = PET_ACCENTS[activePet] || "#ff7043";
  return (
    <div className="services-explorer">
      <div className="services-filter">
        {pets.map(p => (
          <button key={p} className={`svc-filter-btn ${activePet===p?"active":""}`} style={{ "--svc-accent": PET_ACCENTS[p]||"#ff7043" }} onClick={()=>setActivePet(p)}>{p}</button>
        ))}
      </div>
      <div className="svc-grid">
        {services.map((s,i)=>(
          <div key={i} className="svc-card" style={{ "--svc-accent": accent }}>
            <div className="svc-media"><img src={s.img} alt={`${activePet} - ${s.name}`} loading="lazy"/></div>
            <div className="svc-body">
              <h4 className="svc-title">{s.name}</h4>
              <p className="svc-desc">{s.desc}</p>
              <div className="svc-meta">
                <span className="svc-chip">Cost: {s.cost}</span>
                <span className="svc-chip">Duration: {s.duration}</span>
              </div>
              <button className="btn-small svc-book" onClick={()=>setModal({pet:activePet,s})}>Book Now</button>
            </div>
          </div>
        ))}
      </div>
      {modal && (
        <div className="svc-modal" role="dialog" aria-modal="true" onClick={()=>setModal(null)}>
          <div className="svc-modal-card" style={{ "--svc-accent": PET_ACCENTS[modal.pet]||"#ff7043" }} onClick={e=>e.stopPropagation()}>
            <button className="svc-modal-close" onClick={()=>setModal(null)}>✕</button>
            <div className="svc-modal-media"><img src={modal.s.img} alt={`${modal.pet} - ${modal.s.name}`}/></div>
            <div className="svc-modal-body">
              <h3 className="svc-modal-title">{modal.s.name}</h3>
              <p className="svc-modal-sub">{modal.pet}</p>
              <p className="svc-modal-desc">{modal.s.desc} We provide full support, prep guidance, and aftercare tips to ensure the best experience for your pet.</p>
              <div className="svc-modal-meta">
                <span className="svc-chip">Cost: {modal.s.cost}</span>
                <span className="svc-chip">Duration: {modal.s.duration}</span>
              </div>
              <a className="svc-link" href={modal.s.youtube} target="_blank" rel="noreferrer">Watch related tutorial</a>
              <div className="svc-actions">
                <a className="btn-small" href={`/booking/${encodeURIComponent(modal.s.name.toLowerCase().replace(/\s+/g,'-'))}`}>Book & Pay</a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function App() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  React.useEffect(() => {
    if (user?.role === 'admin') {
      const path = location.pathname || '';
      if (!path.startsWith('/admin')) navigate('/admin', { replace: true });
    } else if (user?.role === 'trainer') {
      const path = location.pathname || '';
      if (!path.startsWith('/trainer')) navigate('/trainer', { replace: true });
    }
  }, [user, location.pathname]);
  const showLandingNav = !user && location.pathname === "/";
  // const hideBell = ['/login', '/signup'].includes((location.pathname || '').toLowerCase());
  const p = (location.pathname || '').toLowerCase();
  const hideBell =
    p === '/login' || p.startsWith('/login/') ||
    p === '/signup' || p.startsWith('/signup/');
  return (
    <div className="app">
      <div className="nav-with-bell">
        {showLandingNav ? <LandingNavbar /> : <Navbar />}
        {!hideBell && <NotificationBell />}
      </div>
      <main>
        <Routes>
          {/* Public landing page */}
          <Route path="/" element={<Landing />} />
          <Route path="/about" element={<ProtectedRoute><About /></ProtectedRoute>} />
          <Route path="/services" element={<ProtectedRoute><Services /></ProtectedRoute>} />
          <Route path="/services/:serviceId" element={<ProtectedRoute><ServiceDetail /></ProtectedRoute>} />
          <Route path="/booking" element={<ProtectedRoute><Booking /></ProtectedRoute>} />
          <Route path="/booking/:serviceId" element={<ProtectedRoute><Booking /></ProtectedRoute>} />
          <Route path="/contact" element={<ProtectedRoute><Contact /></ProtectedRoute>} />
          <Route path="/login" element={<Login />} />       {/* ✅ Login Route */}
          <Route path="/signup" element={<Signup />} />     {/* ✅ Signup Route */}
          <Route path="/SearchCenters" element={<ProtectedRoute><SearchCenters /></ProtectedRoute>} />
          {/* Protected Home after login */}
          <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/dashboard/vaccinations" element={<ProtectedRoute><DashboardVaccinations /></ProtectedRoute>} />
          <Route path="/trainings" element={<ProtectedRoute><Trainings /></ProtectedRoute>} />
          <Route path="/trainings/:trainingId" element={<ProtectedRoute><TrainingDetail /></ProtectedRoute>} />
          <Route path="/adoption" element={<ProtectedRoute><Adoption /></ProtectedRoute>} />
          <Route path="/community" element={<ProtectedRoute><Community /></ProtectedRoute>} />
          {/* Admin */}
          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/bookings" element={<AdminRoute><AdminBookings /></AdminRoute>} />
          <Route path="/admin/trainers" element={<AdminRoute><AdminTrainers /></AdminRoute>} />
          <Route path="/services/explore" element={<ProtectedRoute><ServicesExplorer /></ProtectedRoute>} />
          <Route path="/trainer/login" element={<TrainerLogin />} />
          <Route path="/trainer" element={<ProtectedRoute><TrainerDashboard /></ProtectedRoute>} />
          {/* NEW: Free Resources alias to trainer directory */}
          <Route path="/free-resources" element={<ProtectedRoute><Trainings /></ProtectedRoute>} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
