/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ut: {
          dark: '#006A55', // verde institucional
          light: '#00B49D', // verde celeste
        },
      },
    },
  },
  plugins: [],
}
