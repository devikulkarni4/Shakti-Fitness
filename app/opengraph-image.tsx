import { ImageResponse } from "next/og";

export const alt = "Shakti. Get stronger at home in about 14 minutes.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture shown when someone shares the link. */
export default function PreviewImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#fbf0f4",
          color: "#35102b",
        }}
      >
        <div style={{ fontSize: 44, color: "#5b2a4c" }}>Shakti</div>
        <div style={{ display: "flex", fontSize: 104, lineHeight: 1.05, letterSpacing: "-0.04em" }}>
          Get stronger at home in about 14 minutes
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#6d4a60" }}>
          © 2026 Devi Kulkarni. Made for 8x&apos;s hiring review only.
        </div>
      </div>
    ),
    size,
  );
}
