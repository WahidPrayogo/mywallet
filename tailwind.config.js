module.exports = {
  content: ['./index.html', './views/**/*.html', './overlays/**/*.html', './js/**/*.js'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: 'rgb(var(--c-ink) / <alpha-value>)',
          soft: 'rgb(var(--c-ink-soft) / <alpha-value>)',
          moss: 'rgb(var(--c-ink-moss) / <alpha-value>)'
        },
        lavender: {
          DEFAULT: 'rgb(var(--c-lavender) / <alpha-value>)',
          track: 'rgb(var(--c-lavender-track) / <alpha-value>)'
        },
        warn: {
          DEFAULT: 'rgb(var(--c-warn) / <alpha-value>)',
          soft: 'rgb(var(--c-warn-soft) / <alpha-value>)'
        },
        accent: {
          DEFAULT: 'rgb(var(--c-accent) / <alpha-value>)',
          tint: 'rgb(var(--c-accent-tint) / <alpha-value>)'
        },
        canvas: 'rgb(var(--c-canvas) / <alpha-value>)',
        surface: 'rgb(var(--c-surface) / <alpha-value>)',
        chip: 'rgb(var(--c-chip) / <alpha-value>)',
        track: 'rgb(var(--c-track) / <alpha-value>)',
        line: 'rgb(var(--c-line) / <alpha-value>)',
        iris: {
          DEFAULT: 'rgb(var(--c-iris) / <alpha-value>)',
          deep: 'rgb(var(--c-iris-deep) / <alpha-value>)'
        },
        info: {
          DEFAULT: 'rgb(var(--c-info) / <alpha-value>)',
          soft: 'rgb(var(--c-info-soft) / <alpha-value>)'
        },
        muted: {
          DEFAULT: 'rgb(var(--c-muted) / <alpha-value>)',
          soft: 'rgb(var(--c-muted-soft) / <alpha-value>)',
          onink: 'rgb(var(--c-muted-onink) / <alpha-value>)'
        },
        danger: 'rgb(var(--c-danger) / <alpha-value>)',
        success: 'rgb(var(--c-success) / <alpha-value>)'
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
