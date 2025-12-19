import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const PASSWORD_RULE = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

function Signup() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    mobile: "",
    petName: "",
    petType: "",
    breed: "",
    age: "",
    gender: "",
  });

  const [showPetForm, setShowPetForm] = useState(true);
  const [adminMode, setAdminMode] = useState(false);
  const [adminCode, setAdminCode] = useState("");
  const [isTrainer, setIsTrainer] = useState(false);
  const [licenseId, setLicenseId] = useState("");
  const [instituteName, setInstituteName] = useState("");
  const [spec, setSpec] = useState("");
  const [specialization, setSpecialization] = useState([]);
  const [passwordError, setPasswordError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const apiBase = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) || process.env.REACT_APP_API_URL || "http://localhost:5000";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (name === "password") {
      setPasswordError(
        PASSWORD_RULE.test(value)
          ? ""
          : "Use at least 8 characters, 1 uppercase letter, 1 number, and 1 special symbol."
      );
    }
  };

  const addSpec = () => {
    const v = spec.trim();
    if (!v) return;
    setSpecialization((arr) => Array.from(new Set([...(arr || []), v])));
    setSpec("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!PASSWORD_RULE.test(formData.password)) {
      setPasswordError("Use at least 8 characters, 1 uppercase letter, 1 number, and 1 special symbol.");
      return;
    }
    setIsLoading(true);
    
    try {
      // 1) Create auth user with role
      const payload = { ...formData, role: isTrainer ? "trainer" : "user" };
      const res = await axios.post(`${apiBase}/api/auth/signup`, payload);
      const created = res.data?.user || res.data || {};
      const userId = created.id || created._id;

      // 2) If trainer, upsert trainer details
      if (isTrainer && userId) {
        await axios.post(`${apiBase}/api/trainers/details`, {
          userId,
          displayName: formData.fullName,
          licenseId,
          instituteName,
          specialization
        }).catch(() => {});
      }
      
      setFormData({ 
        fullName: "", 
        email: "", 
        password: "", 
        mobile: "",
        petName: "",
        petType: "",
        breed: "",
        age: "",
        gender: ""
      });
      setAdminMode(false);
      setAdminCode("");

      if (res.data.message.toLowerCase().includes("success")) {
        const isAdmin = res.data?.user?.role === 'admin' || adminMode;
        setTimeout(() => {
          navigate("/login", { state: isAdmin ? { msg: "Admin account created. Please login." } : undefined });
        }, 1200);
      }
    } catch (err) {
      // Removed page-level error notification
      // Optionally: console.error(err.response?.data?.message || "Signup failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, var(--gray-50) 0%, var(--white) 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 'var(--spacing-xl)',
      position: 'relative'
    }}>
      {/* Background Pattern */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: `
          radial-gradient(circle at 25% 25%, rgba(0, 51, 102, 0.05) 0%, transparent 50%),
          radial-gradient(circle at 75% 75%, rgba(212, 175, 55, 0.05) 0%, transparent 50%)
        `,
        pointerEvents: 'none'
      }} />
      
      <section
        className="signup"
        style={{
          maxWidth: "600px",
          width: "100%",
          padding: "var(--spacing-3xl)",
          background: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(20px)",
          borderRadius: "var(--radius-2xl)",
          boxShadow: "var(--shadow-xl)",
          border: "1px solid rgba(255, 255, 255, 0.2)",
          position: "relative",
          zIndex: 1
        }}
      >
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "var(--spacing-2xl)" }}>
          <div style={{
            width: "80px",
            height: "80px",
            background: "linear-gradient(135deg, var(--primary-navy) 0%, var(--accent-gold) 100%)",
            borderRadius: "50%",
            margin: "0 auto var(--spacing-lg)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "var(--shadow-lg)"
          }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          </div>
          <h2 style={{
            fontFamily: "var(--font-heading)",
            fontSize: "2rem",
            fontWeight: "700",
            color: "var(--primary-navy)",
            margin: "0 0 var(--spacing-sm) 0"
          }}>
            Create Your Account
          </h2>
          <p style={{
            color: "var(--gray-600)",
            margin: "0",
            fontSize: "1rem"
          }}>
            Join PetCare and give your pets the care they deserve
          </p>
        </div>

        <form
          style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-lg)" }}
          onSubmit={handleSubmit}
        >
        {/* Admin toggle */}
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <label style={{ display:'flex', alignItems:'center', gap:8, color:'var(--gray-700)' }}>
            <input type="checkbox" checked={adminMode} onChange={(e)=>setAdminMode(e.target.checked)} />
            Register as Admin
          </label>
          {adminMode && (
            <input
              type="password"
              placeholder="Enter Admin Code"
              value={adminCode}
              onChange={(e)=>setAdminCode(e.target.value)}
              style={{ padding: 10, borderRadius: 8, border: '1px solid #d1d5db' }}
              required
            />
          )}
        </div>
        {/* User Details */}
        <div style={{ marginBottom: "var(--spacing-xl)" }}>
          <h3 style={{ 
            fontFamily: "var(--font-heading)",
            color: "var(--primary-navy)", 
            marginBottom: "var(--spacing-lg)", 
            fontSize: "1.25rem",
            fontWeight: "600",
            display: "flex",
            alignItems: "center",
            gap: "var(--spacing-sm)"
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
            Personal Information
          </h3>
          
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--spacing-md)", marginBottom: "var(--spacing-md)" }}>
            <div>
              <label style={{
                display: "block",
                marginBottom: "var(--spacing-sm)",
                color: "var(--gray-700)",
                fontWeight: "600",
                fontSize: "0.875rem"
              }}>
                Full Name
              </label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
                style={{
                  width: "100%",
                  padding: "var(--spacing-lg)",
                  borderRadius: "var(--radius-lg)",
                  border: "2px solid var(--gray-300)",
                  outline: "none",
                  fontSize: "1rem",
                  fontFamily: "var(--font-body)",
                  transition: "all var(--transition-fast)",
                  background: "var(--white)"
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "var(--primary-navy)";
                  e.target.style.boxShadow = "0 0 0 3px rgba(0, 51, 102, 0.1)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "var(--gray-300)";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>
            
            <div>
              <label style={{
                display: "block",
                marginBottom: "var(--spacing-sm)",
                color: "var(--gray-700)",
                fontWeight: "600",
                fontSize: "0.875rem"
              }}>
                Mobile Number
              </label>
              <input
                type="tel"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                placeholder="Enter your mobile number"
                required
                style={{
                  width: "100%",
                  padding: "var(--spacing-lg)",
                  borderRadius: "var(--radius-lg)",
                  border: "2px solid var(--gray-300)",
                  outline: "none",
                  fontSize: "1rem",
                  fontFamily: "var(--font-body)",
                  transition: "all var(--transition-fast)",
                  background: "var(--white)"
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "var(--primary-navy)";
                  e.target.style.boxShadow = "0 0 0 3px rgba(0, 51, 102, 0.1)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "var(--gray-300)";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>
          </div>
          
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--spacing-md)" }}>
            <div>
              <label style={{
                display: "block",
                marginBottom: "var(--spacing-sm)",
                color: "var(--gray-700)",
                fontWeight: "600",
                fontSize: "0.875rem"
              }}>
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
                style={{
                  width: "100%",
                  padding: "var(--spacing-lg)",
                  borderRadius: "var(--radius-lg)",
                  border: "2px solid var(--gray-300)",
                  outline: "none",
                  fontSize: "1rem",
                  fontFamily: "var(--font-body)",
                  transition: "all var(--transition-fast)",
                  background: "var(--white)"
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "var(--primary-navy)";
                  e.target.style.boxShadow = "0 0 0 3px rgba(0, 51, 102, 0.1)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "var(--gray-300)";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>
            
            <div>
              <label style={{
                display: "block",
                marginBottom: "var(--spacing-sm)",
                color: "var(--gray-700)",
                fontWeight: "600",
                fontSize: "0.875rem"
              }}>
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a password"
                required
                style={{
                  width: "100%",
                  padding: "var(--spacing-lg)",
                  borderRadius: "var(--radius-lg)",
                  border: "2px solid var(--gray-300)",
                  outline: "none",
                  fontSize: "1rem",
                  fontFamily: "var(--font-body)",
                  transition: "all var(--transition-fast)",
                  background: "var(--white)"
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "var(--primary-navy)";
                  e.target.style.boxShadow = "0 0 0 3px rgba(0, 51, 102, 0.1)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "var(--gray-300)";
                  e.target.style.boxShadow = "none";
                }}
              />
              {passwordError && (
                <p style={{ color: "#b91c1c", fontSize: "0.8rem", marginTop: "6px" }} aria-live="assertive">
                  {passwordError}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Pet Details (Required) */}
        <div style={{ marginBottom: "var(--spacing-xl)" }}>
          <div style={{ 
            display: "flex", 
            alignItems: "center", 
            gap: "var(--spacing-md)", 
            marginBottom: "var(--spacing-lg)",
            padding: "var(--spacing-lg)",
            background: "var(--gray-50)",
            borderRadius: "var(--radius-lg)",
            border: "2px solid var(--gray-200)"
          }}>
            <label style={{ 
              fontFamily: "var(--font-heading)",
              color: "var(--primary-navy)", 
              fontSize: "1.1rem",
              fontWeight: "600",
              display: "flex",
              alignItems: "center",
              gap: "var(--spacing-sm)"
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.29 1.51 4.04 3 5.5l7 7Z"></path>
              </svg>
              Add your pet details (required)
            </label>
          </div>

          {showPetForm && (
            <div style={{ 
              background: "linear-gradient(135deg, rgba(0, 51, 102, 0.05) 0%, rgba(212, 175, 55, 0.05) 100%)", 
              padding: "var(--spacing-xl)", 
              borderRadius: "var(--radius-xl)",
              border: "2px solid var(--accent-gold)",
              animation: "fadeInUp 0.3s ease-out"
            }}>
              <h4 style={{ 
                fontFamily: "var(--font-heading)",
                color: "var(--primary-navy)", 
                marginBottom: "var(--spacing-lg)",
                fontSize: "1.25rem",
                fontWeight: "600",
                display: "flex",
                alignItems: "center",
                gap: "var(--spacing-sm)"
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.29 1.51 4.04 3 5.5l7 7Z"></path>
                </svg>
                Pet Information
              </h4>
              
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--spacing-md)", marginBottom: "var(--spacing-md)" }}>
                <div>
                  <label style={{
                    display: "block",
                    marginBottom: "var(--spacing-sm)",
                    color: "var(--gray-700)",
                    fontWeight: "600",
                    fontSize: "0.875rem"
                  }}>
                    Pet Name
                  </label>
                  <input
                    type="text"
                    name="petName"
                    value={formData.petName}
                    onChange={handleChange}
                    placeholder="Enter pet name"
                    style={{
                      width: "100%",
                      padding: "var(--spacing-lg)",
                      borderRadius: "var(--radius-lg)",
                      border: "2px solid var(--gray-300)",
                      outline: "none",
                      fontSize: "1rem",
                      fontFamily: "var(--font-body)",
                      transition: "all var(--transition-fast)",
                      background: "var(--white)"
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "var(--accent-gold)";
                      e.target.style.boxShadow = "0 0 0 3px rgba(212, 175, 55, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "var(--gray-300)";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>
                
                <div>
                  <label style={{
                    display: "block",
                    marginBottom: "var(--spacing-sm)",
                    color: "var(--gray-700)",
                    fontWeight: "600",
                    fontSize: "0.875rem"
                  }}>
                    Pet Type
                  </label>
                  <select
                    name="petType"
                    value={formData.petType}
                    onChange={handleChange}
                    style={{
                      width: "100%",
                      padding: "var(--spacing-lg)",
                      borderRadius: "var(--radius-lg)",
                      border: "2px solid var(--gray-300)",
                      outline: "none",
                      fontSize: "1rem",
                      fontFamily: "var(--font-body)",
                      transition: "all var(--transition-fast)",
                      background: "var(--white)"
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "var(--accent-gold)";
                      e.target.style.boxShadow = "0 0 0 3px rgba(212, 175, 55, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "var(--gray-300)";
                      e.target.style.boxShadow = "none";
                    }}
                  >
                    <option value="">Select Pet Type</option>
                    <option value="Dog">Dog</option>
                    <option value="Cat">Cat</option>
                    <option value="Rabbit">Rabbit</option>
                    <option value="Parrot">Parrot</option>
                    <option value="Fish">Fish</option>
                    <option value="Horse">Horse</option>
                    <option value="Cow">Cow</option>
                    <option value="Goat">Goat</option>
                    <option value="Duck">Duck</option>
                    <option value="Hen">Hen</option>
                    <option value="Pig">Pig</option>
                    <option value="Hamster">Hamster</option>
                    <option value="Pigeon">Pigeon</option>
                    <option value="Guinea Pig">Guinea Pig</option>
                    <option value="Tortoise">Tortoise</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "var(--spacing-md)" }}>
                <div>
                  <label style={{
                    display: "block",
                    marginBottom: "var(--spacing-sm)",
                    color: "var(--gray-700)",
                    fontWeight: "600",
                    fontSize: "0.875rem"
                  }}>
                    Breed
                  </label>
                  <input
                    type="text"
                    name="breed"
                    value={formData.breed}
                    onChange={handleChange}
                    placeholder="Enter breed"
                    style={{
                      width: "100%",
                      padding: "var(--spacing-lg)",
                      borderRadius: "var(--radius-lg)",
                      border: "2px solid var(--gray-300)",
                      outline: "none",
                      fontSize: "1rem",
                      fontFamily: "var(--font-body)",
                      transition: "all var(--transition-fast)",
                      background: "var(--white)"
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "var(--accent-gold)";
                      e.target.style.boxShadow = "0 0 0 3px rgba(212, 175, 55, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "var(--gray-300)";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>
                
                <div>
                  <label style={{
                    display: "block",
                    marginBottom: "var(--spacing-sm)",
                    color: "var(--gray-700)",
                    fontWeight: "600",
                    fontSize: "0.875rem"
                  }}>
                    Age (years)
                  </label>
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    placeholder="Age"
                    min="0"
                    max="120"
                    style={{
                      width: "100%",
                      padding: "var(--spacing-lg)",
                      borderRadius: "var(--radius-lg)",
                      border: "2px solid var(--gray-300)",
                      outline: "none",
                      fontSize: "1rem",
                      fontFamily: "var(--font-body)",
                      transition: "all var(--transition-fast)",
                      background: "var(--white)"
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "var(--accent-gold)";
                      e.target.style.boxShadow = "0 0 0 3px rgba(212, 175, 55, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "var(--gray-300)";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>
                
                <div>
                  <label style={{
                    display: "block",
                    marginBottom: "var(--spacing-sm)",
                    color: "var(--gray-700)",
                    fontWeight: "600",
                    fontSize: "0.875rem"
                  }}>
                    Gender
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    style={{
                      width: "100%",
                      padding: "var(--spacing-lg)",
                      borderRadius: "var(--radius-lg)",
                      border: "2px solid var(--gray-300)",
                      outline: "none",
                      fontSize: "1rem",
                      fontFamily: "var(--font-body)",
                      transition: "all var(--transition-fast)",
                      background: "var(--white)"
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "var(--accent-gold)";
                      e.target.style.boxShadow = "0 0 0 3px rgba(212, 175, 55, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "var(--gray-300)";
                      e.target.style.boxShadow = "none";
                    }}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Trainer Details (Optional) */}
        <div style={{ marginBottom: "var(--spacing-xl)" }}>
          <div style={{ 
            display: "flex", 
            alignItems: "center", 
            gap: "var(--spacing-md)", 
            marginBottom: "var(--spacing-lg)",
            padding: "var(--spacing-lg)",
            background: "var(--gray-50)",
            borderRadius: "var(--radius-lg)",
            border: "2px solid var(--gray-200)"
          }}>
            <label style={{ 
              fontFamily: "var(--font-heading)",
              color: "var(--primary-navy)", 
              fontSize: "1.1rem",
              fontWeight: "600",
              display: "flex",
              alignItems: "center",
              gap: "var(--spacing-sm)"
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 14v7m0-7V3m0 11c-4.418 0-8 3.582-8 8h16c0-4.418-3.582-8-8-8z"></path>
              </svg>
              Trainer/Consultant Details (optional)
            </label>
          </div>

          <div style={{ display: "grid", gap: "var(--spacing-md)", marginBottom: "var(--spacing-md)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--spacing-sm)" }}>
              <input type="checkbox" checked={isTrainer} onChange={(e)=>setIsTrainer(e.target.checked)} style={{ width: 20, height: 20 }} />
              <label style={{ color: "var(--gray-700)", fontWeight: "600", fontSize: "0.875rem" }}>
                Register as Trainer/Consultant
              </label>
            </div>

            {isTrainer && (
              <div style={{ display: "grid", gap: "var(--spacing-md)" }}>
                <div>
                  <label style={{
                    display: "block",
                    marginBottom: "var(--spacing-sm)",
                    color: "var(--gray-700)",
                    fontWeight: "600",
                    fontSize: "0.875rem"
                  }}>
                    License ID
                  </label>
                  <input
                    type="text"
                    value={licenseId}
                    onChange={(e)=>setLicenseId(e.target.value)}
                    placeholder="Enter your license ID"
                    required
                    style={{
                      width: "100%",
                      padding: "var(--spacing-lg)",
                      borderRadius: "var(--radius-lg)",
                      border: "2px solid var(--gray-300)",
                      outline: "none",
                      fontSize: "1rem",
                      fontFamily: "var(--font-body)",
                      transition: "all var(--transition-fast)",
                      background: "var(--white)"
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "var(--accent-gold)";
                      e.target.style.boxShadow = "0 0 0 3px rgba(212, 175, 55, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "var(--gray-300)";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>
                
                <div>
                  <label style={{
                    display: "block",
                    marginBottom: "var(--spacing-sm)",
                    color: "var(--gray-700)",
                    fontWeight: "600",
                    fontSize: "0.875rem"
                  }}>
                    Institute Name
                  </label>
                  <input
                    type="text"
                    value={instituteName}
                    onChange={(e)=>setInstituteName(e.target.value)}
                    placeholder="Enter your institute name"
                    required
                    style={{
                      width: "100%",
                      padding: "var(--spacing-lg)",
                      borderRadius: "var(--radius-lg)",
                      border: "2px solid var(--gray-300)",
                      outline: "none",
                      fontSize: "1rem",
                      fontFamily: "var(--font-body)",
                      transition: "all var(--transition-fast)",
                      background: "var(--white)"
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "var(--accent-gold)";
                      e.target.style.boxShadow = "0 0 0 3px rgba(212, 175, 55, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "var(--gray-300)";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>
                
                <div style={{ display: "flex", gap: "8px" }}>
                  <input
                    type="text"
                    value={spec}
                    onChange={(e)=>setSpec(e.target.value)}
                    placeholder="Add specialization (e.g., Dog training)"
                    style={{
                      flex: 1,
                      padding: "var(--spacing-lg)",
                      borderRadius: "var(--radius-lg)",
                      border: "2px solid var(--gray-300)",
                      outline: "none",
                      fontSize: "1rem",
                      fontFamily: "var(--font-body)",
                      transition: "all var(--transition-fast)",
                      background: "var(--white)"
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "var(--accent-gold)";
                      e.target.style.boxShadow = "0 0 0 3px rgba(212, 175, 55, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "var(--gray-300)";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                  <button
                    type="button"
                    onClick={addSpec}
                    style={{
                      padding: "var(--spacing-md)",
                      borderRadius: "var(--radius-lg)",
                      border: "none",
                      background: "var(--accent-gold)",
                      color: "var(--white)",
                      fontSize: "0.875rem",
                      fontWeight: "600",
                      cursor: "pointer",
                      transition: "background var(--transition-fast)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "var(--spacing-sm)",
                      boxShadow: "var(--shadow-md)",
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.background = "var(--primary-navy)";
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = "var(--accent-gold)";
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 4v16m8-8H4"></path>
                    </svg>
                    Add Specialization
                  </button>
                </div>

                {specialization.length > 0 && (
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {specialization.map((s,i)=>(
                      <span key={i} style={{ padding:"4px 8px", border:"1px solid #ddd", borderRadius: 999 }}>{s}</span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading || !!passwordError || !formData.password}
          style={{
            width: "100%",
            padding: "var(--spacing-lg)",
            borderRadius: "var(--radius-lg)",
            border: "none",
            background: isLoading 
              ? "var(--gray-400)" 
              : "linear-gradient(135deg, var(--primary-navy) 0%, var(--primary-navy-light) 100%)",
            color: "var(--white)",
            fontSize: "1rem",
            fontWeight: "600",
            cursor: isLoading ? "not-allowed" : "pointer",
            transition: "all var(--transition-fast)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "var(--spacing-sm)",
            boxShadow: "var(--shadow-md)",
            opacity: isLoading ? 0.7 : 1
          }}
          onMouseEnter={(e) => {
            if (!isLoading) {
              e.target.style.transform = "translateY(-2px)";
              e.target.style.boxShadow = "var(--shadow-lg)";
            }
          }}
          onMouseLeave={(e) => {
            if (!isLoading) {
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = "var(--shadow-md)";
            }
          }}
        >
          {isLoading ? (
            <>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "spin 1s linear infinite" }}>
                <line x1="12" y1="2" x2="12" y2="6"></line>
                <line x1="12" y1="18" x2="12" y2="22"></line>
                <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line>
                <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line>
                <line x1="2" y1="12" x2="6" y2="12"></line>
                <line x1="18" y1="12" x2="22" y2="12"></line>
                <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line>
                <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line>
              </svg>
              Creating Account...
            </>
          ) : (
            <>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              Create Account
            </>
          )}
        </button>
        
        <p style={{ 
          textAlign: "center", 
          marginTop: "var(--spacing-lg)", 
          color: "var(--gray-600)",
          fontSize: "0.95rem"
        }}>
          Already have an account?{" "}
          <span 
            style={{ 
              color: "var(--primary-navy)", 
              cursor: "pointer", 
              fontWeight: "600",
              textDecoration: "underline",
              transition: "color var(--transition-fast)"
            }}
            onClick={() => navigate("/login")}
            onMouseEnter={(e) => e.target.style.color = "var(--accent-gold)"}
            onMouseLeave={(e) => e.target.style.color = "var(--primary-navy)"}
          >
            Sign in here
          </span>
        </p>
        </form>
      </section>

      <style>{`
        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(100%);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}

export default Signup;
