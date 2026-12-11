# CommsHQ for iPhone

CommsHQ's first iOS release uses Craft's web renderer to open the deployed
CommsHQ sign-in and dashboard. WebKit persists the app's own session cookies.
The interface requires a network connection; this release does not claim
offline editing, push notifications, or native UIKit product screens.

## App identity

- App: CommsHQ
- Bundle ID: `org.commshq.app`
- Apple developer team: `3JJRNQW6B7`
- App Store Connect record: `6846159007`
- Initial version/build: `1.0.0 (1)`
- Minimum iOS: 16.0; iPhone
- Production entry: `https://commshq.org/login`

`config/mobile.ts` owns the shell configuration. The release URL deliberately
does not use `APP_URL`, which may point at localhost on a developer's machine.
The opaque 1024px PNG in `resources/app-icons` adapts the existing red-and-white
favicon for Apple's icon catalog. iOS applies its own rounded mask.
Generated Swift and Xcode output under `storage/framework/mobile` stay untracked.

## Build and release

Install Xcode, select its developer directory, and run `bun run setup:ios` for
the framework's pinned XcodeGen toolchain. Then:

```sh
bun run build:ios
xcodebuild -project storage/framework/mobile/ios/CommsHQ.xcodeproj \
  -scheme CommsHQ -configuration Release -sdk iphonesimulator \
  -destination 'generic/platform=iOS Simulator' \
  -derivedDataPath storage/framework/mobile/derived CODE_SIGNING_ALLOWED=NO build
```

For distribution, configure `APP_STORE_CONNECT_KEY_ID`,
`APP_STORE_CONNECT_ISSUER_ID`, and `APP_STORE_CONNECT_PRIVATE_KEY_PATH` outside
the repository. The `.p8` key and signing private keys must never be committed.
The Mac needs an Apple Distribution identity for the configured team.

After committing and publishing the reviewed source to the upstream repository,
run `bun run release:ios -- --dry-run`, then `bun run release:ios -- --wait`.
Buddy manages the version/build, signed archive, App Store export, upload,
release tag, and delivery to the configured internal `Team` TestFlight group.
Apple processing must finish before the build is installable.

## First-install acceptance

The purpose of build 1 is to test a new app record independently of HQ.training.
Keep HQ.training installed and unchanged during this test.

1. Install CommsHQ from its TestFlight listing on a real iPhone.
2. Confirm installation finishes and the app opens to CommsHQ sign-in.
3. Sign in with a CommsHQ test account and open the dashboard.
4. Background, resume, and relaunch; verify the session remains usable.
5. Sign out and verify the dashboard requires authentication again.
6. Check the keyboard, scrolling, light/dark appearance, and back navigation.
7. Disable connectivity, check the load failure state, then reconnect and retry.

A successful simulator launch or accepted upload does not establish that a
TestFlight installation works on a real device. Record that result separately.
