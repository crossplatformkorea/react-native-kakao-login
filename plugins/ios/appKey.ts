type UrlType = {CFBundleURLName?: string; CFBundleURLSchemes: string[]};

type InfoPlist = Record<string, any>;

const urlTypesOf = (infoPlist?: InfoPlist): UrlType[] =>
  Array.isArray(infoPlist?.CFBundleURLTypes) ? infoPlist.CFBundleURLTypes : [];

/** Whether the entry looks exactly like the one `setKakaoAppKey` adds. */
const isGeneratedFor = (item: UrlType, scheme: string): boolean =>
  Object.keys(item).length === 1 &&
  item.CFBundleURLSchemes?.length === 1 &&
  item.CFBundleURLSchemes[0] === scheme;

/**
 * Writes the app key and its URL scheme to Info.plist, and replaces the ones an
 * earlier prebuild wrote for another key.
 *
 * `ownInfoPlist` is what the app put in the `ios.infoPlist` of its Expo config.
 * A key from there, or one added to Info.plist by hand, is kept.
 *
 * Returns whether Info.plist now has `appKey`.
 */
export const setKakaoAppKey = (
  infoPlist: InfoPlist,
  appKey: string,
  ownInfoPlist?: InfoPlist,
): boolean => {
  const current = infoPlist.KAKAO_APP_KEY;
  let urlTypes = urlTypesOf(infoPlist);

  if (!current) {
    infoPlist.KAKAO_APP_KEY = appKey;
  } else if (current !== appKey && !ownInfoPlist?.KAKAO_APP_KEY) {
    const staleScheme = `kakao${current}`;
    const isGenerated = (item: UrlType) => isGeneratedFor(item, staleScheme);

    // This plugin always writes the key together with this entry. Without the
    // entry somebody else wrote the key.
    if (
      urlTypes.some(isGenerated) &&
      !urlTypesOf(ownInfoPlist).some(isGenerated)
    ) {
      infoPlist.KAKAO_APP_KEY = appKey;
      urlTypes = urlTypes.filter((item) => !isGenerated(item));
    }
  }

  const scheme = `kakao${appKey}`;

  infoPlist.CFBundleURLTypes = urlTypes.some((item) =>
    item.CFBundleURLSchemes?.includes(scheme),
  )
    ? urlTypes
    : [...urlTypes, {CFBundleURLSchemes: [scheme]}];

  return infoPlist.KAKAO_APP_KEY === appKey;
};
