"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Upload, X, Search, Loader2, Check, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import type { MediaAssetRecord } from "@/lib/cms-types";
import { imageProfile, imageWarning } from "@/lib/media-performance";

export function MediaPickerModal({
  open,
  initialAlt = "",
  onClose,
  onSelect,
}: {
  open: boolean;
  initialAlt?: string;
  onClose: () => void;
  onSelect: (selected: { url: string; alt: string; caption?: string }) => void;
}) {
  const [assets, setAssets] = useState<MediaAssetRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [altText, setAltText] = useState(initialAlt);
  const [selectedAsset, setSelectedAsset] = useState<MediaAssetRecord | null>(null);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    setAltText(initialAlt);
    if (!open) setSelectedAsset(null);
  }, [initialAlt, open]);

  const loadAssets = useCallback(async (q = "") => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/media?search=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.assets)) {
        setAssets(data.assets);
      }
    } catch {
      toast.error("Failed loading media library.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      loadAssets(search);
    }
  }, [open, search, loadAssets]);

  if (!open) return null;

  async function handleFileUpload(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("altText", altText.trim() || file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.asset) {
        toast.error(data.error || "Image upload failed.");
        return;
      }
      toast.success("Image converted to WebP and uploaded!");
      const uploaded = data.asset as MediaAssetRecord;
      setAssets((prev) => [uploaded, ...prev]);
      setSelectedAsset(uploaded);
      if (uploaded.alt_text && !altText.trim()) {
        setAltText(uploaded.alt_text);
      }
    } catch {
      toast.error("Upload request failed.");
    } finally {
      setUploading(false);
    }
  }

  function confirmSelection() {
    if (!selectedAsset) return;
    const finalAlt = altText.trim() || selectedAsset.alt_text.trim();
    if (finalAlt.length < 3) {
      toast.error("Please enter descriptive alt text for accessibility and SEO.");
      return;
    }
    onSelect({
      url: selectedAsset.public_url,
      alt: finalAlt,
      caption: selectedAsset.caption,
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-4xl max-h-[90vh] bg-[#FCFBF8] rounded-3xl border border-[#EAE3D6] shadow-2xl flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-white border-b border-[#EAE3D6] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#2D1C13]">
              Media Library &amp; Upload
            </h2>
            <p className="text-xs text-[#6B5E55]">
              Upload PNG, JPEG, or WebP images (auto-optimized to WebP with responsive sizes).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-[#FAF7F2] text-[#6B5E55]"
            aria-label="Close media modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {/* Upload Dropzone */}
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const f = e.dataTransfer.files?.[0];
              if (f) handleFileUpload(f);
            }}
            className={`flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl border-2 border-dashed cursor-pointer transition-colors ${
              dragOver
                ? "border-[#C5A059] bg-[#C5A059]/10"
                : "border-[#EAE3D6] bg-white hover:border-[#C5A059]"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#FAF7F2] border border-[#EAE3D6] flex items-center justify-center text-[#9F7A38]">
                {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
              </div>
              <div>
                <p className="text-sm font-bold text-[#2D1C13]">
                  {uploading ? "Converting to WebP..." : "Drag & drop an image or click to upload"}
                </p>
                <p className="text-xs text-[#6B5E55]">
                  Auto-validates file type &amp; creates 480w / 800w / 1200w WebP variants
                </p>
              </div>
            </div>
            <span className="px-4 py-2 rounded-xl bg-[#2D1C13] text-white text-xs font-semibold shrink-0">
              Choose Image
            </span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileUpload(f);
              }}
            />
          </label>

          {/* Alt Text & Search */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#2D1C13] mb-1">
                Image Alt Text (Required for SEO &amp; Accessibility)
              </label>
              <input
                type="text"
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                placeholder="Describe what is shown in the image..."
                className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#2D1C13] mb-1">
                Search Library
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-[#6B5E55] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter by filename or alt text..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#EAE3D6] bg-white text-sm"
                />
              </div>
            </div>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="py-12 flex items-center justify-center text-sm text-[#6B5E55] gap-2">
              <Loader2 className="w-4 h-4 animate-spin" /> Loading media assets...
            </div>
          ) : assets.length === 0 ? (
            <div className="py-12 text-center bg-white rounded-2xl border border-[#EAE3D6] space-y-2">
              <ImageIcon className="w-8 h-8 text-[#C5A059] mx-auto" />
              <p className="text-sm font-semibold text-[#2D1C13]">No uploaded media assets yet</p>
              <p className="text-xs text-[#6B5E55]">
                Upload a new image above to optimize it as WebP and select it.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {assets.map((asset) => {
                const isSelected = selectedAsset?.id === asset.id;
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => {
                      setSelectedAsset(asset);
                      if (!altText.trim() && asset.alt_text) setAltText(asset.alt_text);
                    }}
                    className={`group text-left rounded-2xl border overflow-hidden bg-white transition-all ${
                      isSelected
                        ? "border-[#C5A059] ring-2 ring-[#C5A059]/35"
                        : "border-[#EAE3D6] hover:border-[#C5A059]/60"
                    }`}
                  >
                    <div className="aspect-[4/3] bg-[#FAF7F2] relative overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imageProfile(asset).thumbnail}
                        loading="lazy"
                        alt={asset.alt_text || asset.filename}
                        className="w-full h-full object-cover"
                      />
                      {isSelected && (
                        <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#2D1C13] text-[#C5A059] flex items-center justify-center shadow">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                    <div className="p-2.5 space-y-0.5">
                      <p className="text-xs font-semibold text-[#2D1C13] truncate">
                        {asset.filename}
                      </p>
                      <p className="text-[10.5px] text-[#6B5E55] truncate">
                        {asset.width}x{asset.height} • {Math.round(asset.size_bytes / 1024)} KB
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {selectedAsset && <div role="status" className="px-6 py-2 text-xs text-[#0B362A]">
          Mobile estimate at up to 800px · {Math.ceil(imageProfile(selectedAsset).mobileBytes / 1024)} KB
          <span className="ml-2 font-semibold text-amber-900">{imageWarning(imageProfile(selectedAsset))}</span>
        </div>}
        <div className="px-6 py-3.5 bg-white border-t border-[#EAE3D6] flex items-center justify-between gap-3">
          <p className="text-xs text-[#6B5E55] truncate">
            {selectedAsset
              ? `Selected: ${selectedAsset.filename} (${selectedAsset.public_url})`
              : "Select or upload an image above"}
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#EAE3D6] text-xs font-semibold text-[#2D1C13] hover:bg-[#FAF7F2]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!selectedAsset || uploading}
              onClick={confirmSelection}
              className="px-5 py-2 rounded-xl bg-[#2D1C13] text-white text-xs font-bold hover:bg-[#1a0a05] disabled:opacity-45"
            >
              Use Selected Image
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
