"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useDropzone } from "react-dropzone";
import {
  Heart,
  Upload,
  ImageIcon,
  Video,
  Send,
  CheckCircle,
  X,
  Camera,
  Sparkles,
  Loader2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Couple } from "@/types";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";

export default function GuestUploadPage() {
  const params = useParams();
  const slug = params.slug as string;
  const supabase = createClient();

  const [couple, setCouple] = useState<Couple | null>(null);
  const [loading, setLoading] = useState(true);
  const [files, setFiles] = useState<
    Array<{
      file: File;
      preview: string;
      note: string;
      progress: number;
      uploading: boolean;
      done: boolean;
    }>
  >([]);
  const [allDone, setAllDone] = useState(false);

  useEffect(() => {
    fetchCouple();
  }, [slug]);

  async function fetchCouple() {
    const { data, error } = await supabase
      .from("couples")
      .select("*")
      .eq("slug", slug)
      .single();

    if (error || !data) {
      toast.error("Bu sayfa bulunamadı.");
      setLoading(false);
      return;
    }

    setCouple(data);
    setLoading(false);
  }

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles = acceptedFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      note: "",
      progress: 0,
      uploading: false,
      done: false,
    }));
    setFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [],
      "video/*": [],
    },
    multiple: true,
  });

  function updateNote(index: number, note: string) {
    setFiles((prev) =>
      prev.map((f, i) => (i === index ? { ...f, note } : f))
    );
  }

  function removeFile(index: number) {
    setFiles((prev) => {
      const newFiles = [...prev];
      URL.revokeObjectURL(newFiles[index].preview);
      newFiles.splice(index, 1);
      return newFiles;
    });
  }

   async function uploadAll() {
    if (!couple) return;

    setFiles((prev) =>
      prev.map((f) => (f.done ? f : { ...f, uploading: true }))
    );

    for (let i = 0; i < files.length; i++) {
      if (files[i].done) continue;

      const formData = new FormData();
      formData.append("file", files[i].file);
      formData.append("note", files[i].note || "");
      formData.append("slug", slug);

      setFiles((prev) =>
        prev.map((f, idx) =>
          idx === i ? { ...f, progress: 30 } : f
        )
      );

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        console.error("Upload API error:", err);

        toast.error(`${files[i].file.name} yüklenirken hata oluştu.`);

        setFiles((prev) =>
          prev.map((f, idx) =>
            idx === i
              ? { ...f, uploading: false, progress: 0 }
              : f
          )
        );

        continue;
      }

      setFiles((prev) =>
        prev.map((f, idx) =>
          idx === i
            ? { ...f, progress: 100, uploading: false, done: true }
            : f
        )
      );
    }

    setAllDone(true);
    toast.success("Tüm dosyalar başarıyla yüklendi!");
  }
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-gold-400 animate-spin" />
      </div>
    );
  }

  if (!couple) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <X className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h1 className="font-serif text-2xl font-bold text-wedding-black mb-2">
            Sayfa Bulunamadı
          </h1>
          <p className="text-wedding-gray">
            Bu link geçersiz veya süresi dolmuş olabilir.
          </p>
        </div>
      </div>
    );
  }

  const uploadedCount = files.filter((f) => f.done).length;
  const totalCount = files.length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-cream-50 to-wedding-cream py-24 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Welcome */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold-100 text-gold-700 text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            <span>Düğün Anıları</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-wedding-black mb-4">
            {couple.names}
          </h1>
          {couple.wedding_date && (
            <p className="text-wedding-gray text-lg">
              {formatDate(couple.wedding_date)}
            </p>
          )}
          <p className="text-wedding-gray mt-4 max-w-md mx-auto">
            Bu özel günde çektiğiniz fotoğraf ve videoları paylaşarak
            çifte unutulmaz bir hediye bırakın.
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {!allDone ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Dropzone */}
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-3xl p-10 text-center cursor-pointer transition-all ${
                  isDragActive
                    ? "border-gold-400 bg-gold-50"
                    : "border-wedding-light bg-white/50 hover:bg-white hover:border-gold-300"
                }`}
              >
                <input {...getInputProps()} />
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gold-100 flex items-center justify-center">
                  {isDragActive ? (
                    <Camera className="w-8 h-8 text-gold-500" />
                  ) : (
                    <Upload className="w-8 h-8 text-gold-500" />
                  )}
                </div>
                <p className="text-lg font-medium text-wedding-black mb-2">
                  {isDragActive
                    ? "Dosyaları buraya bırakın!"
                    : "Fotoğraf ve Video Yükleyin"}
                </p>
                <p className="text-sm text-wedding-gray">
                  Dosyaları sürükleyip bırakın veya tıklayarak seçin.
                </p>
                <div className="flex items-center justify-center gap-4 mt-4 text-xs text-wedding-gray">
                  <span className="flex items-center gap-1">
                    <ImageIcon className="w-3 h-3" /> Fotoğraf
                  </span>
                  <span className="flex items-center gap-1">
                    <Video className="w-3 h-3" /> Video
                  </span>
                </div>
              </div>

              {/* File List */}
              {files.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-8 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-wedding-black">
                      Yüklemeye Hazır ({files.length})
                    </h3>
                    {uploadedCount > 0 && (
                      <span className="text-sm text-gold-600">
                        {uploadedCount}/{totalCount} tamamlandı
                      </span>
                    )}
                  </div>

                  {files.map((file, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`glass rounded-2xl p-4 ${
                        file.done ? "border-green-300 bg-green-50/50" : ""
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        {/* Preview */}
                        <div className="w-20 h-20 rounded-xl overflow-hidden bg-wedding-light shrink-0">
                          {file.file.type.startsWith("video/") ? (
                            <video
                              src={file.preview}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <img
                              src={file.preview}
                              alt={file.file.name}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-2">
                            <p className="font-medium text-wedding-black truncate">
                              {file.file.name}
                            </p>
                            {!file.uploading && !file.done && (
                              <button
                                onClick={() => removeFile(index)}
                                className="p-1 rounded hover:bg-red-50 text-red-400 transition-colors"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            )}
                            {file.done && (
                              <CheckCircle className="w-5 h-5 text-green-500" />
                            )}
                          </div>

                          {/* Progress */}
                          {file.uploading && (
                            <div className="mb-3">
                              <div className="h-2 rounded-full bg-wedding-light overflow-hidden">
                                <motion.div
                                  className="h-full bg-gradient-to-r from-gold-400 to-gold-500 rounded-full"
                                  initial={{ width: 0 }}
                                  animate={{ width: `${file.progress}%` }}
                                  transition={{ duration: 0.3 }}
                                />
                              </div>
                              <p className="text-xs text-wedding-gray mt-1">
                                Yükleniyor... {file.progress}%
                              </p>
                            </div>
                          )}

                          {/* Note Input */}
                          {!file.done && (
                            <input
                              type="text"
                              value={file.note}
                              onChange={(e) =>
                                updateNote(index, e.target.value)
                              }
                              placeholder="Bir not ekleyin (isteğe bağlı)..."
                              className="w-full px-3 py-2 rounded-lg border border-wedding-light bg-white/80 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400"
                              disabled={file.uploading}
                            />
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}

                  {/* Upload Button */}
                  <button
                    onClick={uploadAll}
                    disabled={
                      files.length === 0 || files.every((f) => f.uploading || f.done)
                    }
                    className="w-full py-4 bg-gradient-to-r from-gold-400 to-gold-500 text-white rounded-xl font-medium shadow-gold hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <Send className="w-5 h-5" />
                    {uploadedCount > 0
                      ? `Kalan ${files.length - uploadedCount} Dosyayı Yükle`
                      : "Tümünü Yükle"}
                  </button>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-20"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                className="w-24 h-24 mx-auto mb-8 rounded-full bg-green-100 flex items-center justify-center"
              >
                <CheckCircle className="w-12 h-12 text-green-500" />
              </motion.div>
              <h2 className="font-serif text-3xl font-bold text-wedding-black mb-4">
                Teşekkürler!
              </h2>
              <p className="text-wedding-gray max-w-md mx-auto mb-8">
                {couple.names} çiftine gönderdiğiniz {files.length} anı başarıyla
                iletildi. Bu özel günlerinde onlarla olduğunuz için teşekkürler!
              </p>
              <button
                onClick={() => {
                  setFiles([]);
                  setAllDone(false);
                }}
                className="px-6 py-3 bg-gold-100 text-gold-700 rounded-xl font-medium hover:bg-gold-200 transition-colors"
              >
                Yeni Dosyalar Yükle
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

