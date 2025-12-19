import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
// Reuse Booking page animations/styles for toasts + modal
import "./Booking.css";

const SPOTLIGHT_STORAGE_KEY = "dashboard:spotlight";
const CONFETTI_COLORS = ["#f97316", "#facc15", "#34d399", "#60a5fa", "#c084fc"];
const PAYMENT_METHODS = [
  { id: "upi", label: "UPI", note: "Use any linked UPI app for quick checkout." },
  { id: "qr", label: "QR Code", note: "Scan the QR code from your wallet app." },
  { id: "card", label: "Card", note: "Pay securely with credit or debit cards." }
];
const PAYMENT_QR_SAMPLE = "https://placehold.co/220x220/0f172a/f8fafc?text=PetCare+Pay";
const EMPTY_PAYMENT_DETAILS = {
  upiId: "",
  qrReference: "",
  cardName: "",
  cardNumber: "",
  cardExpiry: "",
  cardCvv: ""
};
const ensureCheckinStyles = (() => {
  let injected = false;
  return () => {
    if (injected || typeof document === "undefined") return;
    const style = document.createElement("style");
    style.setAttribute("data-leetcode-checkin", "true");
    style.textContent = `
      .lc-checkin-card { position: fixed; right: 32px; bottom: 120px; width: 340px; background: linear-gradient(135deg,#1f2937,#0f172a); color:#f8fafc; border-radius: 20px; padding: 24px; box-shadow: 0 20px 45px rgba(15,23,42,0.45); overflow:hidden; backdrop-filter: blur(10px); border:1px solid rgba(148,163,184,0.35); animation: lcFloatIn 0.35s ease-out; z-index: 4200; }
      .lc-checkin-card::before { content:""; position:absolute; inset:-40% -20% auto auto; width:200px; height:200px; background: radial-gradient(circle at center, rgba(250,204,21,0.45), transparent 70%); opacity:0.7; animation: lcGlow 4s ease-in-out infinite; }
      .lc-checkin-header { display:flex; align-items:center; justify-content:space-between; margin-bottom: 18px; position:relative; z-index:1; }
      .lc-checkin-chip { font-size: 0.75rem; background: rgba(59,130,246,0.18); color:#bfdbfe; padding:4px 12px; border-radius:999px; font-weight:600; letter-spacing:0.02em; }
      .lc-checkin-close { background: transparent; border:none; color: rgba(226,232,240,0.8); font-size: 1rem; cursor: pointer; transition: transform 0.2s ease, color 0.2s ease; }
      .lc-checkin-close:hover { color:#fcd34d; transform: scale(1.1); }
      .lc-checkin-body { display:flex; gap:20px; position:relative; z-index:1; align-items:flex-start; }
      .lc-ring { position:relative; width:120px; height:120px; display:flex; align-items:center; justify-content:center; }
      .lc-ring svg { position:absolute; inset:0; transform: rotate(-90deg); }
      .lc-ring circle { fill:none; stroke-width:10; stroke-linecap:round; }
      .lc-ring circle[data-track="true"] { stroke: rgba(148,163,184,0.2); }
      .lc-ring circle[data-progress="true"] { stroke:url(#lc-progress-gradient); transition: stroke-dashoffset 0.7s ease; }
      .lc-ring-core { width:86px; height:86px; border-radius:50%; background:rgba(15,23,42,0.85); display:flex; align-items:center; justify-content:center; flex-direction:column; gap:6px; color:#f8fafc; font-weight:700; font-size:1.2rem; }
      .lc-ring-core span { font-size:0.7rem; color:#94a3b8; font-weight:500; letter-spacing:0.05em; }
      .lc-checkin-text { flex:1; display:flex; flex-direction:column; gap:14px; }
      .lc-checkin-title { font-size:1.1rem; font-weight:700; color:#f8fafc; }
      .lc-checkin-sub { color:#cbd5f5; font-size:0.88rem; line-height:1.45; }
      .lc-checkin-list { display:flex; flex-direction:column; gap:12px; }
      .lc-checkin-item { display:flex; align-items:flex-start; gap:12px; padding:10px 12px; border-radius:14px; background:rgba(15,23,42,0.55); border:1px solid rgba(148,163,184,0.25); }
      .lc-checkin-item-icon { width:36px; height:36px; border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:1.1rem; }
      .lc-checkin-item-icon.warning { background:rgba(245,158,11,0.18); color:#facc15; }
      .lc-checkin-item-icon.danger { background:rgba(239,68,68,0.18); color:#fb7185; }
      .lc-checkin-item-icon.success { background:rgba(34,197,94,0.18); color:#34d399; }
      .lc-checkin-item-body { flex:1; display:flex; flex-direction:column; gap:4px; }
      .lc-checkin-item-title { font-weight:600; color:#f8fafc; font-size:0.92rem; }
      .lc-checkin-item-sub { font-size:0.78rem; color:#cbd5f5; line-height:1.4; }
      .lc-checkin-item-action { color:#facc15; font-size:0.78rem; font-weight:600; text-decoration:none; }
      .lc-checkin-item-action:hover { text-decoration:underline; }
      .lc-checkin-actions { display:flex; gap:10px; }
      .lc-checkin-btn { flex:1; display:inline-flex; align-items:center; justify-content:center; gap:8px; padding:10px 16px; border-radius:12px; border:none; font-weight:700; cursor:pointer; background: linear-gradient(135deg,#f97316,#facc15); color:#1e293b; box-shadow: 0 12px 22px rgba(249,115,22,0.35); transition: transform 0.2s ease, box-shadow 0.2s ease; }
      .lc-checkin-btn:hover { transform: translateY(-1px); box-shadow:0 16px 32px rgba(250,204,21,0.45); }
      .lc-checkin-snooze { padding:10px 16px; border-radius:12px; border:1px solid rgba(148,163,184,0.35); background:rgba(15,23,42,0.6); color:#94a3b8; font-weight:600; cursor:pointer; transition: border-color 0.2s ease, color 0.2s ease; }
      .lc-checkin-snooze:hover { border-color:#facc15; color:#facc15; }
      .lc-confetti { position:absolute; inset:0; pointer-events:none; z-index:0; }
      .lc-confetti span { position:absolute; top:-18px; width:10px; height:16px; border-radius:3px; background: var(--co, #facc15); left: calc(var(--i) * 9% + 5%); animation: lcConfetti 1.4s ease-out forwards; animation-delay: calc(var(--i) * 0.05s); opacity:0; }
      .lc-confetti span::after { content:""; position:absolute; inset:0; border-radius:inherit; background: inherit; filter: blur(1px); opacity:0.55; }
      @keyframes lcFloatIn { from { transform: translateY(18px) scale(0.96); opacity:0; } to { transform: translateY(0) scale(1); opacity:1; } }
      @keyframes lcGlow { 0%,100% { transform: scale(0.85); opacity:0.65; } 50% { transform: scale(1); opacity:0.9; } }
      @keyframes lcConfetti { 0% { transform: translateY(0) rotateX(0deg) rotateY(0deg); opacity:0; } 20% { opacity:1; } 100% { transform: translateY(160px) rotateX(160deg) rotateY(80deg); opacity:0; } }
    `;
    document.head.appendChild(style);
    injected = true;
  };
})();
const ensurePaymentStyles = (() => {
  let injected = false;
  return () => {
    if (injected || typeof document === "undefined") return;
    const style = document.createElement("style");
    style.setAttribute("data-payment-celebrate", "true");
    style.textContent = `
.pay-celebrate{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(15,23,42,0.55);backdrop-filter:blur(6px);z-index:4600;animation:payFade .25s ease-out;}
.pay-celebrate-card{background:#0f172a;border-radius:20px;padding:28px 32px;box-shadow:0 24px 60px rgba(15,23,42,.55);color:#f8fafc;display:flex;flex-direction:column;align-items:center;gap:14px;min-width:280px;animation:payPop .35s ease-out;}
.pay-celebrate-logo{display:flex;align-items:center;gap:8px;font-weight:700;font-size:1.4rem;}
.pay-celebrate-logo span:first-child{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:14px;background:linear-gradient(135deg,#1d4ed8,#3b82f6);color:#fff;font-size:1.35rem;}
.pay-celebrate-logo span:last-child{letter-spacing:.04em;color:#facc15;}
.pay-celebrate-note{font-size:.9rem;color:#cbd5f5;text-align:center;}
.pay-celebrate-bar{width:100%;height:6px;border-radius:999px;background:rgba(148,163,184,0.25);overflow:hidden;}
.pay-celebrate-bar span{display:block;height:100%;width:100%;background:linear-gradient(90deg,#22c55e,#4ade80,#bbf7d0);animation:payBar 1.8s ease-in-out;}
@keyframes payPop{from{transform:scale(.92) translateY(12px);opacity:0;}to{transform:scale(1) translateY(0);opacity:1;}}
@keyframes payFade{from{opacity:0;}to{opacity:1;}}
@keyframes payBar{from{transform:translateX(-100%);}to{transform:translateX(0);}}
`;
    style.textContent += `
.pay-celebrate::before{content:"";position:absolute;inset:12% -35% -45%;background:radial-gradient(circle at center,rgba(250,204,21,0.25),transparent 72%);filter:blur(22px);animation:payAura 6s ease-in-out infinite;}
.pay-celebrate::after{content:"";position:absolute;inset:auto 16px 16px auto;width:110px;height:110px;border-radius:50%;background:linear-gradient(135deg,rgba(96,165,250,.35),rgba(59,130,246,.05));filter:blur(18px);animation:payPulse 4s ease-in-out infinite;}
.pay-celebrate.pay-celebrate-exit{animation:payFadeOut .45s ease forwards;}
.pay-celebrate-exit .pay-celebrate-card{animation:payPopOut .45s ease forwards;}
.pay-celebrate-card::before{content:"";position:absolute;inset:-30% 40% auto -20%;width:140px;height:140px;border-radius:50%;background:linear-gradient(135deg,rgba(250,204,21,.25),rgba(14,165,233,.2));filter:blur(16px);animation:payDrift 5s linear infinite;}
.pay-celebrate-card::after{content:"";position:absolute;inset:auto -25% 10% auto;width:120px;height:120px;border-radius:50%;background:linear-gradient(135deg,rgba(16,185,129,.15),rgba(250,204,21,.15));filter:blur(14px);animation:payDrift 6s linear infinite reverse;}
.pay-celebrate-sparkles{position:absolute;inset:0;pointer-events:none;overflow:hidden;}
.pay-celebrate-sparkles span{position:absolute;width:14px;height:14px;border-radius:50%;background:rgba(248,250,252,.92);box-shadow:0 0 18px rgba(148,163,184,.65);left:calc(8% + var(--i)*11%);animation:paySpark 2.6s ease-in-out infinite;animation-delay:calc(var(--i)*0.12s);}
.pay-celebrate-sparkles span::after{content:"";position:absolute;inset:2px;border-radius:inherit;background:linear-gradient(135deg,#38bdf8,#facc15);filter:blur(2px);opacity:.8;}
@keyframes payAura{0%,100%{transform:rotate(0deg) scale(1);}50%{transform:rotate(8deg) scale(1.08);}}
@keyframes payPulse{0%,100%{transform:scale(.9);opacity:.45;}50%{transform:scale(1.05);opacity:.85;}}
@keyframes payDrift{0%{transform:translateY(0) rotate(0deg);}100%{transform:translateY(-26px) rotate(28deg);}}
@keyframes paySpark{0%{transform:translateY(12px) scale(.6);opacity:0;}20%{opacity:1;}60%{transform:translateY(-24px) scale(1);}100%{transform:translateY(-52px) scale(.4);opacity:0;}}
@keyframes payFadeOut{0%{opacity:1;}100%{opacity:0;}}
@keyframes payPopOut{0%{transform:scale(1);}100%{transform:scale(.86);opacity:0;}}
`;
    document.head.appendChild(style);
    injected = true;
  };
})();
const ensureCancelStyles = (() => {
  let injected = false;
  return () => {
    if (injected || typeof document === "undefined") return;
    const style = document.createElement("style");
    style.setAttribute("data-cancel-celebrate", "true");
    style.textContent = `
.cancel-celebrate{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(15,23,42,0.6);backdrop-filter:blur(6px);z-index:4700;animation:cancelFadeIn .25s ease;}
.cancel-celebrate.cancel-celebrate-exit{animation:cancelFadeOut .4s ease forwards;}
.cancel-card{position:relative;width:min(92vw,360px);padding:28px 30px;border-radius:22px;background:linear-gradient(135deg,#7f1d1d,#111827);box-shadow:0 26px 60px rgba(15,23,42,0.55);color:#fee2e2;display:flex;flex-direction:column;align-items:center;gap:14px;overflow:hidden;}
.cancel-celebrate-exit .cancel-card{animation:cancelPopOut .4s ease forwards;}
.cancel-card::before{content:"";position:absolute;inset:-35% auto 10% -25%;width:160px;height:160px;border-radius:50%;background:radial-gradient(circle,rgba(248,113,113,0.25),transparent 70%);filter:blur(16px);animation:cancelDrift 6s linear infinite;}
.cancel-card::after{content:"";position:absolute;inset:auto -35% 0 45%;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(239,68,68,0.18),transparent 70%);filter:blur(18px);animation:cancelDrift 5.5s linear infinite reverse;}
.cancel-icon{width:68px;height:68px;border-radius:22px;background:rgba(248,113,113,0.18);display:flex;align-items:center;justify-content:center;color:#fca5a5;font-size:2.2rem;box-shadow:0 12px 28px rgba(239,68,68,0.25);}
.cancel-title{font-size:1.2rem;font-weight:700;color:#fecaca;text-align:center;}
.cancel-note{font-size:.92rem;color:#f8d7da;text-align:center;line-height:1.5;}
.cancel-sparkles{position:absolute;inset:0;pointer-events:none;}
.cancel-sparkles span{position:absolute;top:-16px;width:12px;height:12px;border-radius:50%;background:rgba(254,226,226,0.9);left:calc(12% + var(--i)*10%);animation:cancelSpark 2.4s ease-in-out infinite;animation-delay:calc(var(--i)*0.1s);}
.cancel-sparkles span::after{content:"";position:absolute;inset:2px;border-radius:inherit;background:linear-gradient(135deg,#f87171,#fecaca);filter:blur(2px);opacity:.85;}
@keyframes cancelFadeIn{from{opacity:0;}to{opacity:1;}}
@keyframes cancelFadeOut{0%{opacity:1;}100%{opacity:0;}}
@keyframes cancelPopOut{0%{transform:scale(1);}100%{transform:scale(.87);opacity:0;}}
@keyframes cancelDrift{0%{transform:translateY(0) rotate(0deg);}100%{transform:translateY(-30px) rotate(24deg);}}
@keyframes cancelSpark{0%{transform:translateY(10px) scale(.5);opacity:0;}20%{opacity:1;}70%{transform:translateY(-32px) scale(1);}100%{transform:translateY(-56px) scale(.4);opacity:0;}}
`;
    document.head.appendChild(style);
    injected = true;
  };
})();

function Dashboard() {
  const [user, setUser] = useState(null);
  const [pets, setPets] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [vaccinations, setVaccinations] = useState([]);
  const [lifetimeByPet, setLifetimeByPet] = useState({});
  const [notifications, setNotifications] = useState([]);
  const [spotlight, setSpotlight] = useState({ upcoming: null, pendingPayment: null, newPet: null });
  const [showSpotlight, setShowSpotlight] = useState(false);
  const [latestPet, setLatestPet] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [spotlightSnoozedUntil, setSpotlightSnoozedUntil] = useState(0);
  const [showAddPet, setShowAddPet] = useState(false);
  const [newPet, setNewPet] = useState({
    petName: "",
    petType: "",
    breed: "",
    age: "",
    gender: ""
  });
  const [payUI, setPayUI] = useState({ open: false, processing: false, booking: null, method: "upi", details: { ...EMPTY_PAYMENT_DETAILS } });
  const [paymentCelebration, setPaymentCelebration] = useState({ show: false, method: "upi", closing: false });
  const [cancelCelebration, setCancelCelebration] = useState({ show: false, closing: false, service: "" });
  const [recommendedServices, setRecommendedServices] = useState([]);
  // New: local toast for styled popups
  const [toast, setToast] = useState({ open: false, type: "info", title: "", message: "" });
  const flashToast = ({ title, message, type = "info", duration = 1800 }) => {
    setToast({ open: true, type, title, message });
    window.clearTimeout(flashToast._t);
    flashToast._t = window.setTimeout(() => setToast((t) => ({ ...t, open: false })), duration);
  };
  
  const navigate = useNavigate();

  useEffect(() => {
    // Get user data from localStorage
    const userData = localStorage.getItem("user");
    const petsData = localStorage.getItem("pets");
    
    if (!userData) {
      navigate("/login");
      return;
    }
    
    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);
    
    if (petsData) {
      setPets(JSON.parse(petsData));
    }
    
    // Fetch user's bookings
    fetchBookings(parsedUser.id);
    // Fetch vaccinations and lifetime stats
    fetchVaccinations(parsedUser.id);
  }, [navigate]);

  const fetchBookings = async (userId) => {
    try {
      const res = await axios.get(`${process.env.REACT_APP_API_URL || "http://localhost:5000"}/api/bookings/${userId}`);
      setBookings(res.data);
    } catch (err) {
      console.error("Error fetching bookings:", err);
    }
  };

  const handleAddPet = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        `${process.env.REACT_APP_API_URL || "http://localhost:5000"}/api/pets/add`,
        { ...newPet, userId: user.id }
      );
      const updatedPets = [...pets, res.data.pet];
      setPets(updatedPets);
      localStorage.setItem("pets", JSON.stringify(updatedPets));
      setLatestPet(res.data.pet);
      setSpotlightSnoozedUntil(0);
      setShowSpotlight(true);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 1600);
      setNewPet({ petName: "", petType: "", breed: "", age: "", gender: "" });
      setShowAddPet(false);
      flashToast({ title: "Pet added", message: "Pet added successfully", type: "success" });
    } catch (err) {
      flashToast({ title: "Add pet failed", message: err.response?.data?.message || "Failed to add pet", type: "warning", duration: 2200 });
    }
  };

  // helpers for vaccination schedule
  const addMonths = (date, months) => {
    const d = new Date(date);
    const n = new Date(d.getTime());
    n.setMonth(n.getMonth() + months);
    if (n.getDate() !== d.getDate()) n.setDate(0);
    return n;
  };
  const inferAgeYears = (pet) => {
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
  };

  const apiBase = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) || process.env.REACT_APP_API_URL || "http://localhost:5000";

  const fetchVaccinations = async (userId) => {
    try {
      // unified API used across app
      const res = await axios.get(`${apiBase}/api/pets/vaccinations/${userId}`);
      const raw = Array.isArray(res.data) ? res.data : [];
      // normalize into a common shape for dashboard
      const items = raw.map((r) => ({
        _id: r._id,
        petId: r.petId?._id || r.petId || "",
        petName: r.petName || r.petId?.petName || "",
        lastVaccineName: r.lastVaccineName || r.vaccineName || r.lastVaccine || "",
        lastVaccinationDate: r.lastVaccinationDate || r.dateCompleted || r.lastDate || null,
        nextVaccinationDate: r.nextVaccinationDate || r.nextDueDate || null,
        nextVaccineName: r.nextVaccineName || "",
      }));
      setVaccinations(items);

      // Load lifetime stats for each pet (kept as-is)
      const uniquePetIds = [...new Set(items.map(r => r.petId).filter(Boolean))];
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

      // Push due/overdue notifications based on computed next due
      const now = Date.now();
      (items || []).forEach((v) => {
        const pet = (pets || []).find(p => (p._id || p.id) === v.petId || p.petName === v.petName);
        const years = inferAgeYears(pet);
        const period = years < 1 ? 3 : 6;
        const base = v.lastVaccinationDate ? new Date(v.lastVaccinationDate) : new Date();
        const nextDue = v.nextVaccinationDate ? new Date(v.nextVaccinationDate) : addMonths(base, period);
        const daysLeft = Math.ceil((nextDue.getTime() - now) / (1000*60*60*24));
        if (daysLeft <= 7) {
          pushNotification(
            daysLeft < 0 ? "Vaccination overdue" : "Vaccination due soon",
            `${v.petName}: ${v.lastVaccineName || 'Vaccine'} ${daysLeft < 0 ? `was due ${Math.abs(daysLeft)}d ago` : `in ${daysLeft}d`} (${nextDue.toLocaleDateString()})`,
            daysLeft < 0 ? 'error' : 'warning'
          );
        }
      });
    } catch (err) {
      // ignore
    }
  };

  const pushNotification = (title, message, variant = 'info') => {
    const id = Math.random().toString(36).slice(2);
    setNotifications((n) => [...n, { id, title, message, variant }]);
    setTimeout(() => {
      setNotifications((n) => n.filter((x) => x.id !== id));
    }, 5000);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("pets");
    setShowSpotlight(false);
    setLatestPet(null);
    navigate("/");
  };

  const openPay = (booking) => {
    setPayUI({ open: true, processing: false, booking, method: "upi", details: { ...EMPTY_PAYMENT_DETAILS } });
  };

  const confirmPay = async () => {
    const b = payUI.booking;
    if (!b?._id) {
      setPayUI({ open: false, processing: false, booking: null, method: "upi", details: { ...EMPTY_PAYMENT_DETAILS } });
      return;
    }
    const provider = payUI.method || "manual";
    const ready =
      provider === "upi"
        ? payUI.details.upiId.trim().length > 3
        : provider === "qr"
        ? payUI.details.qrReference.trim().length > 3
        : payUI.details.cardName.trim() && payUI.details.cardNumber.replace(/\s+/g, "").length >= 12 && payUI.details.cardExpiry.trim() && payUI.details.cardCvv.trim().length >= 3;
    if (!ready) {
      flashToast({ title: "Payment details required", message: "Fill the selected method details before paying.", type: "warning", duration: 2400 });
      return;
    }
    setPayUI((p) => ({ ...p, processing: true }));
    try {
      await axios.patch(`${apiBase}/api/bookings/${b._id}/pay`, { userId: user.id, provider, paymentDetails: payUI.details });
      setPayUI({ open: false, processing: false, booking: null, method: "upi", details: { ...EMPTY_PAYMENT_DETAILS } });
      await fetchBookings(user.id);
      pushNotification('Payment success', `Payment recorded for ${b.trainingId?.title || b.serviceType}`, 'info');
      flashToast({ title: "Payment confirmed", message: "Your booking is confirmed", type: "success" });
      setPaymentCelebration({ show: true, method: provider, closing: false });
      return;
    } catch (e1) {
      try {
        await axios.patch(`${apiBase}/api/admin/bookings/${b._id}/payment`, { paymentStatus: "paid", provider, paymentDetails: payUI.details });
        setPayUI({ open: false, processing: false, booking: null, method: "upi", details: { ...EMPTY_PAYMENT_DETAILS } });
        await fetchBookings(user.id);
        pushNotification('Payment success', `Payment recorded for ${b.trainingId?.title || b.serviceType}`, 'info');
        flashToast({ title: "Payment confirmed", message: "Your booking is confirmed", type: "success" });
        setPaymentCelebration({ show: true, method: provider, closing: false });
        return;
      } catch (e2) {
        flashToast({
          title: "Payment failed",
          message: e2.response?.data?.message || e1.response?.data?.message || 'Failed to mark as paid',
          type: "warning",
          duration: 2400
        });
        setPayUI({ open: false, processing: false, booking: null, method: "upi", details: { ...EMPTY_PAYMENT_DETAILS } });
      }
    }
  };
  const cancelPay = () => setPayUI({ open: false, processing: false, booking: null, method: "upi", details: { ...EMPTY_PAYMENT_DETAILS } });

  // New: cancel a booking
  const cancelBooking = async (booking) => {
    if (!booking?._id) return;
    if (!window.confirm("Cancel this booking?")) return;
    const label = booking.trainingId?.title || booking.serviceType || "Booking";
    try {
      await axios.patch(`${apiBase}/api/bookings/${booking._id}/cancel`, { userId: user.id });
      await fetchBookings(user.id);
      pushNotification("Booking cancelled", label, "warning");
      flashToast({ title: "Booking cancelled", message: "Status updated", type: "warning" });
      setCancelCelebration({ show: true, closing: false, service: label });
    } catch (e1) {
      try {
        await axios.patch(`${apiBase}/api/admin/bookings/${booking._id}/status`, { status: "Cancelled" });
        await fetchBookings(user.id);
        pushNotification("Booking cancelled", label, "warning");
        flashToast({ title: "Booking cancelled", message: "Status updated", type: "warning" });
        setCancelCelebration({ show: true, closing: false, service: label });
      } catch (e2) {
        flashToast({
          title: "Cancellation failed",
          message: e2.response?.data?.message || e1.response?.data?.message || "Failed to cancel booking",
          type: "warning",
          duration: 2400
        });
      }
    }
  };

  const upcomingVaccination = useMemo(() => {
    if (!pets.length || !vaccinations.length) return null;
    const now = Date.now();
    let best = null;
    pets.forEach((pet) => {
      const rec = vaccinations.find(
        (v) => v.petId === (pet._id || pet.id) || v.petName === pet.petName
      );
      if (!rec) return;
      const years = inferAgeYears(pet);
      const periodMonths = years < 1 ? 3 : 6;
      const last = rec.lastVaccinationDate ? new Date(rec.lastVaccinationDate) : null;
      const base = last && !isNaN(last) ? last : new Date();
      const next = rec.nextVaccinationDate ? new Date(rec.nextVaccinationDate) : addMonths(base, periodMonths);
      if (!next || isNaN(next)) return;
      const detail = {
        petName: pet.petName,
        petType: pet.petType || "",
        nextDate: next,
        lastDate: last && !isNaN(last) ? last : null,
        daysLeft: Math.ceil((next.getTime() - now) / 86400000),
        vaccineName: rec.nextVaccineName || rec.lastVaccineName || "Vaccine",
        periodMonths
      };
      if (!best || detail.nextDate < best.nextDate) best = detail;
    });
    return best;
  }, [vaccinations, pets]);
  const pendingPayment = useMemo(() => {
    const pending = (bookings || []).filter((b) => {
      const amount = Number(b.amount || 0);
      const status = (b.paymentStatus || "").toLowerCase();
      return amount > 0 && status !== "paid";
    });
    if (!pending.length) return null;
    pending.sort((a, b) => new Date(a.bookingDate) - new Date(b.bookingDate));
    const booking = pending[0];
    const date = booking.bookingDate ? new Date(booking.bookingDate) : null;
    return {
      service: booking.trainingId?.title || booking.serviceType || "Booking",
      amount: Number(booking.amount || 0),
      date,
      daysLeft: date && !isNaN(date) ? Math.ceil((date.getTime() - Date.now()) / 86400000) : null,
      id: booking._id
    };
  }, [bookings]);
  const [todayKey] = useState(() => new Date().toISOString().slice(0, 10));
  useEffect(() => {
    if (!user) return;
    ensureCheckinStyles();
    const key = `${SPOTLIGHT_STORAGE_KEY}:${user.id}:${todayKey}`;
    const updated = {
      upcoming: upcomingVaccination,
      pendingPayment,
      newPet: latestPet
    };
    setSpotlight(updated);
    const hasData = Object.values(updated).some(Boolean);
    if (!hasData) {
      setShowSpotlight(false);
      return;
    }
    if (Date.now() < spotlightSnoozedUntil) return;
    if (localStorage.getItem(key) !== "1") {
      setShowSpotlight(true);
    }
  }, [user, todayKey, upcomingVaccination, pendingPayment, latestPet, spotlightSnoozedUntil]);
  const dismissSpotlight = (persist = true) => {
    if (persist && user) localStorage.setItem(`${SPOTLIGHT_STORAGE_KEY}:${user.id}:${todayKey}`, "1");
    setShowSpotlight(false);
    setLatestPet(null);
  };
  const snoozeSpotlight = () => {
    setSpotlightSnoozedUntil(Date.now() + 2 * 60 * 60 * 1000);
    setShowSpotlight(false);
  };
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const ringInfo = useMemo(() => {
    const next = spotlight.upcoming;
    if (!next) return { dashOffset: circumference, label: "--", status: "idle" };
    const start = addMonths(next.nextDate, -(next.periodMonths || 6));
    const total = Math.max(1, next.nextDate.getTime() - start.getTime());
    const elapsed = Math.min(Math.max(0, Date.now() - start.getTime()), total);
    const pct = elapsed / total;
    return {
      dashOffset: Math.max(0, circumference - circumference * pct),
      label: next.daysLeft <= 0 ? "Due" : `${next.daysLeft}d`,
      status: next.daysLeft <= 0 ? "danger" : next.daysLeft <= 7 ? "warning" : "success"
    };
  }, [spotlight.upcoming, circumference]);
  const ringAccent =
    ringInfo.status === "danger" ? "#ef4444" : ringInfo.status === "warning" ? "#f59e0b" : "#34d399";

  useEffect(() => {
    ensurePaymentStyles();
    ensureCancelStyles();
  }, []);
  useEffect(() => {
    if (!user) return;
    const petTypes = Array.from(new Set((pets || []).map((p) => p.petType).filter(Boolean)));
    if (!petTypes.length) {
      setRecommendedServices([]);
      return;
    }
    let closed = false;
    const load = async () => {
      try {
        const queries = [
          axios.get(`${apiBase}/api/services?petType=All`).catch(() => ({ data: [] })),
          ...petTypes.map((type) =>
            axios.get(`${apiBase}/api/services?petType=${encodeURIComponent(type)}`).catch(() => ({ data: [] }))
          )
        ];
        const results = await Promise.allSettled(queries);
        const seen = new Map();
        results.forEach((res) => {
          if (res.status === "fulfilled" && Array.isArray(res.value.data)) {
            res.value.data.forEach((svc) => {
              if (svc?._id && !seen.has(svc._id)) seen.set(svc._id, svc);
            });
          }
        });
        if (!closed) setRecommendedServices(Array.from(seen.values()));
      } catch {
        if (!closed) setRecommendedServices([]);
      }
    };
    load();
    return () => {
      closed = true;
    };
  }, [user, pets, apiBase]);
  useEffect(() => {
    if (!paymentCelebration.show) return;
    const exitTimer = setTimeout(() => setPaymentCelebration((prev) => ({ ...prev, closing: true })), 4500);
    const hideTimer = setTimeout(() => setPaymentCelebration((prev) => ({ ...prev, show: false, closing: false })), 5000);
    return () => {
      clearTimeout(exitTimer);
      clearTimeout(hideTimer);
    };
  }, [paymentCelebration.show]);
  useEffect(() => {
    if (!cancelCelebration.show) return;
    const exitTimer = setTimeout(() => setCancelCelebration((prev) => ({ ...prev, closing: true })), 2200);
    const hideTimer = setTimeout(() => setCancelCelebration({ show: false, closing: false, service: "" }), 2600);
    return () => {
      clearTimeout(exitTimer);
      clearTimeout(hideTimer);
    };
  }, [cancelCelebration.show]);

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #fdfcfb 0%, #e2d1c3 100%)",
      padding: "20px"
    }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{
          background: "rgba(255, 255, 255, 0.1)",
          backdropFilter: "blur(12px)",
          borderRadius: "15px",
          padding: "30px",
          marginBottom: "30px",
          boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}>
          <div>
            <h1 style={{ color: "#1f2937", marginBottom: "10px" }}>
              Welcome back, {user.fullName}! 👋
            </h1>
            <p style={{ color: "#666", margin: 0 }}>
              📧 {user.email} | 📱 {user.mobile}
            </p>
          </div>
          <button
            onClick={handleLogout}
            style={{
              padding: "10px 20px",
              borderRadius: "10px",
              border: "none",
              backgroundColor: "#ff6b6b",
              color: "white",
              cursor: "pointer",
              transition: "0.3s"
            }}
            onMouseOver={(e) => (e.target.style.backgroundColor = "#ff5252")}
            onMouseOut={(e) => (e.target.style.backgroundColor = "#ff6b6b")}
          >
            Logout
          </button>
        </div>

        {showSpotlight && (
          <div className="lc-checkin-card">
            {showConfetti && (
              <div className="lc-confetti">
                {Array.from({ length: 14 }).map((_, idx) => (
                  <span key={idx} style={{ "--i": idx, "--co": CONFETTI_COLORS[idx % CONFETTI_COLORS.length] }} />
                ))}
              </div>
            )}
            <div className="lc-checkin-header">
              <span className="lc-checkin-chip">Notifications</span>
              <button className="lc-checkin-close" onClick={() => dismissSpotlight(true)}>✕</button>
            </div>
            <div className="lc-checkin-body">
              <div className="lc-ring">
                <svg viewBox="0 0 120 120">
                  <defs>
                    <linearGradient id="lc-progress-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#f97316" />
                      <stop offset="50%" stopColor="#facc15" />
                      <stop offset="100%" stopColor="#34d399" />
                    </linearGradient>
                  </defs>
                  <circle data-track="true" cx="60" cy="60" r={radius} />
                  <circle data-progress="true" cx="60" cy="60" r={radius} strokeDasharray={circumference} strokeDashoffset={ringInfo.dashOffset} stroke={ringAccent} />
                </svg>
                <div className="lc-ring-core">
                  {ringInfo.label}
                  <span>{spotlight.upcoming ? spotlight.upcoming.petName : "No due date"}</span>
                </div>
              </div>
              <div className="lc-checkin-text">
                <div>
                  <div className="lc-checkin-title">Today’s highlights</div>
                  <div className="lc-checkin-sub">Stay on top of your pet care tasks with these quick reminders.</div>
                </div>
                <div className="lc-checkin-list">
                  {spotlight.upcoming && (
                    <div className="lc-checkin-item">
                      <div className="lc-checkin-item-icon warning">💉</div>
                      <div className="lc-checkin-item-body">
                        <div className="lc-checkin-item-title">Upcoming vaccination</div>
                        <div className="lc-checkin-item-sub">
                          {spotlight.upcoming.petName}
                          {spotlight.upcoming.petType ? ` (${spotlight.upcoming.petType})` : ""} • {spotlight.upcoming.vaccineName} on{" "}
                          {spotlight.upcoming.nextDate.toLocaleDateString()}
                          {spotlight.upcoming.daysLeft <= 0 ? " • overdue" : ` • in ${spotlight.upcoming.daysLeft} day(s)`}
                        </div>
                        <a className="lc-checkin-item-action" href="/dashboard/vaccinations">View schedule</a>
                      </div>
                    </div>
                  )}
                  {spotlight.pendingPayment && (
                    <div className="lc-checkin-item">
                      <div className="lc-checkin-item-icon danger">💳</div>
                      <div className="lc-checkin-item-body">
                        <div className="lc-checkin-item-title">Payment pending</div>
                        <div className="lc-checkin-item-sub">
                          {spotlight.pendingPayment.service} • ₹{spotlight.pendingPayment.amount}
                          {spotlight.pendingPayment.daysLeft != null ? ` • ${spotlight.pendingPayment.daysLeft >= 0 ? `in ${spotlight.pendingPayment.daysLeft} day(s)` : "past booking"}` : ""}
                        </div>
                        <button className="lc-checkin-item-action" onClick={() => openPay(bookings.find((b) => b._id === spotlight.pendingPayment.id))}>
                          Settle now
                        </button>
                      </div>
                    </div>
                  )}
                  {spotlight.newPet && (
                    <div className="lc-checkin-item">
                      <div className="lc-checkin-item-icon success">🐾</div>
                      <div className="lc-checkin-item-body">
                        <div className="lc-checkin-item-title">New pet added</div>
                        <div className="lc-checkin-item-sub">
                          Welcome {spotlight.newPet.petName}! {spotlight.newPet.petType ? `${spotlight.newPet.petType} • ` : ""}Keep their profile updated for better care.
                        </div>
                        <a className="lc-checkin-item-action" href="/dashboard">Manage pets</a>
                      </div>
                    </div>
                  )}
                </div>
                <div className="lc-checkin-actions">
                  <button className="lc-checkin-btn" onClick={() => navigate("/dashboard/vaccinations")}>Open dashboard</button>
                  <button className="lc-checkin-snooze" onClick={snoozeSpotlight}>Remind later</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Dashboard Grid */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))",
          gap: "30px"
        }}>
          {/* My Pets Section */}
          <div style={{
            background: "rgba(255, 255, 255, 0.85)",
            borderRadius: "15px",
            padding: "25px",
            boxShadow: "0 8px 20px rgba(0,0,0,0.1)"
          }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px"
            }}>
              <h2 style={{ color: "#1f2937", margin: 0 }}>🐾 My Pets</h2>
              <button
                onClick={() => setShowAddPet(!showAddPet)}
                style={{
                  padding: "8px 15px",
                  borderRadius: "8px",
                  border: "none",
                  backgroundColor: "#A8D5BA",
                  color: "white",
                  cursor: "pointer",
                  fontSize: "0.9rem"
                }}
              >
                + Add Pet
              </button>
            </div>

            {showAddPet && (
              <form onSubmit={handleAddPet} style={{
                background: "rgba(168, 213, 186, 0.1)",
                padding: "20px",
                borderRadius: "10px",
                marginBottom: "20px",
                border: "1px solid #A8D5BA"
              }}>
                <h4 style={{ marginBottom: "15px", color: "#1f2937" }}>Add New Pet</h4>
                <input
                  type="text"
                  placeholder="Pet Name"
                  value={newPet.petName}
                  onChange={(e) => setNewPet({...newPet, petName: e.target.value})}
                  required
                  style={{
                    width: "100%",
                    padding: "10px",
                    marginBottom: "10px",
                    borderRadius: "8px",
                    border: "1px solid #ccc",
                    outline: "none"
                  }}
                />
                <select
                  value={newPet.petType}
                  onChange={(e) => setNewPet({...newPet, petType: e.target.value})}
                  required
                  style={{
                    width: "100%",
                    padding: "10px",
                    marginBottom: "10px",
                    borderRadius: "8px",
                    border: "1px solid #ccc",
                    outline: "none"
                  }}
                >
                  <option value="">Select Pet Type</option>
                  <option value="Dog">Dog</option>
                  <option value="Cat">Cat</option>
                  <option value="Bird">Bird</option>
                  <option value="Fish">Fish</option>
                  <option value="Rabbit">Rabbit</option>
                  <option value="Other">Other</option>
                </select>
                <input
                  type="text"
                  placeholder="Breed"
                  value={newPet.breed}
                  onChange={(e) => setNewPet({...newPet, breed: e.target.value})}
                  required
                  style={{
                    width: "100%",
                    padding: "10px",
                    marginBottom: "10px",
                    borderRadius: "8px",
                    border: "1px solid #ccc",
                    outline: "none"
                  }}
                />
                <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
                  <input
                    type="number"
                    placeholder="Age"
                    value={newPet.age}
                    onChange={(e) => setNewPet({...newPet, age: e.target.value})}
                    required
                    style={{
                      flex: 1,
                      padding: "10px",
                      borderRadius: "8px",
                      border: "1px solid #ccc",
                      outline: "none"
                    }}
                  />
                  <select
                    value={newPet.gender}
                    onChange={(e) => setNewPet({...newPet, gender: e.target.value})}
                    required
                    style={{
                      flex: 1,
                      padding: "10px",
                      borderRadius: "8px",
                      border: "1px solid #ccc",
                      outline: "none"
                    }}
                  >
                    <option value="">Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div style={{ display: "flex", gap: "10px" }}>
                  <button
                    type="submit"
                    style={{
                      flex: 1,
                      padding: "10px",
                      borderRadius: "8px",
                      border: "none",
                      backgroundColor: "#A8D5BA",
                      color: "white",
                      cursor: "pointer"
                    }}
                  >
                    Add Pet
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddPet(false)}
                    style={{
                      flex: 1,
                      padding: "10px",
                      borderRadius: "8px",
                      border: "1px solid #ccc",
                      backgroundColor: "white",
                      cursor: "pointer"
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {pets.length === 0 ? (
              <p style={{ color: "#666", textAlign: "center", padding: "20px" }}>
                No pets added yet. Add your first pet! 🐕🐱
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                {pets.map((pet, index) => (
                  <div key={index} style={{
                    background: "rgba(168, 213, 186, 0.1)",
                    padding: "15px",
                    borderRadius: "10px",
                    border: "1px solid #A8D5BA"
                  }}>
                    <h4 style={{ margin: "0 0 8px 0", color: "#1f2937" }}>
                      {pet.petName} 🐾
                    </h4>
                    <p style={{ margin: "5px 0", color: "#666", fontSize: "0.9rem" }}>
                      <strong>Type:</strong> {pet.petType} | <strong>Breed:</strong> {pet.breed}
                    </p>
                    <p style={{ margin: "5px 0", color: "#666", fontSize: "0.9rem" }}>
                      <strong>Age:</strong> {pet.age} years | <strong>Gender:</strong> {pet.gender}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* My Bookings Section */}
          <div style={{
            background: "rgba(255, 255, 255, 0.85)",
            borderRadius: "15px",
            padding: "25px",
            boxShadow: "0 8px 20px rgba(0,0,0,0.1)"
          }}>
            {/* Changed title */}
            <h2 style={{ color: "#1f2937", marginBottom: "20px" }}>📅 My Bookings</h2>
            {bookings.length === 0 ? (
              <p style={{ color: "#666", textAlign: "center", padding: "20px" }}>
                No bookings yet. Book a service! 🎓
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                {bookings.map((booking, index) => {
                  const isCancelled = (booking.status || '').toLowerCase() === 'cancelled';
                  const canPay = Number(booking.amount || 0) > 0
                    && (booking.paymentStatus || 'pending') !== 'paid'
                    && !isCancelled;
                  const canCancel = !isCancelled && (booking.status || '').toLowerCase() !== 'completed';
                  return (
                    <div key={index} style={{
                      background: "rgba(168, 213, 186, 0.1)",
                      padding: "15px",
                      borderRadius: "10px",
                      border: "1px solid #A8D5BA"
                    }}>
                      <h4 style={{ margin: "0 0 8px 0", color: "#1f2937" }}>
                        {booking.trainingId?.title || booking.serviceType}
                      </h4>
                      <p style={{ margin: "5px 0", color: "#666", fontSize: "0.9rem" }}>
                        <strong>Pet:</strong> {booking.petId?.petName || '-'}
                      </p>
                      <p style={{ margin: "5px 0", color: "#666", fontSize: "0.9rem" }}>
                        <strong>Date:</strong> {new Date(booking.bookingDate).toLocaleDateString()}
                      </p>
                      <p style={{ margin: "5px 0", color: "#666", fontSize: "0.9rem" }}>
                        <strong>Status:</strong> <span style={{
                          color: booking.status === "Confirmed" ? "#4CAF50" : booking.status === "Cancelled" ? "#ef4444" : "#ff9800",
                          fontWeight: "bold"
                        }}>{booking.status}</span>
                      </p>
                      {/* Payment info + Pay now */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                        <span style={{ color: "#374151", fontSize: "0.95rem" }}>
                          <strong>Amount:</strong> ₹{Number(booking.amount || 0)}
                          {" "}| <strong>Payment:</strong> {(booking.paymentStatus || 'pending').toUpperCase()}
                        </span>
                        <div style={{ display: 'flex', gap: 8 }}>
                          {canPay && (
                            <button
                              onClick={() => openPay(booking)}
                              style={{
                                padding: "8px 12px",
                                borderRadius: "8px",
                                border: "none",
                                backgroundColor: "#d4af37",
                                color: "white",
                                cursor: "pointer",
                                fontSize: "0.95rem",
                                fontWeight: 600
                              }}
                              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#c19b2f")}
                              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#d4af37")}
                            >
                              Pay now
                            </button>
                          )}
                          {canCancel && (
                            <button
                              onClick={() => cancelBooking(booking)}
                              style={{
                                padding: "8px 12px",
                                borderRadius: "8px",
                                border: "1px solid #ef4444",
                                backgroundColor: "#fff",
                                color: "#ef4444",
                                cursor: "pointer",
                                fontSize: "0.95rem",
                                fontWeight: 600
                              }}
                              onMouseOver={(e) => { e.currentTarget.style.backgroundColor = "#fee2e2"; }}
                              onMouseOut={(e) => { e.currentTarget.style.backgroundColor = "#fff"; }}
                            >
                              Cancel booking
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div style={{
            background: "rgba(255, 255, 255, 0.85)",
            borderRadius: "15px",
            padding: "25px",
            boxShadow: "0 8px 20px rgba(0,0,0,0.1)"
          }}>
            <h2 style={{ color: "#1f2937", marginBottom: "20px" }}>🚀 Quick Actions</h2>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
              <button
                onClick={() => navigate("/services")}
                style={{
                  padding: "15px",
                  borderRadius: "10px",
                  border: "none",
                  backgroundColor: "#A8D5BA",
                  color: "white",
                  cursor: "pointer",
                  fontSize: "1rem",
                  transition: "0.3s"
                }}
                onMouseOver={(e) => (e.target.style.backgroundColor = "#1e40af")}
                onMouseOut={(e) => (e.target.style.backgroundColor = "#A8D5BA")}
              >
                🎓 Browse Training Services
              </button>
              
              <button
                onClick={() => navigate("/adoption")}
                style={{
                  padding: "15px",
                  borderRadius: "10px",
                  border: "none",
                  backgroundColor: "#ff9800",
                  color: "white",
                  cursor: "pointer",
                  fontSize: "1rem",
                  transition: "0.3s"
                }}
                onMouseOver={(e) => (e.target.style.backgroundColor = "#f57c00")}
                onMouseOut={(e) => (e.target.style.backgroundColor = "#ff9800")}
              >
                🏠 Pet Adoption Center
              </button>
              
              <button
                onClick={() => navigate("/SearchCenters")}
                style={{
                  padding: "15px",
                  borderRadius: "10px",
                  border: "none",
                  backgroundColor: "#9c27b0",
                  color: "white",
                  cursor: "pointer",
                  fontSize: "1rem",
                  transition: "0.3s"
                }}
                onMouseOver={(e) => (e.target.style.backgroundColor = "#7b1fa2")}
                onMouseOut={(e) => (e.target.style.backgroundColor = "#9c27b0")}
              >
                📍 Find Pet Centers
              </button>
            </div>
          </div>
        </div>

        {recommendedServices.length > 0 && (
          <div style={{
            background: "rgba(255, 255, 255, 0.85)",
            borderRadius: "15px",
            padding: "25px",
            boxShadow: "0 8px 20px rgba(0,0,0,0.1)"
          }}>
            <h2 style={{ color: "#1f2937", marginBottom: "16px" }}>🛠️ Services for your pets</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "18px" }}>
              {recommendedServices.slice(0, 6).map((svc) => {
                const slug = (svc.title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
                return (
                  <div key={svc._id} style={{
                    border: "1px solid #e5e7eb",
                    borderRadius: "14px",
                    padding: "16px",
                    background: "#ffffff",
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px"
                  }}>
                    <div>
                      <div style={{ fontWeight: 700, color: "#111827" }}>{svc.title}</div>
                      <div style={{ fontSize: "0.85rem", color: "#6b7280" }}>{svc.petType === "All" ? "All pets" : svc.petType}</div>
                    </div>
                    <div style={{ fontSize: "0.9rem", color: "#4b5563", flexGrow: 1 }}>
                      {(svc.description || "").slice(0, 110)}{(svc.description || "").length > 110 ? "…" : ""}
                    </div>
                    <div style={{ fontWeight: 600, color: "#0f172a" }}>₹{Number(svc.price || 0).toLocaleString()}</div>
                    <button
                      onClick={() => navigate(slug ? `/services/${slug}` : "/services")}
                      style={{
                        padding: "10px",
                        borderRadius: "10px",
                        border: "none",
                        backgroundColor: "#A8D5BA",
                        color: "#ffffff",
                        cursor: "pointer",
                        fontWeight: 600
                      }}
                    >
                      View details
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Vaccination Timeline & Lifetime */}
        <div style={{
          background: "rgba(255, 255, 255, 0.85)",
          borderRadius: "15px",
          padding: "25px",
          boxShadow: "0 8px 20px rgba(0,0,0,0.1)"
        }}>
          <h2 style={{ color: "#1f2937", marginBottom: 8 }}>💉 Vaccinations</h2>
          <p style={{ color: "#6b7280", marginTop: 0, marginBottom: 16 }}>Completed, upcoming, and lifetime progress</p>

          {/* Lifetime progress stays the same */}
          {/* ...existing code for lifetime progress using lifetimeByPet... */}

          {/* Build Upcoming and Completed using normalized records + computed next due */}
          {(() => {
            const today = new Date();
            // tie records to pets and compute next due
            const rows = (pets || []).map((pet) => {
              const rec = (vaccinations || []).find(v => v.petId === (pet._id || pet.id) || v.petName === pet.petName);
              const years = inferAgeYears(pet);
              const period = years < 1 ? 3 : 6;
              const lastDate = rec?.lastVaccinationDate ? new Date(rec.lastVaccinationDate) : null;
              const base = lastDate || today;
              const nextDate = rec?.nextVaccinationDate ? new Date(rec.nextVaccinationDate) : addMonths(base, period);
              const daysLeft = Math.ceil(nextDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
              return {
                id: pet._id || pet.id || pet.petName,
                petName: pet.petName,
                petType: pet.petType || "",
                lastDate,
                lastVaccineName: rec?.lastVaccineName || "",
                nextDate,
                nextVaccineName: rec?.nextVaccineName || "",
                daysLeft
              };
            });

            const completed = rows
              .filter(r => !!r.lastDate)
              .sort((a, b) => b.lastDate - a.lastDate);

            const upcoming = rows
              .filter(r => !!r.nextDate)
              .sort((a, b) => a.nextDate - b.nextDate);

            return (
              <>
                {rows.length === 0 ? (
                  <p style={{ color: "#666", textAlign: "center", padding: 20 }}>No vaccination records yet.</p>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                    {/* Completed */}
                    <div>
                      <h3 style={{ marginTop: 0, color: "#1f2937" }}>✅ Completed</h3>
                      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        {completed.length === 0 ? (
                          <p style={{ color: "#6b7280" }}>No completed vaccinations yet.</p>
                        ) : completed.map((c) => (
                          <div key={c.id} style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", borderRadius: 10, padding: 10 }}>
                            <div style={{ fontWeight: 600, color: "#065f46" }}>{c.petName} {c.petType ? `(${c.petType})` : ""}</div>
                            <div style={{ color: "#064e3b", fontSize: 13 }}>
                              Last: {c.lastDate ? c.lastDate.toLocaleDateString() : "—"}
                              {c.lastVaccineName ? ` • ${c.lastVaccineName}` : ""}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Upcoming */}
                    <div>
                      <h3 style={{ marginTop: 0, color: "#1f2937" }}>⏳ Upcoming</h3>
                      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        {upcoming.length === 0 ? (
                          <p style={{ color: "#6b7280" }}>No upcoming vaccinations.</p>
                        ) : upcoming.map((u) => {
                          const overdue = u.daysLeft < 0;
                          const soon = u.daysLeft >= 0 && u.daysLeft <= 7;
                          return (
                            <div key={u.id} style={{ background: overdue ? "#fef2f2" : "#eff6ff", border: `1px solid ${overdue ? '#fecaca' : '#bfdbfe'}`, borderRadius: 10, padding: 10 }}>
                              <div style={{ fontWeight: 600, color: overdue ? "#991b1b" : "#1e40af" }}>
                                {u.petName} {u.petType ? `(${u.petType})` : ""}{u.nextVaccineName ? ` – ${u.nextVaccineName}` : ""}
                              </div>
                              <div style={{ color: overdue ? "#7f1d1d" : "#1e3a8a", fontSize: 13 }}>
                                Next: {u.nextDate.toLocaleDateString()} • {overdue ? `${Math.abs(u.daysLeft)} days overdue` : `${u.daysLeft} days left`}
                              </div>
                              <div style={{ marginTop: 6 }}>
                                <a className="btn-small" href="/booking/vaccination">Book</a>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </>
            );
          })()}
        </div>
      </div>
      {/* Notifications Container */}
      <div style={{ position: 'fixed', top: 16, right: 16, display: 'flex', flexDirection: 'column', gap: 10, zIndex: 4000 }}>
        {notifications.map((n) => (
          <div key={n.id} style={{
            width: 320,
            padding: '12px 14px',
            borderRadius: 12,
            boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
            background: n.variant === 'error' ? '#fee2e2' : n.variant === 'warning' ? '#fff7ed' : '#ecfeff',
            border: `1px solid ${n.variant === 'error' ? '#fecaca' : n.variant === 'warning' ? '#fed7aa' : '#a5f3fc'}`
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <strong style={{ color: '#111827' }}>{n.title}</strong>
              <button onClick={() => setNotifications((x)=>x.filter(i=>i.id!==n.id))} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#6b7280' }}>✖</button>
            </div>
            <div style={{ color: '#374151', fontSize: 13 }}>{n.message}</div>
          </div>
        ))}
      </div>

      {/* Payment modal (with animations) */}
      {payUI.open && (
        <div className="pc-modal-backdrop" style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.45)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:4000 }}>
          <div className="pc-modal-card" style={{ width:'min(92vw, 460px)', background:'#fff', borderRadius:12, boxShadow:'0 20px 40px rgba(0,0,0,0.2)', padding:24 }}>
            <h3 style={{ marginTop: 0, marginBottom: 12 }}>Payment Summary</h3>
            <div style={{ color: '#374151', fontSize: 14, lineHeight: 1.6 }}>
              <div><strong>Service:</strong> {payUI.booking?.trainingId?.title || payUI.booking?.serviceType || '-'}</div>
              <div><strong>Date:</strong> {payUI.booking?.bookingDate ? new Date(payUI.booking.bookingDate).toLocaleDateString() : '-'}</div>
              <div><strong>Amount:</strong> ₹{Number(payUI.booking?.amount || 0)}</div>
              <div><strong>Current status:</strong> {(payUI.booking?.paymentStatus || 'pending').toUpperCase()}</div>
            </div>
            <div style={{ marginTop:18 }}>
              <h4 style={{ margin:'0 0 10px 0', color:'#111827', fontSize:15 }}>Select payment method</h4>
              <div style={{ display:'grid', gap:10 }}>
                {PAYMENT_METHODS.map((m) => {
                  const active = payUI.method === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPayUI((p) => ({ ...p, method: m.id, details: { ...EMPTY_PAYMENT_DETAILS } }))}
                      disabled={payUI.processing}
                      style={{
                        padding:'12px 14px',
                        borderRadius:12,
                        border: active ? '2px solid #facc15' : '1px solid #e5e7eb',
                        background: active ? 'rgba(250,204,21,0.12)' : '#f9fafb',
                        textAlign:'left',
                        cursor: payUI.processing ? 'not-allowed' : 'pointer',
                        transition:'border .2s ease, background .2s ease'
                      }}
                    >
                      <div style={{ fontWeight:600, color:'#111827', marginBottom:4 }}>{m.label}</div>
                      <div style={{ fontSize:12, color:'#6b7280' }}>{m.note}</div>
                    </button>
                  );
                })}
              </div>
            </div>
            <div style={{ marginTop:16, display:'grid', gap:10 }}>
              {payUI.method === "upi" && (
                <>
                  <label style={{ fontSize:12, color:'#6b7280', fontWeight:600 }}>UPI ID</label>
                  <input
                    type="text"
                    value={payUI.details.upiId}
                    onChange={(e) => setPayUI((p) => ({ ...p, details: { ...p.details, upiId: e.target.value } }))}
                    placeholder="name@bank"
                    style={{ padding:10, borderRadius:10, border:'1px solid #e5e7eb', outline:'none' }}
                  />
                </>
              )}
              {payUI.method === "qr" && (
                <>
                  <label style={{ fontSize:12, color:'#6b7280', fontWeight:600 }}>Reference / Transaction ID</label>
                  <div style={{ display:'flex', gap:16, alignItems:'center', padding:'12px 0' }}>
                    <img
                      src={PAYMENT_QR_SAMPLE}
                      alt="PetCare QR sample"
                      style={{ width:140, height:140, objectFit:'cover', borderRadius:16, border:'1px solid #e5e7eb' }}
                    />
                    <div style={{ fontSize:12.5, color:'#4b5563', lineHeight:1.5 }}>
                      Scan this code with any UPI or wallet app.
                      <br />After paying, paste the transaction/reference number below.
                    </div>
                  </div>
                  <input
                    type="text"
                    value={payUI.details.qrReference}
                    onChange={(e) => setPayUI((p) => ({ ...p, details: { ...p.details, qrReference: e.target.value } }))}
                    placeholder="Enter reference after scan"
                    style={{ padding:10, borderRadius:10, border:'1px solid #e5e7eb', outline:'none' }}
                  />
                </>
              )}
              {payUI.method === "card" && (
                <>
                  <label style={{ fontSize:12, color:'#6b7280', fontWeight:600 }}>Name on card</label>
                  <input
                    type="text"
                    value={payUI.details.cardName}
                    onChange={(e) => setPayUI((p) => ({ ...p, details: { ...p.details, cardName: e.target.value } }))}
                    placeholder="Full name"
                    style={{ padding:10, borderRadius:10, border:'1px solid #e5e7eb', outline:'none' }}
                  />
                  <label style={{ fontSize:12, color:'#6b7280', fontWeight:600 }}>Card number</label>
                  <input
                    type="text"
                    value={payUI.details.cardNumber}
                    onChange={(e) => setPayUI((p) => ({ ...p, details: { ...p.details, cardNumber: e.target.value } }))}
                    placeholder="XXXX XXXX XXXX XXXX"
                    maxLength={19}
                    style={{ padding:10, borderRadius:10, border:'1px solid #e5e7eb', outline:'none' }}
                  />
                  <div style={{ display:'flex', gap:10 }}>
                    <div style={{ flex:1 }}>
                      <label style={{ fontSize:12, color:'#6b7280', fontWeight:600 }}>Expiry</label>
                      <input
                        type="text"
                        value={payUI.details.cardExpiry}
                        onChange={(e) => setPayUI((p) => ({ ...p, details: { ...p.details, cardExpiry: e.target.value } }))}
                        placeholder="MM/YY"
                        maxLength={5}
                        style={{ width:'100%', padding:10, borderRadius:10, border:'1px solid #e5e7eb', outline:'none' }}
                      />
                    </div>
                    <div style={{ flex:1 }}>
                      <label style={{ fontSize:12, color:'#6b7280', fontWeight:600 }}>CVV</label>
                      <input
                        type="password"
                        value={payUI.details.cardCvv}
                        onChange={(e) => setPayUI((p) => ({ ...p, details: { ...p.details, cardCvv: e.target.value } }))}
                        placeholder="3 digits"
                        maxLength={4}
                        style={{ width:'100%', padding:10, borderRadius:10, border:'1px solid #e5e7eb', outline:'none' }}
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
            <div style={{ display:'flex', gap:12, marginTop:20 }}>
              <button
                onClick={confirmPay}
                disabled={
                  payUI.processing ||
                  (payUI.method === "upi" ? !payUI.details.upiId.trim() :
                   payUI.method === "qr" ? !payUI.details.qrReference.trim() :
                   !payUI.details.cardName.trim() || payUI.details.cardNumber.replace(/\s+/g, "").length < 12 || !payUI.details.cardExpiry.trim() || payUI.details.cardCvv.trim().length < 3)
                }
                className="btn-primary"
                style={{ flex:1 }}
              >
                {payUI.processing ? 'Processing...' : `Confirm Pay (${payUI.method.toUpperCase()})`}
              </button>
              <button
                onClick={cancelPay}
                disabled={payUI.processing}
                className="btn-secondary"
                style={{ flex:1, padding:'10px 14px', background:'#6b7280', color:'#fff', border:'none', borderRadius:8, cursor:'pointer', fontWeight:600 }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      {paymentCelebration.show && (
        <div className={`pay-celebrate ${paymentCelebration.closing ? "pay-celebrate-exit" : ""}`}>
          <div className="pay-celebrate-card">
            <div className="pay-celebrate-sparkles">
              {Array.from({ length: 10 }).map((_, idx) => <span key={idx} style={{ "--i": idx }} />)}
            </div>
            <div className="pay-celebrate-logo">
              <span>G</span>
              <span>Pay</span>
            </div>
            <div style={{ fontSize:'1.1rem', fontWeight:600, color:'#f8fafc' }}>Payment successful!</div>
            <div className="pay-celebrate-note">
              Cleared via {paymentCelebration.method.toUpperCase()} · Receipt sent to your mail.
            </div>
            <div className="pay-celebrate-bar"><span /></div>
          </div>
        </div>
      )}
      {cancelCelebration.show && (
        <div className={`cancel-celebrate ${cancelCelebration.closing ? "cancel-celebrate-exit" : ""}`}>
          <div className="cancel-card">
            <div className="cancel-sparkles">
              {Array.from({ length: 10 }).map((_, idx) => <span key={idx} style={{ "--i": idx }} />)}
            </div>
            <div className="cancel-icon">✖</div>
            <div className="cancel-title">Booking cancelled</div>
            <div className="cancel-note">
              {cancelCelebration.service} has been cancelled.<br />Need something else? We’re ready to help.
            </div>
          </div>
        </div>
      )}
      {/* Styled toast popup */}
      {toast.open && (
        <div className={`pc-toast pc-toast-${toast.type}`}>
          <div className="pc-toast-title">{toast.title}</div>
          {toast.message ? <div className="pc-toast-msg">{toast.message}</div> : null}
        </div>
      )}
    </div>
  );
}

export default Dashboard;
