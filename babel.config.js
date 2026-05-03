module.exports = function(api) {
  api.cache(true);
  
  const plugins = [];
  
  // Reanimated plugin should not run in tests to avoid worklets error
  if (process.env.NODE_ENV !== 'test') {
    plugins.push('react-native-reanimated/plugin');
  }

  return {
    presets: ['babel-preset-expo', '@babel/preset-typescript'],
    plugins: plugins,
  };
};
