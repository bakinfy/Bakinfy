import { ImageResponse } from "next/og";
import { loadCormorantSemibold } from "@/lib/brand-icon";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  const fontData = loadCormorantSemibold();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#182D71",
          padding: 56,
          color: "#F7F2E8",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid rgba(198, 166, 107, 0.35)",
            paddingBottom: 24,
          }}
        >
          <span
            style={{
              fontFamily: '"Cormorant Garamond"',
              fontWeight: 600,
              fontSize: 44,
              letterSpacing: "0.08em",
              color: "#F7F2E8",
            }}
          >
            BAKINFY
          </span>
          <span
            style={{
              fontSize: 20,
              letterSpacing: "0.14em",
              color: "#C6A66B",
              textTransform: "uppercase",
            }}
          >
            100% EGGLESS · INDIA
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <span
            style={{
              fontFamily: '"Cormorant Garamond"',
              fontWeight: 600,
              fontSize: 74,
              lineHeight: 1.08,
              color: "#FFFFFF",
            }}
          >
            Artisan Cakes, Cheesecakes &amp; Fresh Pastries
          </span>
          <span
            style={{
              fontSize: 28,
              color: "#F7F2E8",
              opacity: 0.9,
            }}
          >
            Handcrafted fresh daily in Varanasi — expanding across India.
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(198, 166, 107, 0.35)",
            paddingTop: 22,
            fontSize: 22,
            color: "#C6A66B",
          }}
        >
          <span>Whole Cakes · Pastries from Rs. 39 · Cheesecake Slices Rs. 79</span>
          <span>www.bakinfy.com</span>
        </div>
      </div>
    ),
    {
      width: size.width,
      height: size.height,
      fonts: [
        {
          name: "Cormorant Garamond",
          data: fontData,
          style: "normal",
          weight: 600,
        },
      ],
    },
  );
}
