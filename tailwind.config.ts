import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    borderRadius: {
      none:    '0px',
      sm:      '0.25rem',
      DEFAULT: '0.25rem',
      md:      '0.375rem',
      lg:      '0.5rem',
      xl:      '0.75rem',
      '2xl':   '1rem',
      '3xl':   '1.5rem',
      full:    '9999px'
    },

    maxWidth: {
      none:        'none',
      xs:          '20rem',
      sm:          '24rem',
      md:          '28rem',
      lg:          '32rem',
      xl:          '36rem',
      '2xl':       '42rem',
      '3xl':       '48rem',
      '4xl':       '56rem',
      '5xl':       '64rem',
      '6xl':       '72rem',
      '7xl':       '80rem',
      full:        '100%',
      min:         'min-content',
      max:         'max-content',
      fit:         'fit-content',
      prose:       '65ch',
      'screen-sm': '640px',
      'screen-md': '768px',
      'screen-lg': '1024px',
      'screen-xl': '1280px',
      'screen-2xl':'1536px',
    },

    extend: {
      colors: {
        brand: {
          50:  '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16'
        },
        ink:   '#0a1a0f',
        paper: '#f4f7f5',
        rule:  '#d1d9d4',
      },
      fontFamily: {
        mono: ['ui-monospace', 'Cascadia Code', 'Fira Code', 'monospace']
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      }
    }
  },

  // Disable Tailwind's built-in container plugin; we use our own in globals.css
  corePlugins: {
    container: false,
  },

  plugins: []
}

export default config
