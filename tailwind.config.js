/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,jsx}',
    './src/components/**/*.{js,jsx}',
    './src/app/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        reddit: {
          orange: '#FF4500',
          'orange-hover': '#E03D00',
          blue: '#0079D3',
          bg: '#1A1A1B',
          surface: '#272729',
          border: '#343536',
          hover: '#2D2D2E',
        }
      },
      spacing: {
        'navbar': '48px',
        'sidebar': '270px',
      },
    },
  },
  plugins: [],
}
