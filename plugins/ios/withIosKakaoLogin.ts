/* eslint-disable no-console */
import {
  type ConfigPlugin,
  WarningAggregator,
  withAppDelegate,
  withDangerousMod,
  withInfoPlist,
  withXcodeProject,
} from '@expo/config-plugins';
import type {KakaoLoginPluginProps} from '..';
import {existsSync, readFile, writeFile} from 'node:fs';
import {join} from 'node:path';
import {setKakaoAppKey} from './appKey';
import {
  addKakaoUrlHandlerToAppDelegate,
  addKakaoUrlHandlerToSceneDelegate,
  hasSwiftKakaoUrlHandler,
} from './urlHandler';

const KAKAO_SCHEMES = ['kakaokompassauth', 'storykompassauth', 'kakaolink'];

const KAKAO_HEADER_IMPORT_STRING = '#import <RNKakaoLogins.h>';

const KAKAO_LINKING_STRING = `if([RNKakaoLogins isKakaoTalkLoginUrl:url]) {
  return [RNKakaoLogins handleOpenUrl: url];
}`;

const KAKAO_SDK_VERSION_STRING = '$KakaoSDKVersion';

const KAKAO_SDK_VERSION_REGEX = /\$KakaoSDKVersion\=.*(\r\n|\r|\n)/g;

const readFileAsync = async (path: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    readFile(path, 'utf8', (err: any, data: string) => {
      if (err || !data) {
        console.error("Couldn't read file:" + path);
        reject(err);

        return;
      }

      resolve(data);
    });
  });
};

const writeFileAsync = async (path: string, data: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    writeFile(path, data, (err: any) => {
      if (err) {
        console.error("Couldn't write file:" + path);
        reject(err);

        return;
      }

      resolve();
    });
  });
};

const modifyInfoPlist: ConfigPlugin<KakaoLoginPluginProps> = (
  config,
  props,
) => {
  return withInfoPlist(config, async (config) => {
    const isKeyApplied = setKakaoAppKey(
      config.modResults,
      props.kakaoAppKey,
      // What the app wrote in its own config. By now `config.ios.infoPlist`
      // also holds the values of the last prebuild.
      config.modRawConfig.ios?.infoPlist,
    );

    if (!isKeyApplied) {
      WarningAggregator.addWarningIOS(
        '@react-native-seoul/kakao-login',
        'Info.plist has a KAKAO_APP_KEY that this plugin did not write, so it was kept and `kakaoAppKey` was not used for it. Remove it from `ios.infoPlist` or Info.plist to use `kakaoAppKey`.',
      );
    }

    if (!Array.isArray(config.modResults.LSApplicationQueriesSchemes)) {
      config.modResults.LSApplicationQueriesSchemes = KAKAO_SCHEMES;
    } else {
      KAKAO_SCHEMES.forEach(
        (scheme) =>
          !config.modResults.LSApplicationQueriesSchemes?.includes(scheme) &&
          config.modResults.LSApplicationQueriesSchemes?.push(scheme),
      );
    }

    return config;
  });
};

const modifyAppDelegate: ConfigPlugin = (config) => {
  const modifyContents = (contents: string): string => {
    if (!contents.includes(KAKAO_HEADER_IMPORT_STRING)) {
      contents = contents.replace(
        '#import <React/RCTLinkingManager.h>',
        `#import <React/RCTLinkingManager.h>\n${KAKAO_HEADER_IMPORT_STRING}`,
      );
    }

    if (!contents.includes(KAKAO_LINKING_STRING)) {
      contents = contents.replace(
        'options:(NSDictionary<UIApplicationOpenURLOptionsKey,id> *)options {',
        `options:(NSDictionary<UIApplicationOpenURLOptionsKey,id> *)options {
      ${KAKAO_LINKING_STRING}`,
      );
    }

    return contents;
  };

  return withAppDelegate(config, async (props) => {
    if (['objc', 'objcpp'].includes(props.modResults.language)) {
      props.modResults.contents = modifyContents(props.modResults.contents);

      return props;
    }

    props.modResults.contents = addKakaoUrlHandlerToAppDelegate(
      props.modResults.contents,
    );

    const sceneDelegatePath = getSceneDelegatePath(props.modRequest);
    // iOS hands the URL to the scene delegate of an app that has one, and never
    // calls the function in AppDelegate then.
    const receivingDelegate = existsSync(sceneDelegatePath)
      ? await readFileAsync(sceneDelegatePath)
      : props.modResults.contents;

    // Without a handler the prebuild still succeeds, but `login()` never
    // settles once KakaoTalk returns to the app. Say so here instead.
    if (!hasSwiftKakaoUrlHandler(receivingDelegate)) {
      WarningAggregator.addWarningIOS(
        '@react-native-seoul/kakao-login',
        'Could not find where to handle the KakaoTalk callback URL, so login() will not complete after KakaoTalk returns to the app. Handle it in AppDelegate.swift or SceneDelegate.swift yourself.',
        'https://github.com/crossplatformkorea/react-native-kakao-login#ios',
      );
    }

    return props;
  });
};

const getSceneDelegatePath = (modRequest: {
  platformProjectRoot: string;
  projectName?: string;
}): string =>
  join(
    modRequest.platformProjectRoot,
    modRequest.projectName ?? '',
    'SceneDelegate.swift',
  );

const modifySceneDelegate: ConfigPlugin = (config) => {
  return withDangerousMod(config, [
    'ios',
    async (props) => {
      const sceneDelegatePath = getSceneDelegatePath(props.modRequest);

      // Templates before Expo SDK 58 have no scene delegate.
      if (!existsSync(sceneDelegatePath)) {
        return props;
      }

      const contents = await readFileAsync(sceneDelegatePath);
      const newContents = addKakaoUrlHandlerToSceneDelegate(contents);

      if (newContents !== contents) {
        await writeFileAsync(sceneDelegatePath, newContents);
      }

      return props;
    },
  ]);
};

const modifyPodfile: ConfigPlugin<KakaoLoginPluginProps> = (config, props) => {
  config = withXcodeProject(config, async (_props) => {
    const iosPath = _props.modRequest.platformProjectRoot;
    const podfilePath = `${iosPath}/Podfile`;

    // A project that uses Swift Package Manager may have no Podfile.
    if (!existsSync(podfilePath)) {
      if (props.overrideKakaoSDKVersion) {
        WarningAggregator.addWarningIOS(
          '@react-native-seoul/kakao-login',
          '`overrideKakaoSDKVersion` only works with CocoaPods, so it was not used. This project has no Podfile.',
        );
      }

      return _props;
    }

    const podfile = await readFileAsync(podfilePath);

    const removedPodfile = podfile.replace(KAKAO_SDK_VERSION_REGEX, '');

    if (props.overrideKakaoSDKVersion) {
      const newPodfile = removedPodfile.concat(
        `${KAKAO_SDK_VERSION_STRING}="${props.overrideKakaoSDKVersion!}"\n`,
      );
      await writeFileAsync(podfilePath, newPodfile);
    } else {
      await writeFileAsync(podfilePath, removedPodfile);
    }

    return _props;
  });

  return config;
};

export const withIosKakaoLogin: ConfigPlugin<KakaoLoginPluginProps> = (
  config,
  props,
) => {
  config = modifyInfoPlist(config, props);
  config = modifyAppDelegate(config);
  config = modifySceneDelegate(config);
  config = modifyPodfile(config, props);

  return config;
};
