import {setKakaoAppKey} from '../ios/appKey';

const generated = (appKey: string) => ({
  KAKAO_APP_KEY: appKey,
  CFBundleURLTypes: [{CFBundleURLSchemes: [`kakao${appKey}`]}],
});

const apply = (
  infoPlist: Record<string, any>,
  appKey: string,
  ownInfoPlist?: Record<string, any>,
) => {
  const isApplied = setKakaoAppKey(infoPlist, appKey, ownInfoPlist);

  return {isApplied, infoPlist};
};

describe('setKakaoAppKey', () => {
  it('writes the key and its scheme', () => {
    expect(apply({}, 'new')).toEqual({
      isApplied: true,
      infoPlist: generated('new'),
    });
  });

  it('changes nothing the second time', () => {
    expect(apply(generated('new'), 'new').infoPlist).toEqual(generated('new'));
  });

  it('replaces the key and scheme of an earlier prebuild', () => {
    expect(apply(generated('old'), 'new')).toEqual({
      isApplied: true,
      infoPlist: generated('new'),
    });
  });

  it('repairs what 7.0.0 left behind after a key change', () => {
    const infoPlist = {
      KAKAO_APP_KEY: 'old',
      CFBundleURLTypes: [
        {CFBundleURLSchemes: ['myapp']},
        {CFBundleURLSchemes: ['kakaoold']},
        {CFBundleURLSchemes: ['kakaonew']},
      ],
    };

    expect(apply(infoPlist, 'new').infoPlist).toEqual({
      KAKAO_APP_KEY: 'new',
      CFBundleURLTypes: [
        {CFBundleURLSchemes: ['myapp']},
        {CFBundleURLSchemes: ['kakaonew']},
      ],
    });
  });

  it('keeps a key from the Expo config of the app', () => {
    const result = apply(generated('own'), 'new', {KAKAO_APP_KEY: 'own'});

    expect(result.isApplied).toBe(false);
    expect(result.infoPlist.KAKAO_APP_KEY).toBe('own');
    expect(result.infoPlist.CFBundleURLTypes).toContainEqual({
      CFBundleURLSchemes: ['kakaoown'],
    });
  });

  it.each([
    ['without a URL type', undefined],
    [
      'with the URL type of the README',
      [{CFBundleTypeRole: 'Editor', CFBundleURLSchemes: ['kakaoown']}],
    ],
  ])('keeps a key written into Info.plist %s', (_, CFBundleURLTypes) => {
    const result = apply({KAKAO_APP_KEY: 'own', CFBundleURLTypes}, 'new');

    expect(result.isApplied).toBe(false);
    expect(result.infoPlist.KAKAO_APP_KEY).toBe('own');
    expect(result.infoPlist.CFBundleURLTypes).toEqual([
      ...(CFBundleURLTypes ?? []),
      {CFBundleURLSchemes: ['kakaonew']},
    ]);
  });
});
