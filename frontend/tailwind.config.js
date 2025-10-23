/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brown: {
          50: '#fdf8f6',
          100: '#f2e8e5',
          200: '#eaddd7',
          300: '#e0cfc5',
          400: '#d2bab0',
          500: '#bfa094',
          600: '#a18072',
          700: '#8B5E3C',
          800: '#6f4e37',
          900: '#5d4037',
        },
        beige: {
          50: '#fefdfb',
          100: '#fef7f0',
          200: '#f9f1e7',
          300: '#f3e5d0',
          400: '#ebd3b7',
          500: '#ddbf94',
          600: '#D2B48C',
          700: '#c8a882',
          800: '#b8956f',
          900: '#a0845c',
        },
        sage: {
          50: '#f6f8f6',
          100: '#e3f2e3',
          200: '#c8e6c8',
          300: '#a3d5a3',
          400: '#81c784',
          500: '#66bb6a',
          600: '#4CAF50',
          700: '#43a047',
          800: '#388e3c',
          900: '#2e7d32',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
        'soft-lg': '0 10px 25px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}
