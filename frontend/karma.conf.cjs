// Karma + Jasmine para las pruebas unitarias del frontend.  Ejecutar: npm test
const webpack = require('webpack');

process.env.NODE_ENV = 'test';
process.env.BABEL_ENV = 'test';

module.exports = function (config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine', 'webpack'],
    plugins: ['karma-jasmine', 'karma-webpack', 'karma-chrome-launcher', 'karma-spec-reporter', 'karma-coverage'],
    files: [
      { pattern: 'src/**/*.spec.js', watched: false },
      { pattern: 'src/**/*.spec.jsx', watched: false },
    ],
    preprocessors: { 'src/**/*.spec.js': ['webpack'], 'src/**/*.spec.jsx': ['webpack'] },
    webpack: {
      mode: 'development',
      devtool: false,
      resolve: { extensions: ['.js', '.jsx'] },
      module: {
        rules: [
          // package.json tiene "type": "module": permitir imports sin extensión (como en Vite)
          { test: /\.jsx?$/, resolve: { fullySpecified: false } },
          { test: /\.jsx?$/, exclude: /node_modules/, use: 'babel-loader' },
        ],
      },
      plugins: [
        // Vite expone import.meta.env; en las pruebas se reemplaza por un objeto vacío.
        new webpack.DefinePlugin({ 'import.meta.env': '({})' }),
      ],
    },
    reporters: ['spec', 'coverage'],
    coverageReporter: {
      dir: 'coverage',
      reporters: [{ type: 'text-summary' }, { type: 'html', subdir: 'html' }, { type: 'lcovonly', subdir: '.' }],
    },
    specReporter: { suppressPassed: false, suppressSkipped: true },
    browsers: ['ChromeHeadlessSinSandbox'],
    customLaunchers: {
      ChromeHeadlessSinSandbox: { base: 'ChromeHeadless', flags: ['--no-sandbox', '--disable-gpu'] },
    },
    singleRun: true,
    restartOnFileChange: false,
  });
};
