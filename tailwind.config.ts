import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FDF6EE',
        cream: '#FFFFFF',
        ink: '#2B2D42',
        smoke: '#777B93',
        vermilion: '#FF6B6B',
        cobalt: '#5B8DEF',
        mustard: '#FFC24D',
        tealpop: '#2BB3A3',
        hairline: '#2B2D42',
      },
      fontFamily: {
        display: ['"Poppins"', '"Nunito Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Nunito Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        hard: '0 10px 28px rgba(43,45,66,0.12)',
        hardsm: '0 4px 14px rgba(43,45,66,0.10)',
        hardlg: '0 22px 44px rgba(43,45,66,0.16)',
      },
    },
  },
  plugins: [],
};
export default config;
