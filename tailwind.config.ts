import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#05070f",
          surface: "#0a0f1e",
          elevated: "#0f1730",
          panel: "#111c3a"
        },
        electric: {
          50: "#e6f3ff",
          100: "#b8dcff",
          200: "#7cc0ff",
          300: "#3aa1ff",
          400: "#1e7eff",
          500: "#0a5eff",
          600: "#0046d6",
          700: "#0033a3"
        },
        cyan: {
          glow: "#22e6ff",
          soft: "#7af2ff"
        },
        ink: {
          DEFAULT: "#e6ecff",
          dim: "#9aa7c7",
          mute: "#6b7796"
        },
        line: "#1b2748",
        danger: "#ff4d6d",
        success: "#22e6a8",
        warning: "#ffc857"
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Space Grotesk", "Inter", "sans-serif"]
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(34,230,255,0.25), 0 8px 40px -8px rgba(10,94,255,0.45)",
        panel: "0 10px 40px -10px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.03)"
      },
      backgroundImage: {
        grid: "linear-gradient(rgba(34,230,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(34,230,255,0.05) 1px, transparent 1px)",
        radial: "radial-gradient(1200px 600px at 20% -10%, rgba(10,94,255,0.25), transparent 60%), radial-gradient(800px 500px at 100% 0%, rgba(34,230,255,0.12), transparent 60%)"
      }
    }
  },
  plugins: []
};
export default config;
