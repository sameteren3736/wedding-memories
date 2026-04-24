"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Heart,
  QrCode,
  Link as LinkIcon,
  Copy,
  Check,
  Download,
  Trash2,
  ImageIcon,
  Video,
  Search,
  HardDrive,
  Clock,
  Filter,
  Settings,
  X,
  CheckSquare,
  Square,
  Archive,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { requireAuth, getCurrentUser } from "@/lib/auth";
import { Couple, Upload, FilterOptions } from "@/types";
import { toast } from "sonner";
import { QRCodeDisplay } from "@/components/qr-code";
import { MasonryGrid } from "@/components/masonry-grid";
import {
  formatFileSize,
  getUploadUrl,
  getDaysUntilExpiration,
  formatDateTime,
} from "@/lib/utils";
import JSZip from "jszip";
import { saveAs } from "file-saver";

export default function DashboardPage() {
  const router = useRouter();
  const supabase = createClient();
  const [couple, setCouple] = useState<Couple | null>(null);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [filteredUploads, setFilteredUploads] = useState<Upload[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [filters, setFilters] = useState<FilterOptions>({
    type: "all",
    search: "",
    sort: "newest",
  });
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      router.push("/login");
      return;
    }
    if (user.is_admin) {
      router.push("/admin");
      return;
    }
    fetchData(user.phone);
  }, [router]);

  async function fetchData(phone: string) {
    try {
      // Fetch couple data
      const { data: coupleData, error: coupleError } = await supabase
        .from("couples")
        .select("*")
        .eq("phone", phone)
        .single();

      if (coupleError || !coupleData) {
        toast.error("Veriler yüklenirken hata oluştu.");
        return;
      }

      setCouple(coupleData);

      // Fetch uploads
      const { data: uploadsData, error: uploadsError } = await supabase
        .from("uploads")
        .select("*")
        .eq("couple_id", coupleData.id)
        .order("created_at", { ascending: false });

      if (uploadsError) {
        toast.error("Yüklemeler yüklenirken hata oluştu.");
        return;
      }

      setUploads(uploadsData || []);
      setFilteredUploads(uploadsData || []);
    } finally {
      setLoading(false);
    }
  }

  // Apply filters
  useEffect(() => {
    let result = [...uploads];

    if (filters.type !== "all") {
      result = result.filter((u) => u.file_type === filters.type);
    }

    if (filters.search) {
      const search = filters.search.toLowerCase();
      result = result.filter(
        (u) =>
          u.note?.toLowerCase().includes(search) ||
          u.file_name.toLowerCase().includes(search)
      );
    }

    if (filters.sort === "oldest") {
      result.reverse();
    }

    setFilteredUploads(result);
  }, [filters, uploads]);

  function copyUploadLink() {
    if (!couple) return;
    navigator.clipboard.writeText(getUploadUrl(couple.slug));
    setCopiedLink(true);
    toast.success("Link kopyalandı!");
    setTimeout(() => setCopiedLink(false), 2000);
  }

  function toggleSelection(id: string) {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  }

  function selectAll() {
    if (selectedIds.size === filteredUploads.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredUploads.map((u) => u.id)));
    }
  }

  async function deleteSelected() {
    if (!confirm("Seçili dosyaları silmek istediğinize emin misiniz?")) return;

    const idsToDelete = Array.from(selectedIds);

    for (const id of idsToDelete) {
      const upload = uploads.find((u) => u.id === id);
      if (upload) {
        // Delete from storage
        const filePath = upload.file_url.split("/").pop();
        if (filePath && couple) {
          await supabase.storage
            .from("wedding-memories")
            .remove([`${couple.slug}/${filePath}`]);
        }

        // Delete from database
        await supabase.from("uploads").delete().eq("id", id);
      }
    }

    toast.success(`${idsToDelete.length} dosya silindi.`);
    setSelectedIds(new Set());
    if (couple) fetchData(couple.phone);
  }

  async function downloadSingle(upload: Upload) {
    try {
      const response = await fetch(upload.file_url);
      const blob = await response.blob();
      saveAs(blob, upload.file_name);
      toast.success("İndirme başlatıldı.");
    } catch {
      toast.error("İndirme başarısız oldu.");
    }
  }

  async function downloadAllAsZip() {
    if (filteredUploads.length === 0) {
      toast.error("İndirilecek dosya bulunmuyor.");
      return;
    }

    toast.loading("ZIP dosyası hazırlanıyor...");

    try {
      const zip = new JSZip();
      const folder = zip.folder(`${couple?.slug || "wedding"}-anilar`);

      for (let i = 0; i < filteredUploads.length; i++) {
        const upload = filteredUploads[i];
        const response = await fetch(upload.file_url);
        const blob = await response.blob();
        folder?.file(upload.file_name, blob);
      }

      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, `${couple?.names || "dugun"}-anilar.zip`);
      toast.success("ZIP dosyası indirildi!");
    } catch {
      toast.error("ZIP oluşturulurken hata oluştu.");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-gold-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!couple) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-wedding-gray">Veriler yüklenemedi.</p>
      </div>
    );
  }

  const daysLeft = getDaysUntilExpiration(couple.expires_at);
  const imageCount = uploads.filter((u) => u.file_type === "image").length;
  const videoCount = uploads.filter((u) => u.file_type === "video").length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-cream-50 to-wedding-cream py-24 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <h1 className="font-serif text-4xl font-bold text-wedding-black mb-2">
            Hoş Geldiniz,{" "}
            <span className="gradient-gold-text">{couple.names}</span>
          </h1>
          <p className="text-wedding-gray">
            Düğün anılarınızı buradan yönetebilirsiniz.
          </p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {[
            {
              icon: <ImageIcon className="w-5 h-5" />,
              label: "Fotoğraf",
              value: imageCount,
            },
            {
              icon: <Video className="w-5 h-5" />,
              label: "Video",
              value: videoCount,
            },
            {
              icon: <HardDrive className="w-5 h-5" />,
              label: "Depolama",
              value: formatFileSize(couple.storage_used),
            },
            {
              icon: <Clock className="w-5 h-5" />,
              label: "Kalan Süre",
              value: `${daysLeft} gün`,
              warning: daysLeft < 30,
            },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`glass rounded-2xl p-5 ${
                stat.warning ? "border-red-300" : ""
              }`}
            >
              <div className="w-10 h-10 rounded-lg bg-gold-100 flex items-center justify-center text-gold-500 mb-3">
                {stat.icon}
              </div>
              <p className="text-2xl font-bold text-wedding-black">
                {stat.value}
              </p>
              <p className="text-sm text-wedding-gray">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* QR & Link Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10"
        >
          <div className="glass rounded-2xl p-8 text-center">
            <h3 className="font-serif text-lg font-semibold mb-4">
              QR Kodunuz
            </h3>
            <div className="flex justify-center">
              <QRCodeDisplay
                value={getUploadUrl(couple.slug)}
                size={180}
                downloadName={`${couple.slug}-qr`}
              />
            </div>
            <p className="text-xs text-wedding-gray mt-4">
              Konuklarınız bu QR kodu tarayarak fotoğraf yükleyebilir.
            </p>
          </div>

          <div className="glass rounded-2xl p-8 flex flex-col justify-center">
            <h3 className="font-serif text-lg font-semibold mb-4">
              Paylaşım Linki
            </h3>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 px-4 py-3 rounded-xl bg-wedding-light/50 text-sm text-wedding-gray truncate">
                {getUploadUrl(couple.slug)}
              </div>
              <button
                onClick={copyUploadLink}
                className="p-3 rounded-xl bg-gold-100 text-gold-600 hover:bg-gold-200 transition-colors"
              >
                {copiedLink ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <Copy className="w-5 h-5" />
                )}
              </button>
            </div>
            <p className="text-xs text-wedding-gray">
              Bu linki konuklarınızla paylaşabilirsiniz.
            </p>
          </div>
        </motion.div>

        {/* Gallery Controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <h2 className="font-serif text-2xl font-bold text-wedding-black">
            Anı Galerisi
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-wedding-gray" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) =>
                  setFilters({ ...filters, search: e.target.value })
                }
                placeholder="Notlarda ara..."
                className="pl-9 pr-4 py-2 rounded-xl border border-wedding-light bg-white/80 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400 w-48"
              />
            </div>

            {/* Type Filter */}
            <select
              value={filters.type}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  type: e.target.value as FilterOptions["type"],
                })
              }
              className="px-4 py-2 rounded-xl border border-wedding-light bg-white/80 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400"
            >
              <option value="all">Tümü</option>
              <option value="image">Fotoğraf</option>
              <option value="video">Video</option>
            </select>

            {/* Sort */}
            <select
              value={filters.sort}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  sort: e.target.value as FilterOptions["sort"],
                })
              }
              className="px-4 py-2 rounded-xl border border-wedding-light bg-white/80 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400"
            >
              <option value="newest">En Yeni</option>
              <option value="oldest">En Eski</option>
            </select>
          </div>
        </div>

        {/* Bulk Actions */}
        {uploads.length > 0 && (
          <div className="flex items-center gap-3 mb-6">
            <button
              onClick={selectAll}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/80 border border-wedding-light text-sm hover:bg-wedding-light transition-colors"
            >
              {selectedIds.size === filteredUploads.length &&
              filteredUploads.length > 0 ? (
                <CheckSquare className="w-4 h-4 text-gold-500" />
              ) : (
                <Square className="w-4 h-4" />
              )}
              Tümünü Seç
            </button>

            {selectedIds.size > 0 && (
              <>
                <button
                  onClick={deleteSelected}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 text-red-600 text-sm hover:bg-red-100 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Sil ({selectedIds.size})
                </button>
              </>
            )}

            <button
              onClick={downloadAllAsZip}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gold-100 text-gold-700 text-sm hover:bg-gold-200 transition-colors ml-auto"
            >
              <Archive className="w-4 h-4" />
              Tümünü ZIP İndir
            </button>
          </div>
        )}

        {/* Gallery */}
        {filteredUploads.length === 0 ? (
          <div className="glass rounded-2xl p-12 text-center">
            <Heart className="w-12 h-12 text-gold-300 mx-auto mb-4" />
            <p className="text-wedding-gray mb-2">Henüz anı yüklenmemiş.</p>
            <p className="text-sm text-wedding-gray">
              QR kodunuzu konuklarınızla paylaşarak ilk anıları toplamaya
              başlayın!
            </p>
          </div>
        ) : (
          <MasonryGrid
            uploads={filteredUploads}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelection}
            onDownload={downloadSingle}
            onDelete={(id) => {
              const upload = uploads.find((u) => u.id === id);
              if (upload) {
                supabase
                  .from("uploads")
                  .delete()
                  .eq("id", id)
                  .then(() => {
                    const filePath = upload.file_url.split("/").pop();
                    if (filePath) {
                      supabase.storage
                        .from("wedding-memories")
                        .remove([`${couple.slug}/${filePath}`]);
                    }
                    toast.success("Dosya silindi.");
                    fetchData(couple.phone);
                  });
              }
            }}
          />
        )}
      </div>
    </div>
  );
}

