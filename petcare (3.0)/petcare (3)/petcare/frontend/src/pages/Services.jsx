import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import adoptionLocal from "../assets/services/pd.png"; // NEW: local adoption image
import boardingLocal from "../assets/services/bb.png"; // NEW: local boarding image
import groomingLocal from "../assets/services/grm.jpg"; // NEW: local grooming image
import walkingLocal from "../assets/services/walking.jpg"; // NEW: local dog walking image
import vaccinationLocal from "../assets/services/vaccination.jpg";
import foodLocal from "../assets/services/food.jpg";
import sittingLocal from "../assets/services/sitting.jpg";
import emergencyLocal from "../assets/services/emg.jpg";

// ✅ External images to avoid missing local assets
const vetImg = "https://images.unsplash.com/photo-1568640347023-a616a30bc3bd?q=80&w=1200&auto=format&fit=crop";
const trainingImg = "https://images.unsplash.com/photo-1534361960057-19889db9621e?q=80&w=1200&auto=format&fit=crop";
const groomingImg = groomingLocal; // use local grm.jpg
const boardingImg = boardingLocal; // use local bb.png
const adoptionImg = adoptionLocal; // CHANGED: use local pd.png
const walkingImg = walkingLocal; // use local walking.jpg
const sittingImg = sittingLocal;          // CHANGED: use local sitting.jpg
const foodImg = foodLocal;                // CHANGED: use local food.jpg
const emergencyImg = emergencyLocal;      // CHANGED: use local emg.jpg
const vaccinationImg = vaccinationLocal;  // CHANGED: use local vaccination.jpg

const baseCards = {
  Veterinary: {
    image: vetImg,
    description: "Expert veterinary care for your pet.",
    full: "Comprehensive check-ups, diagnostics, treatment plans, and preventive care tailored to your pet’s species and age. Includes physical exams, lab tests (as needed), and personalized health plans."
  },
  "Pet Training": {
    image: trainingImg,
    description: "Obedience and behavior training.",
    full: "Positive-reinforcement based training to build good manners and reduce problem behaviors. Customized programs for puppies, adults, and senior pets with short, effective sessions."
  },
  "Pet Grooming": {
    image: groomingImg,
    description: "Bath, haircut, nail trim and more.",
    full: "Spa-grade grooming: deep cleansing baths, breed-appropriate haircuts, nail trims, ear cleaning, and coat conditioning. Keeps skin/coat healthy and reduces shedding."
  },
  "Pet Boarding": {
    image: boardingImg,
    description: "Safe boarding when you're away.",
    full: "Clean, supervised boarding with safe playtime and species-appropriate enrichment. Daily updates available. Special diets and medications administered as instructed."
  },
  "Dog Walking": {
    image: walkingImg,
    description: "Daily walks for health and joy.",
    full: "Structured neighborhood walks to maintain weight, reduce anxiety, and improve behavior. Includes pace-appropriate routes and hydration breaks."
  },
  "Pet Sitting": {
    image: sittingImg,
    description: "Trusted in-home pet sitting.",
    full: "At‑home care for routine feeding, litter cleaning, medication, and companionship. Reduces stress by keeping your pet in their familiar environment."
  },
  "Pet Food & Supplies": {
    image: foodImg,
    description: "Nutrition and essentials.",
    full: "Personalized nutrition plans, balanced diets by species and life‑stage, plus curated essentials: beds, toys, hygiene, and enrichment accessories."
  },
  "Emergency Care": {
    image: emergencyImg,
    description: "24/7 emergency medical support.",
    full: "Rapid triage and stabilization for accidents, toxicities, and acute illness. On‑call vet support and referral coordination for advanced care."
  },
  Vaccination: {
    image: vaccinationImg,
    description: "Core and optional vaccines.",
    full: "Age‑ and species‑based vaccination plans with booster reminders. We follow reputable guidelines to reduce disease risk and maintain community health."
  },
  "Pet Adoption": {
    image: adoptionImg,
    description: "Find and adopt a friend.",
    full: "Ethical adoption guidance, compatibility matching, and post‑adoption support including training and nutrition onboarding."
  },
  "Nutrition Plan": {
    image: foodImg,
    description: "Species‑wise diet and supplements.",
    full: "Vet‑approved diet plans for weight management, allergies, senior needs, and performance. Includes portion charts and transition tips."
  },
  "Senior Health Check": {
    image: vetImg,
    description: "Preventive care for seniors.",
    full: "Senior‑stage screening: mobility, cognition, cardiac, dental, vision, and organ function. Tailored care plans to improve comfort and longevity."
  }
};

const petTypeToServices = {
  Dog: ["Veterinary","Pet Training","Pet Grooming","Dog Walking","Pet Sitting","Pet Boarding","Vaccination","Emergency Care","Pet Food & Supplies","Nutrition Plan","Senior Health Check"],
  Cat: ["Veterinary","Pet Grooming","Pet Sitting","Vaccination","Emergency Care","Pet Food & Supplies","Pet Boarding","Pet Training","Nutrition Plan","Senior Health Check"],
  Rabbit: ["Veterinary","Pet Grooming","Pet Sitting","Vaccination","Emergency Care","Pet Food & Supplies","Pet Boarding","Pet Training","Dog Walking","Pet Adoption"],
  Parrot: ["Veterinary","Pet Sitting","Vaccination","Emergency Care","Pet Food & Supplies","Pet Boarding","Pet Training","Pet Grooming","Dog Walking","Pet Adoption"],
  Fish: ["Veterinary","Pet Sitting","Emergency Care","Pet Food & Supplies","Pet Boarding","Pet Training","Pet Grooming","Dog Walking","Vaccination","Pet Adoption"],
  Horse: ["Veterinary","Pet Training","Pet Boarding","Vaccination","Emergency Care","Pet Food & Supplies","Pet Sitting","Pet Grooming","Dog Walking","Pet Adoption"],
  Goat: ["Veterinary","Pet Sitting","Vaccination","Emergency Care","Pet Food & Supplies","Pet Boarding","Pet Grooming","Dog Walking","Pet Training","Pet Adoption"],
  Cow: ["Veterinary","Vaccination","Emergency Care","Pet Food & Supplies","Pet Sitting","Pet Boarding","Pet Grooming","Dog Walking","Pet Training","Pet Adoption"],
  Duck: ["Veterinary","Vaccination","Emergency Care","Pet Food & Supplies","Pet Sitting","Pet Boarding","Pet Grooming","Dog Walking","Pet Training","Pet Adoption"],
  Hen: ["Veterinary","Vaccination","Emergency Care","Pet Food & Supplies","Pet Sitting","Pet Boarding","Pet Grooming","Dog Walking","Pet Training","Pet Adoption"],
  Pig: ["Veterinary","Vaccination","Emergency Care","Pet Food & Supplies","Pet Sitting","Pet Boarding","Pet Grooming","Dog Walking","Pet Training","Pet Adoption"],
  Hamster: ["Veterinary","Pet Sitting","Emergency Care","Pet Food & Supplies","Pet Boarding","Pet Grooming","Dog Walking","Pet Training","Vaccination","Pet Adoption"],
  Pigeon: ["Veterinary","Vaccination","Emergency Care","Pet Food & Supplies","Pet Sitting","Pet Boarding","Pet Grooming","Dog Walking","Pet Training","Pet Adoption"],
  "Guinea Pig": ["Veterinary","Pet Sitting","Emergency Care","Pet Food & Supplies","Pet Boarding","Pet Grooming","Dog Walking","Pet Training","Vaccination","Pet Adoption"],
  Tortoise: ["Veterinary","Emergency Care","Pet Food & Supplies","Pet Sitting","Pet Boarding","Pet Grooming","Dog Walking","Pet Training","Vaccination","Pet Adoption"],
  Other: ["Veterinary","Pet Sitting","Emergency Care","Pet Food & Supplies","Pet Boarding","Pet Grooming","Dog Walking","Pet Training","Vaccination","Pet Adoption"],
};

const demoVideos = {
  // From American Veterinary Medical Association & reliable pet channels
  "Veterinary": "https://www.youtube.com/embed/AvCvrwl4N5E?rel=0&modestbranding=1&playsinline=1",
  "Pet Training": "https://www.youtube.com/embed/BV36RjcaNrM?rel=0&modestbranding=1&playsinline=1", // CHANGED
  "Pet Grooming": "https://www.youtube.com/embed/AgEudAL7l30?rel=0&modestbranding=1&playsinline=1",
  "Pet Boarding": "https://www.youtube.com/embed/9YoJdy4AI6o?rel=0&modestbranding=1&playsinline=1", // CHANGED
  "Dog Walking": "https://www.youtube.com/embed/kwrW1AP5iWQ?rel=0&modestbranding=1&playsinline=1", // CHANGED
  "Pet Sitting": "https://www.youtube.com/embed/ksjXwGe2V4s?rel=0&modestbranding=1&playsinline=1", // CHANGED
  "Pet Food & Supplies": "https://www.youtube.com/embed/f6vsg183Xa0?rel=0&modestbranding=1&playsinline=1", // CHANGED
  "Emergency Care": "https://www.youtube.com/embed/t9AFy67ZMlU?rel=0&modestbranding=1&playsinline=1", // CHANGED
  // CHANGED: autoplay this video when Vaccination card opens
  "Vaccination": "https://www.youtube.com/embed/aj9O3tkILew?autoplay=1&mute=1&rel=0&modestbranding=1&playsinline=1",
  "Pet Adoption": "https://www.youtube.com/embed/HWmyewSymCs?rel=0&modestbranding=1&playsinline=1"
};
const deriveBaseKey = (title = "") => {
  const lower = title.toLowerCase();
  if (lower.includes("groom")) return "Pet Grooming";
  if (lower.includes("train") || lower.includes("behavior")) return "Pet Training";
  if (lower.includes("walk")) return "Dog Walking";
  if (lower.includes("board")) return "Pet Boarding";
  if (lower.includes("sit")) return "Pet Sitting";
  if (lower.includes("food") || lower.includes("nutrition") || lower.includes("diet")) return "Pet Food & Supplies";
  if (lower.includes("emerg")) return "Emergency Care";
  if (lower.includes("vaccin") || lower.includes("deworm")) return "Vaccination";
  if (lower.includes("adopt")) return "Pet Adoption";
  if (lower.includes("vet") || lower.includes("health") || lower.includes("check")) return "Veterinary";
  return null;
};
const serviceCardStyle = {
  background: "var(--white)",
  borderRadius: "var(--radius-xl)",
  overflow: "hidden",
  boxShadow: "var(--shadow-md)",
  border: "1px solid var(--gray-200)",
  transition: "all var(--transition-normal)"
};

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

// NEW: exact service names per pet (from prompt)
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

// NEW: build pet+name specific short and full descriptions + placeholder image
function buildDynamicDetails(petType, name) {
  const key = name.toLowerCase();
  const partA =
    key.includes("vaccin") || key.includes("deworm")
      ? `Safe, age-appropriate ${name.toLowerCase()} for your ${petType}.`
      : key.includes("groom") || key.includes("bath")
      ? `Gentle ${name.toLowerCase()} with coat care and stress-free handling for ${petType}.`
      : key.includes("nail") || key.includes("hoof") || key.includes("beak") || key.includes("teeth")
      ? `Hygienic ${name.toLowerCase()} to prevent injuries and ensure comfort.`
      : key.includes("clean") || key.includes("sanitize")
      ? `Thorough ${name.toLowerCase()} to keep your ${petType}'s habitat fresh and healthy.`
      : key.includes("diet") || key.includes("nutrition") || key.includes("feeding")
      ? `Personalized ${name.toLowerCase()} tailored to species, age and activity.`
      : key.includes("health") || key.includes("check")
      ? `Comprehensive ${name.toLowerCase()} with vitals, history, and preventive advice.`
      : key.includes("training") || key.includes("behavior") || key.includes("riding")
      ? `Positive ${name.toLowerCase()} focused on confidence and good habits.`
      : key.includes("massage") || key.includes("relax")
      ? `Relaxing ${name.toLowerCase()} to ease muscle tension and stress.`
      : key.includes("on-call") || key.includes("emergency")
      ? `Rapid response ${name.toLowerCase()} for urgent needs.`
      : `Professional ${name.toLowerCase()} designed for ${petType}.`;
  const partB =
    key.includes("clean") || key.includes("sanitize")
      ? "Includes safe products, proper drying/ventilation, and post-care tips."
      : key.includes("nutrition") || key.includes("diet")
      ? "Get portion charts, safe treats list, and transition guidance."
      : key.includes("training") || key.includes("behavior")
      ? "Short, engaging sessions with easy at‑home practice plans."
      : key.includes("vaccin") || key.includes("deworm")
      ? "We follow trusted guidelines and provide booster reminders."
      : "Handled by experienced staff with pet‑safe methods and guidance.";
  const desc = `${partA} ${partB}`;
  const full = `${desc} Book a time that suits you and get simple follow‑up instructions.`;
  const image = `https://placehold.co/600x380/fff3e0/0b3c5d?text=${encodeURIComponent(petType)}%20-%20${encodeURIComponent(name)}`;
  return { desc, full, image };
}

const Services = () => {
  const [open, setOpen] = React.useState(false);
  const [selected, setSelected] = React.useState(null);
  const [booking, setBooking] = React.useState({ petId: "", date: "" });
  const [details, setDetails] = React.useState({});
  const [pets, setPets] = React.useState([]);
  const [user, setUser] = React.useState(null);
  const [vaccinations, setVaccinations] = React.useState([]);
  const [toastMsg, setToastMsg] = React.useState("");
  const [showToast, setShowToast] = React.useState(false);
  const [activePetId, setActivePetId] = React.useState("");
  const [services, setServices] = useState([]);
  const [petTypes, setPetTypes] = useState([]);
  const apiBase = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) || process.env.REACT_APP_API_URL || "http://localhost:5000";
  const navigate = useNavigate();

  React.useEffect(() => {
    try {
      const uRaw = localStorage.getItem("user");
      const u = uRaw ? JSON.parse(uRaw) : null;
      setUser(u || null);
      // prefer per-user pets
      const pRaw = u?.id
        ? (localStorage.getItem(`pets:${u.id}`) || localStorage.getItem("pets"))
        : localStorage.getItem("pets");
      const parsed = pRaw ? JSON.parse(pRaw) : [];
      setPets(parsed);
      if (parsed.length) setActivePetId(parsed[0]._id || parsed[0].id || "");
    } catch {}
  }, []);

  // NEW: load services from API
  useEffect(() => {
    axios.get(`${apiBase}/api/services`)
      .then((res) => {
        setServices(res.data || []);
      })
      .catch((err) => {
        console.error("Failed to load services", err);
        setServices([]);
      });
  }, [apiBase]);

  // NEW: derive pet types from logged-in user's pets
  useEffect(() => {
    try {
      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
      const petsBlob =
        (storedUser?.id && localStorage.getItem(`pets:${storedUser.id}`)) ||
        localStorage.getItem("pets");
      const parsed = petsBlob ? JSON.parse(petsBlob) : [];
      const types = Array.from(
        new Set(
          (Array.isArray(parsed) ? parsed : [])
            .map((p) => p.petType)
            .filter(Boolean)
        )
      );
      setPetTypes(types);
    } catch {
      setPetTypes([]);
    }
  }, []);

  const activePet = React.useMemo(
    () => pets.find(p => (p._id || p.id) === activePetId) || (pets.length ? pets[0] : null),
    [pets, activePetId]
  );
  const activePetType = activePet?.petType || 'Other';
  const dynamicServices = useMemo(() => {
    const source =
      (SERVICE_NAMES[activePetType] && SERVICE_NAMES[activePetType].length
        ? SERVICE_NAMES[activePetType]
        : (petTypeToServices[activePetType] || petTypeToServices.Other)) || [];
    return source.slice(0, 6).map((name, idx) => {
      const baseCard = baseCards[name];
      if (baseCard) {
        return {
          id: `pet-${activePetType}-${idx}`,
          title: name,
          description: baseCard.description,
          full: baseCard.full,
          image: baseCard.image,
          base: name
        };
      }
      const generated = buildDynamicDetails(activePetType, name);
      return {
        id: `pet-${activePetType}-${idx}`,
        title: name,
        description: generated.desc,
        full: generated.full,
        image: generated.image,
        base: deriveBaseKey(name)
      };
    });
  }, [activePetType]);
  const visibleServices = useMemo(() => {
    if (!petTypes.length) return services;
    return services.filter(
      (svc) => svc.petType === "All" || petTypes.includes(svc.petType)
    );
  }, [services, petTypes]);
  const remoteCards = useMemo(
    () =>
      (visibleServices || []).map((svc, idx) => ({
        ...svc,
        id: svc._id || `admin-${idx}`,
        base: svc.base || deriveBaseKey(svc.title || ""),
        full: svc.full || svc.description || "",
        image: svc.image || baseCards[svc.title]?.image || groomingImg
      })),
    [visibleServices]
  );
  const renderServices = useMemo(() => [...dynamicServices, ...remoteCards], [dynamicServices, remoteCards]);

  const handleOpen = (service) => {
    if (service.title === "Pet Adoption") return;
    setSelected(service);
    setOpen(true);
    setDetails({});
    // default booking pet to active selected pet
    setBooking((b) => ({ ...b, petId: activePetId || b.petId }));
    if (service.title === "Vaccination" && user) {
      axios
        .get(`${apiBase}/api/pets/vaccinations/${user.id}`)
        .then((res) => setVaccinations(res.data || []))
        .catch(() => setVaccinations([]));
    }
  };

  const toSlug = (title) =>
    title
      .toLowerCase()
      .replace(/&/g, 'and')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

  const handleBook = async (e) => {
    e.preventDefault();
    if (!user) {
      alert("Please login to book a service");
      return;
    }
    if (!booking.petId || !booking.date) {
      alert("Please select pet and date");
      return;
    }
    try {
      await axios.post(`${apiBase}/api/bookings`, {
        userId: user.id,
        petId: booking.petId,
        serviceType: selected?.title,
        bookingDate: booking.date,
        details,
      });

      // Persist vaccination details when booking Vaccination
      if (selected?.title === "Vaccination") {
        const pet = pets.find(p => p._id === booking.petId);
        const years = inferAgeYears(pet);
        const period = years < 1 ? 3 : 6;
        const lastDate = booking.date ? new Date(booking.date) : new Date();
        const nextDate = addMonths(lastDate, period);
        
        await axios.post(`${apiBase}/api/pets/vaccinations`, {
          userId: user.id,
          petId: booking.petId,
          petName: pet?.petName,
          lastVaccineName: details.vaccineName || "",
          lastVaccinationDate: lastDate,
          nextVaccinationDate: nextDate
        }).catch(() => { /* ignore optional failure */ });

        // Refresh local view
        axios
          .get(`${apiBase}/api/pets/vaccinations/${user.id}`)
          .then((res) => setVaccinations(res.data || []))
          .catch(() => {});

        // Pop toast with next due date
        setToastMsg(`Next vaccination due for ${pet?.petName || "your pet"} on ${nextDate.toLocaleDateString()}`);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 6000);
      }

      alert("Booking created successfully");
      setBooking({ petId: "", date: "" });
      setOpen(false);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create booking");
    }
  };

  const learnMore = (slug) => navigate(`/service/points/${slug}`);

  // Helper: get next vaccination due date for a pet object
  const getVaccinationDue = (pet, lastVaccinationDate) => {
    const years = inferAgeYears(pet);
    const period = years < 1 ? 3 : 6;
    const base = lastVaccinationDate ? new Date(lastVaccinationDate) : new Date();
    return addMonths(base, period);
  };

  return (
    <div style={styles.container}>
      {/* Background Pattern */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: `
          radial-gradient(circle at 20% 20%, rgba(0, 51, 102, 0.03) 0%, transparent 50%),
          radial-gradient(circle at 80% 80%, rgba(212, 175, 55, 0.03) 0%, transparent 50%)
        `,
        pointerEvents: 'none'
      }} />
      
      <div style={{ position: 'relative', zIndex: 1 }}>
        <h2 style={styles.heading}>
          Our Pet Services
          <div style={styles.headingAccent}></div>
        </h2>

        {/* NEW: Your Pets selector chips */}
        {pets && pets.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 16 }}>
            {pets.map((p) => {
              const id = p._id || p.id;
              const active = id === activePetId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setActivePetId(id);
                    setBooking((b) => ({ ...b, petId: id })); // keep booking in sync
                  }}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 999,
                    border: `2px solid ${active ? '#0b3c5d' : '#e5e7eb'}`,
                    background: active ? '#e6f3ff' : '#fff',
                    color: '#0b3c5d',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                  title={`${p.petName} (${p.petType || 'Pet'})`}
                >
                  {p.petName} {p.petType ? `(${p.petType})` : ''}
                </button>
              );
            })}
          </div>
        )}

        <div
          className="service-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "28px",
            alignItems: "stretch",
            justifyItems: "stretch"
          }}
        >
          {renderServices.map((service, index) => (
            <article
              key={service.id || index}
              className="admin-service-tile"
              style={{
                ...serviceCardStyle,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                height: "100%"
              }}
            >
              <div style={{ flexGrow: 1 }}>
                <img src={service.image} alt={service.title} style={styles.image} />
                <h3 style={styles.title}>{service.title}</h3>
                <p
                  className="admin-service-desc"
                  style={{ flexGrow: 1, marginBottom: "16px" }}
                >
                  {service.description}
                </p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button
                  style={styles.button}
                  onClick={() => handleOpen(service)}
                  onMouseEnter={(e) => { /* ...existing hover... */ }}
                  onMouseLeave={(e) => { /* ...existing hover... */ }}
                >
                  Learn
                </button>
                <Link to={`/booking/${toSlug(service.title)}`} style={{ textDecoration: 'none' }}>
                  <button
                    style={styles.button}
                    onMouseEnter={(e) => { /* ...existing hover... */ }}
                    onMouseLeave={(e) => { /* ...existing hover... */ }}
                  >
                    Book
                  </button>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Professional Modal */}
      {open && selected && (
        <div style={{
          position: 'fixed', 
          top: 0, 
          left: 0, 
          right: 0, 
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.6)', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          zIndex: 1000,
          padding: 'var(--spacing-xl)', 
          overflowY: 'auto',
          backdropFilter: 'blur(8px)'
        }}>
          <div style={{
            width: 'min(800px, 100%)', 
            background: 'var(--white)', 
            borderRadius: 'var(--radius-2xl)', 
            boxShadow: 'var(--shadow-xl)', 
            padding: 'var(--spacing-3xl)',
            maxHeight: '90vh', 
            overflowY: 'auto',
            border: '1px solid var(--gray-200)',
            position: 'relative'
          }}>
            {/* Modal Header */}
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              marginBottom: 'var(--spacing-xl)',
              paddingBottom: 'var(--spacing-lg)',
              borderBottom: '1px solid var(--gray-200)'
            }}>
              <h3 style={{ 
                fontFamily: 'var(--font-heading)',
                color: 'var(--primary-navy)', 
                fontSize: '1.75rem',
                fontWeight: '700',
                margin: 0
              }}>
                {selected.title}
              </h3>
              <button 
                onClick={() => setOpen(false)} 
                style={{ 
                  border: 'none', 
                  background: 'transparent', 
                  fontSize: '24px', 
                  cursor: 'pointer',
                  color: 'var(--gray-500)',
                  padding: 'var(--spacing-sm)',
                  borderRadius: 'var(--radius-md)',
                  transition: 'all var(--transition-fast)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'var(--gray-100)';
                  e.target.style.color = 'var(--gray-700)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'transparent';
                  e.target.style.color = 'var(--gray-500)';
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            
            <p style={{ 
              color: 'var(--gray-600)', 
              marginBottom: 'var(--spacing-xl)',
              fontSize: '1.1rem',
              lineHeight: '1.6'
            }}>
              {selected.description}
            </p>

            {/* Video */}
            {demoVideos[selected.base || selected.title] && (
              <div style={{ maxWidth: 560, margin: '0 auto 12px', position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', borderRadius: 10 }}>
                <iframe
                  key={selected.base || selected.title} // force remount
                  src={demoVideos[selected.base || selected.title]}
                  title={`${selected.base || selected.title} demo`}
                  style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none', borderRadius: 10 }}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}

            {/* Service Explanation */}
            <div style={{
              background: 'rgba(168, 213, 186, 0.1)',
              border: '1px solid #A8D5BA',
              borderRadius: 10,
              padding: 12,
              marginBottom: 12,
              color: '#1f2937'
            }}>
              <strong>About this service:</strong>
              <p style={{ margin: '8px 0', color: '#666' }}>{selected.full || selected.description}</p>
            </div>

            {/* Booking Form (service-specific) */}
            <form onSubmit={handleBook} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
              {/* Common fields */}
              <select
                value={booking.petId}
                onChange={(e) => setBooking({ ...booking, petId: e.target.value })}
                required
                style={{ padding: 12, borderRadius: 10, border: '1px solid #ccc' }}
              >
                <option value="">Select Pet</option>
                {pets.map((p, i) => (
                  <option key={i} value={p._id}>{p.petName} ({p.petType})</option>
                ))}
              </select>
              <input
                type="date"
                value={booking.date}
                onChange={(e) => setBooking({ ...booking, date: e.target.value })}
                required
                min={new Date().toISOString().split('T')[0]}
                style={{ padding: 12, borderRadius: 10, border: '1px solid #ccc' }}
              />

              {/* Vaccination specific fields */}
              {selected.title === 'Vaccination' && (
                <>
                  <input
                    type="text"
                    placeholder="Vaccine name (e.g., Rabies)"
                    value={details.vaccineName || ''}
                    onChange={(e) => setDetails({ ...details, vaccineName: e.target.value })}
                    style={{ padding: 12, borderRadius: 10, border: '1px solid #ccc' }}
                  />
                  <input
                    type="number"
                    placeholder="Pet Age (years)"
                    min="0"
                    value={details.petAge || ''}
                    onChange={(e) => setDetails({ ...details, petAge: e.target.value })}
                    style={{ padding: 12, borderRadius: 10, border: '1px solid #ccc' }}
                  />
                  {/* HINT: computed due date for selected pet */}
                  {(() => {
                    if (!booking.petId) return null;
                    const pet = pets.find((p) => p._id === booking.petId);
                    if (!pet) return null;
                    const due = getVaccinationDue(pet);
                    return (
                      <div style={{ gridColumn: '1 / -1', background: '#fff7ed', border: '1px solid #fde68a', color: '#92400e', padding: 10, borderRadius: 8 }}>
                        Next vaccination due for {pet.petName}: {due.toLocaleDateString()} ({inferAgeYears(pet) < 1 ? 'every 3 months' : 'every 6 months'})
                      </div>
                    );
                  })()}
                </>
              )}

              {/* Grooming specific fields */}
              {selected.title === 'Pet Grooming' && (
                <>
                  <select
                    value={details.groomType || ''}
                    onChange={(e) => setDetails({ ...details, groomType: e.target.value })}
                    style={{ padding: 12, borderRadius: 10, border: '1px solid #ccc' }}
                  >
                    <option value="">Select Grooming Type</option>
                    <option value="Bath">Bath</option>
                    <option value="Haircut">Haircut</option>
                    <option value="Nail Trim">Nail Trim</option>
                    <option value="Full Grooming">Full Grooming</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Notes / Preferences"
                    value={details.notes || ''}
                    onChange={(e) => setDetails({ ...details, notes: e.target.value })}
                    style={{ padding: 12, borderRadius: 10, border: '1px solid #ccc' }}
                  />
                </>
              )}

              {/* Boarding specific fields */}
              {selected.title === 'Pet Boarding' && (
                <>
                  <input
                    type="date"
                    placeholder="Pickup Date"
                    value={details.pickUpDate || ''}
                    onChange={(e) => setDetails({ ...details, pickUpDate: e.target.value })}
                    min={booking.date || new Date().toISOString().split('T')[0]}
                    style={{ padding: 12, borderRadius: 10, border: '1px solid #ccc' }}
                  />
                  <input
                    type="text"
                    placeholder="Food Preference"
                    value={details.foodPreference || ''}
                    onChange={(e) => setDetails({ ...details, foodPreference: e.target.value })}
                    style={{ padding: 12, borderRadius: 10, border: '1px solid #ccc' }}
                  />
                </>
              )}

              {/* Dog Walking specific fields */}
              {selected.title === 'Dog Walking' && (
                <>
                  <input
                    type="time"
                    placeholder="Time"
                    value={details.time || ''}
                    onChange={(e) => setDetails({ ...details, time: e.target.value })}
                    style={{ padding: 12, borderRadius: 10, border: '1px solid #ccc' }}
                  />
                  <input
                    type="text"
                    placeholder="Location / Park"
                    value={details.place || ''}
                    onChange={(e) => setDetails({ ...details, place: e.target.value })}
                    style={{ padding: 12, borderRadius: 10, border: '1px solid #ccc' }}
                  />
                </>
              )}

              <button type="submit" className="btn" style={{ width: '100%' }}>Book Now</button>
            </form>

            {/* Vaccination records view */}
            {selected.title === 'Vaccination' && user && (
              <div style={{ marginTop: 16 }}>
                <h4 style={{ color: '#1f2937', marginBottom: 8 }}>Your Pets Vaccination Records</h4>
                {vaccinations.length === 0 ? (
                  <p style={{ color: '#666' }}>No vaccination records yet.</p>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 12 }}>
                    {vaccinations.map((v, idx) => {
                      const pet = pets.find(p => p._id === v.petId || p.petName === v.petName);
                      const nextDue = v.nextVaccinationDate ? new Date(v.nextVaccinationDate) : getVaccinationDue(pet, v.lastVaccinationDate);
                      const today = new Date();
                      const soon = (nextDue - today) / (1000*60*60*24) <= 7;
                      const overdue = nextDue < today;
                      return (
                        <div key={idx} style={{
                          background: 'rgba(168, 213, 186, 0.1)',
                          border: '1px solid #A8D5BA', borderRadius: 10, padding: 12
                        }}>
                          <strong style={{ color: '#1f2937' }}>{v.petName}</strong>
                          <p style={{ margin: '6px 0', color: '#666' }}>
                            Last: {v.lastVaccinationDate ? new Date(v.lastVaccinationDate).toLocaleDateString() : '—'}
                            {v.lastVaccineName ? ` (${v.lastVaccineName})` : ''}
                          </p>
                          <p style={{ margin: '6px 0', color: overdue ? '#f44336' : soon ? '#ff9800' : '#666' }}>
                            Next: {nextDue.toLocaleDateString()}
                            {v.nextVaccineName ? ` (${v.nextVaccineName})` : ''}
                            {overdue ? ' — Overdue!' : soon ? ' — Due soon' : ''}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Lightweight toast on this page (reuses global CSS) */}
      {showToast && (
        <div className="notif-toast">
          {toastMsg}
          <button className="notif-toast-close" onClick={() => setShowToast(false)}>Close</button>
        </div>
      )}
    </div>
  );
};

// ✅ Professional Inline Styles
const styles = {
  container: {
    padding: "var(--spacing-3xl) var(--spacing-xl)",
    background: "linear-gradient(135deg, var(--gray-50) 0%, var(--white) 100%)",
    minHeight: "100vh",
    textAlign: "center",
    position: "relative"
  },
  heading: {
    fontFamily: "var(--font-heading)",
    fontSize: "3rem",
    marginBottom: "var(--spacing-3xl)",
    color: "var(--primary-navy)",
    fontWeight: "700",
    position: "relative",
    display: "inline-block"
  },
  headingAccent: {
    position: "absolute",
    bottom: "-10px",
    left: "50%",
    transform: "translateX(-50%)",
    width: "100px",
    height: "4px",
    background: "linear-gradient(90deg, var(--primary-navy), var(--accent-gold))",
    borderRadius: "2px"
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "var(--spacing-2xl)",
    justifyContent: "center",
    alignItems: "stretch",
    maxWidth: "1400px",
    margin: "0 auto"
  },
  cardLink: {
    textDecoration: "none",
    color: "inherit",
    display: "block"
  },
  card: {
    background: "var(--white)",
    borderRadius: "var(--radius-xl)",
    overflow: "hidden",
    boxShadow: "var(--shadow-md)",
    transition: "all var(--transition-normal)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    border: "1px solid var(--gray-200)",
    position: "relative",
    cursor: "pointer"
  },
  cardHover: {
    transform: "translateY(-8px)",
    boxShadow: "var(--shadow-xl)",
    borderColor: "var(--accent-gold)"
  },
  image: {
    width: "100%",
    height: "220px",
    objectFit: "cover",
    transition: "transform var(--transition-slow)"
  },
  imageHover: {
    transform: "scale(1.05)"
  },
  content: {
    padding: "var(--spacing-xl)"
  },
  title: {
    fontFamily: "var(--font-heading)",
    fontSize: "1.5rem",
    marginBottom: "var(--spacing-sm)",
    color: "var(--primary-navy)",
    fontWeight: "600"
  },
  description: {
    fontSize: "1rem",
    color: "var(--gray-600)",
    lineHeight: "1.6",
    marginBottom: "var(--spacing-lg)"
  },
  button: {
    background: "linear-gradient(135deg, var(--accent-gold) 0%, var(--accent-gold-light) 100%)",
    color: "var(--white)",
    padding: "var(--spacing-sm) var(--spacing-lg)",
    borderRadius: "var(--radius-lg)",
    textDecoration: "none",
    fontSize: "0.95rem",
    fontWeight: "600",
    transition: "all var(--transition-fast)",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "var(--spacing-xs)",
    border: "none",
    cursor: "pointer",
    width: "100%"
  },
  buttonHover: {
    transform: "translateY(-2px)",
    boxShadow: "var(--shadow-md)",
    background: "linear-gradient(135deg, var(--accent-gold-dark) 0%, var(--accent-gold) 100%)"
  }
};

// ✅ Export
export default Services;
