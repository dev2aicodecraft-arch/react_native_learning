const colors = {
  background: "#f5f6f8",
  card: "#ffffff",
  "card-muted": "#eef0f4",
  line: "#e2e5ea",
  ink: "#15171b",
  muted: "#676e79",
  accent: "#2f5fe0",
  "accent-soft": "rgba(47, 95, 224, 0.10)",
  button: "#3d6ef5",
  "on-button": "#ffffff",
  ok: "#1f8a57",
  "ok-soft": "rgba(31, 138, 87, 0.12)",
  warn: "#b46a00",
  "warn-soft": "rgba(180, 106, 0, 0.12)",
  danger: "#d63a30",
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors,
      borderRadius: {
        tile: "22px",
        card: "18px",
        button: "14px",
        chip: "10px",
        tag: "6px",
      },
    },
  },
  plugins: [],
};
