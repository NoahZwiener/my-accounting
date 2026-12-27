package com.noah.tiequanzhangben;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class ReminderStore {
    private static final String PREFS_NAME = "myacct_reminders";

    private static SharedPreferences prefs(Context ctx) {
        return ctx.getApplicationContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    private static void setAlarm(Context ctx, int id, String title, String body, long triggerAtMillis) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Intent intent = new Intent(ctx, NotifyReceiver.class);
        intent.putExtra("id", id);
        intent.putExtra("title", title);
        intent.putExtra("body", body);
        PendingIntent pi = PendingIntent.getBroadcast(
                ctx, id, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        // inexact allow-while-idle: no exact-alarm permission needed,
        // may drift a few minutes under Doze
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMillis, pi);
    }

    public static void schedule(Context ctx, int id, String title, String body, long triggerAtMillis) {
        try {
            JSONObject obj = new JSONObject();
            obj.put("title", title == null ? "铁拳账本" : title);
            obj.put("body", body == null ? "" : body);
            obj.put("at", triggerAtMillis);
            prefs(ctx).edit().putString(String.valueOf(id), obj.toString()).apply();
            setAlarm(ctx, id, title == null ? "铁拳账本" : title, body == null ? "" : body, triggerAtMillis);
        } catch (Exception ignored) {}
    }

    public static void cancel(Context ctx, int id) {
        try {
            prefs(ctx).edit().remove(String.valueOf(id)).apply();
            AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
            Intent intent = new Intent(ctx, NotifyReceiver.class);
            PendingIntent pi = PendingIntent.getBroadcast(
                    ctx, id, intent, PendingIntent.FLAG_NO_CREATE | PendingIntent.FLAG_IMMUTABLE);
            if (am != null && pi != null) am.cancel(pi);
        } catch (Exception ignored) {}
    }

    public static void removeStored(Context ctx, int id) {
        try {
            prefs(ctx).edit().remove(String.valueOf(id)).apply();
        } catch (Exception ignored) {}
    }

    public static void rescheduleAll(Context ctx) {
        try {
            SharedPreferences sp = prefs(ctx);
            Map<String, ?> all = sp.getAll();
            long now = System.currentTimeMillis();
            List<String> toRemove = new ArrayList<>();
            for (Map.Entry<String, ?> entry : all.entrySet()) {
                String key = entry.getKey();
                Object val = entry.getValue();
                if (!(val instanceof String)) {
                    toRemove.add(key);
                    continue;
                }
                try {
                    int id = Integer.parseInt(key);
                    JSONObject obj = new JSONObject((String) val);
                    long at = obj.optLong("at", 0L);
                    if (at <= now) {
                        toRemove.add(key);
                        continue;
                    }
                    String title = obj.optString("title", "铁拳账本");
                    String body = obj.optString("body", "");
                    setAlarm(ctx, id, title, body, at);
                } catch (Exception e) {
                    toRemove.add(key);
                }
            }
            if (!toRemove.isEmpty()) {
                SharedPreferences.Editor ed = sp.edit();
                for (String k : toRemove) ed.remove(k);
                ed.apply();
            }
        } catch (Exception ignored) {}
    }
}
