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
 * Minimal BAKINFY favicon & Apple icon: pure wordmark "B" (Cormorant Garamond 600)
 * centered on solid primary navy (#182D71) with zero inner borders or clutter.
 */
export function renderBakinfyMonogramImage(
  pxSize: number,
  options?: { rounded?: boolean },
): ImageResponse {
  const fontData = loadCormorantSemibold();
  const isRounded = options?.rounded ?? true;
  const outerRadius = isRounded ? Math.round(pxSize * 0.22) : 0;
  const fontSize = Math.round(pxSize * 0.78);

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
        }}
      >
        <span
          style={{
            fontFamily: '"Cormorant Garamond"',
            fontWeight: 600,
            fontSize,
            lineHeight: 1,
            color: "#F7F2E8",
            marginTop: Math.round(pxSize * -0.05),
          }}
        >
          B
        </span>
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
