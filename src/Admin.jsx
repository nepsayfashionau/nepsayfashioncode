import { useAdmin } from "./Admin_management/authHandler/AdminAuth";
import { Routes, Route } from "react-router-dom";
import AdminLogin from "./Admin_management/authHandler/AdminLogin";
import AdminAuth from "./Admin_management/authHandler/AdminAuth";
import RootAdmin from "./Admin_management/RootAdmin";

function Admin() {
  const { isAdminLoading } = useAdmin();

  if (isAdminLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-black">
        {/* ... your loading spinner ... */}
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Route */}
      <Route path="login" element={<AdminLogin />} />

      {/* PROTECTED ROUTES 
        Everything caught by "*" goes into AdminAuth.
        AdminAuth will handle the redirect if currentAdmin is null.
      */}
      <Route
        path="*"
        element={
          <AdminAuth>
            <RootAdmin />
          </AdminAuth>
        }
      />
    </Routes>
  );
}

export default Admin;