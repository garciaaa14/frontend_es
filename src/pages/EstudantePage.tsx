import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { getEmailFromToken, inferUserIdFromEmail } from "../lib/auth";
import type { EstudanteExercicioDTO, UcDTO } from "../lib/types";

type EtapaStatusDTO = {
  etapaId: number;
  ordem: number;
  descricao: string;
  concluida: boolean;
};

export default function EstudantePage() {
  const email = getEmailFromToken();
  const estudanteId = useMemo(() => inferUserIdFromEmail(email), [email]);

  const [ucs, setUcs] = useState<UcDTO[]>([]);
  const [exercicios, setExercicios] = useState<EstudanteExercicioDTO[]>([]);
  const [etapasPorExecucao, setEtapasPorExecucao] = useState<Record<number, EtapaStatusDTO[]>>({});
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      if (!estudanteId) return;
      const { data } = await api.get<UcDTO[]>(`/ucs/estudante/${estudanteId}`);
      setUcs(data);
    })().catch((e) => setErr(e?.response?.data?.message ?? "Erro a carregar UCs"));
  }, [estudanteId]);

  async function loadExercicios() {
    if (!estudanteId) return;
    setErr(null);
    try {
      const { data } = await api.get<EstudanteExercicioDTO[]>(
          `/estudantes/${estudanteId}/exercicios`
      );
      setExercicios(data);
    } catch (e: any) {
      setErr(e?.response?.data?.message ?? "Erro a carregar exercícios");
    }
  }

  useEffect(() => {
    loadExercicios();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estudanteId]);

  async function chamarDocente(eeId: number) {
    setErr(null);
    try {
      await api.put(`/exercicios/execucao/${eeId}/chamar`);
      await loadExercicios();
    } catch (e: any) {
      setErr(e?.response?.data?.message ?? "Erro a chamar docente");
    }
  }

  async function loadEtapas(eeId: number) {
    setErr(null);
    try {
      const { data } = await api.get<EtapaStatusDTO[]>(
          `/exercicios/execucao/${eeId}/etapas`
      );
      setEtapasPorExecucao((prev) => ({ ...prev, [eeId]: data }));
    } catch (e: any) {
      setErr(e?.response?.data?.message ?? "Erro a carregar etapas");
    }
  }

  async function toggleEtapas(eeId: number) {
    const next = !expanded[eeId];
    setExpanded((prev) => ({ ...prev, [eeId]: next }));
    if (next && !etapasPorExecucao[eeId]) await loadEtapas(eeId);
  }

  async function concluirEtapa(eeId: number, etapaId: number) {
    setErr(null);
    try {
      await api.patch(`/exercicios/execucao/${eeId}/etapa/${etapaId}/concluir`);
      await loadEtapas(eeId);
      await loadExercicios();
    } catch (e: any) {
      setErr(e?.response?.data?.message ?? "Erro a concluir etapa");
    }
  }

  function progresso(eeId: number) {
    const etapas = etapasPorExecucao[eeId];
    if (!etapas || etapas.length === 0) return null;
    const done = etapas.filter((e) => e.concluida).length;
    return `${done}/${etapas.length}`;
  }

  return (
      <div className="container">
        <div className="card">
          <h1>Área do Estudante</h1>
          {err && (
              <div className="alert" role="alert">
                {err}
              </div>
          )}

          <h3>Unidades Curriculares</h3>
          <ul style={{ listStyle: "none", paddingLeft: 0 }}>
            {ucs.map((uc) => (
                <li key={uc.id} style={{ marginBottom: 4 }}>
                  • {uc.designacao} ({uc.anoLetivo}) — Docente: <b>{uc.docenteNome}</b>
                </li>
            ))}
            {!ucs.length && (
                <li>
                  <small className="muted">Sem UCs.</small>
                </li>
            )}
          </ul>

          <hr />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
            <h3 style={{ margin: 0 }}>Exercícios atribuídos</h3>
            <button className="btn" onClick={loadExercicios}>
              Recarregar
            </button>
          </div>

          {exercicios.map((x: any) => {
            const prog = progresso(x.id);

            return (
                <div key={x.id} className="card" style={{ marginTop: 12, border: "1px solid #ddd" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                    <div>
                      <b style={{ fontSize: "1.1rem" }}>{x.exercicioTitulo}</b>
                      <div>
                        <small className="muted">Execução #{x.id} | Exercício #{x.exercicioId}</small>
                      </div>

                      <div style={{ marginTop: 6, display: "flex", gap: 12, flexWrap: "wrap" }}>
                        <small className="muted">
                          UC: <b>{x.ucDesignacao ?? "—"}</b>
                        </small>
                        <small className="muted">
                          Nota: <b>{x.nota ?? "—"}</b>
                        </small>
                        <small className="muted">
                          Terminado: <b>{x.terminado ? "Sim" : "Não"}</b>
                        </small>
                        {prog && (
                            <small className="muted">
                              Progresso: <b>{prog}</b>
                            </small>
                        )}
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "start" }}>
                      <button className="btn" onClick={() => chamarDocente(x.id)} disabled={x.chamouDocente || x.terminado}>
                        {x.chamouDocente ? "Docente a caminho" : "Chamar docente"}
                      </button>

                      <button className="btn" onClick={() => toggleEtapas(x.id)}>
                        {expanded[x.id] ? "Esconder etapas" : "Ver etapas"}
                      </button>
                    </div>
                  </div>

                  {expanded[x.id] && (
                      <div style={{ marginTop: 15, padding: "10px", backgroundColor: "#f9f9f9", borderRadius: "4px" }}>
                        {!etapasPorExecucao[x.id] ? (
                            <small className="muted">A carregar etapas…</small>
                        ) : etapasPorExecucao[x.id].length === 0 ? (
                            <small className="muted">Sem etapas definidas para este exercício.</small>
                        ) : (
                            <ul style={{ listStyle: "none", paddingLeft: 0, margin: 0 }}>
                              {etapasPorExecucao[x.id].map((et) => (
                                  <li
                                      key={et.etapaId}
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 12,
                                        padding: "8px 0",
                                        borderBottom: "1px solid #eee",
                                        justifyContent: "flex-start", // Garante alinhamento à esquerda
                                        opacity: et.concluida ? 0.7 : 1
                                      }}
                                  >
                                    <input
                                        type="checkbox"
                                        checked={et.concluida}
                                        readOnly
                                        style={{ width: "18px", height: "18px", cursor: "default" }}
                                    />

                                    <div style={{ textAlign: "left" }}>
                                      <span style={{ fontWeight: "bold" }}>Etapa {et.ordem}:</span> {et.descricao}
                                    </div>

                                    {!et.concluida && (
                                        <button
                                            className="btn"
                                            style={{ padding: "2px 8px", fontSize: "0.85rem", marginLeft: "10px" }}
                                            onClick={() => concluirEtapa(x.id, et.etapaId)}
                                            disabled={x.terminado}
                                        >
                                          Concluir
                                        </button>
                                    )}
                                  </li>
                              ))}
                            </ul>
                        )}
                      </div>
                  )}
                </div>
            );
          })}

          {!exercicios.length && (
              <p style={{ marginTop: 20 }}>
                <small className="muted">Ainda não tens exercícios atribuídos.</small>
              </p>
          )}
        </div>
      </div>
  );
}