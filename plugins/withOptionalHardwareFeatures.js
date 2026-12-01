
const { withAndroidManifest } = require('@expo/config-plugins');

module.exports = function withOptionalHardwareFeatures(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;

    const features = [
      'android.hardware.screen.portrait',
      'android.hardware.wifi',
    ];

    if (!manifest['uses-feature']) {
      manifest['uses-feature'] = [];
    }

    features.forEach((featureName) => {
      const existingFeature = manifest['uses-feature'].find(
        (feature) =>
          feature.$['android:name'] === featureName
      );

      if (existingFeature) {
        existingFeature.$['android:required'] = 'false';
      } else {
        manifest['uses-feature'].push({
          $: {
            'android:name': featureName,
            'android:required': 'false',
          },
        });
      }
    });

    return config;
  });
};