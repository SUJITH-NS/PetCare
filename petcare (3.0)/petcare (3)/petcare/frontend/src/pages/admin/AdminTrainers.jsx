import React from "react";
import axios from "axios";

export default function AdminTrainers() {
  const [rows, setRows] = React.useState([]);
  const apiBase = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) || process.env.REACT_APP_API_URL || "http://localhost:5000";

  React.useEffect(() => {
    axios.get(`${apiBase}/api/admin/trainers`).then(res => {
      setRows(Array.isArray(res.data) ? res.data : []);
    }).catch(()=> setRows([]));
  }, []);

  return (
    <div style={{ padding: 18 }}>
      <h2>Trainers</h2>
      {rows.length === 0 ? <p>No trainers found.</p> : (
        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr>
                <th style={th}>Name</th>
                <th style={th}>Email</th>
                <th style={th}>License ID</th>
                <th style={th}>Institute</th>
                <th style={th}>Specialization</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  <td style={td}>{r.displayName || r.fullName || "-"}</td>
                  <td style={td}>{r.email || "-"}</td>
                  <td style={td}>{r.licenseId || "-"}</td>
                  <td style={td}>{r.instituteName || "-"}</td>
                  <td style={td}>{Array.isArray(r.specialization) ? r.specialization.join(", ") : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const th = { textAlign:'left', borderBottom:'1px solid #eee', padding:'8px 6px' };
const td = { borderBottom:'1px solid #f3f4f6', padding:'8px 6px', fontSize:14 };
