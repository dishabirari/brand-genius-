/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Libre Baskerville', 'serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        border: "#E5E5E5",
        input: "#E5E5E5",
        ring: "#0F0F0F",
        background: "#FFFFFF",
        foreground: "#0F0F0F",
        primary: {
          DEFAULT: "#0F0F0F",
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "#F5F5F5",
          foreground: "#0F0F0F",
        },
        accent: {
          DEFAULT: "#0052CC",
          foreground: "#FFFFFF",
        },
        destructive: {
          DEFAULT: "#EF4444",
          foreground: "#FFFFFF",
        },
        muted: {
          DEFAULT: "#F9F9F9",
          foreground: "#6B7280",
        },
        popover: {
          DEFAULT: "#FFFFFF",
          foreground: "#0F0F0F",
        },
        card: {
          DEFAULT: "#FFFFFF",
          foreground: "#0F0F0F",
        },
      },
      borderRadius: {
        lg: "0.5rem",
        md: "0.375rem",
        sm: "0.25rem",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}