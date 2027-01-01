package com.sharklab.app;

import android.Manifest;
import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.PowerManager;
import android.util.Log;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Aviso de Pix não pago, mesmo com o app fechado. Só LÊ a Cakto (2 consultas por checagem).
 * Um alarme leve confere a cada 10 min e acorda na hora certa de cada Pix; a tarefa do Android (15 min) religa se o alarme cair.
 * A chave fica só neste aparelho, fora do backup do Google (noBackupFilesDir).
 */
final class PixWatch {
    static final String TAG = "SharkPix", EXTRA = "sl_pix", CH_ON = "pix_som", CH_OFF = "pix_mudo", NTAG = "pix";
    static final String ACT = "com.sharklab.app.PIX_CHECK", BASE = "https://api.cakto.com.br";
    static final int JOB = 7301, POLL_MIN = 10;
    private static final Object LOCK = new Object(), FILES = new Object();

    private PixWatch() {}

    /* ---------- guardar ---------- */
    private static File file(Context c, String n) { return new File(c.getNoBackupFilesDir(), n); }

    static JSONObject load(Context c, String n) {
        synchronized (FILES) {
            try (InputStream in = new FileInputStream(file(c, n))) { return new JSONObject(text(in)); } catch (Exception e) { return new JSONObject(); }
        }
    }

    static void store(Context c, String n, JSONObject o) {
        synchronized (FILES) {
            File f = file(c, n), t = file(c, n + ".tmp");
            try (OutputStream out = new FileOutputStream(t)) { out.write(o.toString().getBytes(StandardCharsets.UTF_8)); } catch (Exception e) { Log.w(TAG, "guardar: " + e.getMessage()); return; }
            if (!t.renameTo(f)) Log.w(TAG, "guardar: troca falhou");
        }
    }

    private static String text(InputStream in) throws Exception {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] b = new byte[16384]; int n;
        while ((n = in.read(b)) > 0) o.write(b, 0, n);
        return new String(o.toByteArray(), StandardCharsets.UTF_8);
    }

    static boolean active(JSONObject g) { return !g.optString("mode", "off").equals("off") && !g.optString("id").isEmpty() && !g.optString("sec").isEmpty(); }

    /** O que veio da tela. Ligar (ou religar) só vale para Pix dali em diante: nunca despeja os antigos. */
    static void configure(Context c, JSONObject n) throws JSONException {
        JSONObject old = load(c, "pix.json");
        boolean was = active(old), on = active(n), same = old.optString("id").equals(n.optString("id"));
        long now = System.currentTimeMillis(), since = old.optLong("since", 0);
        if (on && (!was || !same || since <= 0)) since = now - Math.max(1, n.optInt("min", 10)) * PixEngine.MIN;
        n.put("since", since);
        store(c, "pix.json", n);
        boolean changed = was != on || !same || !old.optString("sec").equals(n.optString("sec")) || old.optInt("min") != n.optInt("min") || old.optBoolean("quiet") != n.optBoolean("quiet");
        schedule(c, on, changed ? now + 3000 : 0);
    }

    /* ---------- acordar ---------- */
    static void schedule(Context c, boolean on, long at) {
        JobScheduler js = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if (!on) { if (js != null) js.cancel(JOB); AlarmManager am = am(c); if (am != null) am.cancel(pending(c)); return; }
        channels(c);
        if (js != null && js.getPendingJob(JOB) == null) {
            try {
                js.schedule(new JobInfo.Builder(JOB, new ComponentName(c, PixJob.class)).setPeriodic(15 * PixEngine.MIN).setPersisted(true).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).build());
            } catch (Exception e) { Log.w(TAG, "tarefa: " + e.getMessage()); }
        }
        if (at > 0) alarm(c, at);
    }

    private static AlarmManager am(Context c) { return (AlarmManager) c.getSystemService(Context.ALARM_SERVICE); }

    private static PendingIntent pending(Context c) {
        return PendingIntent.getBroadcast(c, JOB, new Intent(c, PixReceiver.class).setAction(ACT), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void alarm(Context c, long at) {
        AlarmManager am = am(c);
        if (am == null) return;
        try {
            if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) { am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pending(c)); return; }
        } catch (SecurityException e) { Log.w(TAG, "alarme exato negado"); }
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pending(c));
    }

    /* ---------- conferir na Cakto ---------- */
    private static String http(String url, String bearer, String form, long start) throws Exception {
        try { return once(url, bearer, form); }
        catch (java.io.IOException e) { // internet piscou: tenta mais uma vez, se ainda houver tempo no alarme
            if (System.currentTimeMillis() - start > 16000) throw e;
            return once(url, bearer, form);
        }
    }

    private static String once(String url, String bearer, String form) throws Exception {
        HttpURLConnection u = (HttpURLConnection) new URL(url).openConnection();
        try {
            u.setConnectTimeout(6000); u.setReadTimeout(8000); // curto: o Android dá pouco tempo para um alarme
            u.setRequestProperty("Accept", "application/json");
            u.setRequestProperty("Connection", "close"); // conexão nova a cada consulta: depois de minutos parado, uma antiga pode estar morta
            if (bearer != null) u.setRequestProperty("Authorization", "Bearer " + bearer);
            if (form != null) {
                u.setRequestMethod("POST"); u.setDoOutput(true);
                u.setRequestProperty("Content-Type", "application/x-www-form-urlencoded");
                try (OutputStream o = u.getOutputStream()) { o.write(form.getBytes(StandardCharsets.UTF_8)); }
            }
            int code = u.getResponseCode();
            if (code == 401) throw new SecurityException("401");
            if (code >= 300) throw new Exception("HTTP " + code);
            try (InputStream in = u.getInputStream()) { return text(in); }
        } finally { u.disconnect(); }
    }

    private static String enc(String s) throws Exception { return URLEncoder.encode(s, "UTF-8"); }

    private static String token(JSONObject g, JSONObject st, boolean fresh, long now) throws Exception {
        String k = PixEngine.hash(g.optString("id") + "|" + g.optString("sec"));
        if (!fresh && k.equals(st.optString("tk")) && st.optLong("tx") > now + PixEngine.MIN) return st.optString("tv");
        JSONObject j = new JSONObject(http(g.optString("base", BASE) + "/public_api/token/", null, "client_id=" + enc(g.optString("id")) + "&client_secret=" + enc(g.optString("sec")), now));
        st.put("tk", k).put("tv", j.getString("access_token")).put("tx", now + j.optLong("expires_in", 3600) * 1000);
        return st.optString("tv");
    }

    private static Map<String, PixEngine.Order> fetch(JSONObject g, JSONObject st, long now) throws Exception {
        SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        f.setTimeZone(TimeZone.getTimeZone("America/Sao_Paulo"));
        String day = enc(f.format(new Date(now - PixEngine.MAX_AGE)) + "T00:00:00-03:00"), b = g.optString("base", BASE) + "/public_api/orders/?limit=100&ordering=";
        String[] q = { b + "-createdAt&createdAt__gte=" + day, b + "-paidAt&status=paid,prechargeback,in_protest,MED&paidAt__gte=" + day };
        for (int t = 0; ; t++) {
            try {
                String tk = token(g, st, t > 0, now);
                Map<String, PixEngine.Order> m = PixEngine.map();
                for (String u : q) PixEngine.read(new JSONObject(http(u, tk, null, now)), m);
                return m;
            } catch (SecurityException e) { if (t > 0) throw e; }
        }
    }

    /** Confere e avisa. Nunca avisa sem ter conferido os pagamentos naquele instante. */
    static void check(Context c, boolean force) {
        synchronized (LOCK) {
            JSONObject g = load(c, "pix.json"), st = load(c, "pix-st.json");
            if (!active(g)) return;
            long now = System.currentTimeMillis(), next = now + POLL_MIN * PixEngine.MIN;
            if (!force && Math.abs(now - st.optLong("ok")) < 5 * PixEngine.MIN && st.optLong("next") > now) return;
            try {
                JSONObject sent = st.optJSONObject("sent");
                if (sent == null) sent = new JSONObject();
                TimeZone tz = TimeZone.getDefault();
                PixEngine.Plan p = PixEngine.plan(fetch(g, st, now).values(), g, sent, now, tz);
                clear(c, st, p);
                JSONObject live = load(c, "pix.json"); // ele pode ter desligado enquanto a Cakto respondia
                if (active(live) && !p.ready.isEmpty() && allowed(c, live)) {
                    post(c, live, st, p.ready, now);
                    for (PixEngine.Group x : p.ready) sent.put(x.key, now);
                }
                PixEngine.prune(sent, now, 2 * PixEngine.MAX_AGE);
                st.put("sent", sent).put("ok", now).put("err", "").put("fail", 0);
                if (p.next > 0 && (p.next < next || (g.optBoolean("quiet", true) && PixEngine.quiet(now, tz)))) next = Math.max(p.next + 1000, now + 15000);
            } catch (Exception e) {
                int n = st.optInt("fail") + 1;
                try { st.put("fail", n).put("err", String.valueOf(e.getMessage())); } catch (JSONException x) { /* sem efeito */ }
                if (n <= 3 && !(e instanceof SecurityException)) next = now + 2 * PixEngine.MIN;
                Log.w(TAG, "conferir: " + e.getMessage());
            }
            try { st.put("next", next); } catch (JSONException e) { /* sem efeito */ }
            store(c, "pix-st.json", st);
            if (active(load(c, "pix.json"))) alarm(c, next);
        }
    }

    /* ---------- notificação ---------- */
    static void channels(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        NotificationChannel a = new NotificationChannel(CH_ON, "Pix não pago (com som)", NotificationManager.IMPORTANCE_HIGH);
        a.setDescription("Avisa quando alguém gera o Pix e não paga"); a.enableVibration(true);
        NotificationChannel b = new NotificationChannel(CH_OFF, "Pix não pago (silencioso)", NotificationManager.IMPORTANCE_LOW);
        b.setDescription("Só aparece, sem som e sem vibrar"); b.setSound(null, null); b.enableVibration(false);
        nm.createNotificationChannel(a); nm.createNotificationChannel(b);
    }

    static boolean allowed(Context c, JSONObject g) {
        if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return false;
        if (!NotificationManagerCompat.from(c).areNotificationsEnabled()) return false;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            NotificationChannel h = nm == null ? null : nm.getNotificationChannel(channel(g));
            return h == null || h.getImportance() != NotificationManager.IMPORTANCE_NONE;
        }
        return true;
    }

    private static String channel(JSONObject g) { return g.optString("mode").equals("mudo") ? CH_OFF : CH_ON; }

    private static void show(Context c, JSONObject g, int nid, String title, String body, NotificationCompat.Style style, String open, long when) {
        channels(c);
        boolean mute = g.optString("mode").equals("mudo");
        Intent i = new Intent(c, MainActivity.class).setAction(ACT + "." + nid).putExtra(EXTRA, open).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, channel(g)).setSmallIcon(R.drawable.ic_pix_wait).setColor(0xFF1F6FEB)
            .setContentTitle(title).setContentText(body).setStyle(style).setWhen(when).setShowWhen(true).setAutoCancel(true)
            .setPriority(mute ? NotificationCompat.PRIORITY_LOW : NotificationCompat.PRIORITY_HIGH).setSilent(mute)
            .setContentIntent(PendingIntent.getActivity(c, nid, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        if (!mute) b.setDefaults(NotificationCompat.DEFAULT_ALL);
        try { NotificationManagerCompat.from(c).notify(NTAG, nid, b.build()); } catch (SecurityException e) { Log.w(TAG, "sem permissão"); }
    }

    private static void post(Context c, JSONObject g, JSONObject st, List<PixEngine.Group> r, long now) throws JSONException {
        JSONObject shown = st.optJSONObject("shown");
        if (shown == null) shown = new JSONObject();
        JSONArray keys = new JSONArray();
        for (PixEngine.Group x : r) keys.put(x.key);
        PixEngine.Group f = r.get(0);
        int nid = f.key.hashCode() & 0x3fffffff;
        if (r.size() == 1) {
            String l = PixEngine.line(f);
            show(c, g, nid, "Pix não pago " + PixEngine.ago(now - f.t), l, new NotificationCompat.BigTextStyle().bigText(l), f.id, now);
        } else {
            NotificationCompat.InboxStyle s = new NotificationCompat.InboxStyle();
            double v = 0;
            for (int i = 0; i < r.size(); i++) { v += r.get(i).value; if (i < 6) s.addLine(PixEngine.line(r.get(i))); }
            show(c, g, nid, r.size() + " Pix não pagos", PixEngine.money(v) + " para recuperar", s, "*", now);
        }
        shown.put(String.valueOf(nid), new JSONObject().put("k", keys).put("t", now));
        st.put("shown", shown);
    }

    /** Pagou depois do aviso: a notificação some sozinha. */
    private static void clear(Context c, JSONObject st, PixEngine.Plan p) {
        JSONObject shown = st.optJSONObject("shown");
        if (shown == null) return;
        long now = System.currentTimeMillis();
        java.util.ArrayList<String> del = new java.util.ArrayList<>();
        for (Iterator<String> it = shown.keys(); it.hasNext(); ) {
            String id = it.next(); JSONObject o = shown.optJSONObject(id); JSONArray k = o == null ? null : o.optJSONArray("k");
            boolean paid = k != null && k.length() > 0;
            for (int i = 0; paid && i < k.length(); i++) if (!p.paid.contains(k.optString(i)) || p.unpaid.contains(k.optString(i))) paid = false;
            if (paid) { NotificationManagerCompat.from(c).cancel(NTAG, Integer.parseInt(id)); del.add(id); }
            else if (o == null || now - o.optLong("t") > 3 * PixEngine.MAX_AGE) del.add(id);
        }
        for (String id : del) shown.remove(id);
    }

    static void sample(Context c, JSONObject g) {
        String l = "Exemplo · R$ 24,90 · Maria";
        show(c, g, 7302, "Pix não pago há " + g.optInt("min", 10) + " min", l, new NotificationCompat.BigTextStyle().bigText(l), "*", System.currentTimeMillis());
    }

    static boolean freeBattery(Context c) {
        PowerManager pm = (PowerManager) c.getSystemService(Context.POWER_SERVICE);
        return pm == null || pm.isIgnoringBatteryOptimizations(c.getPackageName());
    }
}
