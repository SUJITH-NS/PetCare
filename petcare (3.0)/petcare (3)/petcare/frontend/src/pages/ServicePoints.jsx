import React, { useMemo } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";

const HERO = {
  "veterinary": "https://images.unsplash.com/photo-1606425271394-9af85b603952?q=80&w=1200&auto=format&fit=crop",
  "pet-training": "https://images.unsplash.com/photo-1534361960057-19889db9621e?q=80&w=1200&auto=format&fit=crop",
  "pet-grooming": "https://images.unsplash.com/photo-1558944351-cf21f42122e1?q=80&w=1200&auto=format&fit=crop",
  "pet-boarding": "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?q=80&w=1200&auto=format&fit=crop",
  "pet-adoption": "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=1200&auto=format&fit=crop",
  "dog-walking": "https://images.unsplash.com/photo-1517849845537-4d257902454a?q=80&w=1200&auto=format&fit=crop",
  "pet-sitting": "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?q=80&w=1200&auto=format&fit=crop",
  "pet-food-and-supplies": "https://images.unsplash.com/photo-1568640347023-a616a30bc3bd?q=80&w=1200&auto=format&fit=crop",
  "emergency-care": "https://images.unsplash.com/photo-1569931728448-cb0a9cfd887d?q=80&w=1200&auto=format&fit=crop",
  "vaccination": "https://images.unsplash.com/photo-1600959907703-1219b4d39296?q=80&w=1200&auto=format&fit=crop",
};

const TITLES = {
  "veterinary": "Veterinary",
  "pet-training": "Pet Training",
  "pet-grooming": "Pet Grooming",
  "pet-boarding": "Pet Boarding",
  "pet-adoption": "Pet Adoption",
  "dog-walking": "Dog Walking",
  "pet-sitting": "Pet Sitting",
  "pet-food-and-supplies": "Pet Food & Supplies",
  "emergency-care": "Emergency Care",
  "vaccination": "Vaccination",
};

const BASE_POINTS = {
  "veterinary": [
    "Comprehensive health check-ups",
    "Early disease detection focus",
    "Vaccination guidance and plans",
    "Weight, diet and lifestyle review",
    "Basic wound care and dressing",
    "Lab tests coordination if needed",
    "Medication review and refills",
    "Senior-pet wellness counselling",
    "Puppy/kitten care basics",
    "Parasite prevention guidance",
    "Post-surgery follow-up support",
    "Allergy and skin care tips",
  ],
  "pet-training": [
    "Positive reinforcement methods",
    "Obedience (sit, stay, come)",
    "Leash walking and loose-leash",
    "Recall improvement drills",
    "House training frameworks",
    "Impulse control exercises",
    "Socialization best practices",
    "Anxiety reduction routines",
    "Behavior correction strategy",
    "Distraction proofing steps",
    "Training progress tracking",
    "At-home practice plans",
  ],
  "pet-grooming": [
    "Bath and blow dry",
    "Coat brushing and de-shedding",
    "Sanitary and paw area cleanup",
    "Ear cleaning and check",
    "Nail trim and file",
    "Coat styling where applicable",
    "Skin and coat quick check",
    "Tick/flea awareness guidance",
    "Comfort-first handling",
    "Hygiene-focused tools",
    "Fragrance-free options",
    "After-groom care tips",
  ],
  "pet-boarding": [
    "Clean, safe accommodation",
    "Daily exercise/play sessions",
    "Feeding per instructions",
    "Fresh water availability",
    "Photo/video updates (where available)",
    "Routine hygiene checks",
    "Secure environment protocols",
    "Comfortable bedding",
    "Separate areas as needed",
    "Basic toys and enrichment",
    "Medication as per vet instructions",
    "Pickup/drop support options",
  ],
  "pet-adoption": [
    "Verified listings",
    "Guidance on matching lifestyle",
    "Basic health info if available",
    "Adoption counseling help",
    "Home-prep checklist",
    "Initial diet and care tips",
    "Socialization suggestions",
    "Training starter advice",
    "Post-adoption check-ins",
    "Community support network",
    "Low-stress transition tips",
    "Responsible ownership guidance",
  ],
  "dog-walking": [
    "Regular on-time walks",
    "Route preference options",
    "Hydration reminders",
    "Leash-manners reinforcement",
    "Pace tailored to your dog",
    "Weather-aware scheduling",
    "Basic enrichment on walks",
    "Clean-up responsibility",
    "Photo update (where available)",
    "Safe equipment usage",
    "Behavior notes to owner",
    "Emergency contact readiness",
  ],
  "pet-sitting": [
    "At-home visits",
    "Feeding and fresh water",
    "Litter/clean-up care",
    "Play and enrichment",
    "Basic grooming on request",
    "Medication as instructed",
    "Door/window check",
    "Plant/mail check (if asked)",
    "Regular updates to owner",
    "Flexible timings",
    "Comfort-first approach",
    "Safety-first guidelines",
  ],
  "pet-food-and-supplies": [
    "Curated diet suggestions",
    "Breed/age specific options",
    "Treats and chews guidance",
    "Toys for mental enrichment",
    "Grooming essentials",
    "Leashes, harnesses, collars",
    "Bedding and crates",
    "Bowls and travel kits",
    "Litter and hygiene items",
    "Skin/coat care products",
    "Seasonal care accessories",
    "Subscription options (where available)",
  ],
  "emergency-care": [
    "Rapid triage and guidance",
    "Nearest care routing",
    "On-call support window",
    "Basic first-aid checklist",
    "Stabilization advice",
    "Transport recommendations",
    "Critical info collection",
    "Medication recall check",
    "Post-visit follow-up tips",
    "24/7 pointers (where applicable)",
    "Escalation guidelines",
    "Owner stress support basics",
  ],
  "vaccination": [
    "Core vaccine planning",
    "Booster schedule reminders",
    "Vaccine record maintenance",
    "Pre-vaccine quick check",
    "Post-vaccine care tips",
    "Risk-based non-core advice",
    "Puppy/kitten series guidance",
    "Adult booster timelines",
    "Senior pet considerations",
    "Allergy watch checklist",
    "Parasite prevention pairing",
    "Travel certificate pointers",
  ],
};

// pad to 30 items with generic helpful statements
function ensureThirty(list) {
  const base = Array.isArray(list) ? [...list] : [];
  let i = base.length + 1;
  while (base.length < 30) {
    base.push(`Additional benefit #${i}`);
    i++;
  }
  return base.slice(0, 30);
}

export default function ServicePoints() {
  const { slug = "" } = useParams();
  const navigate = useNavigate();

  const safeSlug = useMemo(() => {
    const s = String(slug || "").toLowerCase();
    return BASE_POINTS[s] ? s : "veterinary";
  }, [slug]);

  const title = TITLES[safeSlug] || "Service";
  const hero = HERO[safeSlug] || HERO["veterinary"];
  const points = useMemo(() => ensureThirty(BASE_POINTS[safeSlug]), [safeSlug]);

  const goBook = () => navigate(`/booking/${safeSlug}`);

  return (
    <section style={{ minHeight: "100vh", background: "linear-gradient(135deg,#fdfcfb,#e2d1c3)", padding: 20 }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{
          background: "rgba(255,255,255,0.1)", backdropFilter: "blur(12px)",
          borderRadius: 16, padding: 24, boxShadow: "0 8px 20px rgba(0,0,0,0.12)", marginBottom: 20,
          display: "flex", justifyContent: "space-between", alignItems: "center"
        }}>
          <div>
            <h1 style={{ margin: 0, color: "#1f2937" }}>{title} – 30 Key Points</h1>
            <div style={{ color: "#6b7280", marginTop: 4 }}>What you get with this service</div>
          </div>
          <Link to="/services" style={{ textDecoration: "none", padding: "10px 14px", borderRadius: 10, background: "#A8D5BA", color: "#fff", fontWeight: 700 }}>
            ⬅ Back to Services
          </Link>
        </div>

        <div style={{
          background: "rgba(255,255,255,0.85)", borderRadius: 16, overflow: "hidden",
          boxShadow: "0 8px 20px rgba(0,0,0,0.08)"
        }}>
          <div style={{ minHeight: 260, background: `url("${hero}") center/cover no-repeat` }} />
          <div style={{ padding: 20 }}>
            <ol style={{ margin: 0, paddingLeft: 20, color: "#1f2937", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {points.map((p, i) => (
                <li key={i} style={{ lineHeight: 1.5 }}>{p}</li>
              ))}
            </ol>
            <div style={{ display: "flex", gap: 10, marginTop: 20, flexWrap: "wrap" }}>
              <button
                onClick={goBook}
                style={{ padding: "10px 14px", borderRadius: 10, border: "none", background: "#d4af37", color: "#fff", fontWeight: 700, cursor: "pointer" }}
              >
                Book {title}
              </button>
              <Link to="/services" style={{ padding: "10px 14px", borderRadius: 10, border: "1px solid #e5e7eb", textDecoration: "none", color: "#374151" }}>
                Browse other services
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
