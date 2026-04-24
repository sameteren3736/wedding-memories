"use client";

import Link from "next/link";
import { Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-wedding-black text-white/80 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-gold-400" />
              <span className="font-serif text-lg font-semibold text-white">
                Anı <span className="text-gold-400">Kutusu</span>
              </span>
            </Link>
            <p className="text-sm text-white/60 leading-relaxed">
              Düğününüzdeki en güzel anıları sevdiklerinizle birlikte toplayın.
              Özel gününüzü ölümsüzleştirin.
            </p>
          </div>

          {/* Links */}
          <div className="space-y-4">
            <h3 className="font-serif text-white font-semibold">Bağlantılar</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/"
                  className="hover:text-gold-400 transition-colors"
                >
                  Ana Sayfa
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="hover:text-gold-400 transition-colors"
                >
                  Çift Girişi
                </Link>
              </li>
              <li>
                <Link
                  href="/admin-login"
                  className="hover:text-gold-400 transition-colors"
                >
                  Yönetici Girişi
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="font-serif text-white font-semibold">İletişim</h3>
            <p className="text-sm text-white/60">
              Sorularınız için bizimle iletişime geçebilirsiniz.
            </p>
            <p className="text-sm text-gold-400">info@anikutusu.com</p>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 text-center text-sm text-white/40">
          <p>
            &copy; {new Date().getFullYear()} Anı Kutusu. Tüm hakları
            saklıdır.
          </p>
        </div>
      </div>
    </footer>
  );
}

