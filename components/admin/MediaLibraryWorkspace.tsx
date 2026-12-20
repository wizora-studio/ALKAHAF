"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Upload,
  Search,
  Trash2,
  RefreshCw,
  Save,
  Loader2,
  Image as ImageIcon,
  ShieldAlert,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import type { MediaAssetRecord } from "@/lib/cms-types";
import { imageProfile, imageWarning } from "@/lib/media-performance";

export default function MediaLibraryWorkspace() {
  const [assets, setAssets] = useState<MediaAssetRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");
  const [usageFilter, setUsageFilter] = useState<"all" | "in_use" | "unused">("all");
  const [uploadAlt, setUploadAlt] = useState("");
  const [uploadCaption, setUploadCaption] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [editingAlt, setEditingAlt] = useState<Record<string, { alt: string; caption: string }>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadAssets = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ search, usage: usageFilter });
      const res = await fetch(`/api/admin/media?${qs.toString()}`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.assets)) {
        setAssets(data.assets);
        const edits: Record<string, { alt: string; caption: string }> = {};
        for (const a of data.assets as MediaAssetRecord[]) {
          edits[a.id] = { alt: a.alt_text, caption: a.caption };
        }
        setEditingAlt(edits);
      }
    } catch {
      toast.error("Failed loading media library.");
    } finally {
      setLoading(false);
    }
  }, [search, usageFilter]);

  useEffect(() => {
    loadAssets();
  }, [loadAssets]);

  async function handleUpload(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append(
        "altText",
        uploadAlt.trim() || file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
      );
      fd.append("caption", uploadCaption.trim());
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Upload failed.");
        return;
      }
      toast.success(`Uploaded & optimized ${data.asset.filename} to WebP.`);
      setUploadAlt("");
      setUploadCaption("");
      await loadAssets();
    } catch {
      toast.error("Network error uploading file.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveMeta(id: string) {
    const val = editingAlt[id];
    if (!val) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/media/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alt_text: val.alt, caption: val.caption }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed updating metadata.");
        return;
      }
      toast.success("Alt text and caption saved.");
      await loadAssets();
    } finally {
      setBusyId(null);
    }
  }

  async function handleReplaceFile(id: string, file: File) {
    setBusyId(id);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (editingAlt[id]?.alt) fd.append("altText", editingAlt[id].alt);
      const res = await fetch(`/api/admin/media/${id}`, { method: "PUT", body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed replacing file.");
        return;
      }
      toast.success("Asset file replaced and re-optimized as WebP.");
      await loadAssets();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(asset: MediaAssetRecord) {
    setBusyId(asset.id);
    try {
      const res = await fetch(`/api/admin/media/${asset.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Cannot delete asset in use.");
        return;
      }
      toast.success(`Deleted ${asset.filename}.`);
      setAssets((prev) => prev.filter((a) => a.id !== asset.id));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
            Shared Visual &amp; Editorial Assets
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D1C13]">
            Media Library
          </h1>
          <p className="text-sm text-[#6B5E55]">
            Drag &amp; drop images, auto-convert to WebP with responsive sizes, manage alt text, and track where assets are used.
          </p>
        </div>
        <button
          type="button"
          onClick={loadAssets}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#EAE3D6] bg-white text-xs font-semibold text-[#2D1C13] hover:bg-[#FAF7F2]"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {/* Upload Box */}
      <div className="rounded-3xl border border-[#EAE3D6] bg-white p-5 space-y-4 shadow-2xs">
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#2D1C13] mb-1">
              Default Alt Text for Next Upload
            </label>
            <input
              type="text"
              value={uploadAlt}
              onChange={(e) => setUploadAlt(e.target.value)}
              placeholder="e.g. Student reading Noorani Qaida with certified tutor"
              className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#2D1C13] mb-1">
              Caption (Optional)
            </label>
            <input
              type="text"
              value={uploadCaption}
              onChange={(e) => setUploadCaption(e.target.value)}
              placeholder="Optional caption displayed under blog images"
              className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-sm"
            />
          </div>
        </div>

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
            if (f) handleUpload(f);
          }}
          className={`flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl border-2 border-dashed cursor-pointer transition-colors ${
            dragOver
              ? "border-[#C5A059] bg-[#C5A059]/10"
              : "border-[#EAE3D6] bg-[#FAF7F2]/65 hover:border-[#C5A059]"
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white border border-[#EAE3D6] flex items-center justify-center text-[#9F7A38] shadow-2xs">
              {uploading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Upload className="w-6 h-6" />}
            </div>
            <div>
              <p className="text-sm font-bold text-[#2D1C13]">
                {uploading ? "Processing & converting to WebP..." : "Drag & drop images here, or click to browse"}
              </p>
              <p className="text-xs text-[#6B5E55]">
                Validates magic bytes (PNG/JPG/WebP/AVIF, max 10 MB) and creates 480w / 800w / 1200w responsive WebP variants.
              </p>
            </div>
          </div>
          <span className="px-5 py-2.5 rounded-xl bg-[#2D1C13] text-white text-xs font-bold shrink-0">
            Upload Image
          </span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleUpload(f);
            }}
          />
        </label>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 text-[#6B5E55] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search filename, alt text, or caption..."
            className="w-full pl-10 pr-3 py-2 rounded-xl border border-[#EAE3D6] bg-white text-sm"
          />
        </div>
        <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-[#EAE3D6]">
          {(["all", "in_use", "unused"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setUsageFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize ${
                usageFilter === f ? "bg-[#2D1C13] text-white" : "text-[#6B5E55] hover:bg-[#FAF7F2]"
              }`}
            >
              {f.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Assets Grid */}
      {loading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-sm text-[#6B5E55]">
          <Loader2 className="w-5 h-5 animate-spin" /> Loading media assets...
        </div>
      ) : assets.length === 0 ? (
        <div className="py-16 text-center rounded-3xl border border-[#EAE3D6] bg-white space-y-2">
          <ImageIcon className="w-10 h-10 text-[#C5A059] mx-auto" />
          <p className="text-base font-bold text-[#2D1C13]">No media assets found</p>
          <p className="text-xs text-[#6B5E55]">
            Upload an image above to add optimized WebP assets for Visual Page Builder and Blog articles.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {assets.map((asset) => {
            const inUse = (asset.usage_count ?? 0) > 0;
            const editState = editingAlt[asset.id] || {
              alt: asset.alt_text,
              caption: asset.caption,
            };
            const variantKeys = Object.keys(asset.variants || {});

            return (
              <div
                key={asset.id}
                className="rounded-3xl border border-[#EAE3D6] bg-white overflow-hidden flex flex-col shadow-2xs"
              >
                <div className="aspect-[16/10] bg-[#FAF7F2] relative overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageProfile(asset).thumbnail}
                    loading="lazy"
                    alt={asset.alt_text || asset.filename}
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold shadow ${
                      inUse
                        ? "bg-emerald-700 text-white"
                        : "bg-white/95 text-[#2D1C13] border border-[#EAE3D6]"
                    }`}
                  >
                    {inUse ? `In Use (${asset.usage_count})` : "Unused"}
                  </span>
                </div>

                <div className="p-4 space-y-3 flex-1 flex flex-col">
                  <div>
                    <p className="text-sm font-bold text-[#2D1C13] truncate">
                      {asset.filename}
                    </p>
                    <p className="text-[11px] text-[#6B5E55]">
                      {asset.width}x{asset.height}px • {(asset.size_bytes / 1024).toFixed(1)} KB •{" "}
                      {asset.mime_type}
                    </p>
                    {variantKeys.length > 0 && (
                      <p className="text-[10.5px] text-[#9F7A38] font-semibold mt-0.5">
                        Responsive variants: {variantKeys.join(", ")}
                      </p>
                    )}
                    <span className="block text-xs font-semibold text-amber-900">{imageWarning(imageProfile(asset))}</span>
                  </div>

                  <div className="space-y-2">
                    <input
                      type="text"
                      value={editState.alt}
                      onChange={(e) =>
                        setEditingAlt((prev) => ({
                          ...prev,
                          [asset.id]: { ...editState, alt: e.target.value },
                        }))
                      }
                      placeholder="Descriptive alt text..."
                      className="w-full px-3 py-1.5 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs"
                    />
                    <input
                      type="text"
                      value={editState.caption}
                      onChange={(e) =>
                        setEditingAlt((prev) => ({
                          ...prev,
                          [asset.id]: { ...editState, caption: e.target.value },
                        }))
                      }
                      placeholder="Optional caption..."
                      className="w-full px-3 py-1.5 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs"
                    />
                  </div>

                  {inUse && asset.used_in && (
                    <div className="rounded-xl bg-[#FAF7F2] border border-[#EAE3D6] p-2.5 space-y-1">
                      <p className="text-[11px] font-bold text-[#2D1C13] flex items-center gap-1">
                        <ShieldAlert className="w-3.5 h-3.5 text-[#9F7A38]" /> Referenced by:
                      </p>
                      {asset.used_in.slice(0, 3).map((ref, i) => (
                        <Link
                          key={i}
                          href={ref.path}
                          target="_blank"
                          className="flex items-center justify-between text-[11px] text-[#0B362A] hover:underline"
                        >
                          <span className="truncate">{ref.title}</span>
                          <ExternalLink className="w-3 h-3 shrink-0 ml-1" />
                        </Link>
                      ))}
                    </div>
                  )}

                  <div className="pt-2 mt-auto flex items-center justify-between gap-2 border-t border-[#EAE3D6]">
                    <button
                      type="button"
                      disabled={busyId === asset.id}
                      onClick={() => handleSaveMeta(asset.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#2D1C13] text-white text-xs font-semibold hover:bg-[#1a0a05] disabled:opacity-50"
                    >
                      <Save className="w-3 h-3" /> Save Alt
                    </button>

                    <label className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#EAE3D6] bg-[#FAF7F2] text-xs font-semibold text-[#2D1C13] hover:bg-[#F5F1E8] cursor-pointer">
                      <RefreshCw className="w-3 h-3" /> Replace
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleReplaceFile(asset.id, f);
                        }}
                      />
                    </label>

                    <button
                      type="button"
                      disabled={inUse || busyId === asset.id}
                      title={
                        inUse
                          ? "Cannot delete: referenced in published pages or posts"
                          : "Delete media asset"
                      }
                      onClick={() => handleDelete(asset)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
