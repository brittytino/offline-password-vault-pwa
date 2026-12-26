const themes = require('daisyui/src/theming/themes');

/** Shape tokens shared by both themes. */
const shape = {
  '--rounded-box': '1.25rem',
  '--rounded-btn': '0.75rem',
  '--rounded-badge': '0.5rem',
  '--animation-btn': '0.15s',
  '--btn-focus-scale': '0.98',
  '--border-btn': '1px',
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        // Constant in both themes: Clem and the deep water never change.
        shell: { DEFAULT: '#FF9DB0', light: '#FFC4CF', dark: '#EE7892' },
        deep: { DEFAULT: '#0B1033', 2: '#141B4A', 3: '#070A22', line: '#2A3370' },
        foam: '#E8EDFF',
        mist: '#A9B4E4',
      },
      fontFamily: {
        sans: ['Figtree Variable', 'system-ui', 'sans-serif'],
        display: ['Gabarito Variable', 'Figtree Variable', 'system-ui', 'sans-serif'],
        mono: ['Spline Sans Mono Variable', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgb(16 24 58 / .04), 0 8px 24px -12px rgb(16 24 58 / .12)',
        lift: '0 2px 4px rgb(16 24 58 / .04), 0 24px 48px -20px rgb(16 24 58 / .28)',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(.2,.8,.2,1)',
      },
    },
  },
  plugins: [require('daisyui')],
  daisyui: {
    logs: false,
    themes: [
      {
        light: {
          ...themes.light,
          ...shape,
          primary: '#2B45F0',
          'primary-content': '#FFFFFF',
          secondary: '#FF9DB0',
          'secondary-content': '#3A0A1A',
          accent: '#0E7C86',
          'accent-content': '#FFFFFF',
          neutral: '#10183A',
          'neutral-content': '#EEF2FF',
          'base-100': '#FFFFFF',
          'base-200': '#F0F5FC',
          'base-300': '#D9E3F2',
          'base-content': '#10183A',
          info: '#2B45F0',
          'info-content': '#FFFFFF',
          success: '#0F7A55',
          'success-content': '#FFFFFF',
          warning: '#9A5B00',
          'warning-content': '#FFFFFF',
          error: '#C22745',
          'error-content': '#FFFFFF',
        },
        dark: {
          ...themes.dark,
          ...shape,
          primary: '#93A4FF',
          'primary-content': '#0B1033',
          secondary: '#FF9DB0',
          'secondary-content': '#3A0A1A',
          accent: '#5FD0D6',
          'accent-content': '#06282B',
          neutral: '#E8EDFF',
          'neutral-content': '#0B1033',
          'base-100': '#151C46',
          'base-200': '#0D1236',
          'base-300': '#2A3370',
          'base-content': '#E8EDFF',
          info: '#93A4FF',
          'info-content': '#0B1033',
          success: '#5BD6A4',
          'success-content': '#04281A',
          warning: '#FFC46B',
          'warning-content': '#2E1B00',
          error: '#FF8CA0',
          'error-content': '#3A0A14',
        },
      },
    ],
  },
};
