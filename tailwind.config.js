/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: '1.5rem',
    },
    extend: {
      colors: {
        primary: {
          50: '#FFF5EE',
          100: '#FFE8D6',
          200: '#FFD4B3',
          300: '#FFB98A',
          400: '#FF9C5C',
          500: '#FF8C42',
          600: '#F57C30',
          700: '#E06A20',
          800: '#C05818',
          900: '#9A4410',
        },
        mint: {
          50: '#F0FCFA',
          100: '#D4F5F1',
          200: '#A9ECE4',
          300: '#78DED2',
          400: '#4ECDC4',
          500: '#3DBCB3',
          600: '#2E9E96',
          700: '#247A74',
          800: '#1C5E59',
          900: '#154441',
        },
        sky: {
          50: '#F0F9FD',
          100: '#D8F0F8',
          200: '#B4E0F1',
          300: '#85CCE7',
          400: '#5DB9DD',
          500: '#45B7D1',
          600: '#3498B0',
          700: '#28778C',
          800: '#1E5A6B',
          900: '#153F4B',
        },
        warm: {
          50: '#FBF8F5',
          100: '#F5EFE8',
          200: '#EBE0D4',
          300: '#DCCBB8',
          400: '#C9B39A',
          500: '#B59B7D',
          600: '#9C7F5F',
          700: '#81674B',
          800: '#66513C',
          900: '#4A3B2D',
        }
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
      boxShadow: {
        'soft': '0 4px 20px rgba(0, 0, 0, 0.06)',
        'soft-hover': '0 8px 30px rgba(0, 0, 0, 0.1)',
        'card': '0 2px 12px rgba(0, 0, 0, 0.04)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'bounce-soft': 'bounceSoft 0.5s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        bounceSoft: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.05)' },
        },
      },
    },
  },
  plugins: [],
};
