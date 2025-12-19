import React, { useMemo, useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useNotifications } from "../components/Notifications";
import "./Booking.css";

// Map service slugs to titles and indicative prices
const SERVICES = [
  { slug: "veterinary", title: "Veterinary", price: 500 },
  { slug: "pet-training", title: "Pet Training", price: 500 },
  { slug: "pet-grooming", title: "Pet Grooming", price: 500 },
  { slug: "pet-boarding", title: "Pet Boarding", price: 500 },
  { slug: "pet-adoption", title: "Pet Adoption", price: 0 },
  { slug: "dog-walking", title: "Dog Walking", price: 500 },
  { slug: "pet-sitting", title: "Pet Sitting", price: 500 },
  { slug: "pet-food-and-supplies", title: "Pet Food & Supplies", price: 0 },
  { slug: "emergency-care", title: "Emergency Care", price: 500 },
  { slug: "vaccination", title: "Vaccination", price: 500 },
];

const QUESTIONS = {
  "Veterinary": [
    { name: "petType", label: "Pet Type", type: "select", options: ["Dog", "Cat", "Other"] },
    { name: "symptoms", label: "Symptoms / Concern", type: "textarea" },
  ],
  "Pet Training": [
    { name: "level", label: "Training Level", type: "select", options: ["Basic", "Intermediate", "Advanced"] },
    { name: "goals", label: "Goals", type: "text" },
  ],
  "Pet Grooming": [
    { name: "package", label: "Package", type: "select", options: ["Bath & Brush", "Full Groom", "Nail Trim"] },
    { name: "notes", label: "Special Notes", type: "textarea" },
  ],
  "Pet Boarding": [
    { name: "nights", label: "Number of Nights", type: "number", min: 1 },
    { name: "diet", label: "Diet Instructions", type: "textarea" },
  ],
  "Dog Walking": [
    { name: "duration", label: "Walk Duration", type: "select", options: ["15 min", "30 min", "60 min"] },
    { name: "temperament", label: "Dog Temperament", type: "text" },
  ],
  "Pet Sitting": [
    { name: "visitsPerDay", label: "Visits per Day", type: "number", min: 1 },
    { name: "tasks", label: "Tasks (feeding, litter, meds)", type: "text" },
  ],
  "Pet Food & Supplies": [
    { name: "items", label: "Items Needed", type: "textarea" },
  ],
  "Emergency Care": [
    { name: "emergency", label: "Emergency Description", type: "textarea" },
  ],
  "Vaccination": [
    { name: "vaccine", label: "Vaccine Type", type: "select", options: ["Rabies", "DHPP", "Parvo", "FVRCP"] },
    { name: "lastDate", label: "Last Vaccination Date", type: "date" },
  ],
  "Pet Adoption": [
    { name: "preferences", label: "Pet Preferences", type: "textarea" },
  ],
};

function toTitle(slug) {
  const found = SERVICES.find((s) => s.slug === slug);
  return found?.title || "Booking";
}

function getPrice(slug) {
  const found = SERVICES.find((s) => s.slug === slug);
  return found?.price ?? 0;
}

const ensureBookingCelebrateStyles = (() => {
  let injected = false;
  return () => {
    if (injected || typeof document === "undefined") return;
    const style = document.createElement("style");
    style.setAttribute("data-booking-celebrate", "true");
    style.textContent = `
.booking-celebrate{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(8px);background:rgba(8,47,73,0.65);z-index:4800;animation:bookFadeIn .25s ease-out;}
.booking-celebrate.booking-celebrate-exit{animation:bookFadeOut .45s ease forwards;}
.booking-celebrate-card{position:relative;width:min(92vw,380px);padding:28px;border-radius:22px;background:linear-gradient(135deg,#1d4ed8,#0f172a);box-shadow:0 28px 60px rgba(15,23,42,0.45);color:#f8fafc;display:flex;flex-direction:column;align-items:center;gap:12px;overflow:hidden;animation:bookPop .35s ease;}
.booking-celebrate-exit .booking-celebrate-card{animation:bookPopOut .45s ease forwards;}
.booking-celebrate-card::before{content:"";position:absolute;inset:-40% 50% 30% -30%;background:radial-gradient(circle at center,rgba(59,130,246,0.35),rgba(14,116,144,0));filter:blur(18px);animation:bookDrift 5s linear infinite;}
.booking-celebrate-card::after{content:"";position:absolute;inset:auto -35% 10% auto;width:160px;height:160px;border-radius:50%;background:linear-gradient(135deg,rgba(56,189,248,0.25),rgba(59,130,246,0.1));filter:blur(16px);animation:bookDrift 6s linear infinite reverse;}
.booking-celebrate-confetti{position:absolute;inset:0;pointer-events:none;}
.booking-celebrate-confetti span{position:absolute;top:-18px;width:12px;height:18px;border-radius:4px;background:var(--c,#facc15);left:calc(8% + var(--i)*9%);animation:bookConfetti 2.2s ease-in-out infinite;animation-delay:calc(var(--i)*0.08s);}
.booking-celebrate-confetti span::after{content:"";position:absolute;inset:0;border-radius:inherit;background:inherit;filter:blur(1px);opacity:.7;}
.booking-celebrate-title{font-size:1.25rem;font-weight:700;}
.booking-celebrate-sub{font-size:.92rem;color:#bfdbfe;text-align:center;}
.booking-celebrate-chip{padding:6px 12px;border-radius:999px;background:rgba(255,255,255,0.1);border:1px solid rgba(191,219,254,0.25);font-weight:600;letter-spacing:.04em;}
@keyframes bookFadeIn{from{opacity:0;}to{opacity:1;}}
@keyframes bookFadeOut{0%{opacity:1;}100%{opacity:0;}}
@keyframes bookPop{from{transform:scale(.94);opacity:0;}to{transform:scale(1);opacity:1;}}
@keyframes bookPopOut{0%{transform:scale(1);}100%{transform:scale(.85);opacity:0;}}
@keyframes bookDrift{0%{transform:translateY(0) rotate(0deg);}100%{transform:translateY(-30px) rotate(24deg);}}
@keyframes bookConfetti{0%{transform:translateY(0) rotateX(0deg) rotateY(0deg);opacity:0;}20%{opacity:1;}100%{transform:translateY(140px) rotateX(180deg) rotateY(90deg);opacity:0;}}
`;
    document.head.appendChild(style);
    injected = true;
  };
})();

const Booking = () => {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const title = useMemo(() => toTitle(serviceId), [serviceId]);
  const price = useMemo(() => getPrice(serviceId), [serviceId]);

  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ petId: "", date: "", time: "", name: "", email: "", phone: "" });
  const [details, setDetails] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [pets, setPets] = useState([]);
  const [payUI, setPayUI] = useState({ open: false, processing: false, booking: null, amount: 0 });
  const [bookingCelebrate, setBookingCelebrate] = useState({ show: false, closing: false });
  const { notify } = useNotifications();
  // New: local animated toast
  const [toast, setToast] = useState({ open: false, type: "info", title: "", message: "" });

  const flashToast = ({ title, message, type = "info", duration = 1800, then }) => {
    setToast({ open: true, type, title, message });
    window.clearTimeout(flashToast._t);
    flashToast._t = window.setTimeout(() => {
      setToast((t) => ({ ...t, open: false }));
      if (then) then();
    }, duration);
  };

  useEffect(() => {
    try {
      const u = localStorage.getItem("user");
      if (u) setUser(JSON.parse(u));
      const p = localStorage.getItem("pets");
      if (p) setPets(JSON.parse(p));
    } catch {}
  }, []);

  // Fallback: fetch pets from API if not available in localStorage
  useEffect(() => {
    const fetchPets = async () => {
      if (!user || pets.length > 0) return;
      try {
        const api = process.env.REACT_APP_API_URL || "http://localhost:5000";
        const res = await axios.get(`${api}/api/pets/${user.id}`);
        if (Array.isArray(res.data)) setPets(res.data);
      } catch (e) {
        // ignore silently; user can still type details
      }
    };
    fetchPets();
  }, [user, pets.length]);

  const questions = useMemo(() => QUESTIONS[title] || [], [title]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const handleDetailChange = (e) => {
    const { name, value } = e.target;
    setDetails((p) => ({ ...p, [name]: value }));
  };

  const submitBooking = async (e, doPay = true) => {
    e.preventDefault();
    if (submitting) return; // guard against double submit
    if (!user) {
      alert("Please login to continue");
      navigate("/login");
      return;
    }
    if (!form.date || !form.name || !form.phone) {
      alert("Please fill required fields");
      return;
    }

    setSubmitting(true);
    try {
      const api = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) || process.env.REACT_APP_API_URL || "http://localhost:5000";
      const payload = {
        userId: user.id,
        petId: form.petId,
        serviceSlug: serviceId,
        serviceType: title,
        bookingDate: form.date,
        bookingTime: form.time,
        contact: { name: form.name, email: form.email, phone: form.phone },
        details,
        amount: price,
      };
      const res = await axios.post(`${api}/api/bookings`, payload);
      const booking = res.data?.booking || res.data || {};
      notify({ title: 'Booking created', message: `${title} on ${form.date} at ${form.time}`, variant: 'info' });
      if (price > 0 && doPay) {
        setPayUI({ open: true, processing: false, booking, amount: price });
        // Replaced alert with toast
        flashToast({ title: "Booking created", message: "Proceed to payment", type: "info" });
        return;
      }
      // Replaced alert + immediate navigate with animated toast then redirect
      flashToast({
        title: "Booked successfully",
        message: `${title} scheduled`,
        type: "success",
        duration: 1500,
        then: () => navigate("/dashboard")
      });
      setBookingCelebrate({ show: true, closing: false });
    } catch (err) {
      console.error(err);
      // Optional: styled error toast
      flashToast({ title: "Booking failed", message: err.response?.data?.message || "Failed to create booking", type: "warning", duration: 2200 });
    } finally {
      setSubmitting(false);
    }
  };

  const confirmPay = async () => {
    setPayUI((p) => ({ ...p, processing: true }));
    // Simulate processing delay
    setTimeout(() => {
      const id = payUI.booking?._id || payUI.booking?.id || "new";
      setPayUI({ open: false, processing: false, booking: null, amount: 0 });
      notify({ title: 'Payment success', message: `${title} booking confirmed`, variant: 'info' });
      // Replaced alert + immediate navigate with animated toast then redirect
      flashToast({
        title: "Payment confirmed",
        message: "Your booking is confirmed",
        type: "success",
        duration: 1400,
        then: () => navigate("/dashboard")
      });
    }, 800);
  };

  const cancelPay = () => {
    const id = payUI.booking?._id || payUI.booking?.id || "new";
    setPayUI({ open: false, processing: false, booking: null, amount: 0 });
    // Replaced alert + immediate navigate with animated toast then redirect
    flashToast({
      title: "Payment skipped",
      message: "You can pay later from Dashboard",
      type: "warning",
      duration: 1400,
      then: () => navigate("/dashboard")
    });
  };

  useEffect(() => {
    ensureBookingCelebrateStyles();
  }, []);

  useEffect(() => {
    if (!bookingCelebrate.show) return;
    const exitTimer = setTimeout(() => setBookingCelebrate((prev) => ({ ...prev, closing: true })), 2400);
    const hideTimer = setTimeout(() => setBookingCelebrate({ show: false, closing: false }), 2800);
    return () => {
      clearTimeout(exitTimer);
      clearTimeout(hideTimer);
    };
  }, [bookingCelebrate.show]);

  return (
    <div className="booking-page">
      <h1 className="booking-header">{title} Booking</h1>
      {price > 0 && (
        <div className="booking-price">Estimated price: ₹{price}</div>
      )}

      <form onSubmit={(e) => submitBooking(e, true)} className="booking-form">
        <div className="form-group">
          <label>Pet</label>
          <select name="petId" value={form.petId} onChange={handleChange}>
            <option value="">Select Pet</option>
            {pets.map((p) => (
              <option key={p._id || p.id} value={p._id || p.id}>
                {p.petName || p.name} ({p.petType || p.type})
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label>Date</label>
          <input name="date" type="date" value={form.date} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Time</label>
          <input name="time" type="time" value={form.time} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Name</label>
          <input name="name" type="text" value={form.name} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input name="email" type="email" value={form.email} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Phone</label>
          <input name="phone" type="tel" value={form.phone} onChange={handleChange} required />
        </div>

        {/* Service-specific questions */}
        {questions.length > 0 && (
          <div>
            <h3 className="section-title">Service Details</h3>
            <div className="booking-form">
              {questions.map((q) => (
                <div className="form-group" key={q.name}>
                  <label>{q.label}</label>
                  {q.type === "select" ? (
                    <select name={q.name} value={details[q.name] || ""} onChange={handleDetailChange}>
                      <option value="">Select</option>
                      {q.options.map((o) => (
                        <option key={o} value={o}>{o}</option>
                      ))}
                    </select>
                  ) : q.type === "textarea" ? (
                    <textarea name={q.name} value={details[q.name] || ""} onChange={handleDetailChange} rows={3} />
                  ) : (
                    <input name={q.name} type={q.type || "text"} min={q.min} value={details[q.name] || ""} onChange={handleDetailChange} />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? "Booking..." : price > 0 ? "Book & Pay" : "Book"}
          </button>
          {price > 0 && (
            <button
              type="button"
              disabled={submitting}
              onClick={(e) => submitBooking(e, false)}
              className="btn-secondary"
              style={{
                padding: '10px 16px',
                background: '#6b7280',
                color: '#fff',
                border: 'none',
                borderRadius: 8,
                cursor: 'pointer',
                fontWeight: 600
              }}
            >
              {submitting ? "Booking..." : "Book only"}
            </button>
          )}
        </div>
      </form>

      {payUI.open && (
        <div
          className="pc-modal-backdrop"
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 2000
          }}
        >
          <div
            className="pc-modal-card"
            style={{
              width: 'min(92vw, 460px)', background: '#fff', borderRadius: 12,
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)', padding: '24px'
            }}
          >
            <h3 style={{ marginTop: 0, marginBottom: 12 }}>Payment Summary</h3>
            <div style={{ color: '#374151', fontSize: 14, lineHeight: 1.6 }}>
              <div><strong>Service:</strong> {title}</div>
              <div><strong>Date:</strong> {form.date || '-'}</div>
              <div><strong>Time:</strong> {form.time || '-'}</div>
              <div><strong>Amount:</strong> ₹{payUI.amount}</div>
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
              <button
                onClick={confirmPay}
                disabled={payUI.processing}
                className="btn-primary"
                style={{ flex: 1 }}
              >
                {payUI.processing ? 'Processing...' : 'Confirm Pay'}
              </button>
              <button
                onClick={cancelPay}
                disabled={payUI.processing}
                className="btn-secondary"
                style={{ flex: 1 }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {bookingCelebrate.show && (
        <div className={`booking-celebrate ${bookingCelebrate.closing ? "booking-celebrate-exit" : ""}`}>
          <div className="booking-celebrate-card">
            <div className="booking-celebrate-confetti">
              {Array.from({ length: 12 }).map((_, idx) => (
                <span key={idx} style={{ "--i": idx, "--c": idx % 3 === 0 ? "#38bdf8" : idx % 3 === 1 ? "#facc15" : "#34d399" }} />
              ))}
            </div>
            <div className="booking-celebrate-chip">Booking confirmed</div>
            <div className="booking-celebrate-title">Success!</div>
            <div className="booking-celebrate-sub">Your service has been scheduled. Watch for reminders in the dashboard.</div>
          </div>
        </div>
      )}

      {/* New: Animated Toast */}
      {toast.open && (
        <div className={`pc-toast pc-toast-${toast.type}`}>
          <div className="pc-toast-title">{toast.title}</div>
          {toast.message ? <div className="pc-toast-msg">{toast.message}</div> : null}
        </div>
      )}
    </div>
  );
};

export default Booking;

