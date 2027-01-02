/* Shark Lab: gasto de anuncios (TikTok, Taboola, Google) e vendas por webhook. Usado no computador e no celular. */
(function (g) {
  function SLX(jf, opt) {
    const FB = (opt && opt.fb) || 'https://graph.facebook.com';
    const num = v => { const n = +v; return isFinite(n) ? n : 0 };
    const day = s => String(s || '').slice(0, 10);
    async function tiktokRows(tt, from, to) {
      const out = [], adv = String(tt.adv || '').replace(/\D/g, '');
      for (let page = 1; page <= 30; page++) {
        const q = new URLSearchParams({ advertiser_id: adv, report_type: 'BASIC', data_level: 'AUCTION_CAMPAIGN', dimensions: JSON.stringify(['campaign_id', 'stat_time_day']), metrics: JSON.stringify(['campaign_name', 'spend', 'impressions', 'clicks']), start_date: from, end_date: to, page_size: '1000', page: String(page) });
        const j = await jf('https://business-api.tiktok.com/open_api/v1.3/report/integrated/get/?' + q, { headers: { 'Access-Token': String(tt.tok || '').trim() } });
        if (j && j.code && j.code !== 0) { const e = new Error(j.message || ('código ' + j.code)); e.status = 401; throw e }
        const d = (j && j.data) || {};
        for (const r of d.list || []) { const m = r.metrics || {}, di = r.dimensions || {}; out.push({ date: day(di.stat_time_day), cid: String(di.campaign_id), name: m.campaign_name || ('Campanha ' + di.campaign_id), spend: num(m.spend), imps: num(m.impressions), clicks: num(m.clicks), cur: 'BRL', plat: 'tt' }) }
        const tp = (d.page_info && d.page_info.total_page) || 1; if (page >= tp) break;
      }
      return out;
    }
    async function taboolaRows(tb, from, to) {
      const t = await jf('https://backstage.taboola.com/backstage/oauth/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: String(tb.id || '').trim(), client_secret: String(tb.sec || '').trim(), grant_type: 'client_credentials' }).toString() });
      const acct = encodeURIComponent(String(tb.acct || '').trim());
      const j = await jf('https://backstage.taboola.com/backstage/api/1.0/' + acct + '/reports/campaign-summary/dimensions/campaign_day_breakdown?start_date=' + from + '&end_date=' + to, { headers: { Authorization: 'Bearer ' + t.access_token } });
      return (j.results || []).map(r => ({ date: day(r.date), cid: String(r.campaign), name: r.campaign_name || ('Campanha ' + r.campaign), spend: num(r.spent), imps: num(r.impressions), clicks: num(r.clicks), cur: r.currency || 'BRL', plat: 'tb' }));
    }
    async function googleRows(gg, from, to) {
      const t = await jf('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: String(gg.id || '').trim(), client_secret: String(gg.sec || '').trim(), refresh_token: String(gg.rt || '').trim(), grant_type: 'refresh_token' }).toString() });
      const cid = String(gg.cust || '').replace(/\D/g, ''), ver = String(gg.ver || 'v21').trim() || 'v21', out = [];
      const H = { Authorization: 'Bearer ' + t.access_token, 'developer-token': String(gg.dev || '').trim(), 'content-type': 'application/json' };
      if (gg.login) H['login-customer-id'] = String(gg.login).replace(/\D/g, '');
      let pt = '';
      for (let i = 0; i < 40; i++) {
        const body = { query: "SELECT campaign.id, campaign.name, segments.date, metrics.cost_micros, metrics.impressions, metrics.clicks FROM campaign WHERE segments.date BETWEEN '" + from + "' AND '" + to + "'", pageSize: 10000 }; if (pt) body.pageToken = pt;
        const j = await jf('https://googleads.googleapis.com/' + ver + '/customers/' + cid + '/googleAds:search', { method: 'POST', headers: H, body: JSON.stringify(body) });
        for (const r of j.results || []) { const m = r.metrics || {}; out.push({ date: day(r.segments && r.segments.date), cid: String(r.campaign.id), name: r.campaign.name, spend: num(m.costMicros) / 1e6, imps: num(m.impressions), clicks: num(m.clicks), cur: 'BRL', plat: 'gg' }) }
        pt = j.nextPageToken || ''; if (!pt) break;
      }
      return out;
    }
    async function trkReport(trk, from, to) {
      const u = (/^http:\/\//i.test(String(trk.dom)) ? 'http://' : 'https://') + String(trk.dom).replace(/^https?:\/\//, '').replace(/\/+$/, '') + '/_slt/r.php?t=' + encodeURIComponent(trk.tok) + '&from=' + from + '&to=' + to;
      const j = await jf(u);
      if (!j || !j.ok) throw new Error('O servidor de rastreamento não respondeu. Instale de novo em Configurações.');
      return j;
    }
    /* Meta: conjuntos e anuncios (gasto), lista de campanhas com status/orcamento, e alteracao */
    const act = (a, names) => { if (!Array.isArray(a)) return 0; for (const n of names) for (const x of a) if (x && x.action_type === n) return num(x.value); return 0; };
    async function metaRows(tok, acct, from, to, ver, level) {
      const id = String(acct).replace(/\D/g, ''), L = level == 's' ? 'adset' : level == 'a' ? 'ad' : 'campaign';
      const f = { campaign: 'campaign_id,campaign_name', adset: 'adset_id,adset_name,campaign_id', ad: 'ad_id,ad_name,adset_id,campaign_id' }[L] + ',spend,impressions,clicks,inline_link_clicks,actions,action_values,account_currency';
      const q = new URLSearchParams({ level: L, fields: f, time_range: JSON.stringify({ since: from, until: to }), time_increment: '1', limit: '500', access_token: tok });
      let url = FB + '/' + (ver ? ver + '/' : '') + 'act_' + id + '/insights?' + q, pages = 0; const out = [];
      while (url && pages++ < 100) {
        const j = await jf(url);
        for (const r of j.data || []) out.push({ date: r.date_start, cid: r[L + '_id'], name: r[L + '_name'], spend: num(r.spend), imps: num(r.impressions), clicks: num(r.inline_link_clicks || r.clicks), pur: act(r.actions, ['omni_purchase', 'purchase', 'offsite_conversion.fb_pixel_purchase']), pv: act(r.action_values, ['omni_purchase', 'purchase', 'offsite_conversion.fb_pixel_purchase']), ic: act(r.actions, ['omni_initiated_checkout', 'initiate_checkout', 'offsite_conversion.fb_pixel_initiate_checkout']), lpv: act(r.actions, ['landing_page_view', 'omni_landing_page_view']), cur: r.account_currency || '', plat: 'fb', acc: id, par: r.campaign_id || '' });
        url = (j.paging && j.paging.next) || null;
      }
      return out;
    }
    const issTxt = r => { try { const a = Array.isArray(r.issues_info) ? r.issues_info : []; const t = []; for (const x of a) { const s = String((x && (x.error_summary || x.error_message)) || '').trim(); if (s && !t.includes(s)) t.push(s) } return t.join(' · ').slice(0, 240) } catch (e) { return '' } };
    async function metaList(tok, acct, ver, level) {
      const id = String(acct).replace(/\D/g, ''), E = level == 's' ? 'adsets' : level == 'a' ? 'ads' : 'campaigns';
      const mk = wi => new URLSearchParams({ fields: 'id,name,status,effective_status,created_time' + (level == 'c' ? '' : level == 's' ? ',campaign_id' : ',adset_id,campaign_id') + (level == 'a' ? '' : ',daily_budget,lifetime_budget') + (wi ? ',issues_info' + (level == 'a' ? '' : ',start_time') : ''), limit: '500', access_token: tok });
      const run = async wi => {
        let url = FB + '/' + (ver ? ver + '/' : '') + 'act_' + id + '/' + E + '?' + mk(wi), pages = 0; const out = {};
        while (url && pages++ < 60) {
          const j = await jf(url);
          for (const r of j.data || []) out[r.id] = { ct: r.created_time || '', name: r.name || '', par: (r.adset_id && r.campaign_id ? r.adset_id : (r.campaign_id || r.adset_id)) || '', camp: r.campaign_id || '', st: r.status, eff: r.effective_status, db: r.daily_budget ? num(r.daily_budget) / 100 : 0, lb: r.lifetime_budget ? num(r.lifetime_budget) / 100 : 0, iss: issTxt(r), sd: r.start_time ? (Date.parse(r.start_time) || 0) : 0 };
          url = (j.paging && j.paging.next) || null;
        }
        return out;
      };
      try { return await run(true) } catch (e) { return await run(false) }
    }
    async function metaSet(tok, ver, id, ch) {
      const b = new URLSearchParams({ access_token: tok });
      if (ch.status) b.set('status', ch.status);
      if (ch.daily != null) b.set('daily_budget', String(Math.round(ch.daily * 100)));
      const j = await jf(FB + '/' + (ver ? ver + '/' : '') + encodeURIComponent(id), { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: b.toString() });
      return !!(j && (j.success || j.id));
    }
    async function metaCopy(tok, ver, id, level) {
      const b = new URLSearchParams({ access_token: tok, status_option: 'PAUSED' });
      if (level != 'a') b.set('deep_copy', 'true');
      const j = await jf(FB + '/' + (ver ? ver + '/' : '') + encodeURIComponent(id) + '/copies', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: b.toString() });
      return (j && (j.copied_campaign_id || j.copied_adset_id || j.copied_ad_id || j.id || (j.success && 'ok'))) || '';
    }
    /* Meta: alcance e frequencia do periodo inteiro (nao da pra somar dia a dia) */
    async function metaReach(tok, acct, from, to, ver, level) {
      const id = String(acct).replace(/\D/g, ''), L = level == 's' ? 'adset' : level == 'a' ? 'ad' : 'campaign';
      const q = new URLSearchParams({ level: L, fields: L + '_id,reach,frequency', time_range: JSON.stringify({ since: from, until: to }), limit: '500', access_token: tok });
      let url = FB + '/' + (ver ? ver + '/' : '') + 'act_' + id + '/insights?' + q, pages = 0; const out = {};
      while (url && pages++ < 60) {
        const j = await jf(url);
        for (const r of j.data || []) out[r[L + '_id']] = { reach: num(r.reach), freq: num(r.frequency) };
        url = (j.paging && j.paging.next) || null;
      }
      return out;
    }
    /* Meta: status de itens que nao vieram na lista (arquivados, excluidos) */
    async function metaInfo(tok, ver, ids) {
      const out = {}, list = (ids || []).filter(x => /^\d{5,25}$/.test(String(x))).slice(0, 40);
      const fields = 'id,name,status,effective_status,created_time,campaign_id,adset_id,daily_budget,lifetime_budget';
      let i = 0;
      const get = async id => { try { return await jf(FB + '/' + (ver ? ver + '/' : '') + id + '?' + new URLSearchParams({ fields: fields + ',issues_info', access_token: tok })) } catch (e) { return await jf(FB + '/' + (ver ? ver + '/' : '') + id + '?' + new URLSearchParams({ fields, access_token: tok })) } };
      const run = async () => { while (i < list.length) { const id = list[i++]; try { const r = await get(id); if (r && r.id) out[r.id] = { iss: issTxt(r),  ct: r.created_time || '', name: r.name || '', par: (r.adset_id && r.campaign_id ? r.adset_id : (r.campaign_id || r.adset_id)) || '', camp: r.campaign_id || '', st: r.status, eff: r.effective_status, db: r.daily_budget ? num(r.daily_budget) / 100 : 0, lb: r.lifetime_budget ? num(r.lifetime_budget) / 100 : 0 }; } catch (e) { } } };
      await Promise.all([run(), run(), run(), run()]);
      return out;
    }
    /* quem mudou o orcamento de cada campanha e a que horas (historico da conta). own = saiu deste mesmo app/token */
    async function metaWho(tok, acct, ver, since) {
      const id = String(acct).replace(/\D/g, ''), G = FB + '/' + (ver ? ver + '/' : ''), T = 'access_token=' + encodeURIComponent(tok), out = [];
      const [me, app] = await Promise.all(['me', 'app'].map(k => jf(G + k + '?fields=id&' + T).then(j => String((j && j.id) || '')).catch(() => '')));
      let url = G + 'act_' + id + '/activities?' + new URLSearchParams({ fields: 'actor_id,application_id,event_time,event_type,object_id,extra_data', since: String(Math.floor(since / 1000)), limit: '200', access_token: tok }), pages = 0;
      const val = (x, k) => { x = x && x[k]; if (x && typeof x == 'object') x = x[k]; return num(x) / 100 };
      while (url && pages++ < 5) {
        const j = await jf(url);
        for (const r of j.data || []) { if (!/budget/i.test(r.event_type || '')) continue; let x = {}; try { x = JSON.parse(r.extra_data || '{}') || {} } catch (e) { } const t = Date.parse(r.event_time) || (+r.event_time || 0) * 1000; if (!t || t < since) continue; out.push({ id: String(r.object_id || ''), t, own: !!((app && String(r.application_id || '') == app) || (me && String(r.actor_id || '') == me)), from: val(x, 'old_value'), to: val(x, 'new_value') }) }
        url = (j.paging && j.paging.next) || null;
      }
      return out;
    }
    /* v63.161: com quanto UMA campanha foi criada e quem mudou o orcamento dela depois (historico da conta, so leitura).
       v0 = orcamento do evento "campanha criada" (0 se o Facebook nao mostrar); app = foi criada pelo token do Shark Lab (copia feita pelo app);
       ev = mudancas de orcamento dela, da mais antiga para a mais nova; full = li o historico ate o fim */
    async function metaBorn(tok, acct, ver, cid, since) {
      const id = String(acct).replace(/\D/g, ''), G = FB + '/' + (ver ? ver + '/' : ''), T = 'access_token=' + encodeURIComponent(tok), ev = []; cid = String(cid);
      const [me, app] = await Promise.all(['me', 'app'].map(k => jf(G + k + '?fields=id&' + T).then(j => String((j && j.id) || '')).catch(() => '')));
      let url = G + 'act_' + id + '/activities?' + new URLSearchParams({ fields: 'actor_id,application_id,event_time,event_type,object_id,extra_data', since: String(Math.floor(since / 1000)), limit: '200', access_token: tok }), pages = 0, v0 = 0, mk = false;
      const val = (x, k) => { x = x && x[k]; if (x && typeof x == 'object') x = x[k]; return num(x) / 100 };
      while (url && pages++ < 15) {
        const j = await jf(url);
        for (const r of j.data || []) {
          if (String(r.object_id || '') != cid) continue; const et = String(r.event_type || '');
          let x = {}; try { x = JSON.parse(r.extra_data || '{}') || {} } catch (e) { }
          const t = Date.parse(r.event_time) || (+r.event_time || 0) * 1000, own = !!((app && String(r.application_id || '') == app) || (me && String(r.actor_id || '') == me));
          if (/^create_campaign/i.test(et)) { const q = val(x, 'new_value'); if (q > 0) v0 = q; mk = own; continue }
          if (!/budget/i.test(et) || !t) continue;
          ev.push({ id: cid, t, own, from: val(x, 'old_value'), to: val(x, 'new_value') });
        }
        url = (j.paging && j.paging.next) || null;
      }
      ev.sort((a, b) => a.t - b.t);
      return { ok: true, full: !url, v0, app: mk, ev };
    }
    /* anuncios ativos e o campo "Parametros de URL" (url_tags) de cada um, para conferir a UTM */
    async function metaUtm(tok, acct, ver) {
      const id = String(acct).replace(/\D/g, ''), out = {};
      const q = new URLSearchParams({ fields: 'id,name,campaign_id,creative{url_tags,object_story_spec,asset_feed_spec}', effective_status: JSON.stringify(['ACTIVE']), limit: '200', access_token: tok });
      let url = FB + '/' + (ver ? ver + '/' : '') + 'act_' + id + '/ads?' + q, pages = 0;
      while (url && pages++ < 60) {
        const j = await jf(url);
        for (const r of j.data || []) { const cr = r.creative || {}, os = cr.object_story_spec || {}, links = []; try { const ld = os.link_data || {}; if (ld.link) links.push(ld.link); if (ld.call_to_action && ld.call_to_action.value && ld.call_to_action.value.link) links.push(ld.call_to_action.value.link); const vd = os.video_data || {}; if (vd.call_to_action && vd.call_to_action.value && vd.call_to_action.value.link) links.push(vd.call_to_action.value.link); for (const x of ((cr.asset_feed_spec || {}).link_urls || [])) if (x && x.website_url) links.push(x.website_url) } catch (e) { }
          const lq = links.map(l => { const i = String(l).indexOf('?'); return i < 0 ? '' : String(l).slice(i + 1).split('#')[0] }).filter(Boolean).join('&');
          let tx = ''; try { const ld = os.link_data || {}, vd = os.video_data || {}, af = cr.asset_feed_spec || {}; tx = [vd.title, vd.message, vd.link_description, ld.name, ld.message, ld.description].concat((af.titles || []).map(x => x && x.text), (af.bodies || []).map(x => x && x.text)).filter(Boolean).join(' ').replace(/\s+/g, ' ').slice(0, 400) } catch (e) { }
          out[r.id] = { c: r.campaign_id || '', n: r.name || '', u: [cr.url_tags || '', lq].filter(Boolean).join('&'), l: [...new Set(links.map(String).filter(x => /^https?:\/\//i.test(x)))].slice(0, 6), b: tx } }
        url = (j.paging && j.paging.next) || null;
      }
      return out;
    }
    /* Vendas da Cakto: principal + order bump + upsell + downsell sao pedidos separados.
       Une as fontes sem repetir e faz os extras (que muitas vezes chegam sem UTM) valerem para a campanha do pedido principal. */
    const hasU = o => !!(o.camp || o.src || o.med || o.cont);
    const tm = o => Date.parse(o.created || o.paid) || 0;
    function ordersInherit(list) {
      const byRef = new Map(), byId = new Map(), byEm = new Map();
      for (const o of list) {
        if (o.ref) byRef.set(String(o.ref), o);
        if (o.id != null) byId.set(String(o.id), o);
        const k = o.em || o.ph; if (k) { if (!byEm.has(k)) byEm.set(k, []); byEm.get(k).push(o) }
      }
      const extra = list.filter(o => o.offer && o.offer != 'main' && !hasU(o)).sort((a, b) => tm(a) - tm(b));
      for (const o of extra) {
        let p = o.parent ? (byRef.get(String(o.parent)) || byId.get(String(o.parent))) : null;
        if (p && p !== o && !hasU(p)) p = null;
        if (!p) {
          const k = o.em || o.ph, t0 = tm(o); let bt = -1;
          if (k) for (const q of byEm.get(k) || []) { if (q === o || !hasU(q)) continue; const t = tm(q); if (t <= t0 + 120000 && t0 - t <= 12 * 3600000 && t > bt) { p = q; bt = t } }
        }
        if (p && p !== o && hasU(p)) { o.camp = p.camp; o.src = p.src; o.med = p.med; o.cont = p.cont; if (!o.sck) o.sck = p.sck }
      }
      return list;
    }
    function ordersMerge(api, trk, sk) {
      const out = Array.isArray(api) ? api.slice() : [], have = Array.isArray(api), ids = new Set(), refs = new Set();
      for (const o of out) { if (o.id != null) ids.add(String(o.id)); if (o.ref) refs.add(String(o.ref)) }
      for (const o of trk || []) {
        if (have && o.plat == 'cakto') {
          /* a API da Cakto ja lista os pedidos; do rastreamento entram so os extras (bump/upsell/downsell) que ela nao trouxe */
          const id = String(o.id).replace(/^cakto:/, '');
          if (ids.has(id) || (o.ref && refs.has(String(o.ref))) || !o.offer || o.offer == 'main') continue;
        }
        out.push(o);
      }
      /* venda sem UTM mas com o codigo do visitante (sck): descobre a campanha pela visita */
      if (sk) for (const o of out) { if (!hasU(o) && o.sck && sk[o.sck]) { const v = sk[o.sck]; o.camp = v[0]; o.src = v[1]; o.med = v[2]; o.cont = v[3] } }
      return ordersInherit(out);
    }
    /* ---------- v63.154: Raio-x dos Criativos. Numeros de cada anuncio no periodo (com os de video), o criativo (texto, miniatura, pagina) e o video.
       SO LEITURA. Se a Meta recusar a curva segundo a segundo, busca de novo sem ela (as marcas de 25/50/75/95/100% sempre vem). ---------- */
    async function metaCrea(tok, acct, from, to, ver) {
      const id = String(acct).replace(/\D/g, ''), G = FB + '/' + (ver ? ver + '/' : ''), auth = e => e && (e.status == 401 || /token|OAuth|session|expired|\b190\b/i.test(e.message || ''));
      const F = 'ad_id,ad_name,adset_id,campaign_id,campaign_name,spend,impressions,reach,frequency,inline_link_clicks,actions,action_values,video_play_actions,video_p25_watched_actions,video_p50_watched_actions,video_p75_watched_actions,video_p95_watched_actions,video_p100_watched_actions,video_thruplay_watched_actions,video_avg_time_watched_actions,account_currency';
      const ins = async curve => { const q = new URLSearchParams({ level: 'ad', fields: F + (curve ? ',video_play_curve_actions' : ''), time_range: JSON.stringify({ since: from, until: to }), limit: '200', access_token: tok }); let url = G + 'act_' + id + '/insights?' + q, pages = 0; const o = []; while (url && pages++ < 30) { const j = await jf(url); o.push(...(j.data || [])); url = (j.paging && j.paging.next) || null } return o };
      let raw, curve = true; try { raw = await ins(true) } catch (e) { if (auth(e)) throw e; curve = false; raw = await ins(false) }
      const one = a => Array.isArray(a) && a[0] ? num((a.find(x => x && x.action_type == 'video_view') || a[0]).value) : 0;
      const rows = raw.map(r => { const c = r.video_play_curve_actions, cv = Array.isArray(c) && c[0] && Array.isArray(c[0].value) ? c[0].value.map(num) : null;
        return { id: String(r.ad_id), name: r.ad_name || '', sid: r.adset_id || '', cid: String(r.campaign_id || ''), cname: r.campaign_name || '', acc: id, cur: r.account_currency || '', spend: num(r.spend), imps: num(r.impressions), reach: num(r.reach), freq: num(r.frequency), clicks: num(r.inline_link_clicks),
          pur: act(r.actions, ['omni_purchase', 'purchase', 'offsite_conversion.fb_pixel_purchase']), pv: act(r.action_values, ['omni_purchase', 'purchase', 'offsite_conversion.fb_pixel_purchase']), ic: act(r.actions, ['omni_initiated_checkout', 'initiate_checkout', 'offsite_conversion.fb_pixel_initiate_checkout']), lpv: act(r.actions, ['landing_page_view', 'omni_landing_page_view']), v3: act(r.actions, ['video_view']),
          plays: one(r.video_play_actions), p25: one(r.video_p25_watched_actions), p50: one(r.video_p50_watched_actions), p75: one(r.video_p75_watched_actions), p95: one(r.video_p95_watched_actions), p100: one(r.video_p100_watched_actions), thru: one(r.video_thruplay_watched_actions), avg: one(r.video_avg_time_watched_actions), curve: cv && cv.length >= 6 && cv[0] > 0 ? cv : null } });
      const many = async (ids, fields, extra) => { const o = {}; for (let i = 0; i < ids.length; i += 40) { const j = await jf(G + '?' + new URLSearchParams(Object.assign({ ids: ids.slice(i, i + 40).join(','), fields, access_token: tok }, extra || {}))); Object.assign(o, j || {}) } return o };
      /* o anuncio e o criativo dele */
      let ads = {}; try { ads = await many(rows.map(r => r.id), 'id,name,status,effective_status,created_time,preview_shareable_link,creative{id,title,body,object_type,video_id,thumbnail_url,image_url,object_story_spec,asset_feed_spec,effective_object_story_id}') } catch (e) { if (auth(e)) throw e }
      const crs = [], vids = [];
      for (const r of rows) { const a = ads[r.id] || {}, cr = a.creative || {}, os = cr.object_story_spec || {}, vd = os.video_data || {}, ld = os.link_data || {}, af = cr.asset_feed_spec || {};
        let link = ''; try { link = (vd.call_to_action && vd.call_to_action.value && vd.call_to_action.value.link) || ld.link || (ld.call_to_action && ld.call_to_action.value && ld.call_to_action.value.link) || ((af.link_urls || [])[0] || {}).website_url || '' } catch (e) { }
        const vid = String(cr.video_id || vd.video_id || ((af.videos || [])[0] || {}).video_id || '');
        r.st = a.status || ''; r.eff = a.effective_status || ''; r.ct = a.created_time || ''; r.prev = a.preview_shareable_link || '';
        r.cr = { id: String(cr.id || ''), title: String(cr.title || vd.title || ld.name || ((af.titles || [])[0] || {}).text || '').slice(0, 300), body: String(cr.body || vd.message || ld.message || ((af.bodies || [])[0] || {}).text || '').slice(0, 1500), type: cr.object_type || (vid ? 'VIDEO' : ''), vid, th: cr.thumbnail_url || vd.image_url || '', img: cr.image_url || ld.picture || '', link: /^https?:\/\//i.test(link) ? link : '', post: /^\d+_\d+$/.test(cr.effective_object_story_id || '') ? cr.effective_object_story_id : '' };
        if (r.cr.id) crs.push(r.cr.id); if (vid) vids.push(vid) }
      /* miniatura maior (a que vem junto e minuscula) */
      try { const T = await many([...new Set(crs)], 'thumbnail_url', { thumbnail_width: '360', thumbnail_height: '640' }); for (const r of rows) { const t = r.cr && T[r.cr.id]; if (t && t.thumbnail_url) r.cr.th = t.thumbnail_url } } catch (e) { }
      /* o video: tamanho, capa e, quando a Meta libera, o arquivo para tocar dentro do Shark Lab */
      const uv = [...new Set(vids)]; let V = {};
      if (uv.length) { try { V = await many(uv, 'id,length,picture,source,permalink_url') } catch (e) { try { V = await many(uv, 'id,length,picture,permalink_url') } catch (e2) { V = {} } } }
      /* o arquivo nao veio pelo video? tenta pela biblioteca de videos da conta (outro caminho oficial que as vezes libera) */
      if (uv.some(v => !(V[v] && V[v].source))) { try { const need = new Set(uv.filter(v => !(V[v] && V[v].source))); let url = G + 'act_' + id + '/advideos?' + new URLSearchParams({ fields: 'id,source,length,picture,permalink_url', limit: '100', access_token: tok }), pages = 0; while (url && need.size && pages++ < 6) { const j = await jf(url); for (const x of j.data || []) if (need.has(String(x.id))) { V[x.id] = Object.assign({}, V[x.id], x, { length: x.length || (V[x.id] || {}).length }); if (x.source) need.delete(String(x.id)) } url = (j.paging && j.paging.next) || null } } catch (e) { } }
      /* ainda sem o arquivo? o video costuma ser da Pagina: com o token da propria Pagina a Meta libera (so leitura) */
      if (uv.some(v => !(V[v] && V[v].source))) { try { const need = uv.filter(v => !(V[v] && V[v].source)), pg = await jf(G + 'me/accounts?' + new URLSearchParams({ fields: 'id,access_token', limit: '25', access_token: tok })); for (const p of (pg.data || []).slice(0, 8)) { const left = need.filter(v => !(V[v] && V[v].source)); if (!left.length) break; if (!p.access_token) continue; try { for (let i = 0; i < left.length; i += 40) { const j = await jf(G + '?' + new URLSearchParams({ ids: left.slice(i, i + 40).join(','), fields: 'id,source,length,picture', access_token: p.access_token })); for (const k in j || {}) if (j[k] && j[k].source) V[k] = Object.assign({}, V[k], { source: j[k].source, length: (V[k] || {}).length || j[k].length, picture: (V[k] || {}).picture || j[k].picture }) } } catch (e) { } } } catch (e) { } }
      const okSrc = u => /^https:\/\//i.test(u || '') || (/^http:\/\/127\.0\.0\.1[:/]/.test(FB) && String(u || '').startsWith(FB));   /* a segunda parte so vale nos testes */
      for (const r of rows) { const v = r.cr && r.cr.vid && V[r.cr.vid]; r.vd = v ? { len: num(v.length), pic: v.picture || '', src: okSrc(v.source) ? v.source : '', perm: v.permalink_url || '' } : null }
      return { rows, curve };
    }
    /* contas de anuncio que este token enxerga (para escolher quais entram no Raio-x) */
    async function metaAccts(tok, ver) {
      const out = []; let url = FB + '/' + (ver ? ver + '/' : '') + 'me/adaccounts?' + new URLSearchParams({ fields: 'account_id,name,account_status,currency', limit: '200', access_token: tok }), pages = 0;
      while (url && pages++ < 10) { const j = await jf(url); for (const a of j.data || []) out.push({ id: String(a.account_id || '').replace(/\D/g, ''), name: a.name || '', on: a.account_status == 1, cur: a.currency || '' }); url = (j.paging && j.paging.next) || null }
      return out;
    }
    /* previa do anuncio (a propria Meta monta): usada para ver o video quando o arquivo nao e liberado */
    async function metaPrev(tok, ver, adId, all) {
      if (!/^\d{5,25}$/.test(String(adId))) return all ? [] : '';
      const okU = u => /^https:\/\/([a-z0-9-]+\.)*facebook\.com\//i.test(u) || (/^http:\/\/127\.0\.0\.1[:/]/.test(FB) && String(u).startsWith(FB));   /* a segunda parte so vale nos testes */
      const one = async f => { try { const j = await jf(FB + '/' + (ver ? ver + '/' : '') + adId + '/previews?' + new URLSearchParams({ ad_format: f, access_token: tok })); const b = String(((j.data || [])[0] || {}).body || ''), m = /src="([^"]+)"/.exec(b); if (!m) return null; const u = m[1].replace(/&amp;/g, '&'); if (!okU(u)) return null; const w = /width="?(\d+)/.exec(b), h = /height="?(\d+)/.exec(b); return { f, url: u, w: w ? +w[1] : 0, h: h ? +h[1] : 0 } } catch (e) { return null } };
      const L = (await Promise.all(['MOBILE_FEED_STANDARD', 'INSTAGRAM_REELS', 'FACEBOOK_REELS_MOBILE'].map(one))).filter(Boolean);
      return all ? L : ((L.find(x => x.f == 'INSTAGRAM_REELS') || L[0] || {}).url || '');
    }
    return { tiktokRows, metaWho, metaBorn, metaUtm, taboolaRows, googleRows, trkReport, metaRows, metaList, metaSet, metaCopy, metaReach, metaInfo, metaCrea, metaAccts, metaPrev, ordersMerge };
  }
  /* v63.136: UMA regra so para ler os pedidos da Cakto, igual no computador, no celular e no Apex (antes o celular tinha uma copia antiga e mostrava lucro, reembolso, pendentes e ticket diferentes) */
  const CK_PAIDLIKE = new Set(['paid', 'refund_requested', 'prechargeback', 'in_protest', 'med']);
  /* faturamento = o que a Cakto paga ao produtor (liquido: comissao). Pix nao pago nao entra; reembolso pedido sai */
  const ckGross = o => { const b = +o.baseAmount || 0; const a = b > 0 ? Math.max(0, b - (+o.discount || 0)) : (o.amount == null || o.amount === '' ? NaN : +o.amount); return a > 0 ? Math.round(a * 100) / 100 : 0 };
  const ckFees = o => { const cm = Array.isArray(o.commissions) ? o.commissions.filter(c => c && String(c.type || 'producer') == 'producer' && c.commissionValue != null) : []; if (cm.length) { const v = cm.reduce((a, c) => a + (+c.commissionValue || 0), 0); return Math.max(0, Math.round((ckGross(o) - v) * 100) / 100) } return +o.fees || 0 };
  const ckAmt = o => Math.max(0, Math.round((ckGross(o) - ckFees(o)) * 100) / 100);
  /* v63.164: moeda em que o pedido foi pago. A Cakto so entrega as vendas em dolar quando a consulta pede currency=USD (sem isso vem so real) */
  const ckCur = o => String((o && o.currency) || 'BRL').toUpperCase() == 'USD' ? 'USD' : 'BRL';
  /* pedido em dolar vira real pela cotacao r: guarda o valor original (usd, usdFees) e a cotacao usada (fx) */
  const ckFx = (m, r) => { if (m && m.cur == 'USD' && r > 0 && m.fx == null) { m.usd = m.amount; m.usdFees = m.fees; m.fx = r; m.amount = Math.round(m.amount * r * 100) / 100; m.fees = Math.round(m.fees * r * 100) / 100 } return m };
  const ckMap = o => { const s0 = String(o.status || '').toLowerCase(), paidAt = o.paidAt || null, like = CK_PAIDLIKE.has(s0) && (s0 == 'paid' || paidAt); return { id: o.id, ref: o.refId, cur: ckCur(o), st: s0 == 'refund_requested' ? 'refunded' : like ? 'paid' : s0, st0: s0, amount: ckAmt(o), fees: ckFees(o), created: o.createdAt, paid: paidAt, refunded: o.refundedAt || o.refundRequestedAt || (s0 == 'refund_requested' ? paidAt || o.createdAt : null), cb: o.chargedbackAt || null, pm: o.paymentMethod || '', type: o.type || '', offer: String(o.offer_type || '').toLowerCase(), parent: String(o.parent_order || o.parentOrder || (o.parent && (o.parent.refId || o.parent.id)) || ''), prod: (o.product && o.product.name) || '', camp: o.utm_campaign || '', src: o.utm_source || '', med: o.utm_medium || '', cont: o.utm_content || '', sck: o.sck || '', cc: o.countryCode || '', em: String((o.customer && (o.customer.email || o.customer.phone)) || o.customerEmail || o.email || '').toLowerCase().replace(/\s/g, ''), ph: String((o.customer && o.customer.phone) || '').replace(/\D/g, ''), doc: String((o.customer && o.customer.docNumber) || '').replace(/\D/g, '') } };
  /* v63.136: pedidos da Cakto mais rapido: as paginas de cada busca vem ao mesmo tempo (antes uma por uma). Mesmas 4 buscas e mesmo resultado de antes.
     get(url) faz a chamada (com as novas tentativas de cada aparelho); conc = quantas chamadas ao mesmo tempo no total */
  async function ckOrdersWith(get, base, from, conc, opt) {
    const day = s => s ? new Date(s).toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }) : '', add = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) };
    const stop = add(from, -6), seen = new Map(); let run = 0; const q = [], N = Math.max(1, conc || 4);
    const pool = f => new Promise((ok, no) => { const go = () => { run++; f().then(ok, no).finally(() => { run--; const n = q.shift(); if (n) n() }) }; if (run < N) go(); else q.push(go) });
    const B = base + '/public_api/orders/?limit=100&ordering=', ST = '&status=paid,refund_requested,prechargeback,in_protest,MED', XT = '&offer_type=' + encodeURIComponent('orderbump,upsell,downsell'), GS = '&createdAt__gte=' + encodeURIComponent(stop + 'T00:00:00-03:00'), GP = '&paidAt__gte=' + encodeURIComponent(from + 'T00:00:00-03:00');
    const all = async (u, maxPages) => {
      const j = await pool(() => get(u)), out = (j && j.results) || [];
      const nx = j && j.next, cnt = +(j && j.count), per = out.length;
      if (!nx) return out;
      let pu = null; try { pu = new URL(nx, base); if (pu.searchParams.get('page') != '2') pu = null } catch (e) { pu = null }
      if (pu && cnt > 0 && per > 0) { /* paginas conhecidas: busca todas ao mesmo tempo */
        const pages = Math.min(maxPages, Math.ceil(cnt / per)), L = [];
        for (let p = 2; p <= pages; p++) { const x = new URL(pu.href); x.searchParams.set('page', String(p)); const s = x.href; L.push(pool(() => get(s)).then(r => (r && r.results) || [])) }
        for (const r of await Promise.all(L)) out.push(...r); return out;
      }
      let url = nx, pg = 1; while (url && pg++ < maxPages) { const r = await pool(() => get(url)); out.push(...((r && r.results) || [])); url = r && r.next || null } return out;
    };
    const soft = p => p.catch(() => []);
    /* 1: criados na janela (ordem crescente: pedido novo no meio da busca nao empurra os outros de pagina); 2: pagos na janela (pix/boleto tardio); 3 e 4: order bump, upsell e downsell (pedidos separados) */
    /* v63.164: as mesmas 4 buscas, pedindo as vendas em dolar (so quando quem chama passa opt.usd = funcao que devolve a cotacao { r, at, src }). Comeca junto com as de real */
    const UC = '&currency=USD', wantU = !!(opt && typeof opt.usd == 'function');
    const pU = wantU ? Promise.all([all(B + 'createdAt' + GS + UC, 100), soft(all(B + '-paidAt' + ST + GP + UC, 40)), soft(all(B + 'createdAt' + XT + GS + UC, 40)), soft(all(B + '-paidAt' + ST + XT + GP + UC, 40))]).then(L => ({ L: [].concat(...L), err: '' }), e => ({ L: [], err: String((e && e.message) || e) })) : null;
    const [a1, a2, a3, a4] = await Promise.all([all(B + 'createdAt' + GS, 400), soft(all(B + '-paidAt' + ST + GP, 60)), soft(all(B + 'createdAt' + XT + GS, 60)), soft(all(B + '-paidAt' + ST + XT + GP, 60))]);
    const inWin = o => o && o.id != null && (day(o.createdAt) >= stop || (o.paidAt && day(o.paidAt) >= from));
    for (const o of [...a1, ...a2, ...a3, ...a4]) if (inWin(o) && !seen.has(o.id)) seen.set(o.id, ckMap(o));
    if (wantU) {
      const U = await pU, um = new Map();
      /* so vale como dolar o pedido que a propria Cakto marca currency=USD (se um dia o filtro for ignorado e vierem pedidos em real aqui, eles sao deixados de lado: ja estao na busca de real e nunca sao convertidos) */
      for (const o of U.L) if (inWin(o) && ckCur(o) == 'USD' && !um.has(o.id)) um.set(o.id, ckMap(o));
      /* se um dia a busca sem moeda tambem trouxer pedido em dolar, ele e tratado como dolar (nunca somado como se fosse real) */
      for (const [k, m] of seen) if (m.cur == 'USD') { if (!um.has(k)) um.set(k, m); seen.delete(k) }
      let fx = null; if (um.size) { try { fx = await opt.usd() } catch (e) { fx = null } }
      const r = fx && +fx.r > 0 ? +fx.r : 0; let paid = 0;
      for (const m of um.values()) { if (m.st == 'paid') paid++; if (r) seen.set(m.id, ckFx(m, r)) }
      opt.info = { n: um.size, paid, rate: r, at: (fx && fx.at) || 0, src: (fx && fx.src) || '', old: fx && fx.old ? 1 : 0, miss: U.err ? 'cakto' : um.size && !r ? 'fx' : '', err: U.err };
    }
    return [...seen.values()];
  }
  /* v63.146: aba Vendas. Pedido enxuto, com o que serve para falar com a pessoa. So LEITURA: nada aqui muda a Cakto.
     k: pix (gerou e nao pagou), exp (o Pix venceu), rec (cartao recusado), proc, pago, reemb */
  const CKK = { paid: 'pago', prechargeback: 'pago', in_protest: 'pago', med: 'pago', in_settlement: 'pago', partially_paid: 'pago', waiting_payment: 'pix', processing: 'proc', authorized: 'proc', retrying: 'proc', scheduled: 'proc', canceled: 'exp', refused: 'rec', blocked: 'rec', acquirer_error: 'rec', refund_requested: 'reemb', refunded: 'reemb', chargedback: 'reemb' };
  /* link para mandar no WhatsApp: curto, sem os codigos internos da compra (upsellToken, refId), so com a campanha para a venda recuperada contar nela */
  const ckLink = o => { try { const u = new URL(o.checkoutUrl); if (!/^https?:$/.test(u.protocol)) return ''; const id = (String(o.utm_campaign || u.searchParams.get('utm_campaign') || '').match(/\d{10,}/g) || []).pop(), src = o.utm_source || u.searchParams.get('utm_source') || ''; return 'https://' + u.host + u.pathname + (id ? '?utm_source=' + encodeURIComponent(src || 'FB') + '&utm_campaign=' + id : '') } catch (e) { return '' } };
  const ckSale = o => { const s0 = String(o.status || '').toLowerCase(), c = o.customer || {}; return { id: String(o.id), k: CKK[s0] || 'proc', s0, cr: o.createdAt || null, pd: o.paidAt || null, rq: o.refundRequestedAt || null, rf: o.refundedAt || null, cb: o.chargedbackAt || null, why: String((/^refund/.test(s0) ? o.refund_reason : o.reason) || '').slice(0, 300), v: ckGross(o), prod: (o.product && o.product.name) || '', off: String(o.offer_type || 'main').toLowerCase() || 'main', pm: String(o.paymentMethod || ''), nm: String(c.name || '').trim(), em: String(c.email || '').trim(), ph: String(c.phone || '').replace(/\D/g, ''), doc: String(c.docNumber || '').replace(/\D/g, ''), url: ckLink(o) } };
  /* quick: so as novidades (poucas chamadas, para repetir a cada 30 s). Sem quick: tudo desde "from", mais os reembolsos dos ultimos 45 dias */
  async function ckSales(get, base, o) {
    const B = base + '/public_api/orders/?ordering=', PD = '&status=paid,prechargeback,in_protest,MED', RF = '&status=refund_requested,refunded,chargedback', D = (k, d) => '&' + k + '__gte=' + encodeURIComponent(d + 'T00:00:00-03:00');
    const page = async u => { const j = await get(u); if (!j || !Array.isArray(j.results)) throw new Error('a Cakto respondeu sem a lista de pedidos'); return j };
    const all = async u => { const j = await page(u), out = j.results.slice(); if (!j.next || !out.length) return out; const n = Math.min(60, Math.ceil((+j.count || 0) / out.length)); for (let p = 2; p <= n; p += 2) { const r = await Promise.all([p, p + 1].filter(x => x <= n).map(x => page(u + '&page=' + x))); for (const q of r) out.push(...q.results) } return out };
    const L = o.quick ? [page(B + '-createdAt&limit=50').then(j => j.results), page(B + '-paidAt&limit=30' + PD).then(j => j.results)].concat(o.ref ? [page(B + '-createdAt&limit=50' + RF).then(j => j.results)] : [])
      : [all(B + '-createdAt&limit=100' + D('createdAt', o.from)), all(B + '-paidAt&limit=100' + PD + D('paidAt', o.from)), all(B + '-createdAt&limit=100' + RF + D('createdAt', o.refFrom || o.from))];
    const m = new Map(); for (const a of await Promise.all(L)) for (const x of a) if (x && x.id != null) m.set(String(x.id), ckSale(x));
    return [...m.values()];
  }
  SLX.ckSales = ckSales; SLX.ckSale = ckSale;
  SLX.ckMap = ckMap; SLX.ckCur = ckCur; SLX.ckFx = ckFx; SLX.ckAmt = ckAmt; SLX.ckFees = ckFees; SLX.ckGross = ckGross; SLX.ckOrdersWith = ckOrdersWith;
  if (typeof module != 'undefined' && module.exports) module.exports = SLX; else g.SLX = SLX;
})(typeof window != 'undefined' ? window : globalThis);
