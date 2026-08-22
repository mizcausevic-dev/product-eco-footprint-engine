import { describe, expect, it, vi } from "vitest";
import { getStaticMedian } from "@/lib/medians";
import { downloadSnapshot } from "@/lib/share-snapshot";

describe("Canvas snapshot export", () => {
  it("encodes a PNG blob and triggers a named download", async () => {
    const context = {
      fillStyle: "",
      font: "",
      fillRect: vi.fn(),
      fillText: vi.fn(),
      beginPath: vi.fn(),
      roundRect: vi.fn(),
      fill: vi.fn(),
      measureText: (text: string) => ({ width: text.length * 10 })
    } as unknown as CanvasRenderingContext2D;
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((callback) => {
      callback(new Blob(["png"], { type: "image/png" }));
    });
    let clickedAnchor: HTMLAnchorElement | undefined;
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      clickedAnchor = this;
    });
    Object.defineProperty(URL, "createObjectURL", { configurable: true, value: vi.fn(() => "blob:test") });
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: vi.fn() });

    await downloadSnapshot(getStaticMedian("cotton t-shirt"));

    expect(click).toHaveBeenCalledOnce();
    expect(context.fillText).toHaveBeenCalled();
    expect(clickedAnchor?.download).toBe("cotton-t-shirt-footprint.png");
  });
});
