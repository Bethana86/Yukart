import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  User,
  LogOut,
  PlusCircle,
  Package,
  Menu,
  X,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Navbar: React.FC = () => {
  const { user, cart, setCartOpen, logoutUser } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navLinks = [
    { to: '/', label: 'Shop Drops' },
    { to: '/orders', label: 'My Orders' },
    { to: '/admin', label: 'Seller Studio', icon: PlusCircle },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E5EC] bg-white/85 backdrop-blur-lg">
      {/* Vibrant announcement bar */}
      <div className="bg-[#0D0D10] px-4 py-1.5 text-center text-[11px] font-semibold tracking-wider text-white">
        <span className="inline-flex items-center gap-2">
          <Zap className="h-3.5 w-3.5 fill-[#C8F550] text-[#C8F550]" />
          <span>
            YUKART 2026 DROP · <span className="text-[#C8F550]">UP TO 30% OFF</span> · FREE
            EXPRESS SHIPPING ABOVE ₹1,999 · INSTANT UPI
          </span>
        </span>
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile menu + Brand */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-xl p-2 text-[#0D0D10] hover:bg-[#EFEFF4] lg:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2.5">
            <img
              src="/yukart-icon.svg"
              alt="YuKart"
              className="h-9 w-9 rounded-xl shadow-sm"
            />
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-2xl font-bold tracking-tight text-[#0D0D10]">
                Yu<span className="text-[#FF5A36]">Kart</span>
              </span>
              <span className="hidden rounded-full bg-[#C8F550] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#0D0D10] sm:inline">
                Fashion
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Desktop Nav */}
        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => {
            const active = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
                  active
                    ? 'bg-[#0D0D10] text-white'
                    : 'text-[#525260] hover:bg-[#EFEFF4] hover:text-[#0D0D10]'
                }`}
              >
                {link.icon && (
                  <link.icon
                    className={`h-3.5 w-3.5 ${active ? 'text-[#C8F550]' : 'text-[#FF5A36]'}`}
                  />
                )}
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Auth + Bag */}
        <div className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-xs font-bold text-[#0D0D10]">{user.name}</p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#717182]">
                  {user.role === 'seller' ? 'Seller / Admin' : 'Verified Buyer'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/orders')}
                className="rounded-full border border-[#E5E5EC] bg-white p-2 text-[#0D0D10] hover:bg-[#EFEFF4] sm:hidden"
                title="My Orders"
              >
                <Package className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => logoutUser()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5EC] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#3F3F4A] transition hover:border-[#0D0D10] hover:text-[#0D0D10]"
                title="Sign Out"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0D0D10] px-4 py-1.5 text-xs font-bold text-[#0D0D10] transition hover:bg-[#0D0D10] hover:text-white"
            >
              <User className="h-3.5 w-3.5" />
              <span>Login / Sign Up</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative inline-flex items-center gap-2 rounded-full bg-[#0D0D10] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#24242C]"
          >
            <ShoppingBag className="h-4 w-4 text-[#C8F550]" />
            <span className="hidden sm:inline">Bag</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C8F550] px-1 text-[11px] font-extrabold text-[#0D0D10]">
              {totalItems}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="border-t border-[#E5E5EC] bg-white px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-1.5">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#0D0D10] hover:bg-[#EFEFF4]"
              >
                {link.icon && <link.icon className="h-4 w-4 text-[#FF5A36]" />}
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
