/* v63.154: Raio-x dos Criativos (motor puro). Curva de retencao, onde desistem, diagnostico, vendas da Cakto e texto para o Claude. */
const path = require('path'), RX = require(path.join(__dirname, '../../../desktop/rx.js'));
let nok = 0, nfail = 0; const ok = (n, c, x) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (c || x === undefined ? '' : ' ' + (typeof x == 'string' ? x : JSON.stringify(x)))); c ? nok++ : nfail++ };
/* numeros reais de um criativo dele (7 dias), sem a curva: so as marcas */
const REAL = { id: '120256903991680054', name: 'Novo anúncio de Vendas', cid: '120256903991670054', cname: 'Robô - Cv 19 (CL)', cur: 'BRL', spend: 328.99, imps: 18097, reach: 11481, freq: 1.576, clicks: 183, lpv: 36, ic: 44, pur: 27, pv: 700, plays: 17258, v3: 5200, p25: 1704, p50: 850, p75: 416, p95: 249, p100: 205, thru: 722, avg: 3, curve: null, vd: { len: 28.37 }, cr: { title: 'Clique em Saiba mais', body: 'Professor de Robótica,\n\njá imaginou?', link: 'https://oferta.portaldaprogramacao.site/robotica/?utm=1' } };
let R = RX.retention(REAL);
ok('sem a curva usa as marcas na posicao certa do video', !R.exact && R.unit == 's' && R.pts[0].v == 1 && R.pts.some(p => p.t == 3) && R.pts.some(p => p.t == 15) && Math.abs(R.pts[R.pts.length - 1].t - 28.4) < .1, R.pts);
ok('a curva nunca sobe', R.pts.every((p, i) => !i || p.v <= R.pts[i - 1].v));
ok('fim do video = quem viu tudo', Math.abs(R.pts[R.pts.length - 1].v - 205 / 17258) < 1e-6);
let D = RX.drops(R);
ok('3 primeiros segundos: quantos saem', D.early && Math.abs(D.early.lost - (1 - 5200 / 17258)) < .002, D.early);
ok('metade ja saiu antes dos 3 s', D.half != null && D.half < 3, D.half);
/* com a curva da Meta: segundo a segundo ate 14 s, depois blocos */
const CV = [100, 62, 45, 38, 33, 30, 28, 20, 18, 17, 16, 15, 14, 13.5, 13, 9, 6, 4, 2, 1, 1, 0];
const WITH = Object.assign({}, REAL, { curve: CV });
R = RX.retention(WITH); D = RX.drops(R);
ok('com a curva e exato, blocos no meio e para no tamanho do video', R.exact && R.pts.length == 19 && R.pts[3].t == 3 && Math.abs(R.pts[3].v - .38) < 1e-9 && R.pts[15].t == 17.5 && R.pts[15].r.join() == '15,20' && R.pts[17].t == 26.7 && R.pts[R.pts.length - 1].t == 28.4, R.pts.map(p => p.t));
ok('maior queda depois do gancho: entre 6 s e 7 s', D.cliff && D.cliff.a == 6 && D.cliff.b == 7 && Math.abs(D.cliff.of - (28 - 20) / 28) < .002, D.cliff);
ok('valor entre dois pontos', Math.abs(RX.at(R.pts, 20) - .075) < 1e-9, RX.at(R.pts, 20));
ok('video curto corta a curva no fim', RX.retention(Object.assign({}, WITH, { vd: { len: 9 } })).pts.every(p => p.t <= 9.5));
ok('sem tamanho do video usa % do video', RX.retention(Object.assign({}, REAL, { vd: null })).unit == '%');
ok('imagem (sem video) nao inventa curva', RX.retention({ imps: 1000, clicks: 20 }).pts.length == 0 && RX.metrics({ imps: 1000, clicks: 20 }).video === false);
/* numeros */
let m = RX.metrics(REAL);
ok('gancho, segurar, cliques', Math.abs(m.hook - 5200 / 18097) < 1e-9 && Math.abs(m.hold - 722 / 5200) < 1e-9 && Math.abs(m.ctr - 183 / 18097) < 1e-9 && Math.abs(m.cpc - 328.99 / 183) < 1e-9);
ok('pixel marcando menos chegadas que checkouts: nao mostra a chegada', m.conn === null && m.connBad === true);
ok('sem Cakto usa as compras do pixel e diz', m.hasCk === false && m.sales == 27);
/* vendas da Cakto pela UTM: principal conta, bump so soma no faturamento */
const rows = [JSON.parse(JSON.stringify(REAL)), { id: '120000000000000099', name: 'ad b', cid: '120000000000000098', cname: 'Info - Cv 7', cur: 'BRL', spend: 40, imps: 3000, clicks: 30, ic: 2, pur: 0, plays: 2800, v3: 500, p25: 100, p50: 50, p75: 20, p95: 10, p100: 8, thru: 40 }];
const O = (id, o) => Object.assign({ id, st: 'paid', amount: 24.9, paid: '2026-12-20T12:00:00-03:00', offer: '', parent: '', prod: 'Robótica', camp: 'Robô - Cv 19 (CL)|120256903991670054', cont: 'Novo anúncio de Vendas|120256903991680054' }, o);
RX.joinSales(rows, [O(1), O(2), O(2), O(3, { offer: 'orderbump', amount: 12.9, prod: 'Bônus' }), O(4, { cont: '', camp: 'x|120256903991670054' }), O(5, { st: 'refunded' }), O(6, { paid: '2026-12-01T12:00:00-03:00' }), O(7, { cont: 'nada', camp: 'nada' })], '2026-12-14', '2026-12-20', s => String(s).slice(0, 10));
ok('vendas: 3 principais (uma so pela campanha), bump soma no faturamento, repetida e fora do periodo nao', rows[0].sales == 3 && Math.abs(rows[0].rev - (24.9 * 3 + 12.9)) < .01 && rows[1].sales == 0, [rows[0].sales, rows[0].rev]);
ok('produto pela venda e nome do criativo = campanha', rows[0].prodSale == 'Robótica' && RX.nameOf(rows[0]) == 'Robô - Cv 19 (CL)' && RX.nameOf({ name: 'Gancho B', cname: 'Camp X' }) == 'Camp X · Gancho B');
/* diagnostico */
const mk = (id, o) => Object.assign({ id, name: 'ad', cid: 'c' + id, cname: 'Cv ' + id, cur: 'BRL', spend: 60, imps: 5000, clicks: 60, ic: 15, sales: 4, rev: 110, pur: 4, plays: 4800, v3: 1500, thru: 400, p25: 500, p50: 250, p75: 120, p95: 60, p100: 50, avg: 4, vd: { len: 30 } }, o);
const SET = [mk(1), mk(2), mk(3, { v3: 600, sales: 0, rev: 0, ic: 3, clicks: 25 }), mk(4, { v3: 550, sales: 0, rev: 0, ic: 2, clicks: 22 }), mk(5, { clicks: 14, ic: 3, sales: 0, rev: 0 }), mk(6, { imps: 300, plays: 280, v3: 60, clicks: 3, ic: 0, sales: 0, rev: 0, spend: 4 })];
const B = RX.bench(SET), A = SET.map(r => RX.analyze(r, B, { cpaMax: 15 }));
ok('media dos proprios criativos (mediana) com quem tem dado', B.n == 5 && Math.abs(B.hook - .3) < 1e-9, B);
ok('vencedor: vende dentro do custo', A[0].v == 'win' && A[0].vt == 'Vencedor');
ok('gancho fraco e nao vende', A[2].v == 'bad' && A[2].weak && A[2].weak.k == 'hook' && /Onde mais perde: gancho/.test(A[2].lines[0]), A[2].lines);
ok('para o dedo mas nao clica', A[4].weak && A[4].weak.k == 'ctr' && /não clica|clica \(/.test(A[4].lines[0]), A[4].lines);
ok('poucos dados: nao julga', A[5].v == 'new' && A[5].few && !A[5].weak && /poucos dados/.test(A[5].lines[0]));
/* mesma pagina converte bem com os outros: o problema e o criativo, nao a pagina */
{ const lk = l => ({ cr: { link: 'https://oferta.site/robotica/?x=' + l } }), S2 = [mk(21, lk(1)), mk(22, lk(2)), mk(23, lk(3)), mk(24, lk(4)), mk(25, Object.assign({ clicks: 60, ic: 2, sales: 0, rev: 0 }, lk(5)))], B2 = RX.bench(S2), PG = RX.pages(S2), a = RX.analyze(S2[4], B2, { cpaMax: 15, pages: PG });
  ok('paginas iguais sao agrupadas sem ? e sem /', Object.keys(PG).join() == 'oferta.site/robotica' && PG['oferta.site/robotica'].n == 5, PG);
  ok('poucos checkouts numa pagina que converte com os outros: culpa do criativo, nao da pagina', a.wrong === true && /A página funciona: é este criativo/.test(a.lines[0]) && /outros 4 criativos na mesma página chegam a 25/.test(a.lines[0]), a.lines);
  const b = RX.analyze(S2[4], B2, { cpaMax: 15 }); ok('sem saber das outras paginas, aponta a pagina', b.wrong === false && /Onde mais perde: ida ao checkout/.test(b.lines[0])&&/a página não segura/.test(b.lines[0]), b.lines) }
{ const a = RX.analyze(mk(31, { v3: 500, clicks: 12, ic: 3, sales: 0, rev: 0 }), B, { cpaMax: 15 }); ok('duas etapas fracas: mostra a pior e avisa da outra', a.weak && a.low.length == 1 && /Também abaixo:/.test(a.lines[1]), [a.weak && a.weak.k, a.low, a.lines]) }
ok('poucos criativos: pagina e checkout nao sao comparados com numero inventado', (() => { const a = RX.analyze(mk(9, { clicks: 100, ic: 2 }), RX.bench([mk(9)]), { cpaMax: 15 }); return !a.own && !a.stages.some(s => s.k == 'icr' || s.k == 'buy') })());
const ins = RX.insights(SET, A, B, {});
ok('padroes: o que os que vendem tem de diferente', ins.some(i => i.k == 'pat' && /param para ver 3 segundos/.test(i.t)) && ins.some(i => i.k == 'hook') && ins.length <= 4, ins);
/* texto para o Claude */
const one = RX.analyze(Object.assign({}, WITH, { sales: 14, rev: 420, prod: 'Robótica' }), B, { cpaMax: 15 });
const T = RX.copyText(Object.assign({}, WITH, { sales: 14, rev: 420, prod: 'Robótica' }), one, { period: 'últimos 7 dias', bench: B });
ok('copiar: nome da campanha, produto, retencao segundo a segundo e pedido', /Raio-x do criativo "Robô - Cv 19 \(CL\)" · últimos 7 dias/.test(T) && /Produto: Robótica/.test(T) && /3 s: 38/.test(T) && /15 a 20 s: 9/.test(T) && /fim: 1,2/.test(T) && /14 vendas do produto principal \(Cakto\)/.test(T) && /me diga o que melhorar/.test(T), T);
ok('copiar: maior queda, texto do anuncio e pagina sem UTM', /entre 6 s e 7 s/.test(T) && /Título: Clique em Saiba mais/.test(T) && /Página: https:\/\/oferta\.portaldaprogramacao\.site\/robotica\/$/m.test(T) && !/utm=/.test(T));
ok('copiar: avisa que o pixel conta bump e upsell', /o pixel da Meta marcou 27/.test(T));
ok('copiar sem a curva avisa que sao so as marcas', /só as marcas que a Meta entrega/.test(RX.copyText(REAL, RX.analyze(REAL, B, {}), {})));
const TA = RX.copyAll(SET, A, { period: 'últimos 7 dias', bench: B, insights: ins });
ok('copiar tudo: uma linha por criativo e a pergunta', TA.split('\n').filter(l => /^\d+\. "/.test(l)).length == 6 && /quais criativos devo manter/.test(TA), TA.slice(0, 400));
ok('moeda de fora do Brasil', /US\$|\$/.test(RX.money(12.5, 'USD')) && /€/.test(RX.money(3, 'EUR')));
ok('texto nunca tem "undefined" nem "NaN"', !/undefined|NaN/.test(T + TA + RX.copyText({ id: 1 }, RX.analyze({ id: 1 }, B, {}), {})));
/* v63.156: achar o endereco do video dentro do texto da previa da Meta */
{ const okU = u => /^https:\/\/[a-z0-9.-]*(fbcdn\.net|cdninstagram\.com)\//.test(u), V = (h) => RX.vscan(h, okU).map(x => x.k + ' ' + x.u);
  let v = V('<script>x({"videoData":[{"video_id":"1","sd_src":"https:\\/\\/video.fcgh1-1.fna.fbcdn.net\\/v\\/t42\\/999_n.mp4?_nc_cat=2\\u0026oe=66","hd_src":"https:\\/\\/video.fcgh1-1.fna.fbcdn.net\\/v\\/t42\\/123_n.mp4?_nc_cat=1&amp;oe=65","thumb":"https:\\/\\/scontent.fbcdn.net\\/a.jpg"}]})</script>');
  ok('prévia: acha hd e sd com as barras e o & escapados, hd primeiro, e ignora a imagem', v.length == 2 && v[0] == 'hd_src https://video.fcgh1-1.fna.fbcdn.net/v/t42/123_n.mp4?_nc_cat=1&oe=65' && v[1] == 'sd_src https://video.fcgh1-1.fna.fbcdn.net/v/t42/999_n.mp4?_nc_cat=2&oe=66', v);
  v = V('x({videoData:[{sd_src_no_ratelimit:"https:\\/\\/video.x.fbcdn.net\\/v\\/a_n.mp4?oe=1",hd_src:"https:\\/\\/video.x.fbcdn.net\\/v\\/b_n.mp4?oe=2"}]})');
  ok('prévia: chave sem aspas também vale', v.length == 2 && /^hd_src .*b_n\.mp4\?oe=2$/.test(v[0]), v);
  v = V('<div data-store="{&quot;videoURL&quot;:&quot;https:\\/\\/video.x.fbcdn.net\\/v\\/c_n.mp4?a=1&amp;b=2&quot;}"></div>');
  ok('prévia: endereço dentro de atributo HTML', v.length == 1 && v[0] == 'videoURL https://video.x.fbcdn.net/v/c_n.mp4?a=1&b=2', v);
  v = V('"dash_manifest":"\\u003CMPD>\\u003CBaseURL>https:\\/\\/video.x.fbcdn.net\\/v\\/t39\\/v1.mp4?bytes=1\\u003C\\/BaseURL>","playable_url":"https:\\/\\/video.x.fbcdn.net\\/v\\/t42\\/mux.mp4?a=1\\u0026b=2","browser_native_hd_url":"https:\\/\\/video.x.fbcdn.net\\/v\\/t42\\/hd.mp4?z=1"');
  ok('prévia: o arquivo completo vem antes dos pedaços separados', v.length == 3 && /^browser_native_hd_url /.test(v[0]) && /^playable_url /.test(v[1]) && /^dash .*v1\.mp4/.test(v[2]), v);
  v = V('{\\"hd_src\\":\\"https:\\\\/\\\\/video.x.fbcdn.net\\\\/v\\\\/deep.mp4?q=1\\"} <video src="https://video.x.cdninstagram.com/v/abc.mp4?x=1&amp;y=2"></video> https://evil.example/x.mp4');
  ok('prévia: texto escapado duas vezes, vídeo solto na página e endereço de fora recusado', v.length == 2 && v[0] == 'hd_src https://video.x.fbcdn.net/v/deep.mp4?q=1' && v[1] == 'html https://video.x.cdninstagram.com/v/abc.mp4?x=1&y=2', v);
  ok('prévia vazia ou sem vídeo não quebra', RX.vscan('', okU).length == 0 && RX.vscan(null, okU).length == 0 && RX.vscan('<html><body>oi https://scontent.fbcdn.net/a.jpg</body></html>', okU).length == 0);
}
/* v63.157: a fala do video em frases, ligada a retencao */
{ const W = [['Professor', 0, .5], ['de', .5, .6], ['Robótica,', .6, 1.2], ['já', 1.3, 1.45], ['imaginou', 1.45, 2], ['ter', 2, 2.2], ['centenas', 2.2, 2.8], ['de', 2.8, 2.9], ['slides', 2.9, 3.4], ['prontos?', 3.4, 4], ['São', 4.6, 4.8], ['mais', 4.8, 5], ['de', 5, 5.1], ['500', 5.1, 5.7], ['slides', 5.7, 6.2], ['organizados', 6.2, 7], ['por', 7, 7.2], ['tema', 7.2, 7.8], ['.', 7.8, 7.8], ['Clique', 9, 9.4], ['em', 9.4, 9.5], ['Saiba', 9.5, 9.9], ['mais', 9.9, 10.4]].map(x => ({ t: x[0], a: x[1], b: x[2] }));
  const ph = RX.phrases(W), R = { unit: 's', pts: [100, 58, 44, 38, 34, 31, 29, 22, 20, 19, 18].map((v, t) => ({ t, v: v / 100 })) }, T = RX.talk(ph, R, { cliff: { a: 6, b: 7 } });
  ok('fala: fecha a frase no ponto, junta o ponto solto na palavra e a última frase sem ponto também entra', ph.length == 3 && ph[0].t == 'Professor de Robótica, já imaginou ter centenas de slides prontos?' && ph[1].t == 'São mais de 500 slides organizados por tema.' && ph[1].a == 4.6 && ph[2].t == 'Clique em Saiba mais' && ph[2].b == 10.4, ph);
  ok('fala: frase da maior queda marcada, gancho = o que começa antes de 3 s, e quantos assistiam em cada ponta', T.cliff && T.cliff.t == ph[1].t && T.list[0].tag == 'hook' && T.list[1].tag == 'cliff' && T.list[2].tag == '' && T.list[0].v0 == 1 && Math.abs(T.list[0].v1 - .34) < 1e-9 && T.hook == ph[0].t, T.list);
  const T2 = RX.talk(ph, R, { cliff: { a: 8, b: 8.8 } }), T3 = RX.talk(ph, { unit: '%', pts: [] }, {});
  ok('fala: queda num silêncio vale a frase que acabou antes; sem curva não marca nada e não quebra', T2.cliff && T2.cliff.t == ph[1].t && !T3.cliff && T3.list.length == 3 && T3.list.every(p => p.v0 == null));
  const long = RX.phrases(Array.from({ length: 40 }, (_, i) => ({ t: 'palavra' + (i % 10 == 9 ? ',' : ''), a: i * .3, b: i * .3 + .28 })));
  ok('fala: frase comprida sem ponto é quebrada na vírgula (nunca passa de 16 palavras)', long.length >= 3 && long.every(p => p.t.split(' ').length <= 16), long.map(p => p.t.split(' ').length));
  ok('fala: copy para copiar em parágrafos, e lista vazia não quebra', RX.talkText(ph) == ph.map(p => p.t).join(' ') && RX.talkText([]) == '' && RX.phrases(null).length == 0);
}
console.log('\n' + nok + ' ok, ' + nfail + ' falhas'); process.exit(nfail ? 1 : 0);
