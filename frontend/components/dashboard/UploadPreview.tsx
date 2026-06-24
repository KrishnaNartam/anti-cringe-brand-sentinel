import { useState } from "react";

type CompressionInfo = {
  beforeBytes: number;
  afterBytes: number;
};

type UploadedImageAsset = {
  id: string;
  file: File;
  previewUrl: string;
  compressionInfo: CompressionInfo;
};

type UploadPreviewProps = {
  assets: UploadedImageAsset[];
  onFilesSelected: (files: File[]) => void;
  onReplaceAsset: (assetId: string, file: File) => void;
  onRemoveAsset: (assetId: string) => void;
  onMoveAsset: (assetId: string, direction: "up" | "down") => void;
  formatBytes: (bytes: number) => string;
  maxImages?: number;
};

export function UploadPreview({
  assets,
  onFilesSelected,
  onReplaceAsset,
  onRemoveAsset,
  onMoveAsset,
  formatBytes,
  maxImages = 4
}: UploadPreviewProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const uploadedCount = assets.length;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <label className="text-xs font-black text-[#24292b] dark:text-white/75">Creative assets</label>
        <span className="rounded-full border border-black/[0.07] bg-[#f2f1ed] px-2.5 py-1 text-[9px] font-bold text-black/45 dark:border-white/[0.08] dark:bg-white/[0.05] dark:text-white/45">
          {uploadedCount} / {maxImages} uploaded
        </span>
      </div>

      <label
        className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-[20px] border border-dashed p-5 text-center transition-all duration-200 ${
          isDragActive
            ? "border-[#e87559] bg-[#fff4ef]"
            : "border-black/15 bg-white hover:border-[#e87559]/60 hover:bg-[#fffaf7] dark:border-white/15 dark:bg-white/[0.03] dark:hover:border-[#e87559]/50 dark:hover:bg-[#e87559]/5"
        }`}
        onDragEnter={() => setIsDragActive(true)}
        onDragLeave={() => setIsDragActive(false)}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragActive(true);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragActive(false);
          onFilesSelected(Array.from(event.dataTransfer.files));
        }}
      >
        <input
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          onChange={(event) => {
            onFilesSelected(Array.from(event.target.files ?? []));
            event.currentTarget.value = "";
          }}
        />

        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-black/[0.07] bg-[#f2f1ed] text-black/40 shadow-inner transition-colors group-hover:border-[#e87559]/30 group-hover:text-[#d96549] dark:border-white/[0.08] dark:bg-white/[0.05] dark:text-white/40">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
        </div>

        <div className="space-y-1 mt-3">
          <p className="text-xs font-semibold text-slate-750 dark:text-slate-350">
            Drag & drop 1-4 creative assets, or{" "}
            <span className="text-[#d96549] hover:underline">browse</span>
          </p>
          <p className="text-[10px] text-slate-500 font-medium">Supports PNG, JPG, WebP up to 12MB each</p>
        </div>
      </label>

      {assets.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {assets.map((asset, index) => (
            <article
              key={asset.id}
              className="bg-slate-50 dark:bg-slate-900/30 border border-slate-200 dark:border-slate-850 rounded-xl overflow-hidden"
            >
              <div className="relative aspect-video bg-slate-100 dark:bg-slate-950/60 flex items-center justify-center overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="w-full h-full object-contain" src={asset.previewUrl} alt={`Uploaded asset ${index + 1}`} />
                <span className="absolute left-2 top-2 text-[10px] font-black text-white bg-slate-950/70 px-2 py-1 rounded">
                  Image {index + 1}
                </span>
              </div>

              <div className="p-3 space-y-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-750 dark:text-slate-300 truncate" title={asset.file.name}>
                    {asset.file.name}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-500 font-semibold">
                    {formatBytes(asset.compressionInfo.beforeBytes)} to {formatBytes(asset.compressionInfo.afterBytes)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <label className="text-[10px] font-bold text-slate-650 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-800 px-2 py-1 rounded-lg cursor-pointer transition-colors">
                    Replace
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) {
                          onReplaceAsset(asset.id, file);
                        }
                        event.currentTarget.value = "";
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => onMoveAsset(asset.id, "up")}
                    disabled={index === 0}
                    className="text-[10px] font-bold text-slate-650 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-800 px-2 py-1 rounded-lg transition-colors disabled:opacity-40"
                  >
                    Up
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveAsset(asset.id, "down")}
                    disabled={index === assets.length - 1}
                    className="text-[10px] font-bold text-slate-650 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-800 px-2 py-1 rounded-lg transition-colors disabled:opacity-40"
                  >
                    Down
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveAsset(asset.id)}
                    className="text-[10px] font-bold text-rose-650 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/25 px-2 py-1 rounded-lg transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="relative w-full aspect-video rounded-xl bg-slate-100 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 overflow-hidden flex items-center justify-center shadow-inner">
          <div className="text-center p-4">
            <svg className="w-8 h-8 text-slate-400 dark:text-slate-650 mx-auto mb-1.5 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-[11px] text-slate-500 font-semibold">Image preview grid</p>
          </div>
        </div>
      )}
    </div>
  );
}

export type { CompressionInfo, UploadedImageAsset };
