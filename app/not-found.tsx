import Link from "next/link";
import { Heart, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-cream-50 to-wedding-cream px-4">
      <div className="text-center">
        <Heart className="w-16 h-16 text-gold-300 mx-auto mb-6" />
        <h1 className="font-serif text-6xl font-bold text-wedding-black mb-4">
          404
        </h1>
        <p className="text-xl text-wedding-gray mb-8">
          Aradığınız sayfa bulunamadı.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-gold-400 to-gold-500 text-white rounded-xl font-medium shadow-gold hover:shadow-lg transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
          Ana Sayfaya Dön
        </Link>
      </div>
    </div>
  );
}

