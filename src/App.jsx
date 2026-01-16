import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Silo Components
import Admin from './Admin';
import User from './User';

// Providers
import { AdminProvider } from "./Admin_management/authHandler/AdminAuth";
import { UserAuthProvider } from "./contexts/UserAuth";

function App() {
  return (
    <Router>
      {/* Global Toastify - Common to both Admin and User */}
      <ToastContainer 
        position="top-right" 
        autoClose={3000} 
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />

      <Routes>
        {/* ADMIN SILO: 
          All routes starting with /admin use the AdminProvider.
          This isolated context handles staff-only data.
        */}
        <Route 
          path="/admin/*" 
          element={
            <AdminProvider>
              <Admin />
            </AdminProvider>
          } 
        />

        {/* USER/PUBLIC SILO: 
          All other routes use the UserAuthProvider.
          This handles customer onboarding and address restrictions.
        */}
        <Route 
          path="/*" 
          element={
            <UserAuthProvider>
              <User />
            </UserAuthProvider>
          } 
        />
      </Routes>
    </Router>
  );
}

export default App;