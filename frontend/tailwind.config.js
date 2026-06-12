export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Clash Display"', "sans-serif"],
        body: ['"DM Sans"', "sans-serif"],
        mono: ['"DM Mono"', "monospace"],
      },
      colors: {
        canvas: "#0a0a0f",
        surface: "#111118",
        raised: "#18181f",
        border: "#2a2a35",
        accent: "#a78bfa",
        "accent-dim": "#7c3aed",
        "accent-glow": "#a78bfa18",
        jade: "#34d399",
        "jade-dim": "#059669",
        flame: "#fb923c",
        rose: "#fb7185",
      },
      keyframes: {
        slideUp: { "0%": { opacity: 0, transform: "translateY(16px)" }, "100%": { opacity: 1, transform: "translateY(0)" } },
        popIn: { "0%": { opacity: 0, transform: "scale(0.94)" }, "100%": { opacity: 1, transform: "scale(1)" } },
        ticker: { "0%": { strokeDashoffset: "251" }, "100%": { strokeDashoffset: "0" } },
      },
      animation: {
        slideUp: "slideUp 0.45s cubic-bezier(0.16,1,0.3,1) forwards",
        popIn: "popIn 0.35s cubic-bezier(0.16,1,0.3,1) forwards",
        ticker: "ticker 1.2s cubic-bezier(0.16,1,0.3,1) forwards",
      },
    },
  },
  plugins: [],
}
