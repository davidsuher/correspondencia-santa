import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingIncludes: {
    "/api/postal/pdf": ["./src/app/fonts/pdf-nunito.ttf", "./src/app/fonts/pdf-playfair.ttf"],
  },
};

export default nextConfig;
