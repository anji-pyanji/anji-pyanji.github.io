import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#07182c", color: "#ddf4ff", fontSize: 22, fontWeight: 700, letterSpacing: "-1px", border: "2px solid #49b7ff" }}>AP</div>,
    size,
  );
}
