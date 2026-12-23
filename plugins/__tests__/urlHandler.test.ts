import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {
  addKakaoUrlHandlerToAppDelegate,
  addKakaoUrlHandlerToSceneDelegate,
  hasSwiftKakaoUrlHandler,
} from '../ios/urlHandler';

/** Files copied verbatim from `expo-template-bare-minimum` of each SDK. */
const fixture = (name: string): string =>
  readFileSync(join(__dirname, 'fixtures', name), 'utf8');

const count = (contents: string, text: string): number =>
  contents.split(text).length - 1;

describe('AppDelegate', () => {
  it.each(['54', '57'])(
    'handles the URL before the default handling on SDK %s',
    (sdk) => {
      const result = addKakaoUrlHandlerToAppDelegate(
        fixture(`AppDelegate.sdk${sdk}.swift`),
      );
      const openUrl = result.slice(result.indexOf('open url: URL'));

      expect(result).toMatch(/import Expo\nimport kakao_login\n/);
      expect(openUrl).toMatch(
        /-> Bool \{\n {4}if kakao_login\.RNKakaoLogins\.isKakaoTalkLoginUrl\(url\) \{ return kakao_login\.RNKakaoLogins\.handleOpen\(url\) \}\n {4}return super/,
      );
    },
  );

  it('leaves the SDK 58 template alone, which has no URL function', () => {
    const contents = fixture('AppDelegate.sdk58.swift');

    expect(addKakaoUrlHandlerToAppDelegate(contents)).toBe(contents);
  });

  it('does not mistake the universal link function for the URL function', () => {
    const contents = `import Expo

class AppDelegate: ExpoAppDelegate {
  public override func application(
    _ application: UIApplication,
    continue userActivity: NSUserActivity,
    restorationHandler: @escaping ([UIUserActivityRestoring]?) -> Void
  ) -> Bool {
    return true
  }
}
`;

    expect(addKakaoUrlHandlerToAppDelegate(contents)).toBe(contents);
  });

  it('changes nothing the second time', () => {
    const once = addKakaoUrlHandlerToAppDelegate(
      fixture('AppDelegate.sdk57.swift'),
    );

    expect(addKakaoUrlHandlerToAppDelegate(once)).toBe(once);
  });
});

describe('SceneDelegate', () => {
  it('overrides the scene URL function on SDK 58', () => {
    const result = addKakaoUrlHandlerToSceneDelegate(
      fixture('SceneDelegate.sdk58.swift'),
    );

    expect(result).toBe(`internal import Expo
import kakao_login

@objc(SceneDelegate)
class SceneDelegate: ExpoAppSceneDelegate {
  override func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
    if let kakaoContext = URLContexts.first(where: { kakao_login.RNKakaoLogins.isKakaoTalkLoginUrl($0.url) }) {
      _ = kakao_login.RNKakaoLogins.handleOpen(kakaoContext.url)
      let otherContexts = URLContexts.filter { $0 != kakaoContext }
      if !otherContexts.isEmpty { self.scene(scene, openURLContexts: otherContexts) }
      return
    }
    super.scene(scene, openURLContexts: URLContexts)
  }

  // Extension point for config plugins.
}
`);
  });

  it('extends a function that is already there instead of adding a second one', () => {
    const contents = `internal import Expo

class SceneDelegate: ExpoAppSceneDelegate {
  override func scene(_ scene: UIScene, openURLContexts contexts: Set<UIOpenURLContext>) {
    super.scene(scene, openURLContexts: contexts)
  }
}
`;
    const result = addKakaoUrlHandlerToSceneDelegate(contents);

    expect(count(result, 'openURLContexts contexts:')).toBe(1);
    expect(result).toContain('= contexts.first(where:');
    expect(result.indexOf('handleOpen(')).toBeLessThan(
      result.indexOf('super.scene('),
    );
  });

  it('changes nothing the second time', () => {
    const once = addKakaoUrlHandlerToSceneDelegate(
      fixture('SceneDelegate.sdk58.swift'),
    );

    expect(addKakaoUrlHandlerToSceneDelegate(once)).toBe(once);
  });

  it.each([
    ['an import with a comment', 'internal import Expo // app entry'],
    ['a delegate that only imports UIKit', 'import UIKit'],
  ])('imports the SDK in %s', (_, importLine) => {
    const result = addKakaoUrlHandlerToSceneDelegate(
      `${importLine}

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
  func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
  }
}
`,
    );

    expect(result.startsWith(`import kakao_login\n${importLine}\n`)).toBe(true);
    expect(hasSwiftKakaoUrlHandler(result)).toBe(true);
  });

  it('extends a function whose parameter has no name of its own', () => {
    const result = addKakaoUrlHandlerToSceneDelegate(
      `internal import Expo

class SceneDelegate: ExpoAppSceneDelegate {
  override func scene(_ scene: UIScene, openURLContexts: Set<UIOpenURLContext>) {
    super.scene(scene, openURLContexts: openURLContexts)
  }
}
`,
    );

    expect(count(result, 'func scene(')).toBe(1);
    expect(result).toContain('= openURLContexts.first(where:');
  });

  it('does not touch a delegate it cannot extend, so the plugin can warn', () => {
    const contents =
      'class SceneDelegate: UIResponder, UIWindowSceneDelegate {\n}\n';
    const result = addKakaoUrlHandlerToSceneDelegate(contents);

    expect(result).toBe(contents);
    expect(hasSwiftKakaoUrlHandler(result)).toBe(false);
  });

  it('makes the override as accessible as a public class', () => {
    const result = addKakaoUrlHandlerToSceneDelegate(
      `internal import Expo

public class SceneDelegate: ExpoAppSceneDelegate {
}
`,
    );

    expect(result).toContain('  public override func scene(');
  });

  it('keeps a body written on one line apart from the handler', () => {
    const result = addKakaoUrlHandlerToAppDelegate(
      `import Expo

class AppDelegate: ExpoAppDelegate {
  func application(_ app: UIApplication, open url: URL, options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool { return true }
}
`,
    );

    expect(result).toMatch(/\}\n return true \}/);
  });
});
