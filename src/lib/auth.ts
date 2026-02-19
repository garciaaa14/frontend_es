import { jwtDecode } from "jwt-decode";
import type { Role } from "./types";

const TOKEN_KEY = "es_token";
const ROLES_KEY = "es_roles";

type JwtPayload = { sub?: string; exp?: number; iat?: number };

export function saveSession(token: string, roles: string[]) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(ROLES_KEY, JSON.stringify(roles));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ROLES_KEY);
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getRoles(): Role[] {
  try {
    const raw = localStorage.getItem(ROLES_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function getEmailFromToken(): string | null {
  const t = getToken();
  if (!t) return null;
  try {
    const payload = jwtDecode<JwtPayload>(t);
    return payload.sub ?? null;
  } catch {
    return null;
  }
}

/**
 * O teu backend atual não tem um endpoint /me.
 * Para conseguires chamar /api/ucs/* e /api/estudantes/*, precisas de IDs.
 * Como o teu backend vem com TestDataRunner, mapeamos os emails para IDs padrão.
 * Se adicionares um endpoint /api/users/me (recomendado), substitui este mapa.
 */
export function inferUserIdFromEmail(email: string | null): number | null {
  if (!email) return null;
  const map: Record<string, number> = {
    "profA@escola.pt": 1,
    "aluno1@escola.pt": 2,
    "aluno2@escola.pt": 3
  };
  return map[email] ?? null;
}

export function hasRole(role: Role): boolean {
  return getRoles().includes(role);
}
