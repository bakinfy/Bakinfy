import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

const FONT_FILENAME = "cormorant-garamond-latin-600-normal.woff";

let cachedFontData: ArrayBuffer | null = null;

export function loadCormorantSemibold(): ArrayBuffer {
  if (cachedFontData) {
    return cachedFontData;
  }

  const candidatePaths = [
    path.join(
      process.cwd(),
      "node_modules/@fontsource/cormorant-garamond/files",
      FONT_FILENAME,
    ),
    path.join(
      process.cwd(),
      "apps/corporate/node_modules/@fontsource/cormorant-garamond/files",
      FONT_FILENAME,
    ),
  ];

  const resolvedPath = candidatePaths.find((candidate) => existsSync(candidate));
  if (!resolvedPath) {
    throw new Error(`Missing bundled font file: ${FONT_FILENAME}`);
  }

  const buffer = readFileSync(resolvedPath);
  cachedFontData = buffer.buffer.slice(
    buffer.byteOffset,
    buffer.byteOffset + buffer.byteLength,
  );
  return cachedFontData;
}

/**
 * Renders the BAKINFY "B" monogram icon matching the wordmark's Cormorant Garamond Semibold glyph.
 */
export function renderBakinfyMonogramImage(
  pxSize: number,
  options?: { rounded?: boolean },
): ImageResponse {
  const fontData = loadCormorantSemibold();
  const isRounded = options?.rounded ?? true;
  const outerRadius = isRounded ? Math.round(pxSize * 0.22) : 0;
  const inset = Math.max(2, Math.round(pxSize * 0.065));
  const innerRadius = isRounded
    ? Math.max(4, Math.round(outerRadius * 0.72))
    : 0;
  const borderWidth = Math.max(1.5, Math.round(pxSize * 0.028));
  const fontSize = Math.round(pxSize * 0.68);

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
          borderRadius: outerRadius,
          padding: inset,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: innerRadius,
            border: `${borderWidth}px solid rgba(198, 166, 107, 0.85)`,
            background:
              "linear-gradient(155deg, rgba(255, 255, 255, 0.05) 0%, rgba(16, 31, 80, 0.38) 100%)",
          }}
        >
          <span
            style={{
              fontFamily: '"Cormorant Garamond"',
              fontWeight: 600,
              fontSize,
              lineHeight: 1,
              color: "#F7F2E8",
              letterSpacing: "-0.02em",
              marginTop: Math.round(pxSize * -0.025),
            }}
          >
            B
          </span>
        </div>
      </div>
    ),
    {
      width: pxSize,
      height: pxSize,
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
