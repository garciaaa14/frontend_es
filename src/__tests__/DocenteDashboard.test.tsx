import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import DocentePage from "../pages/DocentePage";

vi.mock("../lib/auth", () => ({
  getEmailFromToken: () => "profA@escola.pt",
  inferUserIdFromEmail: () => 1
}));

vi.mock("../lib/api", () => ({
  api: {
    get: vi.fn()
      // primeiro GET: UCs
      .mockResolvedValueOnce({ data: [{ id: 1, designacao: "Engenharia de Software", anoLetivo: "2025/2026", docenteId: 1, docenteNome: "Prof A" }] })
      // segundo GET: dashboard
      .mockResolvedValueOnce({ data: [] }),
    post: vi.fn(),
    put: vi.fn()
  }
}));

describe("DocentePage", () => {
  it("renderiza e mostra área do docente", async () => {
    render(<MemoryRouter><DocentePage /></MemoryRouter>);
    expect(await screen.findByText(/Área do Docente/i)).toBeInTheDocument();
    expect(await screen.findByText(/Engenharia/i, { exact: false })).toBeInTheDocument();
  });
});
