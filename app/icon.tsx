import { ImageResponse } from "next/og";

export const size = {
  width: 64,
  height: 64,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 20,
          fontSize: 32,
          fontWeight: 800,
          color: "white",
          background:
            "linear-gradient(130deg, rgb(14, 165, 233) 0%, rgb(15, 118, 110) 50%, rgb(251, 191, 36) 100%)",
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
