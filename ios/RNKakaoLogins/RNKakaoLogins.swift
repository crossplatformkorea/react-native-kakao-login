//
//  RNKakaoLogins.swift
//  RNKakaoLogins
//
//  Created by hyochan on 2021/03/18.
//  Copyright © 2021 Facebook. All rights reserved.
//

import Foundation

import KakaoSDKCommon
import KakaoSDKAuth
import KakaoSDKUser

// CocoaPods exposes React's types through the bridging header instead.
#if SWIFT_PACKAGE
import React
#endif

// `@usableFromInline` keeps the class symbol in optimized builds. Under SwiftPM
// the Objective-C code that needs it is in another target. Do not use `public`:
// apps would then see this class next to the one RNKakaoLogins.h declares.
@usableFromInline
@objc(RNKakaoLogins)
class RNKakaoLogins: NSObject {

    /// Rejects the login that waits for KakaoTalk to return. Main queue only.
    private var rejectPendingTalkLogin: (() -> Void)?

    public override init() {
        super.init()

        // `appKey!` used to force-unwrap here, so an app that installed the pod
        // without adding `KAKAO_APP_KEY` to Info.plist crashed the moment React
        // Native instantiated this module — at launch, with no usable message.
        // Log and skip initialization instead; `ensureInitialized` below then
        // turns the first API call into a rejection the caller can catch.
        guard let appKey = Bundle.main.object(forInfoDictionaryKey: "KAKAO_APP_KEY") as? String,
              !appKey.isEmpty else {
            NSLog("""
            [RNKakaoLogins] `KAKAO_APP_KEY` is missing from Info.plist, so the Kakao SDK was not \
            initialized. Add `KAKAO_APP_KEY` (your native app key) to Info.plist. \
            https://github.com/crossplatformkorea/react-native-kakao-login#ios
            """)
            return
        }

        if let customScheme = Bundle.main.object(forInfoDictionaryKey: "KAKAO_APP_SCHEME") as? String,
           !customScheme.isEmpty {
            KakaoSDK.initSDK(appKey: appKey, customScheme: customScheme)
        } else {
            KakaoSDK.initSDK(appKey: appKey)
        }
    }

    @objc
    static func requiresMainQueueSetup() -> Bool {
      return true
    }

    /// Rejects and returns `true` when the Kakao SDK has no app key yet.
    ///
    /// The SDK force-unwraps its own app key deep inside the login paths —
    /// `AuthController.makeParametersForTalk` does `try! KakaoSDK.shared.appKey()`,
    /// `_authorizeWithAuthenticationSession` does `try! KakaoSDK.shared.scheme()`,
    /// and `UserApi+Internal` does both. So an app that never initialized the SDK
    /// does not get an error back from `login()`, it traps. Check up front and
    /// reject with the reason instead.
    ///
    /// This asks the SDK itself rather than tracking what `init()` above did, so
    /// apps that call `KakaoSDK.initSDK` from their own `AppDelegate` — and
    /// therefore have no `KAKAO_APP_KEY` in Info.plist — still pass.
    private static func ensureInitialized(_ reject: RCTPromiseRejectBlock) -> Bool {
        if (try? KakaoSDK.shared.appKey()) != nil {
            return true
        }

        reject(
            "RNKakaoLogins",
            "ClientFailed(MustInitAppKey): the Kakao SDK was never initialized. "
                + "Add `KAKAO_APP_KEY` (your native app key) to Info.plist, or call "
                + "`KakaoSDK.initSDK(appKey:)` yourself before using this module.",
            SdkError(reason: .MustInitAppKey)
        )
        return false
    }

    /// Turns a Kakao SDK error into a message that says what actually happened.
    ///
    /// `SdkError` is a plain Swift enum and does not adopt `LocalizedError`, so
    /// `localizedDescription` degrades to Foundation's generic
    /// "The operation couldn't be completed. (KakaoSDKCommon.SdkError error 2.)"
    /// — where the trailing number is only the enum case index (0 ClientFailed,
    /// 1 ApiFailed, 2 AuthFailed, 3 AppsFailed) and the reason is lost. Unwrap
    /// the associated values instead so callers see e.g.
    /// "AuthFailed(AccessDenied): ...".
    private static func describe(_ error: Error) -> String {
        guard let sdkError = error as? SdkError else {
            return error.localizedDescription
        }

        switch sdkError {
        case .ClientFailed(let reason, let errorMessage):
            return "ClientFailed(\(reason)): \(errorMessage ?? "no message")"
        case .ApiFailed(let reason, let errorInfo):
            return "ApiFailed(\(reason)): \(errorInfo?.msg ?? "no message")"
        case .AuthFailed(let reason, let errorInfo):
            return "AuthFailed(\(reason)): \(errorInfo?.errorDescription ?? "no message")"
        case .AppsFailed(let reason, let errorInfo):
            return "AppsFailed(\(reason)): \(errorInfo?.errorMsg ?? "no message")"
        }
    }

    /// Whether a failed KakaoTalk hand-off should be retried on the web.
    ///
    /// Everything except an outright cancel is worth retrying: KakaoTalk being
    /// installed says nothing about whether an account is signed in there, and
    /// the web flow can still complete the login. A cancel is the user's answer,
    /// so re-opening a login screen would ignore them.
    private static func shouldFallBackToAccountLogin(_ error: Error) -> Bool {
        guard let sdkError = error as? SdkError, sdkError.isClientFailed else {
            return true
        }

        if case .Cancelled = sdkError.getClientError().reason {
            return false
        }

        return true
    }

    /// `en_US_POSIX` pins the calendar and digits. With the device locale, a
    /// phone set to the Buddhist or Japanese calendar writes that calendar's year.
    private static let dateFormatter: DateFormatter = {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.dateFormat = "yyyy-MM-dd HH:mm:ss"
        return formatter
    }()

    /// Settles the promise with the outcome of any of the Kakao login calls.
    private static func settle(_ oauthToken: OAuthToken?,
                               _ error: Error?,
                               _ resolve: RCTPromiseResolveBlock,
                               _ reject: RCTPromiseRejectBlock) {
        if let error = error {
            reject("RNKakaoLogins", describe(error), error)
            return
        }

        guard let oauthToken = oauthToken else {
            reject("RNKakaoLogins", "Token is null", nil)
            return
        }

        resolve([
            "accessToken": oauthToken.accessToken,
            "refreshToken": oauthToken.refreshToken,
            "idToken": oauthToken.idToken ?? "",
            "accessTokenExpiresAt": dateFormatter.string(from: oauthToken.expiredAt),
            "refreshTokenExpiresAt": dateFormatter.string(from: oauthToken.refreshTokenExpiredAt),
            "scopes": oauthToken.scopes ?? [],
        ])
    }

    @objc(isKakaoTalkLoginUrl:)
    public static func isKakaoTalkLoginUrl(url:URL) -> Bool {

        let appKey = try? KakaoSDK.shared.appKey();

        if (appKey != nil) {
            return AuthApi.isKakaoTalkLoginUrl(url)
        }
        return false
    }

    // The Kakao SDK requires the main actor for this call since 2.24.1.
    @MainActor
    @objc(handleOpenUrl:)
    public static func handleOpenUrl(url:URL) -> Bool {
        return AuthController.handleOpenUrl(url: url)
    }

    @objc(login:resolver:rejecter:)
    func login(_ nonce: String?,
                resolver resolve: @escaping RCTPromiseResolveBlock,
                rejecter reject: @escaping RCTPromiseRejectBlock) -> Void {
        guard RNKakaoLogins.ensureInitialized(reject) else { return }

        DispatchQueue.main.async {
            // Prefer the KakaoTalk hand-off whenever the app is installed. This
            // used to be skipped entirely once a `nonce` was passed, on the
            // assumption that only the web flow could carry one — but
            // `loginWithKakaoTalk` takes a `nonce` too, so asking for OpenID
            // Connect silently cost every iOS user the app hand-off.
            guard UserApi.isKakaoTalkLoginAvailable() else {
                self.loginWithKakaoAccount(nonce, resolver: resolve, rejecter: reject)
                return
            }

            // The SDK keeps one completion handler for KakaoTalk, so a second
            // login drops the handler of the first. That happens when the user
            // comes back without finishing and tries again. Reject the first
            // here, or its promise stays pending forever.
            self.rejectPendingTalkLogin?()

            var isPending = true
            self.rejectPendingTalkLogin = {
                isPending = false
                let error = SdkError(reason: .Cancelled, message: "replaced by a new login request")
                reject("RNKakaoLogins", RNKakaoLogins.describe(error), error)
            }

            UserApi.shared.loginWithKakaoTalk(nonce: nonce) {(oauthToken, error) in
                // Already rejected, because a newer login replaced this one.
                guard isPending else { return }
                isPending = false
                self.rejectPendingTalkLogin = nil

                // KakaoTalk is installed but cannot finish the login — most
                // often because no account is signed in there. The SDK's own
                // guidance is to retry on the web, except when the user backed
                // out, which must stay a rejection.
                if let error = error, RNKakaoLogins.shouldFallBackToAccountLogin(error) {
                    self.loginWithKakaoAccount(nonce, resolver: resolve, rejecter: reject)
                    return
                }

                RNKakaoLogins.settle(oauthToken, error, resolve, reject)
            }
        }
    }

    @objc(loginWithKakaoAccount:resolver:rejecter:)
    func loginWithKakaoAccount(_ nonce: String?,
                                resolver resolve: @escaping RCTPromiseResolveBlock,
                                rejecter reject: @escaping RCTPromiseRejectBlock) -> Void {
        guard RNKakaoLogins.ensureInitialized(reject) else { return }

        DispatchQueue.main.async {
            UserApi.shared.loginWithKakaoAccount(prompts: nil, loginHint: nil, nonce: nonce) {(oauthToken, error) in
                RNKakaoLogins.settle(oauthToken, error, resolve, reject)
            }
        }
    }

    @objc(loginWithNewScopes:nonce:resolver:rejecter:)
    func loginWithNewScopes(_ scopes: [String],
                            nonce: String?,
                            resolver resolve: @escaping RCTPromiseResolveBlock,
                            rejecter reject: @escaping RCTPromiseRejectBlock) -> Void {
        guard RNKakaoLogins.ensureInitialized(reject) else { return }

        DispatchQueue.main.async {
            UserApi.shared.loginWithKakaoAccount(scopes: scopes, nonce: nonce) {(oauthToken, error) in
                RNKakaoLogins.settle(oauthToken, error, resolve, reject)
            }
        }
    }

    @objc(logout:rejecter:)
    func logout(_ resolve: @escaping RCTPromiseResolveBlock,
               rejecter reject: @escaping RCTPromiseRejectBlock) -> Void {
        guard RNKakaoLogins.ensureInitialized(reject) else { return }

        DispatchQueue.main.async {
            UserApi.shared.logout {(error) in
                if let error = error {
                    reject("RNKakaoLogins", RNKakaoLogins.describe(error), error)
                }
                else {
                    resolve("Successfully logged out")
                }
            }
        }
    }

    @objc(unlink:rejecter:)
    func unlink(_ resolve: @escaping RCTPromiseResolveBlock,
               rejecter reject: @escaping RCTPromiseRejectBlock) -> Void {
        guard RNKakaoLogins.ensureInitialized(reject) else { return }

        DispatchQueue.main.async {
            UserApi.shared.unlink {(error) in
                if let error = error {
                    reject("RNKakaoLogins", RNKakaoLogins.describe(error), error)
                }
                else {
                    resolve("Successfully unlinked")
                }
            }
        }
    }

    @objc(getAccessToken:rejecter:)
    func getAccessToken(_ resolve: @escaping RCTPromiseResolveBlock,
               rejecter reject: @escaping RCTPromiseRejectBlock) -> Void {
        guard RNKakaoLogins.ensureInitialized(reject) else { return }

        DispatchQueue.main.async {
            UserApi.shared.accessTokenInfo {(accessTokenInfo, error) in
                if let error = error {
                    reject("RNKakaoLogins", RNKakaoLogins.describe(error), error)
                }
                else {
                    resolve([
                        "accessToken": TokenManager.manager.getToken()?.accessToken,
                        "expiresIn": accessTokenInfo?.expiresIn,
                    ])
                }
            }
        }
    }

    @objc(getProfile:rejecter:)
    func getProfile(_ resolve: @escaping RCTPromiseResolveBlock,
               rejecter reject: @escaping RCTPromiseRejectBlock) -> Void {
        guard RNKakaoLogins.ensureInitialized(reject) else { return }

        DispatchQueue.main.async {
            UserApi.shared.me() {(user, error) in
                if let error = error {
                    reject("RNKakaoLogins", RNKakaoLogins.describe(error), error)
                }
                else {
                    var profile: [String: Any] = [
                        "id": user?.id as Any,
                        "name": user?.kakaoAccount?.name as Any,
                        "email": user?.kakaoAccount?.email as Any,
                        "nickname": user?.kakaoAccount?.profile?.nickname as Any,
                        "profileImageUrl": user?.kakaoAccount?.profile?.profileImageUrl?.absoluteString as Any,
                        "thumbnailImageUrl": user?.kakaoAccount?.profile?.thumbnailImageUrl?.absoluteString as Any,
                        "phoneNumber": user?.kakaoAccount?.phoneNumber as Any,
                        "ageRange": user?.kakaoAccount?.ageRange?.rawValue as Any,
                        "birthday": user?.kakaoAccount?.birthday as Any,
                        "birthdayType": user?.kakaoAccount?.birthdayType?.rawValue as Any,
                        "birthyear": user?.kakaoAccount?.birthyear as Any,
                        "gender": user?.kakaoAccount?.gender?.rawValue as Any,
                        "isEmailValid": user?.kakaoAccount?.isEmailValid ?? false,
                        "isEmailVerified": user?.kakaoAccount?.isEmailVerified ?? false,
                        "isKorean": user?.kakaoAccount?.isKorean ?? false,
                    ]

                    // Typed optional: leave out what Kakao did not send, as
                    // `nil` would arrive in JavaScript as `null`.
                    let needsAgreement: [String: Bool?] = [
                        "ageRangeNeedsAgreement": user?.kakaoAccount?.ageRangeNeedsAgreement,
                        "birthdayNeedsAgreement": user?.kakaoAccount?.birthdayNeedsAgreement,
                        "birthyearNeedsAgreement": user?.kakaoAccount?.birthyearNeedsAgreement,
                        "emailNeedsAgreement": user?.kakaoAccount?.emailNeedsAgreement,
                        "genderNeedsAgreement": user?.kakaoAccount?.genderNeedsAgreement,
                        "isKoreanNeedsAgreement": user?.kakaoAccount?.isKoreanNeedsAgreement,
                        "phoneNumberNeedsAgreement": user?.kakaoAccount?.phoneNumberNeedsAgreement,
                        "profileNeedsAgreement": user?.kakaoAccount?.profileNeedsAgreement,
                    ]
                    needsAgreement.forEach { profile[$0.key] = $0.value }

                    resolve(profile)
                }
            }
        }
    }

    @objc(shippingAddresses:rejecter:)
    func shippingAddresses(_ resolve: @escaping RCTPromiseResolveBlock,
               rejecter reject: @escaping RCTPromiseRejectBlock) -> Void {
        guard RNKakaoLogins.ensureInitialized(reject) else { return }

        DispatchQueue.main.async {
            UserApi.shared.shippingAddresses() {(shippingAddresses, error) in
                if let error = error {
                    reject("RNKakaoLogins", RNKakaoLogins.describe(error), error)
                }
                else {
                    resolve([
                        "userId": shippingAddresses?.userId as Any,
                        "needsAgreement": shippingAddresses?.needsAgreement ?? false,
                        "shippingAddresses": shippingAddresses?.shippingAddresses?.map { shippingAddress in [
                            "id": shippingAddress.id as Any,
                            "name": shippingAddress.name as Any,
                            "isDefault": shippingAddress.isDefault as Any,
                            "updatedAt": shippingAddress.updatedAt.map { RNKakaoLogins.dateFormatter.string(from: $0) } as Any,
                            "type": shippingAddress.type?.rawValue as Any,
                            "baseAddress": shippingAddress.baseAddress as Any,
                            "detailAddress": shippingAddress.detailAddress as Any,
                            "receiverName": shippingAddress.receiverName as Any,
                            "receiverPhoneNumber1": shippingAddress.receiverPhoneNumber1 as Any,
                            "receiverPhoneNumber2": shippingAddress.receiverPhoneNumber2 as Any,
                            "zoneNumber": shippingAddress.zoneNumber as Any,
                            "zipCode": shippingAddress.zipCode as Any,
                        ]} ?? [],
                    ])
                }
            }
        }
    }

    @objc(serviceTerms:rejecter:)
    func serviceTerms(_ resolve: @escaping RCTPromiseResolveBlock,
                rejecter reject: @escaping RCTPromiseRejectBlock) -> Void {
        guard RNKakaoLogins.ensureInitialized(reject) else { return }

        DispatchQueue.main.async {
            UserApi.shared.serviceTerms {(userServiceTerms, error) in
                if let error = error {
                    reject("RNKakaoLogins", RNKakaoLogins.describe(error), error)
                }
                else {
                    var result: [String: Any] = [:]

                    if let useId = userServiceTerms?.id {
                        result["userId"] = useId
                    }

                    if let serviceTerms = userServiceTerms?.serviceTerms {
                        result["serviceTerms"] = serviceTerms.map {
                            var terms = [
                                "tag": $0.tag,
                                "agreed": $0.agreed,
                                "required": $0.required,
                                "revocable": $0.revocable
                            ]

                            if let agreedAt = $0.agreedAt {
                                terms["agreedAt"] = RNKakaoLogins.dateFormatter.string(from: agreedAt)
                            }

                            return terms
                        }
                    }

                    resolve(result)
                }
            }
        }
    }
}
