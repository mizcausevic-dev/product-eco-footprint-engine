import type { FootprintResponse } from "@/lib/contracts";

function format(value: number, maximumFractionDigits = 1) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits }).format(value);
}

function wrapText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(" ");
  let line = "";
  let lineY = y;
  for (const word of words) {
    const test = `${line}${word} `;
    if (context.measureText(test).width > maxWidth && line) {
      context.fillText(line.trim(), x, lineY);
      line = `${word} `;
      lineY += lineHeight;
    } else {
      line = test;
    }
  }
  context.fillText(line.trim(), x, lineY);
  return lineY;
}

export async function downloadSnapshot(estimate: FootprintResponse) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas export is not supported in this browser.");

  context.fillStyle = "#fcfdf9";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#184f2c";
  context.fillRect(0, 0, 26, canvas.height);

  context.fillStyle = "#10231b";
  context.font = "700 34px Georgia, serif";
  context.fillText("Footprint", 74, 76);
  context.font = "700 64px Georgia, serif";
  wrapText(context, estimate.productName, 74, 170, 680, 72);

  context.font = "700 38px Georgia, serif";
  wrapText(context, estimate.humanEquivalents.headlineMetaphor, 74, 290, 570, 48);

  context.fillStyle = "#eef3e8";
  context.beginPath();
  context.roundRect(690, 80, 430, 410, 24);
  context.fill();

  const rows = [
    ["CARBON", `${format(estimate.metrics.co2Kg)} kg CO₂e`],
    ["WATER", `${format(estimate.metrics.waterLiters, 0)} L`],
    ["DRIVING", `${format(estimate.humanEquivalents.drivingMiles, 0)} miles`]
  ];
  rows.forEach(([label, value], index) => {
    const y = 148 + index * 112;
    context.fillStyle = "#526057";
    context.font = "600 18px Arial, sans-serif";
    context.fillText(label, 740, y);
    context.fillStyle = "#10231b";
    context.font = "700 38px Georgia, serif";
    context.fillText(value, 740, y + 45);
  });

  context.fillStyle = "#526057";
  context.font = "500 20px Arial, sans-serif";
  wrapText(context, "Directional lifecycle estimate · footprint snapshot", 74, 566, 900, 28);
  context.fillStyle = "#184f2c";
  context.font = "700 20px Arial, sans-serif";
  context.fillText(`${Math.round(estimate.confidenceScore * 100)}% confidence`, 934, 566);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((output) => {
      if (output) resolve(output);
      else reject(new Error("The snapshot could not be encoded."));
    }, "image/png");
  });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.download = `${estimate.productName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-footprint.png`;
  anchor.href = objectUrl;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1_000);
}
