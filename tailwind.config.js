/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cbc: {
          navy: "#0f172a",
          slate: "#1e293b",
          blue: "#2563eb",
          hover: "#1d4ed8",
          income: "#16a34a",
          expense: "#dc2626",
          warning: "#ea580c"
        }
      }
    },
  },
  plugins: [],
};
