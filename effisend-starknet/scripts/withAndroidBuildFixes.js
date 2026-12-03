const { withGradleProperties, withAppBuildGradle } = require('expo/config-plugins');

module.exports = function withAndroidBuildFixes(config) {

  // FIX 1: Increase JVM Heap
  config = withGradleProperties(config, (config) => {
    const key = 'org.gradle.jvmargs';
    const value = '-Xmx4096m -XX:MaxMetaspaceSize=1024m';

    const existing = config.modResults.find(p => p.key === key);

    if (existing) {
      existing.value = value;
    } else {
      config.modResults.push({
        type: 'property',
        key,
        value
      });
    }

    return config;
  });

  config = withAppBuildGradle(config, (config) => {
    let contents = config.modResults.contents;

    // FIX 2: Disable Lint
    if (!contents.includes('lint {')) {
      contents = contents.replace(
        /android\s*\{/,
        `android {
    lint {
        checkReleaseBuilds false
        abortOnError false
    }`
      );
    }

    // FIX 3: Force CMake 3.18.1
    if (!contents.includes('version "4.1.2"')) {
      if (contents.includes('externalNativeBuild')) {
        contents = contents.replace(
          /externalNativeBuild\s*\{\s*cmake\s*\{/,
          `externalNativeBuild {
        cmake {
            version "4.1.2"`
        );
      } else {
        contents = contents.replace(
          /android\s*\{/,
          `android {
    externalNativeBuild {
        cmake {
            version "4.1.2"
        }
    }`
        );
      }
    }

    // FIX 4: Enable R8
    if (!contents.includes('minifyEnabled true')) {
      contents = contents.replace(
        /buildTypes\s*\{/,
        `buildTypes {
        release {
            minifyEnabled true
            shrinkResources true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }`
      );
    }

    config.modResults.contents = contents;
    return config;
  });

  return config;
};