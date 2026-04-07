// tailwind.config.js
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'background-pan': 'background-pan 40s linear infinite',
        'glow': 'glow 2s ease-in-out infinite',
      },
      keyframes: {
        'background-pan': {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
        glow: {
          '0%': {
            borderColor: '#0ff',
            boxShadow: '0 0 10px #0ff, 0 0 20px #0ff',
          },
          '50%': {
            borderColor: '#0f0',
            boxShadow: '0 0 20px #0f0, 0 0 30px #0f0',
          },
          '100%': {
            borderColor: '#0ff',
            boxShadow: '0 0 10px #0ff, 0 0 20px #0ff',
          },
        },
      },
    },
  },
  plugins: [],
}
