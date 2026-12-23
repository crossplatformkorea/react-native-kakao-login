import {setKakaoAndroidSdkVersion} from '../android/withAndroidKakaoLogin';

const BUILD_GRADLE = `buildscript {
}

apply plugin: "expo-root-project"
`;

describe('setKakaoAndroidSdkVersion', () => {
  it('sets the property the library build.gradle reads', () => {
    expect(setKakaoAndroidSdkVersion(BUILD_GRADLE, '2.25.0')).toBe(
      `${BUILD_GRADLE}\next.kakaoSdkVersion = "2.25.0"\n`,
    );
  });

  it('replaces the version of an earlier prebuild', () => {
    const earlier = setKakaoAndroidSdkVersion(BUILD_GRADLE, '2.25.0');

    expect(setKakaoAndroidSdkVersion(earlier, '2.25.1')).toBe(
      `${BUILD_GRADLE}\next.kakaoSdkVersion = "2.25.1"\n`,
    );
  });

  it('leaves the file alone without a version', () => {
    expect(setKakaoAndroidSdkVersion(BUILD_GRADLE)).toBe(BUILD_GRADLE);
  });
});
