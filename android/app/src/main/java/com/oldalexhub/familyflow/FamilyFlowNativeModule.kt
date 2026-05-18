package com.oldalexhub.familyflow

import android.Manifest
import android.app.Activity
import android.app.AlarmManager
import android.app.KeyguardManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import com.facebook.react.bridge.ActivityEventListener
import com.facebook.react.bridge.BaseActivityEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.PermissionAwareActivity
import com.facebook.react.modules.core.PermissionListener

class FamilyFlowNativeModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext), PermissionListener {
  private var authPromise: Promise? = null
  private var notificationPromise: Promise? = null
  private val authRequestCode = 7312
  private val notificationRequestCode = 8124

  private val activityEventListener: ActivityEventListener =
      object : BaseActivityEventListener() {
        override fun onActivityResult(
            activity: Activity,
            requestCode: Int,
            resultCode: Int,
            data: Intent?,
        ) {
          if (requestCode == authRequestCode) {
            authPromise?.resolve(resultCode == Activity.RESULT_OK)
            authPromise = null
          }
        }
      }

  init {
    reactContext.addActivityEventListener(activityEventListener)
  }

  override fun getName(): String = "FamilyFlowNative"

  @ReactMethod
  fun checkNotificationPermission(promise: Promise) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
      promise.resolve(true)
      return
    }
    promise.resolve(
        reactContext.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) ==
            PackageManager.PERMISSION_GRANTED,
    )
  }

  @ReactMethod
  fun requestNotificationPermission(promise: Promise) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
      promise.resolve(true)
      return
    }
    val activity = getCurrentActivity()
    if (activity == null) {
      promise.resolve(false)
      return
    }
    if (activity.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) ==
        PackageManager.PERMISSION_GRANTED) {
      promise.resolve(true)
      return
    }
    if (activity is PermissionAwareActivity) {
      notificationPromise = promise
      activity.requestPermissions(
          arrayOf(Manifest.permission.POST_NOTIFICATIONS),
          notificationRequestCode,
          this,
      )
    } else {
      activity.requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), notificationRequestCode)
      promise.resolve(false)
    }
  }

  override fun onRequestPermissionsResult(
      requestCode: Int,
      permissions: Array<String>,
      grantResults: IntArray,
  ): Boolean {
    if (requestCode != notificationRequestCode) {
      return false
    }
    val granted = grantResults.isNotEmpty() && grantResults[0] == PackageManager.PERMISSION_GRANTED
    notificationPromise?.resolve(granted)
    notificationPromise = null
    return true
  }

  @ReactMethod
  fun scheduleReminder(
      id: String,
      title: String,
      body: String,
      timestampMillis: Double,
      alarmStyle: Boolean,
      promise: Promise,
  ) {
    try {
      val triggerAt = timestampMillis.toLong()
      if (triggerAt <= System.currentTimeMillis()) {
        promise.resolve(false)
        return
      }
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
          reactContext.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) !=
              PackageManager.PERMISSION_GRANTED) {
        promise.resolve(false)
        return
      }
      val alarmManager = reactContext.getSystemService(Context.ALARM_SERVICE) as AlarmManager
      val intent =
          Intent(reactContext, FamilyFlowReminderReceiver::class.java).apply {
            putExtra("id", id)
            putExtra("title", title)
            putExtra("body", body)
            putExtra("alarmStyle", alarmStyle)
          }
      val pendingIntent =
          PendingIntent.getBroadcast(
              reactContext,
              id.hashCode(),
              intent,
              PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
          )
      val windowLengthMillis = if (alarmStyle) 5 * 60 * 1000L else 15 * 60 * 1000L
      alarmManager.setWindow(AlarmManager.RTC_WAKEUP, triggerAt, windowLengthMillis, pendingIntent)
      promise.resolve(true)
    } catch (error: Exception) {
      promise.reject("REMINDER_SCHEDULE_FAILED", error.message, error)
    }
  }

  @ReactMethod
  fun cancelReminder(id: String, promise: Promise) {
    try {
      val alarmManager = reactContext.getSystemService(Context.ALARM_SERVICE) as AlarmManager
      val intent = Intent(reactContext, FamilyFlowReminderReceiver::class.java)
      val pendingIntent =
          PendingIntent.getBroadcast(
              reactContext,
              id.hashCode(),
              intent,
              PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
          )
      alarmManager.cancel(pendingIntent)
      promise.resolve(true)
    } catch (error: Exception) {
      promise.resolve(false)
    }
  }

  @ReactMethod
  fun canAuthenticate(promise: Promise) {
    val keyguardManager = reactContext.getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
    promise.resolve(keyguardManager.isKeyguardSecure)
  }

  @ReactMethod
  fun authenticate(reason: String, promise: Promise) {
    val activity = getCurrentActivity()
    val keyguardManager = reactContext.getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
    if (activity == null || !keyguardManager.isKeyguardSecure) {
      promise.resolve(false)
      return
    }
    val intent =
        keyguardManager.createConfirmDeviceCredentialIntent(
            "Unlock FamilyFlow",
            if (reason.isBlank()) "Confirm your device screen lock to continue." else reason,
        )
    if (intent == null) {
      promise.resolve(false)
      return
    }
    authPromise = promise
    activity.startActivityForResult(intent, authRequestCode)
  }
}
