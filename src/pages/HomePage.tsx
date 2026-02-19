import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getEmailFromToken, getRoles, inferUserIdFromEmail } from "../lib/auth";

function hasRole(roles: string[], role: string) {
  const r = roles.map((x) => x.toUpperCase());
  const wanted = role.toUpperCase();
  return r.includes(wanted) || r.includes(`ROLE_${wanted}`) || (wanted.startsWith("ROLE_") && r.includes(wanted.replace("ROLE_", "")));
}

export default function HomePage() {
  const nav = useNavigate();
  const email = getEmailFromToken();
  const roles = getRoles() ?? [];
  const id = inferUserIdFromEmail(email);

  useEffect(() => {
    // Se for docente, vai direto
    if (hasRole(roles, "DOCENTE")) {
      nav("/docente", { replace: true });
      return;
    }

    // Se for estudante, vai direto
    if (hasRole(roles, "ESTUDANTE")) {
      nav("/estudante", { replace: true });
      return;
    }
  }, [nav, roles]);

  // Se chegou aqui é porque não tem roles reconhecidas (ou está estranho)
  // Mostramos um fallback com as opções (debug/segurança)
  return (
      <div className="container">
        <div className="card">
          <h1>Bem-vindo</h1>
          <div className="kv">
            <span>Email: {email ?? "-"}</span>
            <span>UserId (inferido): {id ?? "-"}</span>
          </div>

          <p style={{ marginTop: 12 }}>Escolhe a tua área:</p>

          <div className="row">
            <div className="card">
              <h2>Docente</h2>
              <p>
                <small className="muted">Criar exercícios e ver progresso por aluno.</small>
              </p>
              <Link className="btn primary" to="/docente" aria-disabled={!hasRole(roles, "DOCENTE")}>
                Ir para Docente
              </Link>
            </div>

            <div className="card">
              <h2>Estudante</h2>
              <p>
                <small className="muted">Ver exercícios atribuídos, chamar docente e concluir etapas.</small>
              </p>
              <Link className="btn primary" to="/estudante" aria-disabled={!hasRole(roles, "ESTUDANTE")}>
                Ir para Estudante
              </Link>
            </div>
          </div>

          <p style={{ marginTop: 12 }}>
            <small className="muted">
              Nota: o backend atual não expõe um endpoint para obter o ID do utilizador autenticado. O frontend usa um mapa de emails-&gt;IDs
              baseado nos dados de teste do backend.
            </small>
          </p>
        </div>
      </div>
  );
}
