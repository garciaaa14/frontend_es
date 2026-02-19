import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import EstudantePage from "../pages/EstudantePage";

vi.mock("../lib/auth", () => ({
  getEmailFromToken: () => "aluno1@escola.pt",
  inferUserIdFromEmail: () => 2
}));

vi.mock("../lib/api", () => ({
  api: {
    get: vi.fn()
      .mockResolvedValueOnce({ data: [{ id: 1, designacao: "Engenharia de Software", anoLetivo: "2025/2026", docenteId: 1, docenteNome: "Prof A" }] })
      .mockResolvedValueOnce({ data: [] }),
    put: vi.fn(),
    patch: vi.fn()
  }
}));

describe("EstudantePage", () => {
  it("renderiza e mostra unidades curriculares", async () => {
    render(<MemoryRouter><EstudantePage /></MemoryRouter>);
    expect(await screen.findByText(/Área do Estudante/i)).toBeInTheDocument();
    expect(await screen.findByText(/Engenharia de Software/i)).toBeInTheDocument();
  });
});
