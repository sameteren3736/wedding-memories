"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Heart, LogOut, User, Shield } from "lucide-react";
import { getCurrentUser, logoutUser, isAdmin } from "@/lib/auth";
import { AuthUser } from "@/types";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setUser(getCurrentUser());

    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { href: "/", label: "Ana Sayfa" },
    ...(user?.is_admin
      ? [{ href: "/admin", label: "Yönetim Paneli" }]
      : user
      ? [{ href: "/dashboard", label: "Panelim" }]
      : []),
    ...(user
      ? []
      : [
          { href: "/login", label: "Çift Girişi" },
          { href: "/admin-login", label: "Yönetici" },
        ]),
  ];

  const isLanding = pathname === "/";

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled || !isLanding
          ? "bg-white/90 backdrop-blur-xl shadow-soft"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <Heart className="w-6 h-6 text-gold-400 group-hover:scale-110 transition-transform" />
            <span className="font-serif text-xl font-semibold text-wedding-black">
              Anı <span className="gradient-gold-text">Kutusu</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-gold-500 ${
                  pathname === link.href
                    ? "text-gold-500"
                    : "text-wedding-gray"
                }`}
              >
                {link.label}
              </Link>
            ))}

            {user && (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gold-100">
                  {user.is_admin ? (
                    <Shield className="w-4 h-4 text-gold-500" />
                  ) : (
                    <User className="w-4 h-4 text-gold-500" />
                  )}
                  <span className="text-sm font-medium text-gold-700">
                    {user.names}
                  </span>
                </div>
                <button
                  onClick={logoutUser}
                  className="p-2 rounded-full hover:bg-red-50 text-wedding-gray hover:text-red-500 transition-colors"
                  title="Çıkış Yap"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-wedding-light transition-colors"
          >
            {isOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white/95 backdrop-blur-xl border-t border-wedding-light"
          >
            <div className="px-4 py-6 space-y-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`block text-base font-medium ${
                    pathname === link.href
                      ? "text-gold-500"
                      : "text-wedding-gray"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {user && (
                <div className="pt-4 border-t border-wedding-light space-y-3">
                  <div className="flex items-center gap-2 text-gold-600">
                    <User className="w-4 h-4" />
                    <span className="font-medium">{user.names}</span>
                  </div>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      logoutUser();
                    }}
                    className="flex items-center gap-2 text-red-500"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Çıkış Yap</span>
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

