/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '"Inter"',
          '"Noto Sans TC"',
          '"PingFang TC"',
          '"Microsoft JhengHei"',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
        display: [
          '"Barlow Condensed"',
          '"Inter"',
          '"Noto Sans TC"',
          'sans-serif',
        ],
      },
      colors: {
        brand: {
          DEFAULT: '#FF5000',
          accessible: '#C83E00',
          hover: '#AD3500',
          soft: '#FFF3ED',
        },
        surface: {
          page: '#F5F5F3',
          card: '#FFFFFF',
          subtle: '#F0F0EC',
          dark: '#171717',
        },
        ink: {
          primary: '#171717',
          secondary: '#666666',
          muted: '#8A8A8A',
        },
        line: {
          DEFAULT: '#E5E5E5',
          strong: '#D4D4D4',
        },
        sport: {
          hiking: '#087D5C',
          marathon: '#2563EB',
          hyrox: '#A66A21',
          swimming: '#0369A1',
        },
      },
      borderRadius: {
        card: '12px',
        hero: '16px',
      },
    },
  },
  plugins: [],
};
