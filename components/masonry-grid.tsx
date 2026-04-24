"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Download,
  Trash2,
  Square,
  CheckSquare,
  Play,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Upload } from "@/types";
import { formatDateTime } from "@/lib/utils";

interface MasonryGridProps {
  uploads: Upload[];
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onDownload: (upload: Upload) => void;
  onDelete: (id: string) => void;
}

export function MasonryGrid({
  uploads,
  selectedIds,
  onToggleSelect,
  onDownload,
  onDelete,
}: MasonryGridProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const columns: Upload[][] = [[], [], []];
  uploads.forEach((upload, i) => {
    columns[i % 3].push(upload);
  });

  function openLightbox(index: number) {
    setLightboxIndex(index);
  }

  function closeLightbox() {
    setLightboxIndex(null);
  }

  function nextImage() {
    if (lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex + 1) % uploads.length);
  }

  function prevImage() {
    if (lightboxIndex === null) return;
    setLightboxIndex(
      lightboxIndex === 0 ? uploads.length - 1 : lightboxIndex - 1
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {columns.map((column, colIndex) => (
          <div key={colIndex} className="flex flex-col gap-4">
            {column.map((upload, index) => {
              const globalIndex = colIndex + index * 3;
              const isSelected = selectedIds.has(upload.id);

              return (
                <motion.div
                  key={upload.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`group relative rounded-2xl overflow-hidden bg-white shadow-soft hover:shadow-elevated transition-all ${
                    isSelected ? "ring-2 ring-gold-400" : ""
                  }`}
                >
                  {/* Selection Checkbox */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSelect(upload.id);
                    }}
                    className="absolute top-3 left-3 z-20 p-1.5 rounded-lg bg-white/90 backdrop-blur shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    {isSelected ? (
                      <CheckSquare className="w-4 h-4 text-gold-500" />
                    ) : (
                      <Square className="w-4 h-4 text-wedding-gray" />
                    )}
                  </button>

                  {/* Media */}
                  <div
                    className="relative cursor-pointer"
                    onClick={() => openLightbox(globalIndex)}
                  >
                    {upload.file_type === "video" ? (
                      <>
                        <video
                          src={upload.file_url}
                          className="w-full aspect-video object-cover"
                          preload="metadata"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                          <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
                            <Play className="w-5 h-5 text-wedding-black ml-0.5" />
                          </div>
                        </div>
                      </>
                    ) : (
                      <img
                        src={upload.file_url}
                        alt={upload.file_name}
                        className="w-full object-cover"
                        loading="lazy"
                      />
                    )}

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                        <div className="text-white text-xs">
                          {formatDateTime(upload.created_at)}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDownload(upload);
                            }}
                            className="p-2 rounded-lg bg-white/20 backdrop-blur text-white hover:bg-white/30 transition-colors"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDelete(upload.id);
                            }}
                            className="p-2 rounded-lg bg-white/20 backdrop-blur text-white hover:bg-red-500/80 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Note */}
                  {upload.note && (
                    <div className="p-3 bg-white">
                      <p className="text-sm text-wedding-gray line-clamp-2">
                        {upload.note}
                      </p>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && uploads[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
          onClick={closeLightbox}
        >
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              prevImage();
            }}
            className="absolute left-4 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              nextImage();
            }}
            className="absolute right-4 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div
            className="max-w-5xl max-h-[85vh] mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            {uploads[lightboxIndex].file_type === "video" ? (
              <video
                src={uploads[lightboxIndex].file_url}
                controls
                className="max-w-full max-h-[80vh] rounded-lg"
                autoPlay
              />
            ) : (
              <img
                src={uploads[lightboxIndex].file_url}
                alt={uploads[lightboxIndex].file_name}
                className="max-w-full max-h-[80vh] object-contain rounded-lg"
              />
            )}
            {uploads[lightboxIndex].note && (
              <p className="text-center text-white/80 mt-4">
                {uploads[lightboxIndex].note}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}

