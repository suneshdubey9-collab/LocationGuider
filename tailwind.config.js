/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        saffron: '#ef8f1f',
        ink: '#11212d',
        forest: '#1f6f43',
        sand: '#f6e6c7',
        clay: '#b75522',
      },
      boxShadow: {
        soft: '0 18px 40px -20px rgba(17, 33, 45, 0.38)',
      },
      backgroundImage: {
        'hero-glow': 'radial-gradient(circle at top left, rgba(239, 143, 31, 0.35), transparent 35%), radial-gradient(circle at top right, rgba(31, 111, 67, 0.22), transparent 30%), linear-gradient(135deg, #fff7ec 0%, #fffdf8 55%, #eef7f0 100%)',
      },
      fontFamily: {
        display: ['Trebuchet MS', 'Segoe UI', 'sans-serif'],
        body: ['Nirmala UI', 'Segoe UI', 'sans-serif'],
      },
      animation: {
        float: 'float 9s ease-in-out infinite',
        pulseSoft: 'pulseSoft 1.5s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.45' },
        },
      },
    },
  },
  plugins: [],
}
