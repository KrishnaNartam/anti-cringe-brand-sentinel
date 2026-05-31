import { useState } from "react";

type CompressionInfo = {
  beforeBytes: number;
  afterBytes: number;
};

type UploadPreviewProps = {
  previewUrl: string;
  compressionInfo: CompressionInfo | null;
  onFileSelected: (file: File) => void;
  formatBytes: (bytes: number) => string;
};

export function UploadPreview({ previewUrl, compressionInfo, onFileSelected, formatBytes }: UploadPreviewProps) {
  const [isDragActive, setIsDragActive] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-slate-650 dark:text-slate-400">Creative Asset (Social Image)</label>
        {compressionInfo && (
          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-900/30">
            Optimized
          </span>
        )}
      </div>

      <label
        className={`group relative border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 ${
          isDragActive
            ? "border-indigo-500 bg-indigo-500/5"
            : "border-slate-300 dark:border-slate-800 hover:border-slate-450 dark:hover:border-slate-700 bg-white dark:bg-slate-950/20 hover:bg-slate-50 dark:hover:bg-slate-950/30"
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
          const file = event.dataTransfer.files[0];
          if (file) {
            onFileSelected(file);
          }
        }}
      >
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              onFileSelected(file);
            }
          }}
        />

        {/* SVG Upload Icon */}
        <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 group-hover:border-indigo-500/30 transition-colors shadow-inner">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
        </div>

        <div className="space-y-1 mt-3">
          <p className="text-xs font-semibold text-slate-750 dark:text-slate-350">
            Drag & drop creative asset, or <span className="text-indigo-600 dark:text-indigo-400 hover:underline">browse</span>
          </p>
          <p className="text-[10px] text-slate-500 font-medium">Supports PNG, JPG, WebP up to 12MB</p>
        </div>
      </label>

      {/* Telemetry info */}
      {compressionInfo && (
        <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 rounded-xl px-4 py-2.5 flex items-center justify-between text-[11px] font-semibold text-slate-650 dark:text-slate-400">
          <span>Telemetry size optimization:</span>
          <span className="text-slate-800 dark:text-slate-300">
            {formatBytes(compressionInfo.beforeBytes)} → {formatBytes(compressionInfo.afterBytes)}
            <span className="text-emerald-600 dark:text-emerald-400 ml-1.5">
              ({compressionInfo.beforeBytes > 0
                ? Math.round((1 - compressionInfo.afterBytes / compressionInfo.beforeBytes) * 100)
                : 0}
              % reduction)
            </span>
          </span>
        </div>
      )}

      {/* Image preview canvas frame */}
      <div className="relative w-full aspect-video rounded-xl bg-slate-100 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 overflow-hidden flex items-center justify-center shadow-inner group">
        {previewUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="w-full h-full object-contain" src={previewUrl} alt="Compressed upload preview" />
            <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <span className="text-[10px] font-bold text-slate-800 dark:text-slate-350 bg-white dark:bg-slate-950/80 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-850">
                Asset Loaded
              </span>
            </div>
          </>
        ) : (
          <div className="text-center p-4">
            <svg className="w-8 h-8 text-slate-400 dark:text-slate-650 mx-auto mb-1.5 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-[11px] text-slate-500 font-semibold">Asset preview canvas</p>
          </div>
        )}
      </div>
    </div>
  );
}

export type { CompressionInfo };
