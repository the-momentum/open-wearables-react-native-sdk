package expo.modules.openwearables

import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

data class ConfigureOptions(
  @Field val customSyncURL: String? = null,
  @Field val tokenRefreshURL: String? = null
) : Record
