package expo.modules.openwearables

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.Promise
import com.openwearables.health.sdk.*
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.CoroutineStart
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch

public class OpenWearablesModule : Module() {
  companion object {
    private val syncScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
  }

  public override fun definition() = ModuleDefinition {
    Name("OpenWearablesHealthSDK")

    // MARK: - Callbacks (Events)
    Events("onLog", "onAuthError")

    // MARK: - Lifecycle
    OnCreate {
      OpenWearablesHealthSDK.initialize(appContext.reactContext!!)
      
      appContext.activityProvider?.currentActivity?.let { activity ->
        OpenWearablesHealthSDK.getInstance().setActivity(activity)
      }

      OpenWearablesHealthSDK.getInstance().logListener = { message ->
        sendEvent(
          "onLog",
          mapOf(
            "message" to message
          )
        )
      }

      OpenWearablesHealthSDK.getInstance().authErrorListener = { statusCode, message ->
        sendEvent(
          "onAuthError",
          mapOf(
            "statusCode" to statusCode,
            "message" to message
          )
        )
      }
    }

    // onForeground()/onBackground() are driven by the native SDK's own ProcessLifecycle observer (0.13.0+).
    OnActivityEntersForeground {
      appContext.activityProvider?.currentActivity?.let { activity ->
        OpenWearablesHealthSDK.getInstance().setActivity(activity)
      }
    }

    OnActivityDestroys {
      OpenWearablesHealthSDK.getInstance().unregisterPermissionLauncher()
    }

    // MARK: - Configure
    Function("configure") { host: String, options: ConfigureOptions? ->
      OpenWearablesHealthSDK.getInstance().configure(host, options?.customSyncURL)
    }

    // MARK: - Auth
    AsyncFunction("signIn") Coroutine { userId: String, accessToken: String?, refreshToken: String?, apiKey: String? ->
      OpenWearablesHealthSDK.getInstance().signIn(
        userId,
        accessToken,
        refreshToken,
        apiKey
      )
    }

    AsyncFunction("signOut") Coroutine { _: Unit? ->
      OpenWearablesHealthSDK.getInstance().signOut()
    }

    Function("updateTokens") { accessToken: String, refreshToken: String ->
      OpenWearablesHealthSDK.getInstance().updateTokens(
        accessToken,
        refreshToken
      )
    }

    Function("restoreSession") {
      OpenWearablesHealthSDK.getInstance().restoreSession()
    }

    Function("isSessionValid") {
      OpenWearablesHealthSDK.getInstance().isSessionValid()
    }

    // MARK: - Authorization
    AsyncFunction("requestAuthorization") Coroutine { types: List<String> ->
      return@Coroutine OpenWearablesHealthSDK.getInstance().requestAuthorization(types)
    }

    // MARK: - Sync
    Function("setSyncInterval") { minutes: Long ->
      OpenWearablesHealthSDK.getInstance().setSyncInterval(minutes)
    }

    AsyncFunction("startBackgroundSync") { syncDaysBack: Int? ->
      var startError: IllegalStateException? = null
      syncScope.launch(start = CoroutineStart.UNDISPATCHED) {
        // The native returns Unit and throws when it cannot start; iOS resolves false instead.
        try {
          OpenWearablesHealthSDK.getInstance().startBackgroundSync(syncDaysBack)
        } catch (e: IllegalStateException) {
          startError = e
        } catch (e: Exception) {
          runCatching { sendEvent("onLog", mapOf("message" to "Background sync failed: ${e.message}")) }
        }
      }
      val error = startError
      if (error == null) {
        true
      } else {
        sendEvent("onLog", mapOf("message" to "Cannot start sync: ${error.message}"))
        false
      }
    }

    AsyncFunction("stopBackgroundSync") Coroutine { _: Unit? ->
      OpenWearablesHealthSDK.getInstance().stopBackgroundSync()
    }

    AsyncFunction("resumeSync") Coroutine { _: Unit? ->
      // iOS resolves false when there is nothing to resume; the native here throws instead.
      try {
        OpenWearablesHealthSDK.getInstance().resumeSync()
        return@Coroutine true
      } catch (e: IllegalStateException) {
        sendEvent("onLog", mapOf("message" to "Cannot resume sync: ${e.message}"))
        return@Coroutine false
      }
    }

    Function("isSyncActive") {
      OpenWearablesHealthSDK.getInstance().isSyncActive()
    }

    Function("getSyncStatus") {
      OpenWearablesHealthSDK.getInstance().getSyncStatus()
    }

    Function("resetAnchors") {
      OpenWearablesHealthSDK.getInstance().resetAnchors()
    }

    Function("getStoredCredentials") {
      OpenWearablesHealthSDK.getInstance().getStoredCredentials()
    }

    // MARK: - Providers
    Function("getAvailableProviders") {
      OpenWearablesHealthSDK.getInstance().getAvailableProviders()
    }

    Function("setProvider") { providerId: String ->
      OpenWearablesHealthSDK.getInstance().setProvider(providerId)
    }

    // MARK: - mTLS client certificate (Android KeyChain)
    AsyncFunction("pickClientCertificate") { hostHint: String?, promise: Promise ->
      // The KeyChain picker needs an Activity; refresh it in case the module was created before one existed.
      appContext.activityProvider?.currentActivity?.let { activity ->
        OpenWearablesHealthSDK.getInstance().setActivity(activity)
      }
      OpenWearablesHealthSDK.getInstance().pickClientCertificate(hostHint) { alias ->
        promise.resolve(alias)
      }
    }

    Function("getClientCertificateAlias") {
      OpenWearablesHealthSDK.getInstance().getClientCertificateAlias()
    }

    Function("clearClientCertificate") {
      OpenWearablesHealthSDK.getInstance().clearClientCertificate()
    }

    // MARK: - Logs
    Function("setLogLevel") { levelId: Int ->
      val level = OWLogLevel.entries.getOrElse(levelId) {
          OWLogLevel.DEBUG
      }
      OpenWearablesHealthSDK.getInstance().logLevel = level
    }

    Function("getLogLevel") {
      OpenWearablesHealthSDK.getInstance().logLevel.ordinal
    }    
  }
}