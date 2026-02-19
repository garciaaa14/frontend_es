import { Navigate, Route, Routes } from "react-router-dom";
import TopBar from "./components/TopBar";
import { RequireAuth, RequireRole } from "./components/Guard";
import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import DocentePage from "./pages/DocentePage";
import EstudantePage from "./pages/EstudantePage";
import { getToken } from "./lib/auth";

export default function App() {
    const token = getToken();

    return (
        <div>
            {token && <TopBar />}
            <Routes>
                <Route path="/login" element={<LoginPage />} />

                <Route
                    path="/"
                    element={
                        <RequireAuth>
                            <HomePage />
                        </RequireAuth>
                    }
                />

                <Route
                    path="/docente"
                    element={
                        <RequireRole role="DOCENTE">
                            <DocentePage />
                        </RequireRole>
                    }
                />

                <Route
                    path="/estudante"
                    element={
                        <RequireRole role="ESTUDANTE">
                            <EstudantePage />
                        </RequireRole>
                    }
                />

                {/* fallback */}
                <Route
                    path="*"
                    element={<Navigate to={getToken() ? "/" : "/login"} replace />}
                />
            </Routes>
        </div>
    );
}
