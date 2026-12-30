import { getImageProps } from "next/image";
import { Cormorant } from "@/lib/Font";

// Ukuran IG Story.
const width = 1080;
const height = 1920;

const maxPhotos = 12;
const gap = 16;
const area = { left: 60, top: 260, width: 960, height: 1500 };

async function load(src: string, size: number) {
  const image = new window.Image();
  // Lewat optimizer Next (satu origin), jadi canvas tidak kena blokir CORS.
  image.src = getImageProps({
    src,
    alt: "",
    width: size,
    height: size,
  }).props.src;
  await image.decode();
  return image;
}

// Sama seperti object-cover.
function drawCover(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  boxWidth: number,
  boxHeight: number,
) {
  const scale = Math.max(
    boxWidth / image.naturalWidth,
    boxHeight / image.naturalHeight,
  );
  const sourceWidth = boxWidth / scale;
  const sourceHeight = boxHeight / scale;

  context.drawImage(
    image,
    (image.naturalWidth - sourceWidth) / 2,
    (image.naturalHeight - sourceHeight) / 2,
    sourceWidth,
    sourceHeight,
    x,
    y,
    boxWidth,
    boxHeight,
  );
}

export async function createStory(
  sources: string[],
  title: string,
): Promise<File> {
  const shown = sources.slice(0, maxPhotos);
  const count = shown.length;
  const images = await Promise.all(
    shown.map((src) => load(src, count === 1 ? 960 : 384)),
  );

  const family = Cormorant.style.fontFamily;
  await document.fonts.load(`300 96px ${family}`, title);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");

  context.fillStyle = "#faf9f7";
  context.fillRect(0, 0, width, height);

  const columns = count <= 3 ? 1 : count <= 8 ? 2 : 3;
  const rows = Math.ceil(count / columns);
  const cellWidth = (area.width - gap * (columns - 1)) / columns;
  // Satu foto mengikuti rasio aslinya.
  const ratio =
    count === 1 ? images[0].naturalHeight / images[0].naturalWidth : 1.25;
  const cellHeight = Math.min(
    (area.height - gap * (rows - 1)) / rows,
    cellWidth * ratio,
  );
  const top =
    area.top + (area.height - rows * cellHeight - gap * (rows - 1)) / 2;

  images.forEach((image, index) => {
    const row = Math.floor(index / columns);
    // Baris terakhir yang tidak penuh ditaruh di tengah.
    const inRow = Math.min(columns, count - row * columns);
    const offset = ((columns - inRow) * (cellWidth + gap)) / 2;
    const x = area.left + offset + (index % columns) * (cellWidth + gap);
    const y = top + row * (cellHeight + gap);

    drawCover(context, image, x, y, cellWidth, cellHeight);
  });

  context.textAlign = "center";
  context.fillStyle = "#141414";
  context.font = `300 96px ${family}`;
  context.fillText(title, width / 2, 180, area.width);

  const hidden = sources.length - count;
  context.fillStyle = "#737373";
  context.font = `italic 300 36px ${family}`;
  context.fillText(
    hidden > 0 ? `+${hidden} more on meby.fun` : "meby.fun",
    width / 2,
    height - 70,
  );

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.92),
  );
  if (!blob) throw new Error("Export failed");

  return new File([blob], "meby-story.jpg", { type: "image/jpeg" });
}
