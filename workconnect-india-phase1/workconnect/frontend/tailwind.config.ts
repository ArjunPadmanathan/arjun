import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2563EB',
          dark: '#1D4ED8',
          light: '#DBEAFE',
        },
        secondary: {
          DEFAULT: '#14B8A6',
          dark: '#0F9488',
          light: '#CCFBF1',
        },
        accent: {
          DEFAULT: '#F59E0B',
          dark: '#D97706',
          light: '#FEF3C7',
        },
        ink: '#0F172A',
        surface: {
          DEFAULT: '#F8FAFC',
          card: '#FFFFFF',
        },
      },
      fontFamily: {
        display: ['var(--font-manrope)', 'system-ui', 'sans-serif'],
        body: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        data: ['var(--font-plex-mono)', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.5rem',
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(15, 23, 42, 0.04), 0 1px 8px -2px rgba(15, 23, 42, 0.08)',
        'card-hover': '0 4px 16px -4px rgba(15, 23, 42, 0.12)',
      },
      backgroundImage: {
        'mesh-trust':
          'radial-gradient(at 20% 20%, rgba(37,99,235,0.14) 0px, transparent 55%), radial-gradient(at 85% 10%, rgba(20,184,166,0.16) 0px, transparent 50%), radial-gradient(at 50% 90%, rgba(245,158,11,0.10) 0px, transparent 45%)',
      },
    },
  },
  plugins: [],
};

export default config;
