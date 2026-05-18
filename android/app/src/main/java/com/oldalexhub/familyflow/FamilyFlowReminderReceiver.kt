package com.oldalexhub.familyflow

import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import android.app.PendingIntent
import android.app.Notification

class FamilyFlowReminderReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val id = intent.getStringExtra("id") ?: "familyflow-reminder"
    val title = intent.getStringExtra("title") ?: "FamilyFlow reminder"
    val body = intent.getStringExtra("body") ?: "A planned family routine is coming up."
    val alarmStyle = intent.getBooleanExtra("alarmStyle", false)
    val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    val channelId = "familyflow_local_reminders"

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val importance =
          if (alarmStyle) NotificationManager.IMPORTANCE_HIGH else NotificationManager.IMPORTANCE_DEFAULT
      val channel =
          NotificationChannel(channelId, "FamilyFlow local reminders", importance).apply {
            description = "Local reminders created on this device."
            enableVibration(alarmStyle)
          }
      manager.createNotificationChannel(channel)
    }

    val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
    val contentIntent =
        PendingIntent.getActivity(
            context,
            id.hashCode(),
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )

    val builder =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
          Notification.Builder(context, channelId)
        } else {
          @Suppress("DEPRECATION")
          Notification.Builder(context)
        }

    val notification =
        builder
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(Notification.BigTextStyle().bigText(body))
            .setContentIntent(contentIntent)
            .setAutoCancel(true)
            .setShowWhen(true)
            .build()

    manager.notify(id.hashCode(), notification)
  }
}
