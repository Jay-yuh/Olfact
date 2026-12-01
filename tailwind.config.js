/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#090708',
          secondary: '#0D0A0B',
          surface: '#171214',
          elevated: '#221A1D',
        },
        border: {
          subtle: '#332529',
          focus: '#70020F',
        },
        accent: {
          primary: '#70020F',
          primaryHover: '#9E0B1E',
          soft: '#FFDEE2',
          softText: '#171214',
        },
        text: {
          primary: '#FFF7F8',
          secondary: '#B8A5A9',
          muted: '#7A6B6E',
        },
        state: {
          unrated: '#2A1F23',
          unratedText: '#A8969A',
          danger: '#B91C1C',
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        serif: ['Newsreader', 'Georgia', 'Cambria', 'serif'],
      },
      screens: {
        'mobile': '390px',
      },
      boxShadow: {
        'card': '0 4px 20px -2px rgba(0, 0, 0, 0.45)',
        'elevated': '0 8px 30px rgba(0, 0, 0, 0.6)',
      }
    },
  },
  plugins: [],
}
