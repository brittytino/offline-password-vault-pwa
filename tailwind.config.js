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
        // From Clem's shell. The only colour in an otherwise neutral palette.
        shell: { DEFAULT: '#A898FF', light: '#D9D1FF', dark: '#6246EA', ink: '#150E33' },
        // The landing page and the unlock screen are always dark.
        night: { DEFAULT: '#08070C', 2: '#121019', 3: '#1B1826', line: '#2A2638' },
        moon: '#F5F3FB',
        haze: '#A9A4BA',
      },
      fontFamily: {
        sans: ['Host Grotesk Variable', 'system-ui', 'sans-serif'],
        display: ['Host Grotesk Variable', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono Variable', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgb(18 14 33 / .04), 0 8px 24px -12px rgb(18 14 33 / .12)',
        lift: '0 2px 4px rgb(18 14 33 / .04), 0 24px 48px -20px rgb(18 14 33 / .28)',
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
          primary: '#17131F',
          'primary-content': '#FFFFFF',
          secondary: '#D9D1FF',
          'secondary-content': '#1D1147',
          accent: '#5B3FD6',
          'accent-content': '#FFFFFF',
          neutral: '#17131F',
          'neutral-content': '#FFFFFF',
          'base-100': '#FFFFFF',
          'base-200': '#F7F6FA',
          'base-300': '#E6E3EE',
          'base-content': '#17131F',
          info: '#5B3FD6',
          'info-content': '#FFFFFF',
          success: '#0E7A53',
          'success-content': '#FFFFFF',
          warning: '#995A00',
          'warning-content': '#FFFFFF',
          error: '#C4264A',
          'error-content': '#FFFFFF',
        },
        dark: {
          ...themes.dark,
          ...shape,
          primary: '#F5F3FB',
          'primary-content': '#121019',
          secondary: '#A898FF',
          'secondary-content': '#150E33',
          accent: '#B4A6FF',
          'accent-content': '#150E33',
          neutral: '#F5F3FB',
          'neutral-content': '#121019',
          'base-100': '#14121B',
          'base-200': '#0B0A10',
          'base-300': '#2A2638',
          'base-content': '#F1EFF8',
          info: '#B4A6FF',
          'info-content': '#150E33',
          success: '#5FD9A5',
          'success-content': '#04281A',
          warning: '#FFC46B',
          'warning-content': '#2E1B00',
          error: '#FF8AA0',
          'error-content': '#3A0A14',
        },
      },
    ],
  },
};
