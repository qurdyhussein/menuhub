import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginPage from "../pages/auth/LoginPage";
import UnauthorizedPage from "../pages/auth/UnauthorizedPage";
//import SuperAdminDashboard from "../pages/Dashboard/SuperAdminDashboard";
import OwnerDashboard from "../pages/Dashboard/OwnerDashboard";
//import TenantDashboard from "../pages/Dashboard/TenantDashboard";
import { RequireAuth, RequireRole } from "./guards";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

      

        <Route
          path="/owner"
          element={
            <RequireAuth>
              <RequireRole roles={["owner"]}>
                <OwnerDashboard />
              </RequireRole>
            </RequireAuth>
          }
        />

        
      </Routes>
    </BrowserRouter>
  );
}