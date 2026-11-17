/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0F5C58',
          dark: '#0A403D',
          soft: '#DCEEEB',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          sunken: '#E6EAE3',
        },
        ink: {
          DEFAULT: '#17302D',
          soft: '#4C625E',
          faint: '#7E918D',
        },
        border: '#D8DED4',
        bg: '#F1F3EF',
        success: {
          DEFAULT: '#2C7A4B',
          soft: '#DCEFE1',
        },
        warning: {
          DEFAULT: '#A66C18',
          soft: '#F4E7CE',
        },
        urgent: {
          DEFAULT: '#AE3B2E',
          soft: '#F5DFD9',
        },
      },
      fontFamily: {
        body: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
