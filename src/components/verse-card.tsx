"use client";

import { useState } from "react";

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const next = `${lines[lines.length - 1]} ${word}`.trim();
    if (ctx.measureText(next).width > width && lines[lines.length - 1]) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  return lines;
}

// A 9:16 picture, the shape of a WhatsApp Status.
async function draw(reference: string, text: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d")!;
  const background = ctx.createLinearGradient(0, 0, 0, 1920);
  background.addColorStop(0, "#2f5d46");
  background.addColorStop(1, "#1b3a2b");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, 1080, 1920);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f4f8f1";

  let size = 72;
  let lines: string[];
  do {
    ctx.font = `${size}px Georgia, serif`;
    lines = wrap(ctx, `“${text}”`, 880);
    size -= 4;
  } while (lines.length * size * 1.5 > 1300 && size > 24);

  const height = lines.length * size * 1.5;
  const top = (1920 - height) / 2;
  lines.forEach((line, i) => ctx.fillText(line, 540, top + i * size * 1.5));
  ctx.fillStyle = "#dcb66a";
  ctx.font = "bold 44px sans-serif";
  ctx.fillText(reference, 540, top + height + 80);
  ctx.fillStyle = "#b9cdbc";
  ctx.font = "32px sans-serif";
  ctx.fillText("365 Days in His Word", 540, 1820);

  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject()), "image/png")
  );
}

export default function VerseCard({ reference, text }: { reference: string; text: string }) {
  const [status, setStatus] = useState("");

  async function share() {
    setStatus("");
    try {
      const file = new File([await draw(reference, text)], "verse.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: `${reference} · ${window.location.origin}` });
        return;
      }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(file);
      link.download = "verse.png";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      setStatus("Image saved. Post it from your gallery.");
    } catch (error) {
      if ((error as Error | undefined)?.name !== "AbortError") setStatus("Couldn’t make the image. Try again.");
    }
  }

  return (
    <>
      <button type="button" className="send-verse" onClick={() => void share()}>Share as image</button>
      {status && <span role="status"> {status}</span>}
    </>
  );
}
