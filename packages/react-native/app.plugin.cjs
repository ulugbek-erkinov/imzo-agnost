/**
 * Expo config plugin: lets the app detect and open the E-IMZO ID-CARD app.
 *   app.json: { "expo": { "plugins": ["@imzokit/react-native"] } }
 * Android 11+: <queries> for the package and the eimzo:// scheme. iOS: LSApplicationQueriesSchemes.
 */
const { withAndroidManifest, withInfoPlist } = require('@expo/config-plugins');

const PACKAGE = 'uz.yt.idcard.eimzo';
const SCHEME = 'eimzo';

const withImzoAndroid = (config) =>
  withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults.manifest;
    manifest.queries = manifest.queries ?? [{}];
    const queries = manifest.queries[0];
    queries.package = queries.package ?? [];
    if (!queries.package.some((p) => p.$['android:name'] === PACKAGE))
      queries.package.push({ $: { 'android:name': PACKAGE } });
    queries.intent = queries.intent ?? [];
    const hasScheme = queries.intent.some((i) =>
      (i.data ?? []).some((d) => d.$['android:scheme'] === SCHEME),
    );
    if (!hasScheme) {
      queries.intent.push({
        action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }],
        data: [{ $: { 'android:scheme': SCHEME } }],
      });
    }
    return cfg;
  });

const withImzoIos = (config) =>
  withInfoPlist(config, (cfg) => {
    const schemes = new Set(cfg.modResults.LSApplicationQueriesSchemes ?? []);
    schemes.add(SCHEME);
    cfg.modResults.LSApplicationQueriesSchemes = [...schemes];
    return cfg;
  });

module.exports = (config) => withImzoIos(withImzoAndroid(config));
