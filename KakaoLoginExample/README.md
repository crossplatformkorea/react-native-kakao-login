# KakaoLoginExample

`@react-native-seoul/kakao-login`의 예제 앱입니다. 실행 방법은 [상위 폴더의 README](../README.md#how-to-run-example-project)를 확인해주세요.

- `src/pages/Intro.tsx` — iOS, Android 화면
- `src/pages/Intro.web.tsx` — 웹 화면 (`yarn web`, Vite)

React Native 템플릿과 다른 부분은 다음과 같습니다.

- `metro.config.js`, `tsconfig.json`, `vite.config.mjs` — 상위 폴더의 라이브러리를 링크로 사용하기 위한 설정
- `android/build.gradle` — 카카오 Maven 저장소
- `AndroidManifest.xml`, `strings.xml` — 네이티브 앱 키와 `AuthCodeHandlerActivity`
- `Info.plist`, `SceneDelegate.swift` — 네이티브 앱 키, URL Scheme, 카카오톡에서 돌아오는 URL 처리
- iOS는 Swift Package Manager 대신 CocoaPods를 사용합니다. 예제는 상위 폴더의 라이브러리를 링크로 연결하는데, React Native의 Swift Package Manager 도구가 이 링크를 끝없이 따라가기 때문입니다.
