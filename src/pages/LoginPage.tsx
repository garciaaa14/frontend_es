import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { saveSession } from "../lib/auth";
import type { LoginResponse } from "../lib/types";

function pickHomeRoute(roles: string[] | undefined) {
  const r = (roles ?? []).map((x) => x.toUpperCase());
  if (r.includes("DOCENTE") || r.includes("ROLE_DOCENTE")) return "/docente";
  if (r.includes("ESTUDANTE") || r.includes("ROLE_ESTUDANTE")) return "/estudante";
  return "/"; // fallback
}

export default function LoginPage() {
  const nav = useNavigate();
  const [email, setEmail] = useState("profA@escola.pt");
  const [password, setPassword] = useState("123");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const { data } = await api.post<LoginResponse>("/auth/login", { email, password });

      // guarda token + roles (como já fazias)
      saveSession(data.token, data.roles);

      // redireciona conforme o role
      nav(pickHomeRoute(data.roles), { replace: true });
    } catch (ex: any) {
      setErr(ex?.response?.data?.message ?? "Falha no login. Confirma credenciais.");
    } finally {
      setLoading(false);
    }
  }

  return (
      <div className="container" style={{ paddingTop: 48 }}>
        <div className="card" style={{ maxWidth: 520, margin: "0 auto" }}>
          <h1>Login</h1>
          <p>
            <small className="muted">
              Credenciais de teste (do TestDataRunner): profA@escola.pt / 123, aluno1@escola.pt / 123, aluno2@escola.pt / 123
            </small>
          </p>
          {err && (
              <div className="alert" role="alert">
                {err}
              </div>
          )}
          <form onSubmit={onSubmit} style={{ display: "grid", gap: 12, marginTop: 12 }}>
            <div>
              <label>Email</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email" />
            </div>
            <div>
              <label>Password</label>
              <input value={password} type="password" onChange={(e) => setPassword(e.target.value)} placeholder="password" />
            </div>
            <button className="btn primary" disabled={loading}>
              {loading ? "A entrar..." : "Entrar"}
            </button>
          </form>
        </div>
      </div>
  );
}
