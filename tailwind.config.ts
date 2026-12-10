import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/*.{js,ts,jsx,tsx,mdx}',
    './components/{about,admin,careers,kokonutui,loading-ui}/**/*.{js,ts,jsx,tsx,mdx}',
    './components/ui/{button,carousel}.tsx',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    // Keep every generated rounded utility square across the storefront.
    borderRadius: {
      none:    '0px',
      sm:      '0px',
      DEFAULT: '0px',
      md:      '0px',
      lg:      '0px',
      xl:      '0px',
      '2xl':   '0px',
      '3xl':   '0px',
      full:    '0px'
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
      'screen-sm': '100%',
      'screen-md': '100%',
      'screen-lg': '100%',
      'screen-xl': '100%',
      'screen-2xl': '100%',
    },

    extend: {
      colors: {
        brand: {
          50:  '#eff8f2',
          100: '#dcefe2',
          200: '#b9dfc5',
          300: '#8acb9f',
          400: '#54b477',
          500: '#2c9858',
          600: '#187f48',
          700: '#12663b',
          800: '#115332',
          900: '#10442b',
          950: '#08291a'
        },
        ink:   '#14251c',
        paper: '#f5f7f4',
        rule:  '#d7e1d9',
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
