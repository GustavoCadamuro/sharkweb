package com.sharklab.app;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Aviso de Pix não pago: as regras, sem nada do Android (dá para testar no computador).
 * Junta os pedidos igual à tela de Vendas (vdGroups do index.html): order bump vai com o principal,
 * quem já pagou o mesmo produto sai, e dois Pix da mesma pessoa viram um.
 */
final class PixEngine {
    static final long MIN = 60000L, HOUR = 60 * MIN, MAX_AGE = 12 * HOUR;
    static final int QUIET_END = 7;

    private PixEngine() {}

    static final class Order { String id, kind, prod, off, pm, name, em, ph, doc; long created; double value; }

    static final class Group {
        String kind, id, key, prod, name; long t0, t; double value; boolean pix;
        final List<Order> items = new ArrayList<>(); List<String> who = new ArrayList<>();
    }

    static final class Plan {
        final List<Group> ready = new ArrayList<>();
        final Set<String> unpaid = new HashSet<>(), paid = new HashSet<>();
        long next = 0;
    }

    private static String s(JSONObject o, String k) { return o == null || o.isNull(k) ? "" : o.optString(k, "").trim(); }

    private static String digits(String v) { return v.replaceAll("\\D", ""); }

    private static double num(JSONObject o, String k) { try { return Double.parseDouble(s(o, k)); } catch (Exception e) { return 0; } }

    /** Data da Cakto (2026-12-31T14:10:22.123456-03:00) em milissegundos; 0 se não der para ler. */
    static long time(String v) {
        try {
            if (v == null || v.length() < 19) return 0;
            Calendar c = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
            c.clear();
            c.set(Integer.parseInt(v.substring(0, 4)), Integer.parseInt(v.substring(5, 7)) - 1, Integer.parseInt(v.substring(8, 10)),
                Integer.parseInt(v.substring(11, 13)), Integer.parseInt(v.substring(14, 16)), Integer.parseInt(v.substring(17, 19)));
            long t = c.getTimeInMillis();
            int i = 19;
            if (i < v.length() && v.charAt(i) == '.') {
                int j = ++i;
                while (i < v.length() && Character.isDigit(v.charAt(i))) i++;
                t += Integer.parseInt((v.substring(j, i) + "000").substring(0, 3));
            }
            if (i >= v.length() || v.charAt(i) == 'Z') return t;
            int sg = v.charAt(i) == '-' ? 1 : -1;
            String z = digits(v.substring(i + 1)) + "0000";
            return t + sg * (Integer.parseInt(z.substring(0, 2)) * HOUR + Integer.parseInt(z.substring(2, 4)) * MIN);
        } catch (Exception e) { return 0; }
    }

    private static String kind(String st) {
        switch (st) {
            case "paid": case "prechargeback": case "in_protest": case "med": case "in_settlement": case "partially_paid": return "pago";
            case "waiting_payment": return "pix";
            case "canceled": return "exp";
            case "refused": case "blocked": case "acquirer_error": return "rec";
            case "refund_requested": case "refunded": case "chargedback": return "reemb";
            default: return "proc";
        }
    }

    static Order order(JSONObject o) {
        Order r = new Order();
        JSONObject c = o.optJSONObject("customer"), p = o.optJSONObject("product");
        r.id = s(o, "id");
        r.kind = kind(s(o, "status").toLowerCase(java.util.Locale.ROOT));
        r.created = time(s(o, "createdAt"));
        r.prod = s(p, "name");
        String off = s(o, "offer_type").toLowerCase(java.util.Locale.ROOT);
        r.off = off.isEmpty() ? "main" : off;
        r.pm = s(o, "paymentMethod").toLowerCase(java.util.Locale.ROOT);
        r.name = s(c, "name");
        r.em = s(c, "email").toLowerCase(java.util.Locale.ROOT);
        r.ph = digits(s(c, "phone"));
        r.doc = digits(s(c, "docNumber"));
        double b = num(o, "baseAmount"), a = b > 0 ? Math.max(0, b - num(o, "discount")) : num(o, "amount");
        r.value = Math.round(a * 100) / 100.0;
        return r;
    }

    static void read(JSONObject page, Map<String, Order> into) throws JSONException {
        JSONArray a = page.getJSONArray("results");
        for (int i = 0; i < a.length(); i++) {
            JSONObject o = a.optJSONObject(i);
            if (o == null) continue;
            Order r = order(o);
            if (!r.id.isEmpty() && r.created > 0) into.put(r.id, r);
        }
    }

    private static List<String> who(Order r) {
        List<String> w = new ArrayList<>();
        if (!r.em.isEmpty()) w.add("e" + r.em);
        if (!r.ph.isEmpty()) w.add("p" + r.ph.substring(Math.max(0, r.ph.length() - 11)));
        if (!r.doc.isEmpty()) w.add("d" + r.doc);
        return w;
    }

    /** O mesmo código da pessoa + produto usado no app (vdHash), para saber quem ele já chamou. */
    static String hash(String s) {
        int h = 5381;
        for (int i = 0; i < s.length(); i++) h = ((h << 5) + h) ^ s.charAt(i);
        return Long.toString(h & 0xffffffffL, 36);
    }

    static List<Group> groups(Iterable<Order> in, Set<String> paidKeys) {
        List<Order> rows = new ArrayList<>();
        for (Order o : in) rows.add(o);
        Collections.sort(rows, (a, b) -> Long.compare(a.created, b.created));
        List<Group> all = new ArrayList<>();
        Map<String, Group> open = new HashMap<>();
        for (Order r : rows) {
            List<String> w = who(r);
            String k = (w.isEmpty() ? r.id : w.get(0)) + "|" + r.kind;
            Group g = open.get(k);
            boolean two = false;
            if (g != null && r.off.equals("main")) for (Order x : g.items) if (x.off.equals("main")) two = true;
            if (g == null || r.created - g.t0 > 8000 || two) {
                g = new Group(); g.kind = r.kind; g.t0 = r.created; g.who = w;
                all.add(g); open.put(k, g);
            }
            g.items.add(r);
        }
        Set<String> paid = new HashSet<>(), seen = new HashSet<>();
        for (Group g : all) {
            Order h = g.items.get(0);
            for (Order x : g.items) if (x.off.equals("main")) { h = x; break; }
            g.id = h.id; g.prod = h.prod; g.name = h.name; g.t = h.created; g.pix = h.pm.isEmpty() || h.pm.contains("pix");
            g.key = hash((g.who.isEmpty() ? h.id : g.who.get(0)) + "|" + h.prod);
            for (Order x : g.items) g.value += x.value;
            if (g.kind.equals("pago")) for (Order x : g.items) for (String w : g.who) {
                paid.add(w + "|" + x.prod);
                paidKeys.add(hash(w + "|" + x.prod));
            }
        }
        Collections.sort(all, (a, b) -> Long.compare(b.t, a.t));
        List<Group> out = new ArrayList<>();
        for (Group g : all) {
            boolean rec = g.kind.equals("rec"); // tentou o cartão depois do Pix: na tela vale a tentativa mais nova
            if (!rec && !g.kind.equals("pix") && !g.kind.equals("exp")) continue;
            boolean skip = false;
            for (String w : g.who) if (paid.contains(w + "|" + g.prod) || seen.contains(w + "|" + g.prod)) skip = true;
            if (skip) { if (!g.key.isEmpty() && isPaid(g, paid)) paidKeys.add(g.key); continue; }
            for (String w : g.who) seen.add(w + "|" + g.prod);
            if (!rec) out.add(g);
        }
        return out;
    }

    private static boolean isPaid(Group g, Set<String> paid) {
        for (String w : g.who) if (paid.contains(w + "|" + g.prod)) return true;
        return false;
    }

    static boolean quiet(long now, TimeZone tz) {
        Calendar c = Calendar.getInstance(tz);
        c.setTimeInMillis(now);
        return c.get(Calendar.HOUR_OF_DAY) < QUIET_END;
    }

    static long quietEnd(long now, TimeZone tz) {
        Calendar c = Calendar.getInstance(tz);
        c.setTimeInMillis(now);
        c.set(Calendar.HOUR_OF_DAY, QUIET_END); c.set(Calendar.MINUTE, 0); c.set(Calendar.SECOND, 5); c.set(Calendar.MILLISECOND, 0);
        return c.getTimeInMillis();
    }

    /** Quem avisar agora e quando olhar de novo. cfg: min, quiet, since, called; sent: {pessoa+produto: hora do aviso}. */
    static Plan plan(Iterable<Order> orders, JSONObject cfg, JSONObject sent, long now, TimeZone tz) {
        Plan p = new Plan();
        long wait = Math.max(1, cfg.optInt("min", 10)) * MIN, since = cfg.optLong("since", 0);
        JSONObject called = cfg.optJSONObject("called");
        boolean q = cfg.optBoolean("quiet", true) && quiet(now, tz);
        for (Group g : groups(orders, p.paid)) {
            p.unpaid.add(g.key);
            if (!g.pix || g.t < since || now - g.t > MAX_AGE) continue;
            if (now - sent.optLong(g.key, 0) < MAX_AGE) continue;
            if (called != null && called.optLong(g.key, 0) > g.t) continue;
            long due = g.t + wait;
            if (due > now) { if (p.next == 0 || due < p.next) p.next = due; }
            else if (!q) p.ready.add(g);
        }
        if (q) p.next = quietEnd(now, tz);
        return p;
    }

    /** Tira os registros velhos para o arquivo não crescer. */
    static void prune(JSONObject m, long now, long age) {
        List<String> del = new ArrayList<>();
        for (Iterator<String> it = m.keys(); it.hasNext(); ) { String k = it.next(); if (now - m.optLong(k, 0) > age) del.add(k); }
        for (String k : del) m.remove(k);
    }

    static String ago(long ms) {
        long m = Math.max(1, ms / MIN), h = m / 60, r = m % 60;
        return m < 60 ? "há " + m + " min" : "há " + h + " h" + (r >= 5 && h < 6 ? " e " + r + " min" : "");
    }

    static String money(double v) {
        long c = Math.round(v * 100);
        String i = String.valueOf(c / 100), d = String.valueOf(c % 100);
        return "R$ " + i.replaceAll("(\\d)(?=(\\d{3})+$)", "$1.") + "," + (d.length() < 2 ? "0" + d : d);
    }

    static String first(String n) {
        String f = n == null ? "" : n.trim().split("\\s+")[0];
        return f.isEmpty() ? "" : f.substring(0, 1).toUpperCase(new java.util.Locale("pt", "BR")) + f.substring(1).toLowerCase(new java.util.Locale("pt", "BR"));
    }

    static String line(Group g) {
        String f = first(g.name);
        return (g.prod.isEmpty() ? "Produto sem nome" : g.prod) + " · " + money(g.value) + (f.isEmpty() ? "" : " · " + f);
    }

    static Map<String, Order> map() { return new LinkedHashMap<>(); }
}
