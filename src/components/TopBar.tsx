import { Link, useNavigate } from "react-router-dom";
import { clearSession, getEmailFromToken, getRoles } from "../lib/auth";

export default function TopBar() {
  const nav = useNavigate();
  const email = getEmailFromToken();
  const roles = getRoles();

  return (
    <div className="header" role="banner">
      <div style={{display:"flex", alignItems:"center", gap:10}}>
        <Link to="/" style={{textDecoration:"none", fontWeight:700}}>ES 2025/2026</Link>
        {roles.map(r => <span key={r} className="badge">{r}</span>)}
      </div>
      <div style={{display:"flex", alignItems:"center", gap:10}}>
        {email && <small className="muted">{email}</small>}
        <button className="btn" onClick={() => { clearSession(); nav("/login"); }}>
          Sair
        </button>
      </div>
    </div>
  );
}
