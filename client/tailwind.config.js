/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#07111f',
        signal: '#ff6b2c',
        mint: '#6ee7b7',
        sun: '#facc15',
        mist: '#dbeafe'
      },
      fontFamily: {
        display: ['Poppins', 'ui-sans-serif', 'system-ui'],
        body: ['Manrope', 'ui-sans-serif', 'system-ui']
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(255,255,255,0.04), 0 20px 60px rgba(7,17,31,0.45)'
      },
      backgroundImage: {
        mesh: 'radial-gradient(circle at top left, rgba(250,204,21,0.24), transparent 25%), radial-gradient(circle at top right, rgba(110,231,183,0.2), transparent 22%), radial-gradient(circle at bottom, rgba(255,107,44,0.22), transparent 28%)'
      }
    }
  },
  plugins: []
};
