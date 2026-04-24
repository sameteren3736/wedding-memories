"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Plus,
  Trash2,
  Users,
  HardDrive,
  Calendar,
  Copy,
  Check,
  QrCode,
  Phone,
  Lock,
  User,
  AlertTriangle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { requireAdmin, logoutUser } from "@/lib/auth";
import { Couple } from "@/types";
import { toast } from "sonner";
import { QRCodeDisplay } from "@/components/qr-code";
import {
  formatFileSize,
  generateSlug,
  getUploadUrl,
  formatDate,
  getDaysUntilExpiration,
} from "@/lib/utils";

export default function AdminPage() {
  const router = useRouter();
  const supabase = createClient();
  const [couples, setCouples] = useState<Couple[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  // Form state
  const [brideName, setBrideName] = useState("");
  const [groomName, setGroomName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [weddingDate, setWeddingDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      requireAdmin();
      fetchCouples();
    } catch {
      router.push("/admin-login");
    }
  }, [router]);

  async function fetchCouples() {
    const { data, error } = await supabase
      .from("couples")
      .select("*")
      .eq("is_admin", false)
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Veriler yüklenirken bir hata oluştu.");
      return;
    }

    setCouples(data || []);
    setLoading(false);
  }

  async function handleCreateCouple(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    const slug = generateSlug(brideName, groomName);

    const { error } = await supabase.from("couples").insert({
      bride_name: brideName,
      groom_name: groomName,
      phone,
      password_hash: password,
      slug,
      wedding_date: weddingDate || null,
    });

    if (error) {
      toast.error("Çift oluşturulurken hata: " + error.message);
      setSubmitting(false);
      return;
    }

    toast.success("Çift başarıyla oluşturuldu!");
    setBrideName("");
    setGroomName("");
    setPhone("");
    setPassword("");
    setWeddingDate("");
    setShowForm(false);
    fetchCouples();
    setSubmitting(false);
  }

  async function handleDeleteCouple(id: string, slug: string) {
    if (!confirm("Bu çifti ve tüm dosyalarını silmek istediğinize emin misiniz?"))
      return;

    // Delete storage files first
    const { data: files } = await supabase.storage
      .from("wedding-memories")
      .list(slug);

    if (files && files.length > 0) {
      const filePaths = files.map((f) => `${slug}/${f.name}`);
      await supabase.storage.from("wedding-memories").remove(filePaths);
    }

    const { error } = await supabase.from("couples").delete().eq("id", id);

    if (error) {
      toast.error("Silme işlemi başarısız oldu.");
      return;
    }

    toast.success("Çift başarıyla silindi.");
    fetchCouples();
  }

  function copyUploadLink(slug: string) {
    navigator.clipboard.writeText(getUploadUrl(slug));
    setCopiedSlug(slug);
    toast.success("Link kopyalandı!");
    setTimeout(() => setCopiedSlug(null), 2000);
  }

  const totalStorage = couples.reduce((sum, c) => sum + c.storage_used, 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-gold-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-cream-50 to-wedding-cream py-24 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <h1 className="font-serif text-4xl font-bold text-wedding-black mb-2">
            Yönetim <span className="gradient-gold-text">Paneli</span>
          </h1>
          <p className="text-wedding-gray">
            Tüm çiftleri yönetin, yeni hesaplar oluşturun.
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
          {[
            {
              icon: <Users className="w-6 h-6" />,
              label: "Toplam Çift",
              value: couples.length,
            },
            {
              icon: <HardDrive className="w-6 h-6" />,
              label: "Toplam Depolama",
              value: formatFileSize(totalStorage),
            },
            {
              icon: <Calendar className="w-6 h-6" />,
              label: "Bu Ay Eklenen",
              value: couples.filter(
                (c) =>
                  new Date(c.created_at).getMonth() === new Date().getMonth()
              ).length,
            },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-2xl p-6"
            >
              <div className="w-12 h-12 rounded-xl bg-gold-100 flex items-center justify-center text-gold-500 mb-4">
                {stat.icon}
              </div>
              <p className="text-3xl font-bold text-wedding-black">
                {stat.value}
              </p>
              <p className="text-sm text-wedding-gray">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Create Button */}
        <div className="mb-8">
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-gold-400 to-gold-500 text-white rounded-xl font-medium shadow-gold hover:shadow-lg transition-all"
          >
            <Plus className="w-5 h-5" />
            Yeni Çift Ekle
          </button>
        </div>

        {/* Create Form */}
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="mb-10"
          >
            <div className="glass rounded-2xl p-8">
              <h2 className="font-serif text-xl font-semibold mb-6">
                Yeni Çift Oluştur
              </h2>
              <form
                onSubmit={handleCreateCouple}
                className="grid grid-cols-1 md:grid-cols-2 gap-5"
              >
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Gelin Adı
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gold-400" />
                    <input
                      type="text"
                      value={brideName}
                      onChange={(e) => setBrideName(e.target.value)}
                      placeholder="Ayşe"
                      className="w-full pl-12 pr-4 py-3 rounded-xl border border-wedding-light bg-white/80 focus:outline-none focus:ring-2 focus:ring-gold-400"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Damat Adı
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gold-400" />
                    <input
                      type="text"
                      value={groomName}
                      onChange={(e) => setGroomName(e.target.value)}
                      placeholder="Mehmet"
                      className="w-full pl-12 pr-4 py-3 rounded-xl border border-wedding-light bg-white/80 focus:outline-none focus:ring-2 focus:ring-gold-400"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Telefon
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gold-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+90 555 123 4567"
                      className="w-full pl-12 pr-4 py-3 rounded-xl border border-wedding-light bg-white/80 focus:outline-none focus:ring-2 focus:ring-gold-400"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Şifre
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gold-400" />
                    <input
                      type="text"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Giriş şifresi"
                      className="w-full pl-12 pr-4 py-3 rounded-xl border border-wedding-light bg-white/80 focus:outline-none focus:ring-2 focus:ring-gold-400"
                      required
                    />
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-2">
                    Düğün Tarihi (İsteğe Bağlı)
                  </label>
                  <input
                    type="date"
                    value={weddingDate}
                    onChange={(e) => setWeddingDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-wedding-light bg-white/80 focus:outline-none focus:ring-2 focus:ring-gold-400"
                  />
                </div>
                <div className="md:col-span-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 bg-gradient-to-r from-gold-400 to-gold-500 text-white rounded-xl font-medium shadow-gold hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    {submitting ? "Oluşturuluyor..." : "Çift Oluştur"}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}

        {/* Couples Table */}
        <div className="glass rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-wedding-light">
            <h2 className="font-serif text-xl font-semibold">Tüm Çiftler</h2>
          </div>

          {couples.length === 0 ? (
            <div className="p-12 text-center">
              <AlertTriangle className="w-12 h-12 text-gold-400 mx-auto mb-4" />
              <p className="text-wedding-gray">Henüz kayıtlı çift bulunmuyor.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-wedding-light/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-medium text-wedding-gray">
                      Çift
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-wedding-gray">
                      Telefon
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-wedding-gray">
                      Düğün Tarihi
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-wedding-gray">
                      Depolama
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-wedding-gray">
                      Kalan Süre
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-wedding-gray">
                      İşlemler
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-wedding-light">
                  {couples.map((couple) => (
                    <tr
                      key={couple.id}
                      className="hover:bg-wedding-light/30 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-wedding-black">
                            {couple.names}
                          </p>
                          <p className="text-xs text-wedding-gray">
                            {couple.slug}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-wedding-gray">
                        {couple.phone}
                      </td>
                      <td className="px-6 py-4 text-sm text-wedding-gray">
                        {formatDate(couple.wedding_date)}
                      </td>
                      <td className="px-6 py-4 text-sm text-wedding-gray">
                        {formatFileSize(couple.storage_used)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                            getDaysUntilExpiration(couple.expires_at) < 30
                              ? "bg-red-100 text-red-600"
                              : "bg-green-100 text-green-600"
                          }`}
                        >
                          {getDaysUntilExpiration(couple.expires_at)} gün
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => copyUploadLink(couple.slug)}
                            className="p-2 rounded-lg hover:bg-wedding-light transition-colors"
                            title="Linki Kopyala"
                          >
                            {copiedSlug === couple.slug ? (
                              <Check className="w-4 h-4 text-green-500" />
                            ) : (
                              <Copy className="w-4 h-4 text-wedding-gray" />
                            )}
                          </button>
                          <button
                            onClick={() =>
                              handleDeleteCouple(couple.id, couple.slug)
                            }
                            className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                            title="Sil"
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* QR Codes Section */}
        {couples.length > 0 && (
          <div className="mt-10">
            <h2 className="font-serif text-xl font-semibold mb-6">
              QR Kodlar
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {couples.map((couple) => (
                <div key={couple.id} className="glass rounded-2xl p-6">
                  <div className="text-center mb-4">
                    <p className="font-medium text-wedding-black">
                      {couple.names}
                    </p>
                    <p className="text-xs text-wedding-gray">{couple.slug}</p>
                  </div>
                  <QRCodeDisplay
                    value={getUploadUrl(couple.slug)}
                    downloadName={`${couple.slug}-qr`}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

