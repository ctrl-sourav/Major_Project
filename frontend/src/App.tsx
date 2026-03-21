import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";

// Public Pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import ConsumerVerify from "./pages/ConsumerVerify";
import ScanPage from "./pages/ScanPage";

// Authenticated Dashboards
import FarmerDashboard from "./pages/FarmerDashboard";
import FarmerAddProduct from "./pages/FarmerAddProduct";
import DistributorDashboard from "./pages/DistributorDashboard";
import RetailerDashboard from "./pages/RetailerDashboard";
import AdminPage from "./pages/AdminPage";
import ProductDetail from "./pages/ProductDetail"; // Shared role-aware viewer & editor

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login defaultMode="login" />} />
          <Route path="/register" element={<Login defaultMode="register" />} />
          <Route path="/scan" element={<ScanPage />} />
          <Route path="/verify" element={<ConsumerVerify />} />
          <Route path="/verify/:productId" element={<ConsumerVerify />} />

          {/* Farmer Routes (Phase 5 Refactored) */}
          <Route
            path="/farmer"
            element={<Navigate to="/farmer/dashboard" replace />}
          />
          <Route
            path="/farmer/dashboard"
            element={
              <ProtectedRoute allowedRole="FARMER">
                <DashboardLayout>
                  <FarmerDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmer/add-product"
            element={
              <ProtectedRoute allowedRole="FARMER">
                <DashboardLayout>
                  <FarmerAddProduct />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmer/product/:id"
            element={
              <ProtectedRoute allowedRole="FARMER">
                <DashboardLayout>
                  <ProductDetail />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Distributor Routes (Phase 5 Refactored) */}
          <Route
            path="/distributor"
            element={<Navigate to="/distributor/dashboard" replace />}
          />
          <Route
            path="/distributor/dashboard"
            element={
              <ProtectedRoute allowedRole="DISTRIBUTOR">
                <DashboardLayout>
                  <DistributorDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/distributor/product/:id"
            element={
              <ProtectedRoute allowedRole="DISTRIBUTOR">
                <DashboardLayout>
                  <ProductDetail />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Retailer Routes (Phase 5 Refactored) */}
          <Route
            path="/retailer"
            element={<Navigate to="/retailer/dashboard" replace />}
          />
          <Route
            path="/retailer/dashboard"
            element={
              <ProtectedRoute allowedRole="RETAILER">
                <DashboardLayout>
                  <RetailerDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/retailer/product/:id"
            element={
              <ProtectedRoute allowedRole="RETAILER">
                <DashboardLayout>
                  <ProductDetail />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRole="ADMIN">
                <DashboardLayout>
                  <AdminPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
