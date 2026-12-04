// Solo para las pruebas (Karma + webpack). Vite no usa este archivo.
module.exports = (api) => {
  const test = api.env('test');
  return {
    presets: [
      ['@babel/preset-env', { targets: { chrome: '100' } }],
      ['@babel/preset-react', { runtime: 'automatic' }],
    ],
    plugins: test ? [['istanbul', { exclude: ['**/*.spec.*', 'test/**'] }]] : [],
  };
};
