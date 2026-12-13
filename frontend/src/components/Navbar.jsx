import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'ADMIN') return '/admin';
    if (user.role === 'STAFF') return '/staff';
    return '/client';
  };

  return (
    <header className="sticky top-0 z-50 bg-aubergine/95 backdrop-blur-md border-b border-gold/20">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link to="/" aria-label="Mayree Tech and Designs Home">
          <BrandLogo compact />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-sm tracking-wide text-ivory/85">
          <a href="#services" className="hover:text-gold transition">Services</a>
          <a href="#portfolio" className="hover:text-gold transition">Selected Works</a>
          <a href="#packages" className="hover:text-gold transition">Packages</a>
          <a href="#reviews" className="hover:text-gold transition">Reviews</a>
          <a href="#contact" className="hover:text-gold transition">Contact</a>
        </nav>

        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <Link
              to={getDashboardPath()}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gold text-aubergine font-semibold text-sm rounded hover:bg-gold-light transition"
            >
              Go to {user.role === 'ADMIN' ? 'Admin' : user.role === 'STAFF' ? 'Staff' : 'Client'} Portal
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link to="/login" className="text-sm text-ivory/90 hover:text-gold transition px-3 py-2">
                Sign In
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gold text-aubergine font-semibold text-sm rounded hover:bg-gold-light transition"
              >
                Let's Build Together
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden text-ivory p-2"
          aria-label="Toggle Menu"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="md:hidden bg-aubergine-dark border-b border-gold/20 px-6 py-6 space-y-4">
          <a href="#services" onClick={() => setOpen(false)} className="block text-ivory/90 hover:text-gold">Services</a>
          <a href="#portfolio" onClick={() => setOpen(false)} className="block text-ivory/90 hover:text-gold">Selected Works</a>
          <a href="#packages" onClick={() => setOpen(false)} className="block text-ivory/90 hover:text-gold">Packages</a>
          <a href="#reviews" onClick={() => setOpen(false)} className="block text-ivory/90 hover:text-gold">Reviews</a>
          <a href="#contact" onClick={() => setOpen(false)} className="block text-ivory/90 hover:text-gold">Contact</a>
          <div className="pt-4 border-t border-gold/15 flex flex-col gap-3">
            {user ? (
              <Link
                to={getDashboardPath()}
                className="w-full text-center py-3 bg-gold text-aubergine font-semibold rounded"
              >
                Open Portal
              </Link>
            ) : (
              <>
                <Link to="/login" className="w-full text-center py-2.5 border border-gold/40 text-ivory rounded">
                  Sign In
                </Link>
                <Link to="/register" className="w-full text-center py-2.5 bg-gold text-aubergine font-semibold rounded">
                  Let's Build Together
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}