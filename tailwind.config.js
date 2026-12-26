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
        // The same in both themes: Clem and the deep water.
        shell: { DEFAULT: '#B9A2FF', light: '#DDD0FF', dark: '#9379EC', ink: '#1E1145' },
        deep: { DEFAULT: '#06201B', 2: '#0C332B', 3: '#04140F', line: '#1F4D43', sand: '#0F3B32' },
        foam: '#EAF7F1',
        mist: '#A6CCBF',
        kelp: '#2F9B7C',
        // Landing page water, light to dark. Values per theme are in index.css.
        water: { 1: 'var(--water-1)', 2: 'var(--water-2)', 3: 'var(--water-3)', crest: 'var(--water-crest)' },
      },
      fontFamily: {
        sans: ['Figtree Variable', 'system-ui', 'sans-serif'],
        display: ['Gabarito Variable', 'Figtree Variable', 'system-ui', 'sans-serif'],
        mono: ['Spline Sans Mono Variable', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgb(12 26 23 / .04), 0 8px 24px -12px rgb(12 26 23 / .12)',
        lift: '0 2px 4px rgb(12 26 23 / .04), 0 24px 48px -20px rgb(12 26 23 / .28)',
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
          primary: '#0B6B55',
          'primary-content': '#FFFFFF',
          secondary: '#B9A2FF',
          'secondary-content': '#1E1145',
          accent: '#6B4FD0',
          'accent-content': '#FFFFFF',
          neutral: '#0C1A17',
          'neutral-content': '#F1F7F4',
          'base-100': '#FFFFFF',
          'base-200': '#F5F8F6',
          'base-300': '#DDE6E1',
          'base-content': '#0C1A17',
          info: '#0B6B55',
          'info-content': '#FFFFFF',
          success: '#2B7A1F',
          'success-content': '#FFFFFF',
          warning: '#9A5B00',
          'warning-content': '#FFFFFF',
          error: '#C22745',
          'error-content': '#FFFFFF',
        },
        dark: {
          ...themes.dark,
          ...shape,
          primary: '#5FE0B5',
          'primary-content': '#06201B',
          secondary: '#B9A2FF',
          'secondary-content': '#1E1145',
          accent: '#C6B4FF',
          'accent-content': '#1E1145',
          neutral: '#E6F2ED',
          'neutral-content': '#06201B',
          'base-100': '#10231E',
          'base-200': '#0A1714',
          'base-300': '#25413A',
          'base-content': '#E6F2ED',
          info: '#5FE0B5',
          'info-content': '#06201B',
          success: '#8FDB6E',
          'success-content': '#10290A',
          warning: '#FFC46B',
          'warning-content': '#2E1B00',
          error: '#FF8CA0',
          'error-content': '#3A0A14',
        },
      },
    ],
  },
};
