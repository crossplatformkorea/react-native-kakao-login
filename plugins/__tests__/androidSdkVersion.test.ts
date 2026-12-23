import {setKakaoAndroidSdkVersion} from '../android/withAndroidKakaoLogin';

const BUILD_GRADLE = `buildscript {
}

apply plugin: "expo-root-project"
`;

const MARK = '// set by @react-native-seoul/kakao-login';

describe('setKakaoAndroidSdkVersion', () => {
  it('sets the property the library build.gradle reads', () => {
    expect(setKakaoAndroidSdkVersion(BUILD_GRADLE, '2.25.0')).toBe(
      `${BUILD_GRADLE}\next.kakaoSdkVersion = "2.25.0" ${MARK}\n`,
    );
  });

  it('replaces the version of an earlier prebuild', () => {
    const earlier = setKakaoAndroidSdkVersion(BUILD_GRADLE, '2.25.0');

    expect(setKakaoAndroidSdkVersion(earlier, '2.25.1')).toBe(
      `${BUILD_GRADLE}\next.kakaoSdkVersion = "2.25.1" ${MARK}\n`,
    );
  });

  it('leaves the file alone without a version', () => {
    expect(setKakaoAndroidSdkVersion(BUILD_GRADLE)).toBe(BUILD_GRADLE);
  });

  it('removes its own version when the option is gone', () => {
    const earlier = setKakaoAndroidSdkVersion(BUILD_GRADLE, '2.25.0');

    expect(setKakaoAndroidSdkVersion(earlier)).not.toContain('kakaoSdkVersion');
  });

  it('keeps a version the app set by hand', () => {
    const contents = `${BUILD_GRADLE}\next.kakaoSdkVersion = "2.25.0"\n`;

    expect(setKakaoAndroidSdkVersion(contents)).toBe(contents);
  });
});
