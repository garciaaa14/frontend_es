import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { getEmailFromToken, inferUserIdFromEmail } from "../lib/auth";
import type { ExercicioCreateDTO, ExercicioResponseDTO, ProgressoAlunoDTO, UcDTO } from "../lib/types";

export default function DocentePage() {
  const email = getEmailFromToken();
  const docenteId = useMemo(() => inferUserIdFromEmail(email), [email]);

  const [ucs, setUcs] = useState<UcDTO[]>([]);
  const [selectedUcId, setSelectedUcId] = useState<number | null>(null);

  const [titulo, setTitulo] = useState("");
  const [enunciado, setEnunciado] = useState("");
  const [etapasText, setEtapasText] = useState("Etapa 1\nEtapa 2\nEtapa 3");

  const [created, setCreated] = useState<ExercicioResponseDTO | null>(null);
  const [exerciseId, setExerciseId] = useState<number | null>(null);
  const [dashboard, setDashboard] = useState<ProgressoAlunoDTO[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      if (!docenteId) return;
      const { data } = await api.get<UcDTO[]>(`/ucs/docente/${docenteId}`);
      setUcs(data);
      if (data.length) setSelectedUcId(data[0].id);
    })().catch(e => setErr(e?.response?.data?.message ?? "Erro a carregar UCs"));
  }, [docenteId]);

  async function criarExercicio() {
    setErr(null);
    setCreated(null);
    try {
      if (!selectedUcId) throw new Error("Seleciona uma UC");
      const etapas = etapasText.split("\n").map(s => s.trim()).filter(Boolean);
      const payload: ExercicioCreateDTO = { titulo, enunciado, etapas };
      const { data } = await api.post<ExercicioResponseDTO>(`/exercicios/uc/${selectedUcId}`, payload);
      setCreated(data);
      setExerciseId(data.id);
    } catch (e: any) {
      setErr(e?.response?.data?.message ?? e?.message ?? "Erro ao criar exercício");
    }
  }

  async function loadDashboard() {
    if (!exerciseId) return;
    setErr(null);
    try {
      const { data } = await api.get<ProgressoAlunoDTO[]>(`/exercicios/${exerciseId}/dashboard`);
      setDashboard(data);
    } catch (e: any) {
      setErr(e?.response?.data?.message ?? "Erro a carregar dashboard");
    }
  }

  async function darNota(eeId: number, nota: number) {
    setErr(null);
    try {
      await api.put(`/exercicios/execucao/${eeId}/nota`, null, { params: { nota } });
      await loadDashboard();
    } catch (e: any) {
      setErr(e?.response?.data?.message ?? "Erro a dar nota");
    }
  }

  return (
    <div className="container">
      <div className="row">
        <div className="card">
          <h1>Área do Docente</h1>
          {err && <div className="alert" role="alert">{err}</div>}

          <div style={{display:"grid", gap: 10}}>
            <div>
              <label>Unidade Curricular</label>
              <select value={selectedUcId ?? ""} onChange={(e) => setSelectedUcId(Number(e.target.value))}>
                {ucs.map(uc => (
                  <option key={uc.id} value={uc.id}>{uc.designacao} ({uc.anoLetivo})</option>
                ))}
              </select>
            </div>

            <div>
              <label>Título</label>
              <input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ex: Checkpoint 1" />
            </div>

            <div>
              <label>Enunciado</label>
              <textarea rows={4} value={enunciado} onChange={(e) => setEnunciado(e.target.value)} placeholder="Descrição do exercício" />
            </div>

            <div>
              <label>Etapas (uma por linha)</label>
              <textarea rows={5} value={etapasText} onChange={(e) => setEtapasText(e.target.value)} />
            </div>

            <button className="btn primary" onClick={criarExercicio}>Criar Exercício</button>
          </div>

          {created && (
            <p style={{marginTop: 12}}>
              <span className="badge">Criado</span>{" "}
              Exercício #{created.id}: <b>{created.titulo}</b>
            </p>
          )}
        </div>

        <div className="card">
          <h2>Dashboard de Progresso</h2>
          <div style={{display:"flex", gap: 10, alignItems:"end", flexWrap:"wrap"}}>
            <div style={{flex:"1 1 220px"}}>
              <label>Exercício ID</label>
              <input
                value={exerciseId ?? ""}
                onChange={(e) => setExerciseId(e.target.value ? Number(e.target.value) : null)}
                placeholder="Ex: 1"
              />
            </div>
            <button className="btn" onClick={loadDashboard} disabled={!exerciseId}>Carregar</button>
          </div>

          <div style={{marginTop: 12, overflowX:"auto"}}>
            <table className="table">
              <thead>
                <tr>
                  <th>Aluno</th>
                  <th>Progresso</th>
                  <th>Chamou</th>
                  <th>Terminado</th>
                  <th>Nota</th>
                  <th>Ação</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.map(r => {
                  const pct = r.totalEtapas ? Math.round((r.etapasConcluidas / r.totalEtapas) * 100) : 0;
                  return (
                    <tr key={r.estudanteExercicioId}>
                      <td>{r.estudanteNome} ({r.estudanteNumero})</td>
                      <td style={{minWidth: 220}}>
                        <div className="progress" aria-label={`progresso ${pct}%`}>
                          <div style={{width: `${pct}%`}} />
                        </div>
                        <small className="muted">{r.etapasConcluidas}/{r.totalEtapas} etapas</small>
                      </td>
                      <td>{r.chamouDocente ? "Sim" : "—"}</td>
                      <td>{r.terminado ? "Sim" : "—"}</td>
                      <td>{r.nota ?? "—"}</td>
                      <td>
                        <button className="btn" onClick={() => {
                          const raw = prompt("Nota (0-20):", String(r.nota ?? 0));
                          if (raw == null) return;
                          const n = Number(raw);
                          if (Number.isFinite(n)) darNota(r.estudanteExercicioId, n);
                        }}>
                          Dar nota
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {!dashboard.length && (
                  <tr><td colSpan={6}><small className="muted">Sem dados.</small></td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
