import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const apiBase =
  (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_API_URL) ||
  process.env.REACT_APP_API_URL ||
  "http://localhost:5000";
const PET_TYPES = ["All","Cat","Dog","Rabbit","Guinea Pig","Parrot","Hamster","Fish","Tortoise","Horse","Cow","Goat","Duck","Hen","Pig"];

const columnLayout = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) minmax(320px, 420px)",
  gap: "24px",
  alignItems: "start",
};

const AdminDashboard = () => {
  const api = process.env.REACT_APP_API_URL || "http://localhost:5000";
  const [notif, setNotif] = useState(0);
  const [recent, setRecent] = useState([]);
  const [services, setServices] = useState([]);
  const [newService, setNewService] = useState({
    title: "",
    petType: "All",
    category: "",
    price: "",
    image: "",
    description: ""
  });
  const [serviceStatus, setServiceStatus] = useState({ type: "", message: "" });
  const [serviceLoading, setServiceLoading] = useState(false);
  const [bookings, setBookings] = React.useState([]);
  const [loadingBookings, setLoadingBookings] = React.useState(false);

  const load = async () => {
    try {
      const [n, b] = await Promise.all([
        axios.get(`${api}/api/admin/notifications`),
        axios.get(`${api}/api/admin/bookings`)
      ]);
      setNotif(n.data?.count || 0);
      setRecent((Array.isArray(b.data) ? b.data : []).slice(0, 5));
    } catch (e) {
      console.error(e);
    }
  };

  const fetchServices = async () => {
    try {
      const result = await axios.get(`${apiBase}/api/admin/services`);
      setServices(result.data || []);
    } catch (err) {
      console.error("Failed to fetch services", err);
    }
  };

  useEffect(() => { 
    load(); 
    fetchServices();
  }, []);

  useEffect(() => {
    let active = true;
    setLoadingBookings(true);
    axios
      .get(`${apiBase}/api/admin/bookings`)
      .then((res) => {
        if (!active) return;
        setBookings(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        if (!active) return;
        setBookings([]);
      })
      .finally(() => active && setLoadingBookings(false));
    return () => {
      active = false;
    };
  }, [apiBase]);

  const handleServiceSubmit = async (e) => {
    e.preventDefault();
    setServiceStatus({ type: "", message: "" });
    if (!newService.petType) {
      setServiceStatus({ type: "error", message: "Select a pet type before creating the service." });
      return;
    }
    setServiceLoading(true);
    try {
      const payload = {
        ...newService,
        price: Number(newService.price || 0)
      };
      const res = await axios.post(`${apiBase}/api/admin/services`, payload);
      const created = res.data?.service;
      setNewService({ title: "", petType: "All", category: "", price: "", image: "", description: "" });
      setServices((prev) => (created ? [created, ...prev] : prev));
      setServiceStatus({ type: "success", message: "Service created successfully." });
    } catch (err) {
      setServiceStatus({
        type: "error",
        message: err.response?.data?.message || "Failed to add service. Try again."
      });
    } finally {
      setServiceLoading(false);
    }
  };

  const serviceGridStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    width: "100%"
  };
  const serviceCardStyle = {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    height: "100%",
    borderRadius: "16px",
    border: "1px solid var(--gray-200)",
    background: "#fff",
    padding: "20px",
    boxShadow: "0 10px 24px rgba(15, 23, 42, 0.08)",
    width: "100%"
  };
  const formStackStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    width: "100%"
  };
  const formLabelStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    fontWeight: 600,
    color: "#1f2937"
  };
  const formInputStyle = {
    borderRadius: "10px",
    border: "1px solid #d1d5db",
    padding: "10px 12px",
    fontSize: "0.95rem",
    outline: "none",
    background: "#fff"
  };
  const formTextareaStyle = {
    ...formInputStyle,
    minHeight: "110px",
    resize: "vertical"
  };
  const layoutStyle = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "28px",
    padding: "40px 20px"
  };
  const headerStyle = {
    width: "min(760px, 100%)",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    gap: "8px"
  };
  const cardWrapperStyle = {
    width: "min(760px, 100%)"
  };

  return (
    <div className="admin-dashboard">
      <div style={columnLayout}>
        <div>
          <header className="admin-services-header" style={headerStyle}>
            <h1>Admin • Services</h1>
            <p className="admin-subtext">Create and manage offerings tailored to each pet type.</p>
          </header>
          <section className="admin-card" style={cardWrapperStyle}>
            <h2>Add Service</h2>
            {serviceStatus.message && (
              <div
                style={{
                  marginBottom: 16,
                  padding: "10px 14px",
                  borderRadius: 12,
                  border: `1px solid ${serviceStatus.type === "error" ? "#fecaca" : "#bbf7d0"}`,
                  background: serviceStatus.type === "error" ? "#fef2f2" : "#f0fdf4",
                  color: serviceStatus.type === "error" ? "#7f1d1d" : "#166534",
                  fontWeight: 600
                }}
              >
                {serviceStatus.message}
              </div>
            )}
            <form onSubmit={handleServiceSubmit} className="admin-form" style={{ width: "100%" }}>
              <div style={formStackStyle}>
                <label style={formLabelStyle}>
                  Title
                  <input
                    type="text"
                    value={newService.title}
                    onChange={(e) => setNewService((p) => ({ ...p, title: e.target.value }))}
                    required
                    style={formInputStyle}
                  />
                </label>
                <label style={formLabelStyle}>
                  Pet type
                  <select
                    value={newService.petType}
                    onChange={(e) => setNewService((p) => ({ ...p, petType: e.target.value }))}
                    required
                    style={formInputStyle}
                  >
                    <option value="">Select pet type</option>
                    {PET_TYPES.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </label>
                <label style={formLabelStyle}>
                  Category
                  <input
                    type="text"
                    value={newService.category}
                    onChange={(e) => setNewService((p) => ({ ...p, category: e.target.value }))}
                    placeholder="Grooming, Training…"
                    style={formInputStyle}
                  />
                </label>
                <label style={formLabelStyle}>
                  Price
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={newService.price}
                    onChange={(e) => setNewService((p) => ({ ...p, price: e.target.value }))}
                    required
                    style={formInputStyle}
                  />
                </label>
                <label style={formLabelStyle}>
                  Image URL
                  <input
                    type="url"
                    value={newService.image}
                    onChange={(e) => setNewService((p) => ({ ...p, image: e.target.value }))}
                    placeholder="https://"
                    style={formInputStyle}
                  />
                </label>
                <label style={formLabelStyle}>
                  Description
                  <textarea
                    rows={3}
                    value={newService.description}
                    onChange={(e) => setNewService((p) => ({ ...p, description: e.target.value }))}
                    required
                    style={formTextareaStyle}
                  />
                </label>
              </div>
              <button
                type="submit"
                className="btn-primary"
                style={{ marginTop: "18px", alignSelf: "flex-start", opacity: serviceLoading ? 0.7 : 1 }}
                disabled={serviceLoading}
              >
                {serviceLoading ? "Creating..." : "Create service"}
              </button>
            </form>
          </section>
          <section className="admin-card" style={cardWrapperStyle}>
            <h2>Services</h2>
            <div className="admin-service-grid" style={serviceGridStyle}>
              {services.map((svc) => (
                <article
                  key={svc._id}
                  className="admin-service-tile"
                  style={serviceCardStyle}
                >
                  <div className="admin-service-header">
                    <h3>{svc.title}</h3>
                    <span>{svc.category || "General"}</span>
                  </div>
                  <p className="admin-service-chip">Pet type: {svc.petType}</p>
                  <p className="admin-service-price">₹{Number(svc.price || 0).toLocaleString()}</p>
                  <p className="admin-service-desc">{svc.description}</p>
                  {svc.image ? <img src={svc.image} alt={svc.title} /> : null}
                </article>
              ))}
              {!services.length && <p>No services yet.</p>}
            </div>
          </section>
        </div>
        <aside>
          <section className="admin-card">
            <header className="admin-card__header">
              <h2>Recent Bookings</h2>
              {loadingBookings && <span className="admin-chip">Loading…</span>}
            </header>
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Pet</th>
                    <th>Pet Type</th>
                    <th>Booked Date</th>
                    <th>Payment Status</th>
                    <th>Payment Method</th>
                  </tr>
                </thead>
                <tbody>
                  {!loadingBookings && bookings.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", padding: "16px" }}>
                        No bookings yet.
                      </td>
                    </tr>
                  )}
                  {bookings.map((entry) => {
                    const userName = entry.userId?.fullName || "—";
                    const petName = entry.petId?.petName || entry.serviceType || "—";
                    const petType = entry.petId?.petType || "—";
                    const bookedOn = entry.bookingDate ? new Date(entry.bookingDate).toLocaleDateString() : "—";
                    const paymentStatus = (entry.paymentStatus || "pending").replace(/^\w/, (c) => c.toUpperCase());
                    const method = entry.paymentProvider ? entry.paymentProvider.toUpperCase() : "N/A";
                    return (
                      <tr key={entry._id}>
                        <td>{userName}</td>
                        <td>{petName}</td>
                        <td>{petType}</td>
                        <td>{bookedOn}</td>
                        <td>{paymentStatus}</td>
                        <td>{method}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default AdminDashboard;
