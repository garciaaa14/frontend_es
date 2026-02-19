export type Role = "ROLE_DOCENTE" | "ROLE_ESTUDANTE";

export type LoginResponse = { token: string; roles: string[] };

export type UcDTO = {
  id: number;
  designacao: string;
  anoLetivo: string;
  docenteId: number;
  docenteNome: string;
};

export type ExercicioCreateDTO = {
  titulo: string;
  enunciado: string;
  etapas: string[];
};

export type ExercicioResponseDTO = { id: number; titulo: string };

export type EstudanteExercicioDTO = {
  id: number; // estudanteExercicioId (execução)
  estudanteId: number;
  estudanteNome: string;
  estudanteNumero: string;
  exercicioId: number;
  exercicioTitulo: string;
  chamouDocente: boolean;
  terminado: boolean;
  nota: number | null;
};

export type ProgressoAlunoDTO = {
  estudanteExercicioId: number;
  estudanteId: number;
  estudanteNome: string;
  estudanteNumero: string;
  totalEtapas: number;
  etapasConcluidas: number;
  etapaAtual: number;
  chamouDocente: boolean;
  terminado: boolean;
  nota: number | null;
};
