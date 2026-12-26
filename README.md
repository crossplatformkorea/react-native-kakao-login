# @react-native-seoul/kakao-login

<img src="image/main_banner.png" width="100%" height="auto" />

[![VERSION](http://img.shields.io/npm/v/@react-native-seoul/kakao-login.svg?style=flat-square)](https://npmjs.org/package/@react-native-seoul/kakao-login)
[![DOWNLOAD](http://img.shields.io/npm/dm/@react-native-seoul/kakao-login.svg?style=flat-square)](https://npmjs.org/package/@react-native-seoul/kakao-login)
[![LICENSE](http://img.shields.io/npm/l/@react-native-seoul/kakao-login.svg?style=flat-square)](https://npmjs.org/package/@react-native-seoul/kakao-login)
[![CI](https://github.com/crossplatformkorea/react-native-kakao-login/actions/workflows/ci.yml/badge.svg)](https://github.com/crossplatformkorea/react-native-kakao-login/actions/workflows/ci.yml)
[![publish-package](https://github.com/crossplatformkorea/react-native-kakao-login/actions/workflows/ci-deploy.yml/badge.svg)](https://github.com/crossplatformkorea/react-native-kakao-login/actions/workflows/ci-deploy.yml)

React Native 카카오 로그인 라이브러리 입니다. `@react-native-seoul/kakao-login` < 3.0 이하 버전을 쓰시는 분들은 [DEPRECATED README](https://github.com/crossplatformkorea/react-native-kakao-login/blob/main/README_DEPRECATED.md)를 참고해주세요.

세부 예제는 KakaoLoginExample 폴더 안의 예제 프로젝트를 확인해주세요.
해당 라이브러리는 `flow`와 `typescript`를 지원합니다.

## Changelogs

[Changelogs 링크](./CHANGELOG.md)

## Demo

[카카오 로그인 Example Project](https://github.com/crossplatformkorea/react-native-kakao-login/tree/main/KakaoLoginExample) 데모 화면

<img alt="example" src="https://user-images.githubusercontent.com/27461460/111674724-a7989f00-885f-11eb-9e51-d146757ca836.gif" width="200">

> 위 프로젝트는 `KakaoLoginExample` 폴더에서 확인 가능합니다.

## Tutorial

> 라이브러리를 더욱 편리하게 사용하기 위해서 Youtube 영상을 제작했습니다.

- [iOS에서 사용하기 Youtube](https://www.youtube.com/watch?v=uCn1xIijuos&list=PLMu8UG37vF6oJLNhjsjoy_ApcJFZZwJOo)

- [Android에서 사용하기 Youtube](https://www.youtube.com/watch?v=YJaOT3ZVKNg&list=PLMu8UG37vF6oJLNhjsjoy_ApcJFZZwJOo)

## Getting started

해당 라이브러리는 `3.0.0` 이후 부터는 react-native `0.61`이상을 지원합니다. 카카오 라이브러리 지원이 아래 버전부터는 지원이 끊길 예정이므로 참고해주시기 바랍니다. 과거에는 [카카오 라이브러리 레거시 iOS](https://developers.kakao.com/docs/latest/ko/kakaologin/ios-v1)와 [카카오 라이브러리 레거시 Android](https://developers.kakao.com/docs/latest/ko/kakaologin/android-v1) 버전을 쓰고 있었습니다.

## Installation

```
yarn add @react-native-seoul/kakao-login
```

React Native 0.60.X이상부터는 `Auto linking`을 지원합니다. 따라서 설치는 매우 간편합니다.

iOS의 경우 `yarn add @react-native-seoul/kakao-login` 이후 `npx pod-install` 명령어로 pod 라이브러리만 추가로 설치해주시면 됩니다.

#### Swift Package Manager

React Native의 Swift Package Manager(SwiftPM) 연동을 사용하는 앱도 지원합니다. React Native 0.88 이상이 필요하며, 설치 후 `pod install` 없이 `yarn ios`로 빌드하면 됩니다. Xcode에서 바로 빌드하면 첫 빌드가 `Build again` 오류로 멈출 수 있으며, 이때는 한 번 더 빌드하면 됩니다. 기존 CocoaPods 앱은 아래 명령어로 전환할 수 있습니다.

```bash
npx react-native spm add --deintegrate
```

- React Native 0.89.1에서 확인했으며, iOS 15.1 이상이 필요합니다. React Native 0.87의 SwiftPM은 이 라이브러리가 쓰는 설정(`swiftpmConfig`)을 지원하지 않으므로 업그레이드하거나 CocoaPods를 사용하세요.
- 카카오 SDK는 `2.22.7` 이상 `2.30.0` 미만에서 최신 버전이 설치됩니다. CocoaPods로는 카카오가 마지막으로 배포한 `2.22.7`까지만 사용할 수 있습니다.
- `Podfile`과 관련된 아래 설정(`pod 'KakaoSDK…'`, `$KakaoSDKVersion`, `overrideKakaoSDKVersion`)은 CocoaPods에만 적용됩니다.

## Post Installation

> 설치가 제대로 되지 않는다면 example project의 설정을 참고하세요 👍

#### iOS

1. Pod에서 iOS deployment target이 `13.0` 이상이어야 합니다.

2. ios 카카오 sdk 설치 후의 설정과 관련해서는 [공식문서 - 카카오 로그인 > 설정하기](https://developers.kakao.com/docs/latest/ko/kakaologin/prerequisite)를 참고해주세요. 해당 가이드를 통해 카카오 개발자 페이지에서 본인의 어플리케이션을 생성해주세요.

3. [공식문서 - iOS > 시작하기](https://developers.kakao.com/docs/latest/ko/ios/getting-started#project) 을 참고하여 `Podfile`, `URL Types` 등 필요한 세팅을 프로젝트에 추가해줍니다.

   **Podfile** — 카카오 SDK 전체가 아니라 필요한 모듈만 추가합니다.

   ```ruby
   pod 'KakaoSDKCommon'  # 필수 요소를 담은 공통 모듈
   pod 'KakaoSDKAuth'    # 사용자 인증
   pod 'KakaoSDKUser'    # 카카오 로그인, 사용자 관리
   ```

   추가 후 `cd ios && pod install` 로 다시 설치해줍니다.
   ([#328](https://github.com/crossplatformkorea/react-native-kakao-login/pull/328) 부터
   전체 SDK 대신 필요한 모듈만 설치되도록 변경되었습니다.)

   **URL Schemes** — `Info` > `URL Types` > `URL Schemes` 에 네이티브 앱 키를
   `kakao${NATIVE_APP_KEY}` 형식으로 등록합니다.
   아래 `카카오 네이티브앱 아이디를 적어주세요` 문구를 잘 확인하시고 본인의
   Kakao App Key 로 변경해주세요.

```diff
 <key>CFBundleURLTypes</key>
 <array>
+ <dict>
+   <key>CFBundleTypeRole</key>
+   <string>Editor</string>
+   <key>CFBundleURLSchemes</key>
+   <array>
+     <string>kakao{카카오 네이티브앱 아이디를 적어주세요}</string>
+   </array>
+ </dict>
 </array>
 <key>CFBundleVersion</key>
 <string>1</string>
+ <key>KAKAO_APP_KEY</key>
+ <string>{카카오 네이티브앱 아이디를 적어주세요}</string>
+ <key>KAKAO_APP_SCHEME</key> // 선택 사항 멀티 플랫폼 앱 구현 시에만 추가하면 됩니다
+ <string>{카카오 앱 스킴을 적어주세요}</string> // 선택 사항
+ <key>LSApplicationQueriesSchemes</key>
+ <array>
+   <string>kakaokompassauth</string>
+   <string>storykompassauth</string>
+   <string>kakaolink</string>
+ </array>
```

4. `3.0.0` 버전부터는 swift 버전의 kakao sdk를 활용하므로 [Swift Bridging Header](https://stackoverflow.com/questions/31716413/xcode-not-automatically-creating-bridging-header)를 추가해야할 수 있습니다.
   <img width="800" alt="1" src="https://user-images.githubusercontent.com/27461460/111863065-8be6e300-899c-11eb-8ad8-6811e0bd0fbd.png">

5. 카카오톡에서 로그인을 마치고 앱으로 돌아올 때 전달되는 URL을 처리합니다 ([#193](https://github.com/crossplatformkorea/react-native-kakao-login/issues/193)). 앱에 `SceneDelegate`가 있는지에 따라 URL을 받는 위치가 다릅니다. Expo config plugin을 사용하신다면 `prebuild`가 알맞은 위치에 자동으로 추가하므로 이 단계는 건너뛰세요.

   **`AppDelegate.swift`만 있는 앱**

   ```swift
   import kakao_login

   func application(
     _ app: UIApplication,
     open url: URL,
     options: [UIApplication.OpenURLOptionsKey: Any] = [:]
   ) -> Bool {
     if RNKakaoLogins.isKakaoTalkLoginUrl(url) {
       return RNKakaoLogins.handleOpen(url)
     }
     return RCTLinkingManager.application(app, open: url, options: options)
   }
   ```

   **`SceneDelegate.swift`가 있는 앱 (Expo SDK 58 템플릿 포함)** — iOS가 `AppDelegate` 대신 `SceneDelegate`로 URL을 전달합니다.

   ```swift
   import kakao_login

   // ExpoAppSceneDelegate를 상속한 경우입니다. 직접 만든 SceneDelegate라면 override와 super 호출을 빼주세요.
   override func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
     if let context = URLContexts.first(where: { RNKakaoLogins.isKakaoTalkLoginUrl($0.url) }) {
       _ = RNKakaoLogins.handleOpen(context.url)
       let others = URLContexts.filter { $0 != context }
       if !others.isEmpty { super.scene(scene, openURLContexts: others) }
       return
     }
     super.scene(scene, openURLContexts: URLContexts)
   }
   ```

   Objective-C `AppDelegate`를 사용하신다면 [이 코드](https://github.com/crossplatformkorea/react-native-kakao-login/issues/193#issuecomment-806475082)를 참고해주세요.

6. Project => Targets 아래 앱 선택 => General 탭으로 이동해서 Bundle Identifier가 본인의 카카오 앱과 동일한지 확인해주세요.

7. 여러 라이브러리에서 동일한 버전의 SDK를 써야 하는 경우 `Podfile`에 아래와 같이 추가하여 SDK 버전을 강제로 지정할 수 있습니다.

   ```ruby
   # 없는 경우에는 kakao-login.podspec의 kakao_sdk_version을 따릅니다.
   $KakaoSDKVersion=YOUR_KAKAO_SDK_VERSION
   ```

#### Android

1. [키 해시 등록](https://developers.kakao.com/docs/latest/ko/android/getting-started#before-you-begin-add-key-hash)을 진행해주세요. 자바 코드로 구하는 방법이 제일 확실합니다.

   ```
   AUTHORIZATION_FAILED: invalid android_key_hash or ios_bundle_id or web_site_url
   ```

   React Native 0.60.x 부터 템플릿에 기본적으로 디버그 키스토어가 포함되어 있습니다. (`project/android/app`에 디버그 키스토어가 존재합니다.)<br/>
   기본 디버그 키스토어의 key hash 는 `Xo8WBi6jzSxKDVR4drqm84yr9iU=` 를 사용하시면 됩니다.

   > 템플릿에서 기본 제공되는것 이외의 키스토어에서 key hash 를 추출하기 위해서는 아래의 명령어를 사용하세요
   >
   > **글로벌 debug keystore 에서 key hash 추출**
   >
   > ```
   > keytool -exportcert -alias androiddebugkey -keystore ~/.android/debug.keystore -storepass android -keypass android | openssl sha1 -binary | openssl base64
   > ```
   >
   > **특정 경로의 keystore 에서 key hash 추출**
   >
   > ```
   > keytool -exportcert -alias {my-app-key-alias} -keystore {your-key-path}/{my-app-key}.keystore -storepass android -keypass android | openssl sha1 -binary | openssl base64
   > ```

2. Redirect URI 설정
   - 카카오 로그인 기능을 구현하기 위해서는 리다이렉션(Redirection)을 통해 [Request Code](https://developers.kakao.com/docs/latest/ko/kakaologin/android)를 받아야 합니다. 그러기 위해서는 아래 코드를 `AndroidManifest.xml`에 추가해주세요. 그리고 `카카오 네이티브 앱 key를 입력해주세요` 텍스트를 본인의 카카오 네이티브 키로 변경해주시면 됩니다. (Android 12(API 31) 이상을 타깃으로 하는 앱인 경우, `exported` 요소를 반드시 "true"로 선언해야 합니다.)

     ```xml
     <activity
        android:name="com.kakao.sdk.auth.AuthCodeHandlerActivity"
        android:exported="true">
       <intent-filter>
           <action android:name="android.intent.action.VIEW" />
           <category android:name="android.intent.category.DEFAULT" />
           <category android:name="android.intent.category.BROWSABLE" />

           <!-- Redirect URI: "kakao{NATIVE_APP_KEY}://oauth“ -->
           <data android:host="oauth"
               android:scheme="kakao{카카오 네이티브 앱 key를 입력해주세요}" />
       </intent-filter>
     </activity>
     ```

3. `app/src/main/res/values/strings.xml` 을 열어 다음을 추가합니다

   ```diff
   <resources>
       <string name="app_name">KakaoLoginExample</string>
   +   <string name="kakao_app_key">your_app_key</string>
   </resources>
   ```

4. [공식문서-토큰관리](https://developers.kakao.com/docs/latest/ko/kakaologin/android#token-mgmt) 에서 참고할 수 있듯이 Android 카카오 SDK는 액세스 토큰을 자동 갱신해줍니다.

5. 컴파일 에러가 나면 `build.gradle`에서 android sdk compile version 등 빌드 sdk 버전을 맞춰주세요.

6. (Optional) 앱 배포 시, 코드 축소, 난독화, 최적화(`minifyEnabled true`)를 하는 경우 참고해주세요.

   **별도 설정이 필요하지 않습니다.** 이 라이브러리는 [android/consumer-rules.pro](./android/consumer-rules.pro)를 통해 카카오 SDK와 SDK가 내부적으로 사용하는 Retrofit / OkHttp 의 ProGuard 규칙을 자동으로 포함하며, AGP가 이를 앱 빌드에 자동으로 병합합니다. R8 full mode(AGP 8 부터 기본값)에서도 그대로 동작합니다.

   > 반대로 [공식 문서](https://developers.kakao.com/docs/latest/ko/android/getting-started#project-pro-guard)의 규칙만 직접 추가한 경우에는 release 빌드가 실패하거나 로그인 시 크래시가 발생할 수 있습니다 ([#438](https://github.com/crossplatformkorea/react-native-kakao-login/issues/438)).
   >
   > - 카카오 SDK가 사용하는 Retrofit 2.9.0 은 자체 ProGuard 규칙을 배포하지만, Retrofit 2.10/2.11 에서 추가된 R8 full mode 대응 규칙(서비스 인터페이스의 제네릭 반환 타입 보존 등)이 빠져 있습니다.
   > - 카카오 SDK가 사용하는 OkHttp 4.9.3 에는 bouncycastle / conscrypt / openjsse `-dontwarn` 규칙이 없어, 이 규칙이 없으면 R8 이 `Missing classes` 오류로 빌드 자체를 실패시킵니다.

   규칙을 직접 관리해야 하는 경우(autolinking 미사용 등)에는 [android/consumer-rules.pro](./android/consumer-rules.pro) 의 내용을 그대로 `proguard-rules.pro` 에 복사해주세요. 각 규칙이 필요한 이유는 해당 파일에 주석으로 정리되어 있습니다.

7. Gradle 및 카카오 SDK의 버전을 변경해야 하는 경우, [android/gradle.properties](./android/gradle.properties) 에 있는 항목들을 확인하고, Android gradle의 root project의 ext에 `RNKakaoLogins_` 를 제외한 버전을 명시해주세요.

   > 카카오 Android SDK `2.24.0` 이하에는 [보안 공지](https://devtalk.kakao.com/t/kakao-sdk-for-android-kakao-sdk-for-flutter/151205)가 있습니다. 버전을 직접 지정하고 계시다면 `2.25.x`로 올려주세요. `2.26.0`부터는 이 라이브러리가 사용하는 배송지 조회 API(`shippingAddresses`)가 SDK에서 제거되어 빌드되지 않습니다.

#### EXPO (Expo Go, Snack 사용 불가, Development Build(EAS, local build)만 가능)

1. Android의 Kakao SDK Maven Repository를 선언하기 위해 필요한 의존성을 추가합니다.

```sh
npx expo install expo-build-properties
```

2. app.json 파일을 아래와 같이 수정합니다.

```
{
  "expo": {
    ...
    "plugins": [
      ...,
      [
        "@react-native-seoul/kakao-login",
        {
          "kakaoAppKey": "{{kakao api key}}"
        }
      ],
      [
        "expo-build-properties",
        {
          "android": {
            "extraMavenRepos": ["https://devrepo.kakao.com/nexus/content/groups/public/"]
          }
        }
      ]
    ],
    ...
  }
}
```

`kakaoAppKey`를 바꾸고 `prebuild`를 다시 실행하면 이전에 플러그인이 추가한 키와 URL Scheme을 교체합니다. `ios.infoPlist`나 `Info.plist`에 직접 적으신 `KAKAO_APP_KEY`는 그대로 두고 경고를 출력합니다.

카카오 SDK 버전을 직접 지정해야 한다면 아래 옵션을 함께 넣어주세요. 두 플랫폼의 SDK 버전은 서로 다르게 배포되므로 따로 지정합니다.

| Option                           | 설명                               |
| -------------------------------- | ---------------------------------- |
| `overrideKakaoSDKVersion`        | (Optional) iOS 카카오 SDK 버전     |
| `overrideKakaoAndroidSDKVersion` | (Optional) Android 카카오 SDK 버전 |

3. (Optional) Android에서 난독화(`minifyEnabled: true`)를 사용하실 경우에도 **별도 설정이 필요하지 않습니다.** autolinking 으로 연결된 이 라이브러리의 [consumer-rules.pro](./android/consumer-rules.pro) 가 카카오 SDK / Retrofit / OkHttp 관련 ProGuard 규칙을 자동으로 포함하므로, `prebuild` 이후 생성되는 `android/app/proguard-rules.pro` 에 별도로 규칙을 주입할 필요가 없습니다. 그 밖의 커스터마이징이 필요한 경우에만 [Expo BuildProperties](https://docs.expo.dev/versions/latest/sdk/build-properties/) 를 사용해주세요.

## Methods

| Func                  |         Param         |             Return              | Description                                                                                                        |
| :-------------------- | :-------------------: | :-----------------------------: | :----------------------------------------------------------------------------------------------------------------- |
| login                 |      `{nonce?}?`      |    Promise{KakaoOAuthToken}     | 로그인 (카카오톡에 접근할 수 없다면 loginWithKakaoAccount 호출)                                                    |
| loginWithKakaoAccount |      `{nonce?}?`      |    Promise{KakaoOAuthToken}     | 카카오계정으로 로그인 (기본 웹 브라우저(CustomTabs)에 있는 카카오계정 cookie 로 사용자를 인증하고 OAuthToken 발급) |
| loginWithNewScopes    | `scopes`, `{nonce?}?` |    Promise{KakaoOAuthToken}     | 로그인한 사용자에게 추가 항목 동의 받기                                                                            |
| getProfile            |                       |      Promise{KakaoProfile}      | 프로필 불러오기                                                                                                    |
| shippingAddresses     |                       | Promise{KakaoShippingAddresses} | 배송지 정보 불러오기 (지원 종료 예정, 아래 참고)                                                                   |
| serviceTerms          |                       | Promise{KakaoUserServiceTerms}  | 서비스 약관 동의 내역 확인하기                                                                                     |
| logout                |                       |         Promise{string}         | 로그아웃                                                                                                           |
| unlink                |                       |         Promise{string}         | 연결끊기                                                                                                           |
| getAccessToken        |                       |  Promise{KakaoAccessTokenInfo}  | 액세스 토큰 조회                                                                                                   |

#### 추가 항목 동의 받기 - `loginWithNewScopes`

이미 로그인한 사용자에게 아직 동의하지 않은 항목만 추가로 동의를 요청합니다. 동의항목 ID는 카카오 디벨로퍼스의 [동의항목](https://developers.kakao.com/docs/latest/ko/kakaologin/prerequisite#consent-item)에서 확인할 수 있습니다. 웹은 지원하지 않습니다.

```ts
import {getProfile, loginWithNewScopes} from '@react-native-seoul/kakao-login';

const profile = await getProfile();

if (profile.emailNeedsAgreement) {
  const token = await loginWithNewScopes(['account_email']);
}
```

> OpenID Connect를 사용하는 앱은 `scopes`에 `openid`도 함께 넣어야 ID 토큰이 다시 발급됩니다.

#### 로그인 결과 - `login`, `loginWithKakaoAccount`, `loginWithNewScopes` => `KakaoOAuthToken`

|                         | iOS | Android |       type       |                                        Description                                         |
| ----------------------- | :-: | :-----: | :--------------: | :----------------------------------------------------------------------------------------: |
| `accessToken`           |  ✓  |    ✓    |     `string`     |                                        액세스 토큰                                         |
| `refreshToken`          |  ✓  |    ✓    |     `string`     |                                       리프레시 토큰                                        |
| `idToken`               |  ✓  |    ✓    | `string \| null` | OpenID Connect 확장 기능을 통해 발급되는 ID 토큰. 없으면 iOS는 빈 문자열, Android는 `null` |
| `accessTokenExpiresAt`  |  ✓  |    ✓    |     `string`     |                 액세스 토큰 만료 시각 (`yyyy-MM-dd HH:mm:ss`, 기기 시간대)                 |
| `refreshTokenExpiresAt` |  ✓  |    ✓    |     `string`     |                리프레시 토큰 만료 시각 (`yyyy-MM-dd HH:mm:ss`, 기기 시간대)                |
| `scopes`                |  ✓  |    ✓    |    `string[]`    |                                   사용자로부터 받은 권한                                   |

> iOS에서 카카오톡 로그인을 마치지 않고 돌아온 사용자가 다시 `login`을 호출하면, 먼저 호출한 `login`은 `ClientFailed(Cancelled)`로 reject됩니다.

#### 프로필 가져오기 - `getProfile` => `KakaoProfile`

사용자가 동의하지 않은 값은 `null`입니다.

|                                                               | iOS | Android |        type        |                                 Description                                 |
| ------------------------------------------------------------- | :-: | :-----: | :----------------: | :-------------------------------------------------------------------------: |
| `id`                                                          |  ✓  |    ✓    | `number \| string` |                회원 번호. iOS는 `number`, Android는 `string`                |
| `email`, `name`, `nickname`, `phoneNumber`                    |  ✓  |    ✓    |  `string \| null`  |                       이메일, 이름, 닉네임, 전화번호                        |
| `profileImageUrl`, `thumbnailImageUrl`                        |  ✓  |    ✓    |  `string \| null`  |                           프로필 사진, 썸네일 URL                           |
| `ageRange`, `birthyear`, `birthday`, `birthdayType`, `gender` |  ✓  |    ✓    |  `string \| null`  |                  연령대, 출생 연도, 생일, 생일 종류, 성별                   |
| `isEmailValid`, `isEmailVerified`, `isKorean`                 |  ✓  |    ✓    |     `boolean`      | 이메일 유효 여부, 인증 여부, 내국인 여부. 카카오가 값을 주지 않으면 `false` |
| `*NeedsAgreement`                                             |  ✓  |    ✓    |     `boolean?`     |                  해당 항목에 사용자의 동의가 필요한지 여부                  |

#### 배송지 가져오기 - `shippingAddresses` => `KakaoShippingAddresses`

> **지원 종료 예정** — iOS와 Android의 `shippingAddresses`는 카카오의 배송지 조회 v1 API를 사용하며, 카카오는 **2027년 4월 6일**에 v1 지원을 종료합니다. 이후에는 호출이 실패합니다. v2는 배송지 목록 대신 배송지 하나만 반환합니다. 자세한 내용은 [카카오 공지](https://devtalk.kakao.com/t/api-v2-v1-shipping-address-api-v2-release-and-v1-end-of-support/151885)를 확인해주세요. 웹은 이미 v2를 사용합니다.

|                     | iOS | Android |            type            |                Description                 |
| ------------------- | :-: | :-----: | :------------------------: | :----------------------------------------: |
| `userId`            |  ✓  |    ✓    | `number \| string \| null` |                 사용자 Id                  |
| `needsAgreement`    |  ✓  |    ✓    |         `boolean`          | 배송지 제공에 대한 사용자의 동의 필요 여부 |
| `shippingAddresses` |  ✓  |    ✓    |          `Array`           |        사용자가 소유한 배송지 목록         |

##### 배송지 정보 (KakaoShippingAddress)

|                        | iOS | Android |        type        |                                Description                                |
| ---------------------- | :-: | :-----: | :----------------: | :-----------------------------------------------------------------------: |
| `id`                   |  ✓  |    ✓    | `number \| string` |                               배송지 아이디                               |
| `name`                 |  ✓  |    ✓    |  `string \| null`  |                                 배송지명                                  |
| `isDefault`            |  ✓  |    ✓    |     `boolean`      |                             기본 배송지 여부                              |
| `updatedAt`            |  ✓  |    ✓    |  `string \| null`  |                        마지막 배송지정보 수정시각                         |
| `type`                 |  ✓  |    ✓    |  `string \| null`  |                           배송지 타입(Old, New)                           |
| `baseAddress`          |  ✓  |    ✓    |  `string \| null`  |               주소 검색을 통해 자동으로 입력되는 기본 주소                |
| `detailAddress`        |  ✓  |    ✓    |  `string \| null`  |                      기본 주소에 추가하는 상세 주소                       |
| `receiverName`         |  ✓  |    ✓    |  `string \| null`  |                                수령인 이름                                |
| `receiverPhoneNumber1` |  ✓  |    ✓    |  `string \| null`  |                               수령인 연락처                               |
| `receiverPhoneNumber2` |  ✓  |    ✓    |  `string \| null`  |                            수령인 추가 연락처                             |
| `zoneNumber`           |  ✓  |    ✓    |  `string \| null`  | 도로명 주소 우편번호. 배송지 타입이 NEW(도로명 주소)인 경우 반드시 존재함 |
| `zipCode`              |  ✓  |    ✓    |  `string \| null`  |  지번 주소 우편번호. 배송지 타입이 OLD(지번 주소)여도 값이 없을 수 있음   |

#### 서비스 약관 동의 내역 확인하기 -> `serviceTerms` => `KakaoUserServiceTerms`

> [카카오싱크](https://developers.kakao.com/docs/latest/ko/kakaosync/common#intro)를 도입한 서비스만 사용할 수 있는 기능입니다.

|                | iOS | Android |          type          |       Description       |
| -------------- | :-: | :-----: | :--------------------: | :---------------------: |
| `userId`       |  ✓  |    ✓    |       `number?`        |        회원 번호        |
| `serviceTerms` |  ✓  |    ✓    | `KakaoServiceTerms[]?` | 조회한 서비스 약관 목록 |

##### 조회한 서비스 약관 목록 (KakaoServiceTerms)

|             | iOS | Android |   type    |               Description                |
| ----------- | :-: | :-----: | :-------: | :--------------------------------------: |
| `tag`       |  ✓  |    ✓    | `string`  | 3rd에서 동의한 약관의 항목들을 정의한 값 |
| `agreed`    |  ✓  |    ✓    | `boolean` |                동의 여부                 |
| `agreedAt`  |  ✓  |    ✓    | `string?` |              최근 동의 시각              |
| `required`  |  ✓  |    ✓    | `boolean` |              필수 동의 여부              |
| `revocable` |  ✓  |    ✓    | `boolean` |              철회 가능 여부              |

#### React-native-web

1.RestApiKey랑 redirectUrl을 포함한 아래 링크로 href 링크를 열어서 code를 가져옵니다
const kakaoUrl = `https://kauth.kakao.com/oauth/authorize?client_id=${restApiKey}&redirect_uri=${redirectUrl}&response_type=code`;

redirectUrl이 <http://localhost:3000> 일때 아래와같이 redirectUrl에 code파라미터가 붙은 url이 들어와집니다

<http://localhost:3000/?code=Ss32OM1_yUybn5dtEQ-XT8EZfV24BKC_GIeIvFPz7_wHorYXtij9JFQcMuGtGdzxQc3Vlwopb1UAAAGCizvuCw>
code= 뒤쪽부분을 split해서 토큰 발급시 필요한 code를 얻을 수 있습니다
react-native-web에서는 app과 다르게 restApikey, redirecturl을 code와 같이 직접 넣어줘야 합니다

## Methods (Web)

| Func                                                      |                 Param                  |                Return                 | Description                                                       |
| :-------------------------------------------------------- | :------------------------------------: | :-----------------------------------: | :---------------------------------------------------------------- |
| login                                                     | restApiKeyWeb, redirectUrlWeb, codeWeb |      Promise{KakaoOAuthWebToken}      | 로그인                                                            |
| getProfile                                                |                tokenWeb                |     Promise{KakaoProfileWebType}      | 프로필 불러오기                                                   |
| shippingAddresses                                         |                tokenWeb                | Promise{KakaoShippingAddressWebType}  | 배송지 하나 불러오기 (v2)                                         |
| serviceTerms                                              |                tokenWeb                | Promise{KakaoUserServiceTermsWebType} | 서비스 약관 동의 내역 확인하기                                    |
| logout                                                    |                tokenWeb                |            `{id: number}`             | 로그아웃. 타입은 `string`이지만 카카오의 응답이 그대로 전달됩니다 |
| unlink                                                    |                tokenWeb                |            `{id: number}`             | 연결끊기. 타입은 `string`이지만 카카오의 응답이 그대로 전달됩니다 |
| loginWithKakaoAccount, loginWithNewScopes, getAccessToken |                                        |                                       | 웹 지원 x                                                         |

카카오 서버가 오류로 응답하면 reject됩니다. 에러의 `message`는 카카오가 보낸 메시지, `status`는 HTTP 상태 코드, `body`는 응답 본문입니다.

## Usage

### Sample Code

```js
const signInWithKakao = async (): Promise<void> => {
  const token: KakaoOAuthToken = await login();

  setResult(JSON.stringify(token));
};

const signOutWithKakao = async (): Promise<void> => {
  const message = await logout();

  setResult(message);
};

const getKakaoProfile = async (): Promise<void> => {
  const profile: KakaoProfile = await getProfile();

  setResult(JSON.stringify(profile));
};

const getKakaoShippingAddresses = async (): Promise<void> => {
  const addresses: KakaoShippingAddresses = await shippingAddresses();

  setResult(JSON.stringify(addresses));
};

const getKakaoServiceTerms = async (): Promise<void> => {
  const terms: KakaoUserServiceTerms = await serviceTerms();

  setResult(JSON.stringify(terms));
};

const unlinkKakao = async (): Promise<void> => {
  const message = await unlink();

  setResult(message);
};
```

### How to run example project

Node.js 22.13 이상의 22 버전, 24.3 이상의 24 버전 또는 26 이상이 필요합니다. 예제는 상위 폴더의 라이브러리를 링크로 사용하므로, 라이브러리 코드를 수정하면 예제에 바로 반영됩니다.

1. `clone` 받은 레포에서 `KakaoLoginExample` 폴더로 이동해 필요한 모듈을 설치합니다

   ```bash
   cd KakaoLoginExample
   yarn
   ```

2. iOS는 CocoaPods도 설치합니다

   ```bash
   bundle install
   cd ios && bundle exec pod install && cd ..
   ```

3. 프로젝트를 실행합니다

   ```bash
   yarn start   # Metro
   yarn android # 또는 yarn ios
   yarn web     # http://localhost:3000
   ```

- `KAKAO_APP_KEY` 등 필요한 SDK 연동 설정은 기본으로 되어 있습니다.
- 웹 예제의 샘플 REST API 키는 카카오에서 정지되어 로그인할 수 없습니다. `src/pages/Intro.web.tsx`의 `RestApiKey`를 본인 앱의 키로 바꿔 주세요.
- 본인 앱의 키로 변경하고 테스트하셔도 무방합니다. 단 `PR`을 날리실 때는 되돌리고 날려주세요.
