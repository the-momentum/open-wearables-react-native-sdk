import ExpoModulesCore

struct ConfigureOptions: Record {
    @Field var customSyncURL: String?
    @Field var tokenRefreshURL: String?
}
