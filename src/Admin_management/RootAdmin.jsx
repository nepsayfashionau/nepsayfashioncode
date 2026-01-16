//all needed imports
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useAdmin } from "./authHandler/AdminAuth";
import AdminHeader from "./components/AdminHeader";
import AdminDashboard from "./AdminDashBoard";
import Product from "./ProductsManager/Product";
import User from "./UserManager/User";

function RootAdmin() {
  const { adminLogout } = useAdmin();
  const navigate = useNavigate();

  useEffect(() => {
    return () => {
      if (!window.location.pathname.startsWith('/admin')) {
        adminLogout();
      }
    };
  }, [adminLogout]);

  return (
    <>
      <AdminHeader />
      <div className="min-h-screen bg-[var(--color-bg)] flex flex-col font-sans">
        <main className="flex-1 p-4 md:p-10 max-w-7xl mx-auto w-full">
          <Routes>
            {/* Corrected: Use 'index' for the base /admin path 
               This ensures AdminDashboard shows up as soon as you login.
            */}
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<Product />} />
            <Route path="users" element={<User />} />



            {/* Other modules will be path="users", path="products", etc. */}
            {/* <Route path="users" element={<UserManager />} /> */}

            <Route path="*" element={
              <div className="text-center py-20">
                <h2 className="text-3xl font-black">Module Not Found</h2>
                <button onClick={() => navigate('/admin')} className="mt-8 px-8 py-3 bg-black text-white rounded-xl">
                  Return to Dashboard
                </button>
              </div>
            } />
          </Routes>
        </main>
      </div>
    </>
  );
}

export default RootAdmin;