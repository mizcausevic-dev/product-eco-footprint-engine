"use client";

import {
  BatteryCharging,
  CarFront,
  CloudSun,
  Droplets,
  GlassWater,
  Info,
  Leaf,
  RotateCcw,
  ShieldCheck,
  Sprout,
  Upload
} from "lucide-react";
import type { FootprintResponse, EstimateSource } from "@/lib/contracts";
import { ImpactGauge } from "@/components/impact-gauge";
import { downloadSnapshot } from "@/lib/share-snapshot";

interface ResultsDashboardProps {
  estimate: FootprintResponse;
  mode: "model" | "benchmark" | "static";
  sources: EstimateSource[];
  warnings: string[];
  onReset: () => void;
}

function format(value: number, maximumFractionDigits = 1) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits }).format(value);
}

function impactLabel(value: number, medium: number, high: number) {
  if (value >= high) return { label: "High", color: "text-rust", width: "82%" };
  if (value >= medium) return { label: "Moderate", color: "text-[#6c741d]", width: "58%" };
  return { label: "Lower", color: "text-moss", width: "34%" };
}

export function ResultsDashboard({ estimate, mode, sources, warnings, onReset }: ResultsDashboardProps) {
  const carbon = impactLabel(estimate.metrics.co2Kg, 5, 20);
  const water = impactLabel(estimate.metrics.waterLiters, 500, 2_000);
  const land = impactLabel(estimate.metrics.landSqMeters ?? 0, 1, 5);
  const metrics = [
    { label: "Carbon", value: `${format(estimate.metrics.co2Kg)} kg CO₂e`, icon: CloudSun, scale: carbon, bar: "bg-rust" },
    { label: "Water", value: `${format(estimate.metrics.waterLiters, 0)} L`, icon: Droplets, scale: water, bar: "bg-lake" },
    { label: "Land", value: estimate.metrics.landSqMeters === undefined ? "Not estimated" : `${format(estimate.metrics.landSqMeters)} m²`, icon: Sprout, scale: land, bar: "bg-[#747b25]" }
  ];
  const comparisons = [
    { label: "miles driven", value: estimate.humanEquivalents.drivingMiles, icon: CarFront, tone: "bg-[#e8efe3] text-moss" },
    { label: "days of drinking water", value: estimate.humanEquivalents.drinkingWaterDays, icon: GlassWater, tone: "bg-[#e4edf0] text-lake" },
    { label: "phone charges", value: estimate.humanEquivalents.smartphoneCharges, icon: BatteryCharging, tone: "bg-[#edf0df] text-[#5f6818]" }
  ];

  return (
    <section className="animate-[result-in_.45s_ease-out]" aria-labelledby="results-title">
      <div className="flex items-start justify-between gap-5 px-5 pt-6 sm:px-8 sm:pt-8">
        <div>
          <h2 id="results-title" className="font-display text-[clamp(2.1rem,3.4vw,3rem)] font-bold leading-none tracking-[-0.03em]">
            {estimate.productName}
          </h2>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-ink/70">
            <span className="inline-flex items-center gap-2 font-semibold text-ink">
              <ShieldCheck className="h-5 w-5 text-moss" />
              {Math.round(estimate.confidenceScore * 100)}% confidence
            </span>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-ink/30" />
            <span>{mode === "static" ? "Broad proxy" : mode === "benchmark" ? "Benchmark informed" : "Model estimate"}</span>
          </div>
        </div>
        <Leaf className="hidden h-14 w-14 text-moss/70 sm:block" strokeWidth={1.25} />
      </div>

      <div className="mx-5 mt-7 grid overflow-hidden rounded-[14px] border border-celery bg-celery/75 sm:mx-8 sm:grid-cols-3">
        {metrics.map(({ label, value, icon: Icon, scale, bar }, index) => (
          <div key={label} className={`px-6 py-6 ${index ? "border-t border-line sm:border-l sm:border-t-0" : ""}`}>
            <div className="flex items-center gap-3 text-[15px] font-semibold"><Icon className="h-6 w-6" strokeWidth={1.7} />{label}</div>
            <p className="mt-3 font-display text-[clamp(1.7rem,3vw,2.45rem)] font-bold leading-none">{value}</p>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-ink/10"><div className={`h-full rounded-full ${bar}`} style={{ width: scale.width }} /></div>
            <p className={`mt-3 text-sm font-semibold ${scale.color}`}>{scale.label}</p>
          </div>
        ))}
      </div>

      <div className="mx-5 mt-5 grid rounded-[14px] border border-line bg-white lg:grid-cols-[.95fr_1.2fr] sm:mx-8">
        <div className="border-b border-line p-6 lg:border-b-0 lg:border-r lg:p-8">
          <p className="max-w-md font-display text-[clamp(1.9rem,3.2vw,2.8rem)] font-bold leading-[1.02] tracking-[-0.02em]">
            {estimate.humanEquivalents.headlineMetaphor}
          </p>
          <div className="mt-7"><ImpactGauge co2Kg={estimate.metrics.co2Kg} /></div>
        </div>
        <div className="divide-y divide-dashed divide-line px-6 lg:px-8">
          {comparisons.map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className="flex min-h-[104px] items-center gap-4 py-4">
              <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-full ${tone}`}><Icon className="h-7 w-7" strokeWidth={1.6} /></span>
              <div><p className="font-display text-3xl font-bold leading-none">{format(value, 0)}</p><p className="mt-1 text-sm text-ink/65">{label}</p></div>
            </div>
          ))}
        </div>
        <div className="flex items-start gap-4 border-t border-line bg-celery/80 px-6 py-5 lg:col-span-2 lg:px-8">
          <Leaf className="mt-0.5 h-6 w-6 shrink-0 text-moss" />
          <p className="text-[15px] font-medium leading-6">{estimate.mitigationTip}</p>
        </div>
      </div>

      <div className="mx-5 flex flex-col gap-5 px-1 py-6 sm:mx-8 xl:flex-row xl:items-end xl:justify-between">
        <div className="max-w-2xl space-y-2 text-xs leading-5 text-ink/60">
          <p className="flex gap-2"><Info className="mt-0.5 h-4 w-4 shrink-0" />Estimate combines recognition with available benchmark factors. Ranges vary by material, origin, and use.</p>
          {warnings.slice(0, 2).map((warning) => <p key={warning} className="pl-6">{warning}</p>)}
          <p className="pl-6">Sources: {sources.map((source) => source.label).join("; ")}.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => void downloadSnapshot(estimate)} className="inline-flex h-11 items-center gap-2 rounded-[9px] border border-moss px-4 text-sm font-semibold text-moss transition hover:bg-celery focus:outline focus:outline-2">
            <Upload className="h-4 w-4" /> Share snapshot
          </button>
          <button type="button" onClick={onReset} className="inline-flex h-11 items-center gap-2 rounded-[9px] px-3 text-sm font-semibold text-ink/70 transition hover:bg-celery focus:outline focus:outline-2">
            <RotateCcw className="h-4 w-4" /> Start over
          </button>
        </div>
      </div>
    </section>
  );
}
