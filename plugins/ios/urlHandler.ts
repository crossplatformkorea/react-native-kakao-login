/**
 * Source transforms that hand the KakaoTalk callback URL to the Kakao SDK.
 *
 * They are plain string -> string functions so they can be tested against the
 * files Expo really generates, without running a prebuild.
 */

const SWIFT_KAKAO_HEADER_IMPORT_STRING = 'import kakao_login';

const SWIFT_KAKAO_HANDLE_OPEN = 'kakao_login.RNKakaoLogins.handleOpen(';

// `import Expo`, or `internal import Expo` since SDK 55.
const SWIFT_EXPO_IMPORT_REGEX = /^(?:\w+[ \t]+)?import Expo[ \t]*$/m;

// `func application(_ app: UIApplication, open url: URL, ...) -> Bool {`
//
// Expo's `insertContentsInsideSwiftFunctionBlock` is not used on purpose: it
// only compares the number of parameters, so it cannot tell this function from
// `application(_:continue:restorationHandler:)`.
const SWIFT_APP_OPEN_URL_REGEX =
  /func\s+application\s*\([^()]*\bopen\s+(\w+)\s*:\s*URL\b[^()]*\)[^{]*\{/;

// `func scene(_ scene: UIScene, openURLContexts URLContexts: Set<...>) {`
const SWIFT_SCENE_OPEN_URL_REGEX =
  /func\s+scene\s*\(\s*_\s+(\w+)\s*:\s*UIScene\s*,\s*openURLContexts(?:\s+(\w+))?\s*:[^()]*\)[^{]*\{/;

const SWIFT_EXPO_SCENE_DELEGATE_REGEX =
  /(?:\b(public|open)\s+(?:final\s+)?)?class\s+\w+\s*:\s*[^{]*\bExpoAppSceneDelegate\b[^{]*\{/;

export const hasSwiftKakaoUrlHandler = (contents: string): boolean =>
  contents.includes(SWIFT_KAKAO_HANDLE_OPEN);

const addSwiftKakaoImport = (contents: string): string => {
  if (contents.includes(SWIFT_KAKAO_HEADER_IMPORT_STRING)) {
    return contents;
  }

  // A delegate the app wrote itself may not import Expo on a line of its own.
  return SWIFT_EXPO_IMPORT_REGEX.test(contents)
    ? contents.replace(
        SWIFT_EXPO_IMPORT_REGEX,
        (expoImport) => `${expoImport}\n${SWIFT_KAKAO_HEADER_IMPORT_STRING}`,
      )
    : `${SWIFT_KAKAO_HEADER_IMPORT_STRING}\n${contents}`;
};

const insertAfter = (
  contents: string,
  match: RegExpExecArray,
  insertion: string,
): string => {
  const offset = match.index + match[0].length;

  const rest = contents.slice(offset);

  // Keep the body of a function written on one line off the inserted line.
  return `${contents.slice(0, offset)}\n${insertion}${/^\s*\n/.test(rest) ? '' : '\n'}${rest}`;
};

/**
 * Handles the callback in `application(_:open:options:)`.
 *
 * Returns the contents unchanged when the function does not exist,
 * which is the case for the scene-based template of Expo SDK 58 and newer.
 */
export const addKakaoUrlHandlerToAppDelegate = (contents: string): string => {
  if (hasSwiftKakaoUrlHandler(contents)) {
    return contents;
  }

  const match = SWIFT_APP_OPEN_URL_REGEX.exec(contents);

  if (!match) {
    return contents;
  }

  const url = match[1];

  return addSwiftKakaoImport(
    insertAfter(
      contents,
      match,
      `    if kakao_login.RNKakaoLogins.isKakaoTalkLoginUrl(${url}) { return ${SWIFT_KAKAO_HANDLE_OPEN}${url}) }`,
    ),
  );
};

const createSceneHandler = (scene: string, urlContexts: string): string =>
  `    if let kakaoContext = ${urlContexts}.first(where: { kakao_login.RNKakaoLogins.isKakaoTalkLoginUrl($0.url) }) {
      _ = ${SWIFT_KAKAO_HANDLE_OPEN}kakaoContext.url)
      let otherContexts = ${urlContexts}.filter { $0 != kakaoContext }
      if !otherContexts.isEmpty { self.scene(${scene}, openURLContexts: otherContexts) }
      return
    }`;

/**
 * Handles the callback in `scene(_:openURLContexts:)`.
 *
 * iOS delivers URLs to the scene delegate once an app adopts the scene life
 * cycle, and Expo SDK 58 generates a `SceneDelegate.swift` for it. Handling the
 * URL here, before `super`, also keeps it away from React Native's `Linking`:
 * `ExpoAppSceneDelegate` forwards whatever reaches it, and a router would then
 * try to open `kakao{key}://oauth` as a screen.
 *
 * Returns the contents unchanged when the class is not one this can extend.
 */
export const addKakaoUrlHandlerToSceneDelegate = (contents: string): string => {
  if (hasSwiftKakaoUrlHandler(contents)) {
    return contents;
  }

  // Another plugin, or the app itself, already overrides the function.
  const existing = SWIFT_SCENE_OPEN_URL_REGEX.exec(contents);

  if (existing) {
    const [, scene, urlContexts = 'openURLContexts'] = existing;

    return addSwiftKakaoImport(
      insertAfter(contents, existing, createSceneHandler(scene, urlContexts)),
    );
  }

  const sceneDelegate = SWIFT_EXPO_SCENE_DELEGATE_REGEX.exec(contents);

  if (!sceneDelegate) {
    return contents;
  }

  // Swift wants an override to be as accessible as its class.
  const access = sceneDelegate[1] ? 'public ' : '';

  return addSwiftKakaoImport(
    insertAfter(
      contents,
      sceneDelegate,
      `  ${access}override func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
${createSceneHandler('scene', 'URLContexts')}
    super.scene(scene, openURLContexts: URLContexts)
  }
`,
    ),
  );
};
