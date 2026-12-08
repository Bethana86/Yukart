import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { HomePage } from './pages/HomePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { AuthPage } from './pages/AuthPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrdersPage } from './pages/OrdersPage';
import { AdminPage } from './pages/AdminPage';
import { GOOGLE_PROJECT_ID } from './lib/firebase';

const AppShell: React.FC = () => {
  const { toast } = useStore();

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F7FA] text-[#0D0D10]">
      <Navbar />
      <CartDrawer />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>

      <footer className="border-t border-[#E5E5EC] bg-[#0D0D10] py-8 text-xs text-[#A1A1B5]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <img src="/yukart-icon.svg" alt="YuKart" className="h-7 w-7 rounded-lg" />
            <span className="font-display text-lg font-bold text-white">
              Yu<span className="text-[#C8F550]">Kart</span>
            </span>
            <span>· Fresh Drops &amp; Everyday Fits</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span>Google Firebase Stack (Auth · Firestore · Storage · Hosting)</span>
            <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-[11px] font-bold text-[#C8F550]">
              Project ID: {GOOGLE_PROJECT_ID}
            </span>
          </div>
        </div>
      </footer>

      {toast && (
        <div className="fixed right-5 bottom-5 z-50 rounded-full bg-[#0D0D10] px-5 py-3 text-xs font-bold text-[#C8F550] shadow-2xl ring-1 ring-[#C8F550]/30">
          {toast}
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </BrowserRouter>
  );
}

export default App;
