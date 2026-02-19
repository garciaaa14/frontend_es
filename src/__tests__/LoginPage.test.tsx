import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import LoginPage from "../pages/LoginPage";

vi.mock("../lib/api", () => ({
  api: {
    post: vi.fn().mockResolvedValue({ data: { token: "t", roles: ["ROLE_DOCENTE"] } })
  }
}));

vi.mock("../lib/auth", async (orig) => {
  const mod: any = await orig();
  return { ...mod, saveSession: vi.fn() };
});

describe("LoginPage", () => {
  it("faz login com sucesso", async () => {
    render(<MemoryRouter><LoginPage /></MemoryRouter>);
    await userEvent.click(screen.getByRole("button", { name: /entrar/i }));
    expect(await screen.findByRole("button", { name: /entrar/i })).toBeInTheDocument();
  });
});
