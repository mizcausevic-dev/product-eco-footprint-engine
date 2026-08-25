"use client";

import { Camera, CircleHelp, FileText, Leaf, LoaderCircle, LockKeyhole, WifiOff } from "lucide-react";
import { useEffect, useState } from "react";
import { Dropzone } from "@/components/dropzone";
import { ResultsDashboard } from "@/components/results-dashboard";
import { SearchCombobox } from "@/components/search-combobox";
import { EstimateApiResponseSchema, type EstimateApiResponse } from "@/lib/contracts";
import { getStaticMedian } from "@/lib/medians";

type Mode = "photo" | "text";
type EstimateResult = Extract<EstimateApiResponse, { status: "estimate" }>;

const MAX_BYTES = 4.5 * 1024 * 1024;
const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/heic", "image/heif"]);
const STATIC_DEMO = process.env.NEXT_PUBLIC_STATIC_DEMO === "true";

export function FootprintApp() {
  const [mode, setMode] = useState<Mode>("photo");
  const [query, setQuery] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [online, setOnline] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [clarification, setClarification] = useState<Extract<EstimateApiResponse, { status: "clarification" }> | null>(null);
  const [result, setResult] = useState<EstimateResult | null>(null);

  useEffect(() => {
    setOnline(navigator.onLine);
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [previewUrl]);

  async function prepareFile(selected: File) {
    setError(null);
    const normalizedType = selected.type || (selected.name.toLowerCase().endsWith(".heic") ? "image/heic" : "");
    if (!ACCEPTED_TYPES.has(normalizedType)) {
      setError("Use a HEIC, JPEG, or PNG image.");
      return;
    }
    setProcessing(true);
    try {
      let source: File = selected;
      if (normalizedType === "image/heic" || normalizedType === "image/heif") {
        const { default: heic2any } = await import("heic2any");
        const converted = await heic2any({ blob: selected, toType: "image/jpeg", quality: 0.88 });
        const blob = Array.isArray(converted) ? converted[0] : converted;
        source = new File([blob], selected.name.replace(/\.hei[cf]$/i, ".jpg"), { type: "image/jpeg" });
      }
      const { default: imageCompression } = await import("browser-image-compression");
      const compressed = await imageCompression(source, {
        maxSizeMB: 4.25,
        maxWidthOrHeight: 1200,
        useWebWorker: true,
        fileType: "image/jpeg",
        initialQuality: 0.86
      });
      if (compressed.size > MAX_BYTES) throw new Error("The compressed image is still larger than 4.5 MB.");
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setFile(compressed);
      setPreviewUrl(URL.createObjectURL(compressed));
      setMode("photo");
      setClarification(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The image could not be prepared.");
    } finally {
      setProcessing(false);
    }
  }

  function clearFile() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setClarification(null);
  }

  async function submit(selectedClarification?: string) {
    if (mode === "photo" && !file) {
      setError("Choose a product photo first, or switch to Text.");
      return;
    }
    if (mode === "text" && query.trim().length < 2) {
      setError("Enter at least two characters describing the product.");
      return;
    }
    setLoading(true);
    setError(null);
    if (selectedClarification) setClarification(null);

    try {
      if (STATIC_DEMO) {
        const estimate = getStaticMedian(query || "consumer product");
        setResult({
          status: "estimate",
          estimate,
          meta: {
            mode: "static",
            sources: [{ provider: "Static median", label: "GitHub Pages category proxy" }],
            warnings: [
              mode === "photo"
                ? "This public preview prepared your photo locally but did not send it to a recognition provider. Add text context for a more relevant category proxy."
                : "This public preview uses a deterministic local category proxy. The live multimodal API is not connected on GitHub Pages."
            ],
            requestId: crypto.randomUUID()
          }
        });
        setClarification(null);
        return;
      }

      let response: Response;
      if (mode === "photo" && file) {
        const body = new FormData();
        body.set("image", file);
        if (query.trim()) body.set("query", query.trim());
        if (selectedClarification) body.set("clarification", selectedClarification);
        response = await fetch("/api/estimate-footprint", { method: "POST", body });
      } else {
        response = await fetch("/api/estimate-footprint", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: query.trim(), clarification: selectedClarification })
        });
      }
      const parsed = EstimateApiResponseSchema.parse(await response.json());
      if (parsed.status === "error") throw new Error(parsed.error.message);
      if (parsed.status === "clarification") {
        setClarification(parsed);
        setResult(null);
      } else {
        setResult(parsed);
        setClarification(null);
      }
    } catch (caught) {
      if (!navigator.onLine || caught instanceof TypeError) {
        const estimate = getStaticMedian(query || "consumer product");
        setResult({
          status: "estimate",
          estimate,
          meta: {
            mode: "static",
            sources: [{ provider: "Static median", label: "Offline category proxy" }],
            warnings: ["You appear to be offline. This broad proxy was calculated locally."],
            requestId: crypto.randomUUID()
          }
        });
      } else {
        setError(caught instanceof Error ? caught.message : "The estimate could not be completed.");
      }
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    clearFile();
    setQuery("");
    setResult(null);
    setClarification(null);
    setError(null);
    setMode("photo");
  }

  return (
    <main className="min-h-screen bg-chalk px-4 pb-10 pt-4 sm:px-6 lg:px-8">
      <header className="mx-auto flex max-w-[1480px] items-center justify-between border-b border-line px-1 pb-4 pt-1 sm:px-3">
        <a href={STATIC_DEMO ? "./" : "/"} className="font-display text-[2rem] font-bold tracking-[-0.04em] text-ink">Footprint</a>
        <a href="#method" className="inline-flex min-h-11 items-center gap-2 px-2 text-sm font-medium text-ink/75 underline-offset-4 hover:text-moss hover:underline">
          <CircleHelp className="h-5 w-5" /> <span className="hidden sm:inline">How estimates work</span>
        </a>
      </header>

      <div className="mx-auto mt-4 grid max-w-[1480px] overflow-hidden rounded-[14px] border border-line bg-white shadow-float lg:grid-cols-[minmax(360px,.78fr)_minmax(610px,1.22fr)]">
        <section className="border-b border-line p-6 sm:p-8 lg:border-b-0 lg:border-r lg:p-12" aria-labelledby="input-title">
          <h1 id="input-title" className="max-w-xl font-display text-[clamp(2.7rem,4.2vw,3.5rem)] font-bold leading-[.98] tracking-[-0.045em]">
            See what a product costs the planet.
          </h1>
          <p className="mt-5 max-w-xl text-[16px] leading-7 text-ink/70">
            Drop a photo or name an everyday item. We’ll turn lifecycle estimates into comparisons you can actually feel.
          </p>

          {STATIC_DEMO ? (
            <div className="mt-5 rounded-[10px] border border-lake/25 bg-lake/5 px-4 py-3 text-sm leading-6 text-lake" role="status">
              <strong>GitHub Pages preview:</strong> interactive local category proxies only. Photos stay in your browser; the live recognition API is not connected here.
            </div>
          ) : null}

          <div className="mt-7 grid grid-cols-2 rounded-[10px] border border-line bg-white p-1" role="group" aria-label="Input mode">
            <button type="button" aria-pressed={mode === "photo"} onClick={() => { setMode("photo"); setError(null); }} className={`inline-flex h-11 items-center justify-center gap-2 rounded-[7px] text-sm font-semibold transition focus:outline focus:outline-2 ${mode === "photo" ? "bg-moss text-white shadow-sm" : "text-ink/65 hover:bg-celery"}`}>
              <Camera className="h-4 w-4" /> Photo
            </button>
            <button type="button" aria-pressed={mode === "text"} onClick={() => { setMode("text"); setError(null); }} className={`inline-flex h-11 items-center justify-center gap-2 rounded-[7px] text-sm font-semibold transition focus:outline focus:outline-2 ${mode === "text" ? "bg-moss text-white shadow-sm" : "text-ink/65 hover:bg-celery"}`}>
              <FileText className="h-4 w-4" /> Text
            </button>
          </div>

          <div className="mt-4">
            {mode === "photo" ? <Dropzone file={file} previewUrl={previewUrl} processing={processing} disabled={loading} onFile={prepareFile} onClear={clearFile} /> : <div className="rounded-[14px] border border-line bg-celery/25 p-5"><p className="mb-3 text-sm font-semibold text-ink/70">What product do you want to estimate?</p><SearchCombobox value={query} onChange={setQuery} disabled={loading} /></div>}
          </div>

          {mode === "photo" ? (
            <div className="my-5 flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.16em] text-ink/40"><span className="h-px flex-1 bg-line" /><span>or add context</span><span className="h-px flex-1 bg-line" /></div>
          ) : null}
          {mode === "photo" ? <SearchCombobox value={query} onChange={setQuery} disabled={loading} /> : null}

          {clarification ? (
            <div className="mt-4 rounded-[12px] border border-line bg-white p-4 shadow-sm" aria-live="polite">
              <p className="flex items-start gap-2 text-sm font-semibold"><CircleHelp className="mt-0.5 h-5 w-5 shrink-0 text-moss" />{clarification.clarification.question}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {clarification.clarification.options.map((option) => <button key={option} type="button" onClick={() => submit(option)} className="min-h-11 rounded-[8px] border border-moss/50 px-4 text-sm font-semibold text-moss hover:bg-celery focus:outline focus:outline-2">{option}</button>)}
              </div>
            </div>
          ) : null}

          {error ? <div role="alert" className="mt-4 rounded-[10px] border border-rust/30 bg-rust/5 px-4 py-3 text-sm leading-5 text-rust">{error}</div> : null}

          <button type="button" disabled={loading || processing} onClick={() => submit()} className="mt-5 inline-flex min-h-[54px] w-full items-center justify-center gap-3 rounded-[10px] bg-moss px-5 text-[16px] font-bold text-white shadow-sm transition hover:bg-moss-bright focus:outline focus:outline-2 disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <Leaf className="h-5 w-5" />}{loading ? "Estimating…" : "Estimate footprint"}
          </button>
          <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-ink/50"><LockKeyhole className="mt-0.5 h-4 w-4 shrink-0" />Photos are processed for this estimate and are not retained by this app.</p>
        </section>

        <div className="min-h-[720px] bg-[linear-gradient(180deg,#ffffff_0%,#fbfcf8_100%)]">
          {result ? <ResultsDashboard estimate={result.estimate} mode={result.meta.mode} sources={result.meta.sources} warnings={result.meta.warnings} onReset={reset} /> : <div className="grid min-h-[720px] place-items-center px-8 py-16 text-center"><div className="max-w-md"><span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-celery text-moss"><Leaf className="h-9 w-9" strokeWidth={1.5} /></span><h2 className="mt-7 font-display text-4xl font-bold tracking-[-0.03em]">Your impact, made tangible</h2><p className="mt-4 text-[15px] leading-7 text-ink/60">Carbon, water, and land estimates will appear here with everyday comparisons and a practical next step.</p>{!online ? <p className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-rust"><WifiOff className="h-4 w-4" /> Offline mode available for text estimates</p> : null}</div></div>}
        </div>
      </div>

      <section id="method" className="mx-auto mt-8 grid max-w-[1480px] gap-6 border-t border-line px-2 py-8 text-sm leading-6 text-ink/60 md:grid-cols-3">
        <div><h2 className="font-display text-2xl font-bold text-ink">How estimates work</h2><p className="mt-2">Recognition identifies the likely product, material, and quantity. Available barcode and emissions records can improve the evidence.</p></div>
        <div><h3 className="font-semibold text-ink">A range, not a label</h3><p className="mt-2">These are directional lifecycle estimates. Product-specific sourcing and manufacturing can move the result substantially.</p></div>
        <div><h3 className="font-semibold text-ink">Designed to minimize data</h3><p className="mt-2">The app does not build an upload history. Avoid photos with people or sensitive information.</p></div>
      </section>
      <footer className="mx-auto flex max-w-[1480px] flex-col gap-4 border-t border-line px-2 py-6 text-xs text-ink/55 sm:flex-row sm:items-center sm:justify-between">
        <p>Directional estimates for better questions, not environmental certification.</p>
        <nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer"><a href={STATIC_DEMO ? "#method" : "/privacy"} className="hover:text-moss hover:underline">{STATIC_DEMO ? "Method" : "Privacy"}</a><a href={STATIC_DEMO ? "https://github.com/mizcausevic-dev/product-eco-footprint-engine#accuracy-boundary" : "/terms"} className="hover:text-moss hover:underline">{STATIC_DEMO ? "Accuracy boundary" : "Terms"}</a><a href="https://kineticgain.com" rel="noreferrer" target="_blank" className="hover:text-moss hover:underline">Kinetic Gain</a><a href="https://www.linkedin.com/company/kinetic-gain/" rel="noreferrer" target="_blank" className="hover:text-moss hover:underline">LinkedIn</a></nav>
      </footer>
      <style>{`@keyframes result-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </main>
  );
}
