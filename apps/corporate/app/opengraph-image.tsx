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
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#182D71",
        }}
      >
        <span
          style={{
            fontFamily: '"Cormorant Garamond"',
            fontWeight: 600,
            fontSize: 138,
            lineHeight: 1,
            letterSpacing: "0.16em",
            paddingLeft: "0.16em",
            color: "#F7F2E8",
          }}
        >
          BAKINFY
        </span>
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
