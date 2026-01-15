module.exports = {
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'hi', 'ar', 'ru', 'es', 'fr'],
    localeDetection: true,
  },
  reloadOnPrerender: process.env.NODE_ENV === 'development',
};

