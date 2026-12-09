# Open Wearables React Native SDK

The official React Native SDK for the [Open Wearables](https://github.com/the-momentum/open-wearables) project.

The SDK is built with the [Expo Module API](https://docs.expo.dev/modules/module-api/) enabling install the app in Expo Project as well as in React Native CLI projects.
It is a wrapper for the native iOS and Android SDKs to allow React Native apps to collect and sync health data.

## Platform support

| Platform | Status                                                                        |
| -------- | ----------------------------------------------------------------------------- |
| iOS      | Implemented (via `OpenWearablesHealthSDK` CocoaPod, requires iOS 16.4+)       |
| Android  | Implemented (via Maven Local dependency `com.openwearables.health:sdk:0.13.3`) |

## Migration to 0.3.1

Same native SDKs as 0.3.0 (iOS `0.16.0`, Android `0.13.3`). One JS call changed signature
(`configure`), and some behaviour changed:

- **Breaking: `configure()` takes an options object**: replace `configure(host, customSyncURL)` with
  `configure(host, { customSyncURL })`. `tokenRefreshURL` (iOS SDK `0.15.0`+) is now exposed through
  the same object. See [`configure`](#configurehost-string-options-configureoptions-void).
- **New `HealthDataType` values**: running dynamics (`runningPower`, `runningSpeed`,
  `runningVerticalOscillation`, `runningGroundContactTime`), cycling metrics (`cyclingPower`,
  `cyclingCadence`, `cyclingSpeed`, `cyclingFunctionalThresholdPower`), workout effort scores
  (`workoutEffortScore`, `estimatedWorkoutEffortScore`) and `totalEnergy`. Several are
  platform/OS-specific — see [HealthDataType](#healthdatatype). Unsupported values are ignored by
  the native SDK, so passing them on the wrong platform is safe.
- **New iOS-only `HealthDataType` values** (iOS SDK `0.16.0`): `heartRateVariabilityRMSSD`,
  `heartRateRecoveryOneMinute`, 34 dietary types (fats, fibre, sugar, cholesterol, minerals, caffeine,
  vitamins) and `food`. See [HealthDataType](#healthdatatype) and
  [Upgrading from a version < 0.3.1](#upgrading-from-a-version--031) for the backend they need.
- **Android: `startBackgroundSync()` resolves as soon as sync has started**, like iOS. Under Android
  SDK `0.13.x` it otherwise waited for the first sync (often the full historical export) to finish.
  Errors during that first sync are now reported through `onLog` instead of the promise.
- **Android: foreground/background is now tracked by the native SDK itself.** The bridge no longer
  forwards activity lifecycle events, so the foreground resume no longer runs twice.
- **New Android-only mTLS APIs**: [`pickClientCertificate()`, `getClientCertificateAlias()`,
  `clearClientCertificate()`](#mtls-client-certificate-android-only).

Native behaviour that already shipped with 0.3.0 (Android SDK `0.13.x`) and is documented here:

- **Android: `signIn()` always resets anchors**, so the next sync after every sign-in is a full
  export.
- **Android: new Health Connect permissions** are merged from the native SDK manifest:
  `READ_HEALTH_DATA_HISTORY` (needed to export more than ~30 days back), `READ_POWER`, `READ_SPEED`,
  `READ_TOTAL_CALORIES_BURNED`, `READ_CYCLING_PEDALING_CADENCE`. Update your Play Console Health
  Connect declaration if you request these types.
- **Android: partial permission grants are honoured** — sync uploads the granted types instead of
  requiring all of them.

## Upgrading from a version < 0.3.1

- **Backend:** the iOS dietary types, `food` and `heartRateVariabilityRMSSD` need **Open Wearables
  backend `0.10.0`+** (the-momentum/open-wearables#1674, #1750). Older backends accept the upload but
  silently drop that data. Because the SDK still advances its anchor, the data is only sent again after
  a backend upgrade if [`resetAnchors()`](#resetanchors-void) is called. **Upgrade the backend before
  shipping.**
- **Android:** publish `com.openwearables.health:sdk:0.13.3` to `mavenLocal` (see
  [Android (temporary setup)](#android-temporary-setup)). Your Play Console Health Connect declaration
  may need an update for the new permissions (see [Migration to 0.3.1](#migration-to-031)).

## Changes in 0.3.0

The native SDKs are bumped to iOS `0.16.0` and Android `0.13.3`. The JS API is unchanged.

`signOut()` now tells the backend that the user disconnected: before clearing local state it sends
`DELETE {host}/api/v1/users/{userId}/connections/{provider}` (`apple` on iOS, `google` or `samsung`
on Android). The call is best effort with a 10s timeout - a network error or rejection still signs
the user out locally, and nothing is sent when there is no session.

## Migration to 0.2.0

`syncNow()` has been removed from the JS API, following its removal from the native iOS (`0.14.0`)
and Android (`0.11.2`) SDKs. **There is no replacement.** The native SDKs now resume sync
automatically when the app returns to the foreground, so a manual trigger is no longer needed —
delete any `await OpenWearablesHealthSDK.syncNow()` calls.

`resumeSync()` is *not* a drop-in replacement: it only does anything when a resumable sync session
exists, and is unrelated to triggering a fresh sync round.

`getSyncStatus()` is now typed as [`SyncStatus`](#getsyncstatus-syncstatus) instead of
`Record<string, any>`, and gained two fields: `initialExportDone` and `isSyncing`.

`getStoredCredentials()` is now typed as [`StoredCredentials`](#getstoredcredentials-storedcredentials)
instead of `Record<string, any>`, and returns the same eight keys on both platforms.

`resumeSync()` now resolves `false` uniformly when there is nothing to resume. It previously
rejected with `No resumable sync session` on Android while iOS resolved `false`.

## Platform differences

The JS API is identical on both platforms, but some calls cannot behave identically because the
underlying native SDKs differ:

| API | iOS | Android |
| --- | --- | --- |
| `setSyncInterval(minutes)` | **No-op.** The iOS SDK has no sync-interval API; the system schedules background delivery itself. | Honoured, but floored at 15 minutes by WorkManager. |
| `configure(host, options)` | `customSyncURL` is **ignored** — the iOS SDK has no such option, and `getStoredCredentials().customSyncUrl` is therefore always `null`. `tokenRefreshURL` is honoured. | `customSyncURL` is honoured and reflected in `getStoredCredentials()`. `tokenRefreshURL` is **ignored** — the Android SDK has no such option. |
| `pickClientCertificate()` / `getClientCertificateAlias()` / `clearClientCertificate()` | **Stubs.** Resolve / return `null`; `clearClientCertificate()` is a no-op. | Backed by the Android KeyChain (mTLS). |

`getAvailableProviders()` returns a single `apple` / "Apple Health" entry on iOS, and the installed
provider(s) (`google`, `samsung`) on Android. Accordingly `setProvider("apple")` resolves `true` on
iOS and any other id resolves `false`.

### Native features not exposed yet

These exist in only one native SDK and are intentionally **not** bridged yet:

| Native API | Platform | Notes |
| --- | --- | --- |
| `redeemInvitationCode(host, code)` | Android `0.13.0`+ | `POST {host}/api/v1/invitation-code/redeem` through the SDK's HTTP client (presents the mTLS cert when configured). iOS has no equivalent. |

## Installation

Currently, the SDK is only available locally. You can install it using the following command from the project root folder:

```sh
npm install
```

When we publish the package to npm, we will use the following command (not available yet):

```sh
npm install open-wearables
```

Then, depending if you are using Expo or React Native CLI, follow the instructions below:

### Expo

Expo projects using the Expo Modules API automatically link native dependencies.

After installing the package, simply run your project.

```sh
npx expo run:ios
```

If your project does not yet contain native directories (ios/ and android/), Expo will automatically generate them.

You can also generate them manually using:

```sh
npx expo prebuild
```

### React Native CLI

For bare React Native projects, you must ensure that you have **[installed and configured the expo package](https://docs.expo.dev/bare/installing-expo-modules/)** before continuing.

After installing the package, install the iOS CocoaPods dependencies:

```sh
npx pod-install
```

or manually:

```sh
cd ios && pod install
```

### Android (temporary setup)

The Android implementation currently relies on a local Maven dependency:

```
implementation("com.openwearables.health:sdk:0.13.3")
```

To test the Android integration using `mavenLocal`, please refer to the setup instructions in the example app:

👉 **[example/README.md](./example/README.md)**

## Config Plugin (optional)

You can customize the permission messages displayed to users by configuring the plugin in your app.json or app.config.js.

```json
{
  "expo": {
    "plugins": [
      [
        "open-wearables",
        {
          "healthShareUsage": "Allow $(PRODUCT_NAME) to read your health data.",
          "healthUpdateUsage": "Allow $(PRODUCT_NAME) to write health data."
        }
      ]
    ]
  }
}
```

| **Option**        | **Description**                                              |
| ----------------- | ------------------------------------------------------------ |
| healthShareUsage  | Sets the NSHealthShareUsageDescription value in Info.plist.  |
| healthUpdateUsage | Sets the NSHealthUpdateUsageDescription value in Info.plist. |

## Example app

A minimal Expo application demonstrating how to integrate the SDK.

See the example project:  
👉 **[example/README.md](./example/README.md)**

## Usage

```ts
import OpenWearablesHealthSDK from "open-wearables";

// Configure the SDK with your backend host
OpenWearablesHealthSDK.configure("https://your-api-host.com");

// Sign in (token-based)
OpenWearablesHealthSDK.signIn(userId, accessToken, refreshToken, null);

// Or sign in (API key)
OpenWearablesHealthSDK.signIn(userId, null, null, apiKey);

// Request HealthKit authorization
await OpenWearablesHealthSDK.requestAuthorization([
  "steps",
  "heartRate",
  "sleep",
]);

// Start background sync
await OpenWearablesHealthSDK.startBackgroundSync();
```

## API

### Configuration

#### `configure(host: string, options?: ConfigureOptions): void`

Sets the backend host URL for the SDK. `options` is optional; each field only applies on one platform
and is ignored on the other:

| Field | Platform | Description |
| --- | --- | --- |
| `customSyncURL` | Android | Replaces the sync upload endpoint. `{userId}` / `{user_id}` is replaced with the signed-in user id; without a placeholder, uploads go to `{customSyncURL}/sdk/users/{userId}/sync`. |
| `tokenRefreshURL` | iOS | Absolute URL used to refresh the access token, for deployments whose auth server is not the sync host. Without it, refresh goes to `{host}/api/v1/token/refresh`. |

```ts
OpenWearablesHealthSDK.configure("https://your-api-host.com", {
  customSyncURL: "https://sync.example.com/users/{userId}/data",
  tokenRefreshURL: "https://auth.example.com/token/refresh",
});
```

---

### Auth

#### `signIn(userId, accessToken, refreshToken, apiKey): void`

Signs in a user. `accessToken`, `refreshToken`, and `apiKey` are optional.

#### `signOut(): void`

Signs out the current user. Reports the disconnect to the backend
(`DELETE /users/{userId}/connections/{provider}`, best effort with a 10 s timeout) before clearing the
session, stops sync and clears all local state.

#### `updateTokens(accessToken: string, refreshToken: string | null): void`

Updates the stored auth tokens.

#### `restoreSession(): string | null`

Attempts to restore a previously saved session. Synchronous — returns the restored user id, or
`null` when there is no session to restore.

#### `isSessionValid(): boolean`

Returns whether the current session is valid.

---

### HealthKit Authorization

#### `requestAuthorization(types: HealthDataType[]): Promise<boolean>`

Requests HealthKit read permissions for the given data types. Returns `true` if the authorization was granted.

See `[HealthDataType](#healthdatatype)` for the full list of supported types.

---

### Sync

#### `startBackgroundSync(syncDaysBack?: number): Promise<boolean>`

Starts background health data sync, optionally limiting how many days back to sync. Resolves `true`
if started successfully, and `false` when it could not start — most commonly because the SDK is not
configured or no user is signed in. It resolves `false` rather than rejecting on both platforms.

The promise resolves as soon as sync has *started*. It does not wait for the first sync (often the
full historical export) to finish. Poll [`getSyncStatus()`](#getsyncstatus-syncstatus) (`isSyncing`,
`sentCount`, `initialExportDone`) to follow its progress.

> **Widening the range needs `resetAnchors()` first.** Query anchors survive `stopBackgroundSync()`,
> and neither native SDK compares the new `syncDaysBack` against the previous one. After a first
> sync completes, a restart with a larger `syncDaysBack` (or `undefined`) takes the incremental
> path and **will not backfill the newly-included older days** — on iOS because the stored
> `HKQueryAnchor` is a position in HealthKit's global change log, on Android because the incremental
> cursor is `max(storedAnchor, newFloor)`. Narrowing the range needs no reset.
>
> Call [`resetAnchors()`](#resetanchors-void) **while sync is stopped**, then start:
>
> ```ts
> await OpenWearablesHealthSDK.stopBackgroundSync();
> OpenWearablesHealthSDK.resetAnchors();
> await OpenWearablesHealthSDK.startBackgroundSync(30);
> ```
>
> Resetting *after* `startBackgroundSync` also eventually works, but the immediate full export it
> tries to trigger is dropped by the SDKs' "sync already in progress" guard, so the backfill is
> deferred to the next background trigger — and clearing the session and outbox mid-flight can drop
> batches that were pending upload.

#### `stopBackgroundSync(): void`

Stops background sync.

#### `resumeSync(): Promise<boolean>`

Resumes an interrupted sync session, continuing from the records already sent. Resolves `false` when
there is no resumable session (on both platforms — see [Migration to 0.2.0](#migration-to-020)).

Both native SDKs already resume automatically when the app returns to the foreground, so this is a
manual retry rather than the primary mechanism — useful when a resume ran and died again while the
app stayed foregrounded.

Do **not** treat the resolved value as "a sync started": calling it while a round is already in
flight is safe but still resolves `true` having done nothing. Poll `getSyncStatus().isSyncing`
instead. On iOS the promise only settles once the whole round finishes, which can take minutes.

Gate any "resume" affordance on `!isSyncing && hasResumableSession` — `hasResumableSession` stays
`true` for the duration of an active round, so on its own it does not mean sync is stalled.

#### `isSyncActive(): boolean`

Returns whether background sync is currently active.

#### `getSyncStatus(): SyncStatus`

Returns the current sync status. Synchronous — no `await` needed.

| Field | Type | Description |
| --- | --- | --- |
| `hasResumableSession` | `boolean` | Whether an interrupted sync session can be resumed. |
| `sentCount` | `number` | Number of records sent in the current session. |
| `completedTypes` | `number` | How many health data types have finished exporting. |
| `isFullExport` | `boolean` | Whether the current session is a full historical export. |
| `initialExportDone` | `boolean` | `false` while the initial full historical export is still pending or in progress. |
| `isSyncing` | `boolean` | `true` while a sync round is currently in flight. |
| `createdAt` | `string \| null` | ISO8601 timestamp of the current sync session, or `null` when there is none. |

While `initialExportDone === false`, the historical backfill has not finished — prompt the user
to keep the app open so the export can complete.

#### `resetAnchors(): void`

Resets the query anchors, forcing a full re-sync on the next run. Synchronous — no `await` needed.

Two things to know before calling it:

- **The overlapping window is re-uploaded.** The next run re-fetches everything inside the current
  `syncDaysBack` range, including records already sent. There is no client-side dedup — the SDKs
  expect the backend to deduplicate.
- **Call it while sync is stopped.** If sync is still active, `resetAnchors()` immediately kicks off
  a full export using the *currently persisted* `syncDaysBack`, which is only updated inside
  `startBackgroundSync`.

See the note under [`startBackgroundSync`](#startbackgroundsyncsyncdaysback-number-promiseboolean)
for when a reset is required.

#### `getStoredCredentials(): StoredCredentials`

Returns the credentials currently stored by the SDK. Synchronous — no `await` needed.

| Field | Type | Description |
| --- | --- | --- |
| `userId` | `string \| null` | The signed-in user id. |
| `accessToken` | `string \| null` | Stored access token. |
| `refreshToken` | `string \| null` | Stored refresh token. |
| `apiKey` | `string \| null` | Stored API key. |
| `host` | `string \| null` | Backend host passed to `configure()`. |
| `customSyncUrl` | `string \| null` | Custom sync URL. **Always `null` on iOS** — see [Platform differences](#platform-differences). |
| `isSyncActive` | `boolean` | Whether background sync is currently active. |
| `provider` | `string \| null` | `"apple"` on iOS; `"google"` or `"samsung"` on Android; `null` when none is selected. |

---

### mTLS client certificate (Android only)

Android can present a client certificate from the Android KeyChain on every SDK request. With no
certificate selected the SDK uses plain TLS. On iOS these calls are stubs (see
[Platform differences](#platform-differences)).

#### `pickClientCertificate(hostHint?: string | null): Promise<string | null>`

Opens the system KeyChain picker. Resolves with the selected alias (persisted and applied
immediately), or `null` if the user cancelled or no Activity is available. `hostHint` defaults to
the host passed to `configure()`.

#### `getClientCertificateAlias(): string | null`

Returns the currently selected KeyChain alias, or `null`.

#### `clearClientCertificate(): void`

Forgets the selected alias and rebuilds the HTTP client without a client certificate.

---

### Events

Subscribe to native SDK events using the standard Expo module event emitter:

```ts
const subscription = OpenWearablesHealthSDK.addListener(
  "onLog",
  ({ message }) => {
    console.log("SDK log:", message);
  }
);

const authSub = OpenWearablesHealthSDK.addListener(
  "onAuthError",
  ({ statusCode, message }) => {
    console.error(`Auth error ${statusCode}:`, message);
  }
);

// Clean up
subscription.remove();
authSub.remove();
```

| Event         | Payload                                   | Description                            |
| ------------- | ----------------------------------------- | -------------------------------------- |
| `onLog`       | `{ message: string }`                     | Log messages emitted by the native SDK |
| `onAuthError` | `{ statusCode: number, message: string }` | Authentication errors                  |

---

### HealthDataType

The following health data type identifiers can be passed to `requestAuthorization`. Unsupported
values are ignored by the native SDK, so passing them on the wrong platform (or OS version) is safe.

#### Shared

**Activity & Mobility**
`steps`, `distanceWalkingRunning`, `distanceCycling`, `flightsClimbed`, `activeEnergy`, `basalEnergy`

**Heart & Cardiovascular**
`heartRate`, `restingHeartRate`, `heartRateVariabilitySDNN`, `vo2Max`, `oxygenSaturation`, `respiratoryRate`

**Body Measurements**
`bodyMass`, `height`, `bmi`, `bodyFatPercentage`, `leanBodyMass`, `bodyTemperature`

**Blood & Metabolic**
`bloodGlucose`, `bloodPressureSystolic`, `bloodPressureDiastolic`, `bloodPressure`

**Sleep**
`sleep`

**Nutrition**
`dietaryWater`

**Running & Cycling**
`runningPower` (iOS 16+), `cyclingPower` (iOS 17+), `cyclingCadence` (iOS 17+), `cyclingSpeed` (iOS 17+)

**Workout**
`workout`

#### iOS only

**Activity & Mobility**
`walkingSpeed`, `walkingStepLength`, `walkingAsymmetryPercentage`, `walkingDoubleSupportPercentage`, `sixMinuteWalkTestDistance`

**Heart & Cardiovascular**
`heartRateVariabilityRMSSD` (iOS 27+, apps built with Xcode 27), `heartRateRecoveryOneMinute` (iOS 16+)

**Body Measurements**
`waistCircumference`

**Blood & Metabolic**
`insulinDelivery`

**Mindfulness**
`mindfulSession`

**Reproductive Health**
`menstrualFlow`, `cervicalMucusQuality`, `ovulationTestResult`, `sexualActivity`

**Nutrition**
`dietaryEnergyConsumed`, `dietaryCarbohydrates`, `dietaryFiber`, `dietarySugar`, `dietaryProtein`, `dietaryFatTotal`, `dietaryFatSaturated`, `dietaryFatMonounsaturated`, `dietaryFatPolyunsaturated`, `dietaryCholesterol`, `dietarySodium`, `dietaryPotassium`, `dietaryChloride`, `dietaryCaffeine`, `dietaryCalcium`, `dietaryIron`, `dietaryMagnesium`, `dietaryPhosphorus`, `dietaryVitaminA`, `dietaryVitaminB6`, `dietaryVitaminB12`, `dietaryVitaminC`, `dietaryVitaminD`, `dietaryVitaminE`, `dietaryVitaminK`, `dietaryThiamin`, `dietaryRiboflavin`, `dietaryNiacin`, `dietaryFolate`, `dietaryBiotin`, `dietaryPantothenicAcid`, `dietaryZinc`, `dietaryCopper`, `dietaryManganese`, `dietarySelenium`, `dietaryChromium`, `dietaryMolybdenum`, `dietaryIodine`, `food`

`food` syncs HealthKit food entries and links each dietary sample to its meal via `parentId`; it is not a permission itself (read access comes from the dietary types).

**Running & Cycling**
`runningVerticalOscillation` (iOS 16+), `runningGroundContactTime` (iOS 16+), `cyclingFunctionalThresholdPower` (iOS 17+)

**Workout**
`workoutEffortScore` (iOS 18+), `estimatedWorkoutEffortScore` (iOS 18+)

**Aliases**
`restingEnergy`, `bloodOxygen`

#### Android only

**Running & Cycling**
`runningSpeed`

**Energy**
`totalEnergy`
