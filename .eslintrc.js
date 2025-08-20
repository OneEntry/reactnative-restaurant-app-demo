module.exports = {
  extends: ['expo', 'prettier'],
  plugins: ['prettier'],
  rules: {
    'prettier/prettier': [
      'error',
      {
        singleQuote: true,
        semi: true,
      },
    ],
  },
  ignorePatterns: ['/dist/*', 'metro.config.js', 'babel.config.js', 'tailwind.config.js'],
};
