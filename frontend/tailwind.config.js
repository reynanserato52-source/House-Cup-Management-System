/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // House colors
        'house-blue': '#3B82F6',
        'house-green': '#22C55E',
        'house-yellow': '#EAB308',
        'house-orange': '#F97316',
        'house-red': '#EF4444',
        
        // ACLC theme
        'aclc-primary': '#1E40AF',
        'aclc-secondary': '#3B82F6',
        'aclc-accent': '#F97316',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
