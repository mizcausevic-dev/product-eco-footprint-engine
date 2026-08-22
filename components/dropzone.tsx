"use client";

import { ImagePlus, LoaderCircle, UploadCloud, X } from "lucide-react";
import { useRef, useState } from "react";

interface DropzoneProps {
  file: File | null;
  previewUrl: string | null;
  processing: boolean;
  disabled?: boolean;
  onFile: (file: File) => void;
  onClear: () => void;
}

export function Dropzone({
  file,
  previewUrl,
  processing,
  disabled,
  onFile,
  onClear
}: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  return (
    <div
      className={`relative grid min-h-[184px] place-items-center overflow-hidden rounded-[14px] border border-dashed px-6 py-7 text-center transition ${
        dragging ? "border-moss bg-celery shadow-[inset_0_0_0_2px_rgba(24,79,44,.12)]" : "border-moss/65 bg-celery/20 hover:bg-celery/50"
      } ${disabled ? "pointer-events-none opacity-60" : ""}`}
      onDragEnter={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node)) return;
        setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        const dropped = event.dataTransfer.files[0];
        if (dropped) onFile(dropped);
      }}
    >
      <input
        ref={inputRef}
        className="sr-only"
        type="file"
        accept=".heic,.heif,.jpg,.jpeg,.png,image/heic,image/heif,image/jpeg,image/png"
        disabled={disabled}
        onChange={(event) => {
          const selected = event.target.files?.[0];
          if (selected) onFile(selected);
          event.target.value = "";
        }}
      />
      {processing ? (
        <div aria-live="polite" className="space-y-3">
          <LoaderCircle className="mx-auto h-8 w-8 animate-spin text-moss" />
          <p className="font-semibold">Preparing your photo…</p>
          <p className="text-sm text-ink/60">Converting and compressing before upload</p>
        </div>
      ) : file && previewUrl ? (
        <div className="flex w-full items-center gap-4 text-left">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="h-24 w-24 rounded-xl object-cover" src={previewUrl} alt="Selected product preview" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-ink">{file.name}</p>
            <p className="mt-1 text-sm text-ink/60">{(file.size / 1024 / 1024).toFixed(2)} MB · ready to estimate</p>
          </div>
          <button
            type="button"
            onClick={onClear}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line bg-white text-ink/65 hover:border-ink/40 hover:text-ink focus:outline focus:outline-2"
            aria-label="Remove selected photo"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="group w-full py-2 focus:outline focus:outline-2"
          onClick={() => inputRef.current?.click()}
        >
          <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-celery text-moss transition group-hover:scale-105">
            {dragging ? <UploadCloud className="h-6 w-6" /> : <ImagePlus className="h-6 w-6" />}
          </span>
          <span className="block text-[17px] font-semibold text-ink">Drop a product photo here</span>
          <span className="mt-2 block text-sm text-ink/55">HEIC, JPEG or PNG · up to 4.5 MB</span>
        </button>
      )}
    </div>
  );
}
