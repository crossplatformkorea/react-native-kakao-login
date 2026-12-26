// swift-tools-version: 6.0

import PackageDescription

// React Native's Swift Package Manager setup (`npx react-native spm add`) builds
// the library from this file. CocoaPods builds the same sources from
// kakao-login.podspec.
//
// A SwiftPM target cannot mix Swift and Objective-C, so there are two: the Swift
// implementation, and `kakao_login` with the header apps import and the macros
// that register the module. `kakao_login` is also the module name CocoaPods
// gives the pod, so `import kakao_login` works in both.

// Paths are relative to the link React Native creates for this package in the
// app's ios/build/generated/autolinking/libs.
let reactNative = Package.Dependency.package(name: "ReactNative", path: "../../../../xcframeworks")

let reactHeaders: [Target.Dependency] = [
    .product(name: "ReactHeaders", package: "ReactNative"),
    .product(name: "ReactNativeHeaders", package: "ReactNative"),
    .product(name: "ReactNativeDependenciesHeaders", package: "ReactNative"),
]

let package = Package(
    name: "kakao_login",
    platforms: [.iOS(.v15)],
    products: [
        .library(name: "kakao_login", targets: ["kakao_login", "RNKakaoLoginsSwift"]),
    ],
    dependencies: [
        reactNative,
        // 2.30.0 removes `shippingAddresses` for the v2 API, which returns one
        // address instead of a list. The lower bound is the version in the podspec.
        .package(url: "https://github.com/kakao/kakao-ios-sdk", "2.22.7"..<"2.30.0"),
    ],
    targets: [
        .target(
            name: "RNKakaoLoginsSwift",
            dependencies: [
                .product(name: "ReactHeaders", package: "ReactNative"),
                .product(name: "KakaoSDKCommon", package: "kakao-ios-sdk"),
                .product(name: "KakaoSDKAuth", package: "kakao-ios-sdk"),
                .product(name: "KakaoSDKUser", package: "kakao-ios-sdk"),
            ],
            path: "ios/RNKakaoLogins",
            exclude: ["RNKakaoLogins.h", "RNKakaoLogins.m"],
            sources: ["RNKakaoLogins.swift"]
        ),
        .target(
            name: "kakao_login",
            dependencies: ["RNKakaoLoginsSwift"] + reactHeaders,
            path: "ios/RNKakaoLogins",
            exclude: ["RNKakaoLogins.swift"],
            sources: ["RNKakaoLogins.m"],
            publicHeadersPath: "."
        ),
    ],
    swiftLanguageModes: [.v5]
)
