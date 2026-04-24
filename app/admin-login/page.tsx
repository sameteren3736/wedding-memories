"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Shield, Phone, Lock, Eye, EyeOff } from "lucide-react";
import { loginUser } from "@/lib/auth";
import { toast } from "sonner";

export default function AdminLoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const { user, error } = await loginUser(phone, password);

    if (error) {
      toast.error(error);
      setLoading(false);
      return;
    }

    if (user) {
      if (!user.is_admin) {
        toast.error("Bu sayfaya erişim yetkiniz yok.");
        setLoading(false);
        return;
      }

      toast.success(`Hoş geldiniz, ${user.names}!`);
      router.push("/admin");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-cream-50 to-wedding-cream py-12 px-4">
      <div className="absolute top-20 left-10 w-72 h-72 bg-gold-200/20 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-gold-100/30 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative w-full max-w-md"
      >
        <div className="glass rounded-3xl p-8 sm:p-10">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-wedding-black flex items-center justify-center">
              <Shield className="w-8 h-8 text-gold-400" />
            </div>
            <h1 className="font-serif text-3xl font-bold text-wedding-black mb-2">
              Yönetici Girişi
            </h1>
            <p className="text-wedding-gray">
              Yönetim paneline erişmek için giriş yapın.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-wedding-black mb-2">
                Telefon Numarası
              </label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gold-400" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+90 555 123 4567"
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-wedding-light bg-white/80 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-wedding-black mb-2">
                Şifre
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gold-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-12 py-3 rounded-xl border border-wedding-light bg-white/80 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-wedding-gray hover:text-gold-500 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-wedding-black text-white rounded-xl font-medium shadow-soft hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Shield className="w-5 h-5" />
                  Yönetici Girişi
                </>
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

