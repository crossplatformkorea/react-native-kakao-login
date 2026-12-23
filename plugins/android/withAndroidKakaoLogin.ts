import {
  AndroidConfig,
  ConfigPlugin,
  withAndroidManifest,
  withStringsXml,
  withProjectBuildGradle,
} from '@expo/config-plugins';
import {ManifestActivity} from '@expo/config-plugins/build/android/Manifest';
import {KakaoLoginPluginProps} from '..';

const ACTIVITY_NAME = 'com.kakao.sdk.auth.AuthCodeHandlerActivity';

const modifyAndroidManifest: ConfigPlugin<KakaoLoginPluginProps> = (
  config,
  props,
) => {
  return withAndroidManifest(config, (config) => {
    const mainApplication = AndroidConfig.Manifest.getMainApplicationOrThrow(
      config.modResults,
    );

    const newPreviewActivity: ManifestActivity = {
      $: {
        'android:name': ACTIVITY_NAME,
        'android:exported': 'true',
      },
      'intent-filter': [
        {
          action: [
            {
              $: {
                'android:name': 'android.intent.action.VIEW',
              },
            },
          ],
          category: [
            {$: {'android:name': 'android.intent.category.DEFAULT'}},
            {$: {'android:name': 'android.intent.category.BROWSABLE'}},
          ],
          data: [
            {
              $: {
                'android:host': 'oauth',
                'android:scheme': `kakao${props.kakaoAppKey}`,
              },
            },
          ],
        },
      ],
    };

    if (!mainApplication.activity) {
      mainApplication.activity = [];
      mainApplication.activity.push(newPreviewActivity);

      return config;
    }

    const oldActivityIndex = mainApplication.activity.findIndex(
      (activity) => activity.$['android:name'] === ACTIVITY_NAME,
    );

    if (oldActivityIndex < 0) {
      mainApplication.activity.push(newPreviewActivity);
    } else {
      mainApplication.activity.splice(oldActivityIndex, 1, newPreviewActivity);
    }

    return config;
  });
};

const modifyAndroidStrings: ConfigPlugin<KakaoLoginPluginProps> = (
  config,
  props,
) => {
  return withStringsXml(config, (config) => {
    AndroidConfig.Strings.setStringItem(
      [{$: {name: 'kakao_app_key'}, _: props.kakaoAppKey}],
      config.modResults,
    );

    return config;
  });
};

const GENERATED_MARK = '// set by @react-native-seoul/kakao-login';

// Only the line this plugin wrote. An app may set the version by hand.
const GENERATED_SDK_VERSION_REGEX = new RegExp(
  `^ext\\.kakaoSdkVersion = .* ${GENERATED_MARK}\\n?`,
  'gm',
);

/**
 * Sets the `rootProject.ext.kakaoSdkVersion` that `android/build.gradle` of this
 * library reads. The Android and iOS SDKs are versioned separately, so this is
 * not driven by `overrideKakaoSDKVersion`.
 */
export const setKakaoAndroidSdkVersion = (
  contents: string,
  version?: string,
): string => {
  const withoutVersion = contents.replace(GENERATED_SDK_VERSION_REGEX, '');

  if (!version) {
    return withoutVersion;
  }

  return `${withoutVersion.trimEnd()}\n\next.kakaoSdkVersion = "${version}" ${GENERATED_MARK}\n`;
};

const modifyProjectBuildGradle: ConfigPlugin<KakaoLoginPluginProps> = (
  config,
  props,
) => {
  return withProjectBuildGradle(config, (config) => {
    config.modResults.contents = setKakaoAndroidSdkVersion(
      config.modResults.contents,
      props.overrideKakaoAndroidSDKVersion,
    );

    return config;
  });
};

export const withAndroidKakaoLogin: ConfigPlugin<KakaoLoginPluginProps> = (
  config,
  props,
) => {
  config = modifyAndroidManifest(config, props);
  config = modifyAndroidStrings(config, props);
  config = modifyProjectBuildGradle(config, props);

  return config;
};
