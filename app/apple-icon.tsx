import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 36,
          fontSize: 74,
          fontWeight: 800,
          color: "white",
          background:
            "radial-gradient(circle at 30% 20%, rgb(34, 211, 238), transparent 45%), linear-gradient(135deg, rgb(3, 105, 161), rgb(15, 118, 110))",
        }}
      >
        CP
      </div>
    ),
    {
      ...size,
    }
  );
}
