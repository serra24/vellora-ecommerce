import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        vellora: {
          50: '#F9F8F6',
          100: '#F4F2EE',
          200: '#EAE6DF',
          300: '#D5CFC4',
          400: '#B0A898',
          500: '#8A8170',
          600: '#696152',
          700: '#514B3E',
          800: '#3D382E',
          900: '#1A1814',
          accent: '#9A7B56',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
        serif: ['var(--font-playfair)', 'serif'],
      },
      letterSpacing: {
        luxury: '0.15em',
        wide: '0.08em',
      },
    },
  },
  plugins: [],
} satisfies Config;
