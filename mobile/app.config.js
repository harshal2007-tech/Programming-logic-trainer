/**
 * Dynamic Expo config.
 *
 * Cleartext HTTP is enabled only for local debug builds so an emulator can
 * reach http://10.0.2.2:3000. Production builds must use an HTTPS API and must
 * not set PLT_ALLOW_CLEARTEXT.
 */
const base = require('./app.json');

module.exports = () => {
  const plugins = [...(base.expo.plugins || [])];
  if (process.env.PLT_ALLOW_CLEARTEXT === '1') {
    plugins.push(['expo-build-properties', { android: { usesCleartextTraffic: true } }]);
  }
  return {
    ...base.expo,
    plugins,
  };
};
