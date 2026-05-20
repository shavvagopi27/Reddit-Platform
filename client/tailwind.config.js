/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        reddit: {
          orange: '#FF4500',
          blue: '#0079D3',
          light: '#DAE0E6',
          dark: '#1A1A1B',
          'dark-card': '#272729',
          'dark-border': '#343536',
          'dark-text': '#D7DADC',
          'dark-muted': '#818384',
        },
      },
      fontFamily: {
        sans: ['IBM Plex Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
