import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// The picture shown when someone shares the site link (WhatsApp, LinkedIn, X, iMessage…).
export const alt = "PriceDrop Buddy: a $299.99 receipt price crossed out, $259.99 today, $40 back";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#1d1a4f";
const STICKER = "#ffd60a";
const MARKDOWN = "#e4252f";
const REFUND = "#0b7a4b";

export default async function Image() {
  const mono = await readFile(
    join(process.cwd(), "node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff"),
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: STICKER,
          padding: "56px 64px",
          color: INK,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 640 }}>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 800 }}>PriceDrop Buddy</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 76, fontWeight: 800, lineHeight: 1.0, letterSpacing: -2 }}>
              The price dropped. Get the difference back.
            </div>
            <div style={{ display: "flex", marginTop: 24, fontSize: 30, lineHeight: 1.3 }}>
              Scan receipts. We track every refund deadline and tell you how to claim. Free.
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "flex-end" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: 380,
              background: "#ffffff",
              padding: "32px 30px",
              borderRadius: 8,
              fontFamily: "Plex Mono",
              fontSize: 24,
              transform: "rotate(-2deg)",
              boxShadow: "8px 8px 0 " + INK,
            }}
          >
            <div style={{ display: "flex", justifyContent: "center", fontSize: 28 }}>TARGET</div>
            <div style={{ display: "flex", borderTop: "3px dashed #b9b8cc", margin: "18px 0" }} />
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Smart TV</span>
              <span style={{ textDecoration: "line-through", color: MARKDOWN }}>$299.99</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, color: MARKDOWN }}>
              <span>Today</span>
              <span>$259.99</span>
            </div>
            <div style={{ display: "flex", borderTop: "3px dashed #b9b8cc", margin: "18px 0" }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34, color: REFUND }}>
              <span>Back</span>
              <span>$40.00</span>
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Plex Mono", data: mono, weight: 600, style: "normal" }] },
  );
}
