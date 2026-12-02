import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const shareSize = { width: 1200, height: 630 };
export const shareContentType = "image/png";

export async function shareCard(title: string, eyebrow: string) {
  const [font, background] = await Promise.all([
    readFile(join(process.cwd(), "src/fonts/Fraunces.ttf")),
    readFile(join(process.cwd(), "src/og/long-island.jpg")),
  ]);
  const src = `data:image/jpeg;base64,${background.toString("base64")}`;
  const size = title.length > 48 ? 46 : title.length > 32 ? 56 : 68;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#0f1211",
          color: "#f3f1ea",
          fontFamily: "Fraunces",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          width={1200}
          height={630}
          style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover" }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: "flex",
            background:
              "linear-gradient(90deg, rgba(15,18,17,0.94) 0%, rgba(15,18,17,0.78) 46%, rgba(15,18,17,0.28) 100%)",
          }}
        />
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            padding: "64px",
            height: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 20,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#e3a857",
            }}
          >
            {eyebrow}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 18,
              fontSize: size,
              lineHeight: 1.05,
              maxWidth: 860,
              letterSpacing: "-0.02em",
            }}
          >
            {title}
          </div>
        </div>
      </div>
    ),
    {
      ...shareSize,
      fonts: [{ name: "Fraunces", data: font, weight: 500, style: "normal" }],
    },
  );
}
