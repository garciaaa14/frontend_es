import { Navigate } from "react-router-dom";
import { getToken, getRoles } from "../lib/auth";

export function RequireAuth({ children }: { children: JSX.Element }) {
  const t = getToken();
  return t ? children : <Navigate to="/login" replace />;
}

export function RequireRole({
                              role,
                              children,
                            }: {
  role: "DOCENTE" | "ESTUDANTE" | "ROLE_DOCENTE" | "ROLE_ESTUDANTE" | string;
  children: JSX.Element;
}) {
  const t = getToken();
  if (!t) return <Navigate to="/login" replace />;

  const roles = (getRoles() ?? []).map((r) => r.toUpperCase());
  const wanted = role.toUpperCase();

  const ok =
      roles.includes(wanted) ||
      roles.includes(`ROLE_${wanted}`) ||
      (wanted.startsWith("ROLE_") && roles.includes(wanted.replace("ROLE_", "")));

  return ok ? children : <Navigate to="/login" replace />;
}
