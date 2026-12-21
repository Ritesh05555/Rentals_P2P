import { Navigate, Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";
import Navbar from "./Navbar";

export default function ProtectedLayout() {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  return (
    <>
      <Navbar />
      <main className="page container">
        <Outlet />
      </main>
    </>
  );
}