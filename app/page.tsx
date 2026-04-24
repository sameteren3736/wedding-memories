"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  Heart,
  Camera,
  Smartphone,
  Download,
  Sparkles,
  Shield,
  Clock,
  ChevronRight,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-gradient-to-b from-cream-50 via-wedding-cream to-cream-100" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-gold-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-gold-100/40 rounded-full blur-3xl" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold-100 text-gold-700 text-sm font-medium mb-8">
              <Sparkles className="w-4 h-4" />
              <span>Düğün Anılarınızı Ölümsüzleştirin</span>
            </div>

            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-bold text-wedding-black leading-tight mb-6">
              Anılarınızı{" "}
              <span className="gradient-gold-text">Bir Arada</span>
              <br />
              Toplayın
            </h1>

            <p className="text-lg sm:text-xl text-wedding-gray max-w-2xl mx-auto mb-10 leading-relaxed">
              Düğününüzde konuklarınızın çektiği tüm fotoğraf ve videoları tek
              bir yerde toplayın. QR kod ile kolay paylaşım, şık galeri ve
              güvenli depolama.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/login"
                className="group flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-gold-400 to-gold-500 text-white rounded-full font-medium shadow-gold hover:shadow-lg hover:scale-105 transition-all"
              >
                <Heart className="w-5 h-5" />
                Çift Girişi
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="#nasil-calisir"
                className="flex items-center gap-2 px-8 py-4 bg-white/80 backdrop-blur text-wedding-black rounded-full font-medium shadow-soft hover:shadow-md hover:bg-white transition-all"
              >
                Nasıl Çalışır?
              </Link>
            </div>
          </motion.div>

          {/* Floating Cards */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 1 }}
            className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto"
          >
            {[
              {
                icon: <Camera className="w-6 h-6" />,
                title: "Fotoğraf & Video",
                desc: "Tüm medya dosyalarını destekler",
              },
              {
                icon: <Smartphone className="w-6 h-6" />,
                title: "Kolay Paylaşım",
                desc: "QR kod ile anında erişim",
              },
              {
                icon: <Download className="w-6 h-6" />,
                title: "Toplu İndirme",
                desc: "Tüm anılarınızı ZIP olarak alın",
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + i * 0.2 }}
                className="glass rounded-2xl p-6 text-center hover:shadow-elevated transition-shadow"
              >
                <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-gold-100 flex items-center justify-center text-gold-500">
                  {item.icon}
                </div>
                <h3 className="font-semibold text-wedding-black mb-1">
                  {item.title}
                </h3>
                <p className="text-sm text-wedding-gray">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section id="nasil-calisir" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-serif text-4xl font-bold text-wedding-black mb-4">
              Nasıl <span className="gradient-gold-text">Çalışır?</span>
            </h2>
            <p className="text-wedding-gray max-w-xl mx-auto">
              Sadece 3 adımda düğün anılarınızı toplamaya başlayın.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                icon: <Smartphone className="w-8 h-8" />,
                title: "Hesap Oluşturun",
                desc: "Düğün bilgilerinizi girin, size özel bir sayfa ve QR kod oluşturulsun.",
              },
              {
                step: "02",
                icon: <Camera className="w-8 h-8" />,
                title: "Konuklarınız Paylaşsın",
                desc: "QR kodu masalara yerleştirin, konuklarınız fotoğraf ve videoları yüklesin.",
              },
              {
                step: "03",
                icon: <Download className="w-8 h-8" />,
                title: "Anıları Toplayın",
                desc: "Tüm düğün anılarınızı tek bir yerden görüntüleyin ve indirin.",
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="relative"
              >
                <div className="bg-wedding-cream rounded-3xl p-8 text-center h-full hover:shadow-elevated transition-shadow">
                  <span className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-gold-400 text-white text-sm font-bold flex items-center justify-center">
                    {item.step}
                  </span>
                  <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gold-100 flex items-center justify-center text-gold-500">
                    {item.icon}
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-wedding-black mb-3">
                    {item.title}
                  </h3>
                  <p className="text-wedding-gray leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-gradient-to-b from-wedding-cream to-cream-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="font-serif text-4xl font-bold text-wedding-black mb-6">
                Neden{" "}
                <span className="gradient-gold-text">Anı Kutusu?</span>
              </h2>
              <p className="text-wedding-gray mb-8 leading-relaxed">
                Düğününüzdeki her anı kaçırmayın. Konuklarınızın telefonlarındaki
                en güzel kareleri toplayın.
              </p>

              <div className="space-y-4">
                {[
                  {
                    icon: <Shield className="w-5 h-5" />,
                    title: "Güvenli Depolama",
                    desc: "Tüm dosyalarınız şifrelenmiş şekilde saklanır.",
                  },
                  {
                    icon: <Clock className="w-5 h-5" />,
                    title: "1 Yıl Erişim",
                    desc: "Düğününüzden sonra tam 1 yıl boyunca erişebilirsiniz.",
                  },
                  {
                    icon: <Sparkles className="w-5 h-5" />,
                    title: "Şık Galeri",
                    desc: "Fotoğraflarınızı masonry düzeninde görüntüleyin.",
                  },
                ].map((feature, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.15 }}
                    className="flex items-start gap-4 p-4 rounded-xl bg-white/60 backdrop-blur"
                  >
                    <div className="w-10 h-10 rounded-lg bg-gold-100 flex items-center justify-center text-gold-500 shrink-0">
                      {feature.icon}
                    </div>
                    <div>
                      <h4 className="font-semibold text-wedding-black mb-1">
                        {feature.title}
                      </h4>
                      <p className="text-sm text-wedding-gray">
                        {feature.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="relative rounded-3xl overflow-hidden shadow-elevated">
                <div className="aspect-[4/5] bg-gradient-to-br from-gold-100 to-gold-200 flex items-center justify-center">
                  <div className="text-center p-8">
                    <Heart className="w-20 h-20 text-gold-400 mx-auto mb-6" />
                    <p className="font-serif text-2xl text-gold-700">
                      Anılarınız
                      <br />
                      Sizi Bekliyor
                    </p>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-gold-300/30 rounded-full blur-2xl" />
              <div className="absolute -top-6 -left-6 w-24 h-24 bg-gold-200/40 rounded-full blur-2xl" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-wedding-black text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-serif text-4xl font-bold mb-6">
              Hemen <span className="text-gold-400">Başlayın</span>
            </h2>
            <p className="text-white/70 text-lg mb-10 max-w-xl mx-auto">
              Düğününüz için özel sayfanızı oluşturun, konuklarınızla anılarınızı
              paylaşın.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/login"
                className="flex items-center gap-2 px-8 py-4 bg-gold-400 text-wedding-black rounded-full font-medium hover:bg-gold-300 transition-colors"
              >
                <Heart className="w-5 h-5" />
                Çift Girişi
              </Link>
              <Link
                href="/admin-login"
                className="flex items-center gap-2 px-8 py-4 bg-white/10 text-white rounded-full font-medium hover:bg-white/20 transition-colors"
              >
                Yönetici Girişi
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

