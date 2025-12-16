import { Routes, Route, Link } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import Members from "./pages/Members";
import MemberDetail from "./pages/MemberDetail";
import RegisterMember from "./pages/RegisterMember";
import Unpaid from "./pages/Unpaid";
import MemberRegister2 from "./pages/MemberRegister2";
import ShowQR from "./pages/ShowQR";
import MemberRegisterOtp from "./pages/MemberRegisterOtp";
import MemberRegisterThankYou from "./pages/MemberRegisterThankYou";
import ToastProvider from "./components/ToastProvider";
import AuthProvider from "./contexts/AuthProvider";
import PublicRoute from "./components/PublicRoute";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <div>
      <AuthProvider>
        <ToastProvider>
          <main>
            <Routes>
              <Route
                path="/"
                element={
                  <PublicRoute>
                    <Login />
                  </PublicRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/members"
                element={
                  <ProtectedRoute>
                    <Members />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/members/register"
                element={
                  <ProtectedRoute>
                    <RegisterMember />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/members/register-own"
                element={<MemberRegister2 />}
              />
              <Route
                path="/members/register-otp"
                element={<MemberRegisterOtp />}
              />
              <Route
                path="/members/register-otp/thankyou"
                element={<MemberRegisterThankYou />}
              />
              <Route path="/show-qr" element={<ShowQR />} />
              <Route
                path="/unpaid"
                element={
                  <ProtectedRoute>
                    <Unpaid />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/members/:id"
                element={
                  <ProtectedRoute>
                    <MemberDetail />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/login"
                element={
                  <PublicRoute>
                    <Login />
                  </PublicRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicRoute>
                    <Register />
                  </PublicRoute>
                }
              />
              <Route
                path="/forgot"
                element={
                  <PublicRoute>
                    <ForgotPassword />
                  </PublicRoute>
                }
              />
            </Routes>
          </main>
        </ToastProvider>
      </AuthProvider>
    </div>
  );
}
