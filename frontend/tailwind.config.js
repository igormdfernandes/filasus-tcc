/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gov: {
          navy: '#0B2D63',
          royal: '#1351B4',
          royalDark: '#0C326F',
          bright: '#1E6FD9',
          sky: '#2D7BE5',
          link: '#0047AB',
          linkHover: '#002D72',
          green: '#5AA828',
        },
        primary: {
          DEFAULT: '#1351B4',
          dark: '#0B2D63',
          soft: '#E6F0FA',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          sunken: '#EBF1F8',
        },
        ink: {
          DEFAULT: '#1F2937',
          soft: '#4B5563',
          faint: '#6B7280',
        },
        border: '#CBD5E1',
        bg: '#EFF4FA',
        success: {
          DEFAULT: '#1E6B34',
          soft: '#E6F4EA',
        },
        warning: {
          DEFAULT: '#9A5B00',
          soft: '#FEF3C7',
        },
        urgent: {
          DEFAULT: '#B91C1C',
          soft: '#FEE2E2',
        },
      },
      fontFamily: {
        body: ['Inter', 'Arial', 'Helvetica', 'sans-serif'],
        display: ['Inter', 'Arial', 'Helvetica', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
