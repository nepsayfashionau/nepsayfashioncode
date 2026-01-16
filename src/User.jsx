import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useUserAuth } from './contexts/UserAuth';
import { ProductDataProvider } from './contexts/ProductDataProviderContext';
import { CartProvider } from './contexts/CartContext';
import { ReviewDataProvider } from './contexts/ReviewContext';

// Layout & Public Pages
import Header from './components/common/Header';
import Footer from './components/common/Footer';
import Home from './pages/Home';
import ProductView from './components/products/helpers/ProductView';
import Cart from './pages/Cart';
import Shop from './pages/Shop';


// Auth & Profile
import RootAuth from './User_Management/RootAuth';
import Profile from './User_Management/Profile/Profile';


/**
 * USER SUB-APP
 * Manages all customer-facing routes and enforced onboarding.
 */
// ... imports stay the same

function User() {
  const { user, isOnboardingComplete, isLoading } = useUserAuth();

  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[var(--color-bg)]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-[var(--color-text-muted)] text-xs font-medium uppercase tracking-widest">
            Loading Store...
          </p>
        </div>
      </div>
    );
  }

  return (
    <ProductDataProvider>
      <ReviewDataProvider>
        <CartProvider>
          {/* Moving Header inside the provider so it can access product data/count */}
          <Header />
        <main className="min-h-screen">
          <Routes>
            {/* --- PUBLIC ROUTES --- */}
            <Route path="/" element={<Home />} />
            <Route path="/auth" element={<RootAuth />} />

            {/* --- PROTECTED CUSTOMER ROUTES --- */}
            <Route
              path="/profile"
              element={
                (user && isOnboardingComplete)
                  ? <Profile />
                  : <Navigate to="/auth" replace />
              }
            />
            // In your App.js
            <Route path="/product/:slug/:productId" element={<ProductView />} />
            {/* --- FALLBACK --- */}
            <Route path="/cart" element={<Cart />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </CartProvider>
      </ReviewDataProvider>
    </ProductDataProvider>
  );
}

export default User;