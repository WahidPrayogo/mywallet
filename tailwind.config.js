module.exports = {
  content: ['./index.html', './views/**/*.html', './overlays/**/*.html', './js/**/*.js'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#1A262E', soft: '#2A363E', moss: '#2A3A36' },
        lavender: { DEFAULT: '#E9E7F5', track: '#D3CEE3' },
        warn: { DEFAULT: '#7A5600', soft: '#FFF3CD' },
        accent: { DEFAULT: '#D8F179', tint: '#F1F3E6' },
        canvas: '#F6F5F1',
        surface: '#FFFFFF',
        chip: '#F2F2EE',
        track: '#ECEFE8',
        line: '#F0F1EC',
        iris: { DEFAULT: '#8E85C6', deep: '#5B52A0' },
        info: { DEFAULT: '#2F5D9E', soft: '#EAF1FB' },
        muted: { DEFAULT: '#5F6A71', soft: '#737C83', onink: '#A9B6BE' },
        danger: '#B4443C',
        success: '#3F6B2A'
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif']
      },
      fontSize: {
        display: ['40px', { lineHeight: '44px', letterSpacing: '-0.02em', fontWeight: '600' }],
        kpi: ['28px', { lineHeight: '32px', letterSpacing: '-0.01em', fontWeight: '600' }],
        h1: ['24px', { lineHeight: '32px', letterSpacing: '-0.01em', fontWeight: '600' }],
        title: ['18px', { lineHeight: '24px', fontWeight: '600' }],
        body: ['14px', { lineHeight: '20px' }],
        caption: ['12px', { lineHeight: '16px' }],
        micro: ['11px', { lineHeight: '14px', fontWeight: '500' }]
      },
      borderRadius: { hero: '28px', card: '16px', nav: '16px', tile: '10px' }
    }
  }
};
