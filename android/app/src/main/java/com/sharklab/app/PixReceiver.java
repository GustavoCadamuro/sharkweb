package com.sharklab.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Alarme do aviso de Pix; também religa depois de reiniciar o celular ou atualizar o app. */
public class PixReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context ctx, Intent i) {
        final Context c = ctx.getApplicationContext();
        final String a = i == null ? null : i.getAction();
        if (a == null) return;
        if (!a.equals(PixWatch.ACT)) {
            if (!a.equals(Intent.ACTION_BOOT_COMPLETED) && !a.equals(Intent.ACTION_MY_PACKAGE_REPLACED)) return;
            try { if (PixWatch.active(PixWatch.load(c, "pix.json"))) PixWatch.schedule(c, true, System.currentTimeMillis() + 20000); } catch (Throwable e) { android.util.Log.w(PixWatch.TAG, "religar", e); }
            return;
        }
        final PendingResult r = goAsync();
        new Thread(() -> {
            try { PixWatch.check(c, true); } catch (Throwable e) { android.util.Log.w(PixWatch.TAG, "alarme", e); } finally { r.finish(); }
        }).start();
    }
}
