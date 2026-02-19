import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { RequireAuth } from "../components/Guard";
import { vi } from "vitest";

vi.mock("../lib/auth", () => ({
  getToken: () => null,
  hasRole: () => false
}));

describe("RequireAuth", () => {
  it("redireciona para login quando não há token", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/login" element={<div>LOGIN</div>} />
          <Route path="/" element={<RequireAuth><div>HOME</div></RequireAuth>} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText("LOGIN")).toBeInTheDocument();
  });
});
