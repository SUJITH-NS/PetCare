import React, { Suspense } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import axios from "axios";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import About from "./pages/About";
import Services from "./pages/Services";
import Contact from "./pages/Contact";
import Booking from "./pages/Booking";
import ServiceDetail from "./pages/ServiceDetail";
import Login from "./pages/Login";    // ✅ Added
import Signup from "./pages/Signup";  // ✅ Added
import SearchCenters  from "./pages/SearchCenters";  
import Dashboard from "./pages/Dashboard";
import DashboardVaccinations from "./pages/1";
import ChatWidget from "./components/ChatWidget";
import { NotificationsProvider } from "./components/Notifications";
import Trainings from "./pages/Trainings";
import TrainingDetail from "./pages/TrainingDetail";
import Adoption from "./pages/Adoption";
import Community from "./pages/Community";
import ServicePoints from "./pages/ServicePoints";
import TrainerLogin from "./pages/TrainerLogin";
import TrainerDashboard from "./pages/TrainerDashboard";

// Lightweight global ChatWidget using Dashboard's ChatBox

function addMonths(date, months) {
  const d = new Date(date);
  const n = new Date(d.getTime());
  n.setMonth(n.getMonth() + months);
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
    return num;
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
  const apiBase = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) || "http://localhost:5000";

  React.useEffect(() => {
    let user = null;
    let pets = [];
    try {
      const u = localStorage.getItem("user");
      if (u) user = JSON.parse(u);
      // Prefer per-user pets bucket if available
      const perUserPets = user?.id ? localStorage.getItem(`pets:${user.id}`) : null;
      const p = perUserPets || localStorage.getItem("pets");
      if (p) pets = JSON.parse(p);
      // Optional: if pets has ownerId field, filter to current user
      if (Array.isArray(pets) && user?.id) {
        pets = pets.filter(pt => (pt.userId || pt.ownerId) ? ((pt.userId || pt.ownerId) === user.id) : true);
      }
    } catch {}
    const userId = user?.id || "anon";
    const ns = (k) => `vacc:${userId}:${k}`;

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
      // Guard, then set items
      const valid = (list || []).filter(x => x.dueDate instanceof Date && !isNaN(x.dueDate.getTime()));
      setItems(valid);
      if (!valid.length) return;

      // Auto-complete for >=1y (namespaced maps)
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
        // Upsert/patch in DB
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

      // Process bookings and upsert (dispatch with userId)
      try {
        const uid = user?.id;
        if (uid) {
          const bk = await axios.get(`${apiBase}/api/bookings/${uid}`);
          const bookings = Array.isArray(bk.data) ? bk.data : [];
          const vaccBookings = bookings.filter((b) => {
            const t = String(b.serviceType || b.service?.name || b.title || "").toLowerCase();
            return t.includes("vaccin");
          });
          if (vaccBookings.length) {
            const petsLocal = (() => { 
              try { 
                const perUser = localStorage.getItem(`pets:${uid}`);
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
                    window.dispatchEvent(new CustomEvent("vaccination:records-updated", { detail: { userId: uid, petId, completedDoseCount } }));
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
      } catch {
        // ignore booking processing errors
      }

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

    if (user?.id) {
      axios
        .get(`${apiBase}/api/pets/vaccinations/${user.id}`)
        .then(res => finalize(computeFromRecords(res.data || [])))
        .catch(() => finalize(computeFromRecords([])));
    } else {
      finalize(computeFromRecords([]));
    }
  }, []);

  // Snooze handler (namespaced)
  const snooze = (mins = 120) => {
    try {
      const u = JSON.parse(localStorage.getItem("user") || "{}");
      const userId = u?.id || "anon";
      const ns = (k) => `vacc:${userId}:${k}`;
      localStorage.setItem(ns('snoozeUntil'), String(Date.now() + mins * 60 * 1000));
    } catch {
      localStorage.setItem('vacc:anon:snoozeUntil', String(Date.now() + mins * 60 * 1000));
    }
    setShowCheckin(false);
  };

  const urgentCount = items.filter((x) => x.daysLeft <= 7).length;
  if (!items.length) return null;

  // progress percent for ring (0..1)
  const ringPct = React.useMemo(() => {
    if (!checkin || !(checkin.dueDate instanceof Date)) return 0;
    const start = addMonths(checkin.dueDate, -checkin.period);
    const total = Math.max(1, checkin.dueDate - start);
    const elapsed = Math.min(Math.max(0, Date.now() - start), total);
    return Math.min(1, elapsed / total);
  }, [checkin]);

  const C = 2 * Math.PI * 18; // circumference for r=18
  // choose accent color based on status for the ring
  const ringAccent = checkin
    ? (checkin.daysLeft <= 0 ? "#ef4444" : checkin.daysLeft <= 7 ? "#f59e0b" : "#10b981")
    : "#ff7043";

  return (
    <>
      <button className={`notif-bell ${urgentCount > 0 ? 'has-urgent' : ''}`} onClick={() => setOpen(v => !v)} aria-label="Vaccination notifications" title="Vaccination notifications">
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

      {/* Check-in style floating widget */}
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
              <div className="checkin-progress-fill" style={{ width: `${Math.round((Number.isFinite(ringPct) ? ringPct : 0) * 100)}%` }} />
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


// Pet accent colors
const PET_ACCENTS = {
  Cat: "#f97316", Rabbit: "#a855f7", Parrot: "#22c55e", Fish: "#06b6d4",
  Horse: "#8b5cf6", Cow: "#f59e0b", Goat: "#10b981", Duck: "#0ea5e9",
  Hen: "#ef4444", Pig: "#ec4899", Hamster: "#f97316", Pigeon: "#64748b",
  "Guinea Pig": "#84cc16", Tortoise: "#16a34a"
};

// Names per pet (from prompt)
const SERVICE_NAMES = {
  Cat: [
    "Cat Grooming & Bath","Nail Clipping & Paw Care","Cat Vaccination","Parasite & Flea Control",
    "Vet Health Checkup","Cat Sitting / Boarding","Nutrition & Feeding Guidance",
    "Cat Behavior Consultation","Toy & Accessories Shopping"
  ],
  Rabbit: [
    "Fur Brushing & Cleaning","Nail Trimming","Vaccination & Deworming","Healthy Diet Consultation",
    "Cage & Habitat Cleaning","Health Check by Vet","Grooming Session","Ear Cleaning & Hygiene","Bonding & Playtime Service"
  ],
  Parrot: [
    "Wing & Nail Trimming","Feather Cleaning & Care","Parrot Health Checkup","Cage Sanitization Service",
    "Nutrition & Feeding Plan","Training for Speech & Tricks","Veterinary Checkup","Behavioral Consultation","Toys & Enrichment Setup"
  ],
  Fish: [
    "Aquarium Cleaning & Maintenance","Water Quality Testing","Filter & Equipment Setup","Fish Health Check & Treatment",
    "Aquarium Decoration Service","Feeding Schedule Setup","Tank Relocation Support","Algae & Parasite Removal","Lighting & Oxygen System Setup"
  ],
  Horse: [
    "Grooming & Mane Care","Hoof Cleaning & Shoeing","Horse Vaccination","Riding Training","Stable Cleaning & Maintenance",
    "Diet & Nutrition Plan","Vet Health Checkup","Massage & Relaxation Therapy","Emergency Medical Care"
  ],
  Cow: [
    "Milking Assistance & Hygiene","Cow Health Checkup","Vaccination & Deworming","Shelter Cleaning Service","Feeding & Nutrition Plan",
    "Artificial Insemination Support","Hoof Trimming","Cow Grooming & Bath","Veterinary On-call Support"
  ],
  Goat: [
    "Vaccination & Deworming","Hoof Care","Goat Grooming","Health Checkup","Feeding & Nutrition Plan",
    "Shelter Cleaning","Milking Assistance","Veterinary Visit","Breeding Support"
  ],
  Duck: [
    "Pond Cleaning & Maintenance","Duck Health Checkup","Vaccination","Feeding Plan Setup","Egg Production Monitoring",
    "Shelter Cleaning","Duckling Care & Guidance","Veterinary On-call Support","Grooming & Feather Care"
  ],
  Hen: [
    "Coop Cleaning & Maintenance","Vaccination & Health Check","Egg Production Tracking","Feed & Nutrition Consultation",
    "Parasite Control","Chick Care Guidance","Veterinary Visit","Beak & Claw Trimming","Lighting Setup for Coops"
  ],
  Pig: [
    "Health & Skin Checkup","Vaccination & Deworming","Bathing & Hygiene Care","Feeding & Diet Plan","Hoof Trimming",
    "Veterinary Care","Shelter Cleaning","Piglet Care Support","Behavioral Training"
  ],
  Hamster: [
    "Cage Cleaning & Setup","Hamster Grooming","Health Checkup","Nail & Teeth Care","Feeding Schedule Setup",
    "Playtime & Enrichment","Vet Consultation","Wheel & Toy Maintenance","Habitat Redesign"
  ],
  Pigeon: [
    "Feather Care & Cleaning","Cage Cleaning","Health Checkup","Vaccination","Nutrition Consultation",
    "Wing Trimming","Breeding Support","Nesting Assistance","Vet On-call Service"
  ],
  "Guinea Pig": [
    "Grooming & Bathing","Nail Trimming","Cage Cleaning & Sanitizing","Feeding Schedule Setup","Health Checkup",
    "Vet Consultation","Playtime & Enrichment","Parasite Control","Habitat Decoration"
  ],
  Tortoise: [
    "Shell Cleaning & Care","Aquarium/Terrarium Cleaning","Nutrition & Feeding Plan","Health Checkup","Temperature & Light Setup",
    "Vet Consultation","Water & Land Area Maintenance","Hygiene & Parasite Check","Behavioral Monitoring"
  ]
};

// Derive details from service keywords to keep code concise
function buildServiceDetails(pet, name) {
  const key = name.toLowerCase();
  const cost =
    key.includes("vaccin") || key.includes("deworm") ? "₹800–₹1,600" :
    key.includes("groom") || key.includes("bath") ? "₹600–₹1,400" :
    key.includes("clean") || key.includes("sanit") ? "₹500–₹1,200" :
    key.includes("health") || key.includes("vet") ? "₹700–₹1,800" :
    key.includes("nutrition") || key.includes("diet") || key.includes("feeding") ? "₹400–₹1,200" :
    key.includes("training") || key.includes("behavior") ? "₹1,000–₹2,500" :
    key.includes("equipment") || key.includes("setup") || key.includes("lighting") ? "₹900–₹2,000" :
    key.includes("hoof") || key.includes("shoe") ? "₹1,200–₹2,500" :
    key.includes("massage") || key.includes("relax") ? "₹1,000–₹2,000" :
    "₹500–₹1,500";
  const duration =
    key.includes("vaccin") || key.includes("deworm") ? "30–45 min" :
    key.includes("groom") || key.includes("bath") ? "45–90 min" :
    key.includes("clean") || key.includes("sanit") ? "40–75 min" :
    key.includes("health") || key.includes("vet") ? "25–40 min" :
    key.includes("nutrition") || key.includes("diet") || key.includes("feeding") ? "20–35 min" :
    key.includes("training") || key.includes("behavior") ? "45–60 min" :
    key.includes("hoof") || key.includes("shoe") ? "60–90 min" :
    "30–60 min";
  const desc = [
    `Professional ${name.toLowerCase()} tailored for ${pet}.`,
    `Handled by experienced staff with pet-safe products and methods.`
  ].join(" ");
  const img = `https://placehold.co/600x380/fff3e0/0b3c5d?text=${encodeURIComponent(pet)}%20-%20${encodeURIComponent(name)}`;
  const youtube =
    key.includes("groom") ? "https://www.youtube.com/watch?v=7zF0t3zU6xM" :
    key.includes("vaccin") ? "https://www.youtube.com/watch?v=K8cHqKcQmHs" :
    key.includes("nutrition") || key.includes("diet") ? "https://www.youtube.com/watch?v=0z3F5UoH8kE" :
    key.includes("training") ? "https://www.youtube.com/watch?v=4V8zKjWc9Dk" :
    key.includes("clean") || key.includes("sanit") ? "https://www.youtube.com/watch?v=8jPZfFZP7NE" :
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
  return { name, desc, cost, duration, img, youtube };
}

function buildPetServices(pet) {
  return (SERVICE_NAMES[pet] || []).map(n => buildServiceDetails(pet, n));
}

function ServicesExplorer() {
  const pets = Object.keys(SERVICE_NAMES);
  const [activePet, setActivePet] = React.useState("Cat");
  const [modal, setModal] = React.useState(null); // {pet, service}

  const services = React.useMemo(() => buildPetServices(activePet), [activePet]);
  const accent = PET_ACCENTS[activePet] || "#ff7043";

  return (
    <div className="services-explorer">
      <div className="services-filter">
        {pets.map(p => (
          <button
            key={p}
            className={`svc-filter-btn ${activePet === p ? "active" : ""}`}
            style={{ "--svc-accent": PET_ACCENTS[p] || "#ff7043" }}
            onClick={() => setActivePet(p)}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="svc-grid">
        {services.map((s, idx) => (
          <div key={idx} className="svc-card" style={{ "--svc-accent": accent }}>
            <div className="svc-media">
              <img src={s.img} alt={`${activePet} - ${s.name}`} loading="lazy" />
            </div>
            <div className="svc-body">
              <h4 className="svc-title">{s.name}</h4>
              <p className="svc-desc">{s.desc}</p>
              <div className="svc-meta">
                <span className="svc-chip">Cost: {s.cost}</span>
                <span className="svc-chip">Duration: {s.duration}</span>
              </div>
              <button className="btn-small svc-book" onClick={() => setModal({ pet: activePet, s })}>
                Book Now
              </button>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <div className="svc-modal" role="dialog" aria-modal="true" onClick={() => setModal(null)}>
          <div className="svc-modal-card" style={{ "--svc-accent": PET_ACCENTS[modal.pet] || "#ff7043" }} onClick={e => e.stopPropagation()}>
            <button className="svc-modal-close" onClick={() => setModal(null)}>✕</button>
            <div className="svc-modal-media">
              <img src={modal.s.img} alt={`${modal.pet} - ${modal.s.name}`} />
            </div>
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

function Shell() {
  const location = useLocation();
  const path = (location.pathname || '').toLowerCase();
  const hideBell =
    path === '/login' || path.startsWith('/login/') ||
    path === '/signup' || path.startsWith('/signup/');
  return (
    <NotificationsProvider>
      <div className="nav-with-bell">
        <Navbar />
        {!hideBell && <NotificationBell />}
      </div>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:serviceId" element={<ServiceDetail />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/booking/:serviceId" element={<Booking />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />       {/* ✅ Login Route */}
          <Route path="/signup" element={<Signup />} />     {/* ✅ Signup Route */}
          <Route path="/SearchCenters" element={<SearchCenters />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/vaccinations" element={<DashboardVaccinations />} />
          <Route path="/trainings" element={<Trainings />} />
          <Route path="/trainings/:trainingId" element={<TrainingDetail />} />
          <Route path="/adoption" element={<Adoption />} />
          <Route path="/community" element={<Community />} />
          <Route path="/service/points/:slug" element={<ServicePoints />} />
          <Route path="/services/explore" element={<ServicesExplorer />} />
          <Route path="/trainer/login" element={<TrainerLogin />} />
          <Route path="/trainer" element={<TrainerDashboard />} />
          {/* NEW: Free Resources alias to trainer directory */}
          <Route path="/free-resources" element={<Trainings />} />
        </Routes>
      </main>
      <Footer />
      <Suspense fallback={null}>
        <ChatWidget />
      </Suspense>
    </NotificationsProvider>
  );
}

function App() {
  return (
    <Router>
      <Shell />
    </Router>
  );
}

export default App;
