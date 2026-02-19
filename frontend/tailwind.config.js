/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#4A6741",
          foreground: "#FFFFFF"
        },
        secondary: {
          DEFAULT: "#E8E6DE",
          foreground: "#2D2D2B"
        },
        accent: {
          DEFAULT: "#D27D54",
          foreground: "#FFFFFF"
        },
        background: {
          DEFAULT: "#F9F8F6",
          alt: "#F2F0E9"
        },
        foreground: {
          DEFAULT: "#2D2D2B",
          muted: "#636360"
        },
        muted: {
          DEFAULT: "#E8E6DE",
          foreground: "#636360"
        },
        border: "#E2E0D6",
        input: "#E2E0D6",
        ring: "#4A6741",
        destructive: {
          DEFAULT: "hsl(0 84.2% 60.2%)",
          foreground: "hsl(0 0% 98%)"
        }
      },
      fontFamily: {
        heading: ['Playfair Display', 'serif'],
        body: ['Manrope', 'sans-serif'],
        accent: ['Caveat', 'cursive']
      },
      borderRadius: {
        lg: "0.75rem",
        md: "0.5rem",
        sm: "0.25rem"
      },
      boxShadow: {
        soft: "0 8px 30px rgb(0,0,0,0.04)",
        hover: "0 20px 40px rgb(0,0,0,0.08)",
        inner: "inset 0 2px 4px rgba(0,0,0,0.02)"
      }
    }
  },
  plugins: [require("tailwindcss-animate")]
};