// Phần tính toán thuần: giờ giấc, quãng đường, tiền, kiểm tra link. Không đụng giao diện, không gọi AI.
(function (root) {
  const P = {};
  const pad = n => String(n).padStart(2, '0');
  P.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  // ---- ngày giờ (luôn theo giờ địa phương) ----
  P.dt = s => { const m = /^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : null; };
  P.iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  P.isoTime = d => `${P.iso(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  P.hm = m => `${pad(Math.floor(m / 60) % 24)}:${pad(Math.round(m) % 60)}`;
  P.min = s => { const m = /^(\d{1,2})\s*(?:[:h]\s*(\d\d)?)$/.exec(String(s || '').trim().toLowerCase()); if (!m) return null; const v = +m[1] * 60 + +(m[2] || 0); return v >= 0 && v <= 1440 ? v : null; };
  P.days = trip => {
    const a = P.dt(trip.from), b = P.dt(trip.to), out = [];
    if (!a || !b) return out;
    for (let d = new Date(a.getFullYear(), a.getMonth(), a.getDate()); d <= b && out.length < 31; d.setDate(d.getDate() + 1)) out.push(P.iso(d));
    return out;
  };
  P.nights = trip => Math.max(0, P.days(trip).length - 1);
  // ---- nhiều điểm đến: legs = [{dest, nights}] theo thứ tự đi ----
  P.legs = t => t.legs && t.legs.length ? t.legs : [{ dest: t.dest, nights: P.nights(t) }];
  P.legStart = (t, l) => P.legs(t).slice(0, l).reduce((a, x) => a + (x.nights | 0), 0);
  P.legOf = (t, i) => { const L = P.legs(t); let c = 0; for (let l = 0; l < L.length; l++) { c += L[l].nights | 0; if (i < c) return l; } for (let l = L.length - 1; l > 0; l--) if (L[l].nights) return l; return 0; };
  // Nơi 0 đêm: chỉ ghé chơi trong ngày, tối về ngủ ở nơi khác
  P.sleeps = (t, l) => P.legs(t).length < 2 || !P.nights(t) ? l === 0 : P.legs(t)[l].nights > 0;
  P.visits = t => P.nights(t) ? P.legs(t).filter((_, l) => !P.sleeps(t, l)) : [];
  P.stayLeg = (t, l) => P.sleeps(t, l) ? l : Math.max(0, P.legs(t).findIndex((_, k) => P.sleeps(t, k)));
  // Ngày đó chơi chủ yếu ở đâu
  P.dayDest = (t, plan, i) => { const n = {}; plan.days[i].stops.forEach(s => { const p = t.places[s.p]; if (p && p.cat !== 'stay' && s.st !== 'skip') n[p.leg | 0] = (n[p.leg | 0] || 0) + 1; }); const base = P.legOf(t, i); let best = base; for (const l in n) if (n[l] > (n[best] || 0)) best = +l; return (P.legs(t)[best] || P.legs(t)[base]).dest; };
  // Quãng về chỗ ngủ sau điểm cuối ngày
  P.back = (t, plan, i) => { if (!P.visits(t).length || i >= plan.days.length - 1) return null; const st = t.places[P.stayOf(t, plan, i)], a = plan.days[i].stops.filter(s => s.st !== 'skip'), p = a.length && t.places[a[a.length - 1].p]; if (!st || !p || p === st) return null; return { st, min: P.ride(p, st, t).min, ride: P.ride(p, st, t), dest: P.legs(t)[P.legOf(t, i)].dest }; };
  P.stayOf = (t, plan, i) => (plan.stays && plan.stays[P.legOf(t, i)]) || plan.stay;
  P.split = (total, n) => Array.from({ length: n }, (_, i) => Math.floor(total / n) + (i < total % n ? 1 : 0));
  // Chuyến con của một chặng, để tìm địa điểm riêng cho từng nơi
  P.legTrip = (t, l) => { const L = P.legs(t); if (L.length < 2) return { ...t, dest: L[0].dest }; if (!L[l].nights) return { ...t, legs: null, dest: L[l].dest }; const d = P.days(t), a = P.legStart(t, l), end = l === P.legOf(t, d.length - 1), b = end ? d.length - 1 : a + L[l].nights; return { ...t, legs: null, dest: L[l].dest, from: a ? d[a] + 'T12:00' : t.from, to: end ? t.to : d[b] + 'T10:00' }; };
  P.dist = (a, b) => { const k = P.km(a, b); return k == null ? null : k / 1.35; };
  P.people = t => (t.adults | 0) + (t.kids | 0) + (t.elders | 0);
  const WD = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  P.dayName = iso => { const d = P.dt(iso); return `${WD[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}`; };
  P.shortDay = iso => { const d = P.dt(iso); return `${d.getDate()}/${d.getMonth() + 1}`; };

  // ---- tiền ----
  P.vnd = n => Math.round(n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
  P.short = n => {
    n = Math.round(n || 0); const a = Math.abs(n);
    if (a >= 1e6) return (n / 1e6).toFixed(a >= 1e7 ? 1 : 2).replace(/\.?0+$/, '').replace('.', ',') + ' triệu';
    if (a >= 1000) return Math.round(n / 1000) + 'k';
    return n + 'đ';
  };
  P.range = p => p.lo == null ? '' : p.hi > p.lo ? `${P.short(p.lo)}–${P.short(p.hi)}` : p.lo === 0 ? 'Miễn phí' : P.short(p.lo);
  P.unitText = { nguoi: 'một người', phong: 'một phòng/đêm', nhom: 'cả nhóm' };
  P.wide = p => p.cat !== 'stay' && p.lo != null && p.hi >= 4e5 && p.hi >= Math.max(p.lo, 1) * 5; // khoảng giá quá rộng, không đủ tin để cộng
  P.mid = p => p && p.lo != null && !P.wide(p) ? (p.lo + Math.max(p.lo, p.hi || 0)) / 2 : null;
  // "1,2tr", "350k", "1.250.000" -> số
  P.parseMoney = s => {
    s = String(s == null ? '' : s).toLowerCase().trim().replace(/củ/g, 'tr').replace(/đồng|vnđ|vnd/g, '').trim(); if (!s) return null;
    const rg = /^([^-–]+)[-–]/.exec(s); if (rg) return P.parseMoney(rg[1] + (/[a-zà-ỹ]/.test(rg[1]) ? '' : (/(tr|triệu|k|nghìn|ngàn)\s*$/.exec(s) || [''])[0]));
    let m = /^([\d]+)\s*(?:tr|triệu|trieu|m)\s*(\d{1,3})?$/.exec(s);
    if (m) return +m[1] * 1e6 + (m[2] ? +m[2] * Math.pow(10, 6 - m[2].length) : 0);
    m = /^([\d]+[.,]\d+|\d+)\s*(tr|triệu|trieu|m|k|nghìn|ngàn)\s*$/.exec(s);
    if (m) return Math.round(parseFloat(m[1].replace(',', '.')) * (/^(k|ng)/.test(m[2]) ? 1e3 : 1e6));
    const d = s.replace(/[^\d]/g, ''); return d ? +d : null;
  };
  // Người Việt hay gõ tắt: ngân sách "15" là 15 triệu, bữa ăn "350" là 350 nghìn
  P.typed = (s, unit) => { const v = P.parseMoney(s); return v && v < 1000 && /^\s*\d+\s*$/.test(s) ? v * unit : v; };
  P.placeCost = (p, trip) => { const v = P.mid(p); if (v == null) return null; return p.unit === 'nhom' ? v : p.unit === 'phong' ? v * (trip.rooms || 1) : v * P.people(trip); };
  P.cost = (trip, plan) => {
    const c = { stay: 0, eat: 0, see: 0, move: 0, extra: 0, unknown: [] }, get = id => trip.places[id];
    P.legs(trip).forEach((L, l) => { const st = get((plan.stays || [plan.stay])[l] || (l ? null : plan.stay)), n = P.legs(trip).length > 1 ? L.nights : P.nights(trip);
    if (n && st) { const v = P.mid(st); if (v == null) c.unknown.push(st.name); else c.stay += (st.unit === 'nguoi' ? v * P.people(trip) : st.unit === 'nhom' ? v : v * (trip.rooms || 1)) * n; } });
    for (const d of plan.days) for (const s of d.stops) {
      const p = get(s.p); if (!p || p.cat === 'stay' || s.st === 'skip') continue;
      const v = P.placeCost(p, trip); if (v == null) { if (p.cat === 'eat' && !P.wide(p)) { c.eat += ({ sang: 5e4, trua: 9e4, toi: 14e4 }[s.slot] || 5e4) * P.people(trip); c.guess = (c.guess || 0) + 1; } else c.unknown.push(p.name); continue; } c[p.cat === 'eat' ? 'eat' : 'see'] += v;
    }
    if (trip.move && trip.move.lo != null) c.move = P.mid(trip.move); else c.unknown.push('đi lại');
    c.extra = Math.round((c.stay + c.eat + c.see + c.move) * 0.1);
    c.total = c.stay + c.eat + c.see + c.move + c.extra; return c;
  };

  // ---- quãng đường ----
  P.km = (a, b) => {
    if (!a || !b || a.lat == null || b.lat == null) return null;
    const r = Math.PI / 180, x = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lng - a.lng) * r / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(x)) * 1.35;
  };
  P.travel = (a, b, mode) => {
    if (!a || !b || a === b) return 0;
    const km = P.km(a, b); if (km == null) return 15; if (km < 0.25) return 5;
    const v = km > 30 ? 42 : mode === 'xe-may' ? 26 : 30;
    return Math.min(300, Math.ceil((km / v * 60 + 5) / 5) * 5);
  };

  // Phương tiện nên đi cho từng quãng, theo quãng đường, số người và sức đi bộ
  P.ride = (a, b, t) => {
    if (!a || !b || a === b) return null; const km = P.km(a, b), n = P.people(t), weak = t.kids || t.elders; let min = P.travel(a, b, t.transport); if (km == null) return { min, km, mode: '', icon: 'pin' };
    if (km <= (weak ? .6 : 1.1)) return { min: Math.max(5, Math.ceil(km / 4.2 * 12) * 5), km, mode: 'Đi bộ', icon: 'dibo' };
    if (b.kind === 'island' && km > 6 || a.kind === 'island' && km > 6 && b.kind !== 'island') return { min: Math.max(min, 45), km, mode: 'Tàu hoặc cano', icon: 'tauthuy' };
    const own = { oto: ['Ô tô nhà', 'oto'], 'xe-may': ['Xe máy', 'xemay'], 'thue-xe': [n > 2 ? 'Ô tô thuê' : 'Xe máy thuê', n > 2 ? 'oto' : 'xemay'] }[t.transport]; if (own) return { min, km, mode: own[0], icon: own[1] };
    const seat = n <= 4 ? 4 : n <= 7 ? 7 : 16; if (km > 25) return { min, km, mode: `Xe riêng ${seat} chỗ`, icon: 'oto' };
    return n <= 2 && !weak && km <= 12 ? { min, km, mode: 'Xe máy công nghệ', icon: 'xemay' } : { min, km, mode: seat > 7 ? 'Xe 16 chỗ' : `Taxi ${seat} chỗ`, icon: 'taxi' };
  };
  P.dayRide = (rows, t) => { const m = rows.filter(r => r.ride && r.ride.mode !== 'Đi bộ' && r.ride.km), km = Math.round(m.reduce((a, r) => a + r.ride.km, 0)), n = P.people(t); if (['oto', 'xe-may', 'thue-xe'].includes(t.transport)) return km ? `Cả ngày đi khoảng ${km} km.` : ''; if (km >= 45) return `Cả ngày khoảng ${km} km. Thuê xe riêng có tài xế theo ngày thường tiện hơn gọi từng chuyến.`; if (m.length >= 4 && n <= 2) return `Cả ngày ${m.length} chặng xe. Thuê xe máy theo ngày sẽ chủ động hơn.`; return km ? `Cả ngày khoảng ${km} km, gọi xe từng chặng là đủ.` : ''; };

  // ---- điều nhóm nhất định muốn có ----
  const COMMON = new Set('xem show di choi an uong ghe tham quan muon thich nen can chuong trinh khu du lich cong vien bai bien chua den quan nha hang ca phe cho dem pho co buoi toi sang chieu ngay cho nguoi nhom chup anh dac san dia phuong va o tai mot cac nhung co duoc trai nghiem'.split(' '));
  P.isWish = (text, name, dests) => {
    const a = P.key(text).split(' ').filter(Boolean), b = ' ' + P.key(name) + ' ', d = new Set((dests || []).flatMap(x => P.key(x).split(' ')));
    for (let n = Math.min(6, a.length); n >= 2; n--) for (let i = 0; i + n <= a.length; i++) { const w = a.slice(i, i + n); if (w.filter(x => !COMMON.has(x) && !d.has(x)).length >= 2 && b.includes(' ' + w.join(' ') + ' ')) return true; }
    return false;
  };
  P.markMust = trip => { const txt = [trip.must, trip.likes, trip.note].filter(Boolean).join(' . '), neg = /(khong|tranh|so|di ung|ghet)/; if (!txt.trim()) return; const parts = txt.split(/[.,;\n]+|\bvà\b/).filter(x => !neg.test(P.key(x).split(' ').slice(0, 3).join(' '))); Object.values(trip.places).forEach(p => { if (p.cat !== 'stay' && !p.must && parts.some(x => P.isWish(x, p.name, P.legs(trip).map(l => l.dest)))) p.must = true; }); };
  P.missing = (trip, plan) => { const u = new Set(plan.days.flatMap(d => d.stops.map(s => s.p))), k = new Set([...u].map(id => trip.places[id]).filter(p => p && p.must).map(p => P.key(p.name))); return Object.values(trip.places).filter(p => p.must && !u.has(p.id) && !k.has(P.key(p.name))); };

  // ---- xếp giờ một ngày ----
  const MEAL = { sang: 6 * 60 + 45, trua: 11 * 60, toi: 17 * 60 + 45 };
  P.window = (trip, date, pace) => {
    const days = P.days(trip), a = P.dt(trip.from), b = P.dt(trip.to), pc = pace || { startHour: 8, endHour: 21 };
    let s = pc.startHour * 60, e = pc.endHour * 60;
    if (date === days[0]) s = Math.max(6 * 60, a.getHours() * 60 + a.getMinutes());
    if (date === days[0] && s >= e) e = Math.min(1435, s + 150);
    if (date === days[days.length - 1]) e = Math.min(e < 1380 ? Math.max(e, b.getHours() * 60 + b.getMinutes() - 30) : e, b.getHours() * 60 + b.getMinutes() - 30);
    return { s, e };
  };
  const LATE = { sang: 630, trua: 825, toi: 1260 }, WHEN = { sang: 0, chieu: 810, 'hoang-hon': 960, toi: 1110 };
  P.LATE = LATE;
  const hours = p => { const op = P.min(p.open), cl = P.min(p.close); return { op, cl: cl == null ? null : op != null && cl <= op ? cl + 1440 : cl }; };
  P.schedule = (trip, plan, i, pace) => {
    const day = plan.days[i]; if (!day) return [];
    const w = P.window(trip, day.date, pace), stay = i ? trip.places[P.stayOf(trip, plan, i - 1)] : null, last = i === plan.days.length - 1, arrive = i === P.legStart(trip, P.legOf(trip, i));
    const night = !last && P.visits(trip).length ? trip.places[P.stayOf(trip, plan, i)] : null;
    let cur = Math.max(w.s, day.now || 0), prev = stay;
    return day.stops.map((s, k) => {
      const p = trip.places[s.p] || {}, o = { s, p, travel: 0, km: null, warn: '', why: '' };
      if (s.st === 'skip') { o.start = o.end = cur; return o; }
      o.ride = P.ride(prev, p, trip); o.travel = o.ride ? o.ride.min : 0; o.km = o.ride ? o.ride.km : null;
      if (s.st === 'done' && s.at != null) { o.start = s.at; o.travel = k ? o.travel : 0; }
      else {
        const { op, cl } = hours(p); let t = cur + o.travel;
        if (k === 0 && s.slot === 'sang' && i > 0 && day.now == null) t = Math.max(MEAL.sang, Math.min(t, w.s - 30));
        const free = t;
        if (MEAL[s.slot] != null) t = Math.max(t, MEAL[s.slot]);
        if (WHEN[s.when]) t = Math.max(t, WHEN[s.when]);
        if (p.cat === 'stay' && arrive) t = Math.max(t, 840);
        if (op != null && t < op) t = op;
        o.start = Math.ceil(t / 5) * 5; o.wait = o.start - free >= 45 ? o.start - free : 0;
        if (cl != null && o.start + Math.min(s.dur || 60, 30) > cl) { o.warn = `Đóng cửa lúc ${p.close}, có thể bạn không kịp vào`; o.why = 'close'; }
        else if (LATE[s.slot] && o.start > LATE[s.slot]) { o.warn = `Bữa ${{ sang: 'sáng', trua: 'trưa', toi: 'tối' }[s.slot]} hơi muộn`; o.why = 'meal'; }
      }
      o.end = o.start + (s.dur || 60);
      if (!o.warn && o.end > w.e + 15 + (!last && p.cat === 'see' && (p.must || p.kind === 'show') ? 100 : 0) - (night && p !== night ? Math.max(0, (P.ride(p, night, trip) || { min: 0 }).min - 15) : 0) && s.st !== 'done') { o.warn = last ? 'Sát giờ rời đi, có thể bạn không kịp' : 'Lịch ngày này kết thúc hơi muộn'; o.why = 'end'; }
      cur = s.st === 'done' ? Math.max(o.end, day.now || 0) : o.end;
      const nx = day.stops[k + 1];
      if (s.slot === 'trua' && o.end <= 870 && nx && nx.st !== 'done' && pace && i > 0 && !last) { o.rest = Math.max(0, pace.restMin - 30); cur += o.rest; }
      prev = p; return o;
    });
  };
  // Bỏ bớt điểm cho vừa ngày. Bữa nào không thể kịp thì đổi quán hoặc bỏ chính bữa đó, không cắt lây sang điểm chơi.
  // Điểm người dùng tự chọn được giữ tới cuối.
  P.fit = (trip, plan, i, pace) => {
    const day = plan.days[i], out = [], tried = new Set(); let guard = 0;
    while (guard++ < 30) {
      const rows = P.schedule(trip, plan, i, pace), bad = rows.findIndex(r => r.warn && r.s.st !== 'done');
      if (bad < 0) break;
      const w = P.window(trip, day.date, pace), from = Math.max(w.s, day.now || 0), x = rows[bad], s = x.s, floor = Math.max(from, MEAL[s.slot] || 0, WHEN[s.when] || 0);
      const { op, cl } = hours(x.p), at = Math.max(floor, op || 0), cut = k => out.push(day.stops.splice(k, 1)[0]);
      if (x.p.cat === 'stay') { if (bad === 0 || !rows.slice(0, bad).some(r => r.p.cat === 'see' && r.s.st === 'todo')) break; }
      else if (x.why === 'close' && cl != null && at + 30 > cl || x.why === 'meal' && op != null && op > LATE[s.slot]) {
        const used = new Set(day.stops.map(y => y.p)), sub = x.p.cat === 'eat' && Object.values(trip.places).find(p => { const h = hours(p); return p.cat === 'eat' && p.kind !== 'cafe' && !used.has(p.id) && !tried.has(p.id) && (h.op == null || h.op <= floor) && (h.cl == null || h.cl >= floor + 60); });
        if (sub) { tried.add(sub.id); s.p = sub.id; s.note = ''; } else cut(bad); continue;
      }
      else if (s.slot && (at + 40 > w.e || from > LATE[s.slot])) { cut(bad); continue; }
      else if (s.slot && x.why === 'end' && at + s.dur > w.e + 15) { s.dur = Math.max(40, w.e + 15 - at); continue; }
      else if (x.why === 'close' && x.p.cat === 'see' && !x.p.must && ['ai', 'lib'].includes(x.p.by)) { cut(bad); continue; }
      // Quán cà phê, ăn vặt ngoài bữa chính bỏ trước, rồi mới tới điểm chơi
      const snack = rows.map((r, k) => k).reverse().find(k => k <= bad && rows[k].p.cat === 'eat' && !rows[k].s.slot && !rows[k].p.must && rows[k].s.st === 'todo' && ['ai', 'lib'].includes(rows[k].p.by)); if (snack != null) { cut(snack); continue; }
      const see = rows.map((r, k) => k).filter(k => k <= bad && rows[k].p.cat === 'see' && !rows[k].p.must && rows[k].s.st === 'todo').reverse();
      let k = see.find(k => ['ai', 'sample', 'lib'].includes(rows[k].p.by)); if (k == null) k = see[0];
      if (k == null) k = rows.map((r, k) => k).reverse().find(k => k <= bad && rows[k].p.cat === 'eat' && !rows[k].s.slot && rows[k].s.st === 'todo');
      if (k == null && x.why !== 'meal' && x.p.cat === 'eat') k = bad;
      if (k == null) break;
      cut(k);
    }
    return out;
  };
  // Chèn thêm một điểm vào chỗ hợp lý nhất trong ngày
  P.insert = (trip, plan, i, stop, pace) => {
    const a = plan.days[i].stops, lo = a.reduce((m, s, k) => ['done', 'skip'].includes(s.st) ? k + 1 : m, 0); let best = null;
    for (let k = lo; k <= a.length; k++) { a.splice(k, 0, stop); const r = P.schedule(trip, plan, i, pace), v = r.reduce((n, o) => n + (o.warn ? 1000 : 0) + (o.travel || 0), 0) + (r[r.length - 1].end) / 10; a.splice(k, 1); if (!best || v < best.v) best = { v, k }; }
    a.splice(best.k, 0, stop);
  };
  // Mỗi ngày phải có đủ điểm chơi, và những nơi nhóm nhất định muốn đi phải có mặt
  P.sights = (trip, plan, i, pace) => { const w = P.window(trip, plan.days[i].date, pace), h = (w.e - w.s) / 60, full = (pace.stopsPerDay || 7) <= 5 ? 2 : pace.stopsPerDay >= 9 ? 4 : 3; return h >= 9 ? full : h >= 6 ? Math.max(2, full - 1) : h >= 3.5 ? 1 : 0; };
  P.fill = (trip, plan, pace, only) => {
    const seeN = d => d.stops.filter(s => trip.places[s.p].cat === 'see' && s.st !== 'skip').length, added = [], L = P.legs(trip), R = (root.TOUR_RULES || {}).durations || {};
    const fits = (p, i) => L.length < 2 || (p.leg | 0) === P.legOf(trip, i) || !P.sleeps(trip, p.leg | 0) || i > 0 && i === P.legStart(trip, P.legOf(trip, i)) && (p.leg | 0) === P.legOf(trip, i - 1);
    const bad = i => P.schedule(trip, plan, i, pace).filter(r => r.warn && r.s.st !== 'done').length, night = p => p.kind === 'show' || P.min(p.open) >= 16 * 60 || /(^| )(dem|show)( |$)/.test(P.key(p.name));
    const put = (p, i) => { const d = plan.days[i], keep = d.stops.slice(), n = bad(i), full = p.dur || R[p.kind] || 60; for (const k of [1, .7]) { const s = { id: P.uid(), p: p.id, dur: Math.max(40, Math.round(full * k / 5) * 5), slot: '', when: night(p) ? 'toi' : '', note: '', st: 'todo' }; P.insert(trip, plan, i, s, pace); if (bad(i) <= n) return true; d.stops = keep.slice(); } return false; };
    const days = plan.days.map((_, i) => i).filter(i => only == null || i === only || i > only && only < 0);
    for (const p of P.missing(trip, plan)) {
      const order = days.filter(i => fits(p, i)).sort((a, b) => seeN(plan.days[a]) - seeN(plan.days[b]) || (P.legOf(trip, b) === (p.leg | 0)) - (P.legOf(trip, a) === (p.leg | 0))); let ok = order.some(i => put(p, i));
      if (!ok) for (const i of order) { const d = plan.days[i], keep = d.stops.map(s => ({ ...s })); P.insert(trip, plan, i, { id: P.uid(), p: p.id, dur: p.dur || R[p.kind] || 90, slot: '', when: night(p) ? 'toi' : '', note: '', st: 'todo' }, pace); const out = P.fit(trip, plan, i, pace); if (!bad(i) && d.stops.some(s => s.p === p.id)) { ok = true; plan.spare = [...(plan.spare || []), ...out.map(s => s.p)]; break; } d.stops = keep; }
      if (ok) added.push(p.id);
    }
    for (const i of days) {
      const want = P.sights(trip, plan, i, pace), d = plan.days[i]; let guard = 0;
      while (seeN(d) < want && guard++ < 6) {
        const used = new Set(plan.days.flatMap(x => x.stops.map(s => s.p))), here = d.stops.map(s => trip.places[s.p]), kinds = new Set(here.map(p => p.kind)), near = p => Math.min(60, ...here.filter(q => q.lat != null).map(q => P.km(p, q) ?? 60));
        const c = Object.values(trip.places).filter(p => p.cat === 'see' && !used.has(p.id) && fits(p, i)).map(p => ({ p, v: near(p) + (kinds.has(p.kind) ? 6 : 0) - (['user', 'book'].includes(p.by) ? 15 : 0) })).sort((a, b) => a.v - b.v).slice(0, 10);
        const got = c.find(x => put(x.p, i)); if (got) { added.push(got.p.id); continue; }
        const k = d.stops.findIndex(s => { const p = trip.places[s.p]; return p.cat === 'eat' && !s.slot && !p.must && s.st === 'todo' && ['ai', 'lib'].includes(p.by); }); if (k < 0) break; plan.spare = [...(plan.spare || []), d.stops.splice(k, 1)[0].p];
      }
    }
    const u = new Set(plan.days.flatMap(d => d.stops.map(s => s.p))); plan.spare = [...new Set(plan.spare || [])].filter(id => !u.has(id)); return added;
  };
  P.ensureStay = (trip, plan, pace) => {
    if (!P.nights(trip) || !plan.days[0]) return;
    const starts = P.legs(trip).map((_, l) => P.legStart(trip, l));
    plan.days.forEach((d, i) => { d.stops = d.stops.filter(s => (trip.places[s.p] || {}).cat !== 'stay' || s.st !== 'todo'); });
    starts.forEach((i, l) => {
      const d = plan.days[i], pid = (plan.stays && plan.stays[l]) || (l ? null : plan.stay); if (!d || !pid || P.legs(trip).length > 1 && !P.legs(trip)[l].nights || d.stops.some(s => s.p === pid)) return;
      const rows = P.schedule(trip, plan, i, pace); let k = rows.findIndex(r => r.start >= 13 * 60 + 30); if (k < 0) k = rows.length;
      // Chơi xong ở nơi ghé trong ngày rồi mới về nhận phòng
      const v = P.visits(trip).length ? rows.reduce((m, r, j) => !P.sleeps(trip, r.p.leg | 0) ? j + 1 : m, 0) : 0; if (v > k) k = v;
      d.stops.splice(k, 0, { id: P.uid(), p: pid, dur: 40, st: 'todo', note: k && k === v && rows[k - 1].end >= 1020 ? 'Nhận phòng muộn, nhớ báo trước cho chỗ ở' : rows[0] && rows[0].start < 780 ? 'Đến sớm thì ghé gửi đồ trước' : '' });
    });
  };

  // ---- làm sạch dữ liệu từ AI ----
  P.normUrl = u => { try { const x = new URL(u); if (!/^https?:$/.test(x.protocol)) return ''; return (x.hostname.replace(/^www\./, '') + decodeURI(x.pathname).replace(/\/+$/, '')).toLowerCase() + [...x.searchParams].filter(q => !/^(utm_|fbclid|gclid|srsltid)/.test(q[0])).map(q => '&' + q.join('=')).sort().join(''); } catch (e) { return ''; } };
  P.checkLinks = (links, sources) => {
    const ok = new Map((sources || []).map(s => [P.normUrl(s.url), s]).filter(x => x[0])), out = [];
    for (const l of links || []) { const n = P.normUrl(typeof l === 'string' ? l : l && l.url), s = ok.get(n); if (s && /^https?:\/\//.test(s.url) && !out.some(o => o.url === s.url)) out.push({ title: String((l && l.title) || s.title || '').slice(0, 120), url: s.url }); }
    return out.slice(0, 3);
  };
  P.phone = s => { for (const x of String(s || '').split(/[&/;,]|\s-\s|hoặc/)) { const d = x.replace(/[^\d+]/g, '').replace(/^\+?840?/, '0'); if (/^(0\d{9,10}|1[89]00\d{4,6})$/.test(d)) return d; } return ''; };
  const num = v => { if (v == null || v === '') return null; const n = typeof v === 'number' ? v : P.parseMoney(v); return Number.isFinite(n) && n >= 0 && n < 1e9 ? Math.round(n) : null; };
  // Cắt chữ ở ranh giới từ, không để cụt giữa chừng
  const str = (v, n) => { v = String(v == null ? '' : v).trim(); n = n || 300; return v.length <= n ? v : v.slice(0, n).replace(/\s+\S*$/, '').replace(/[,;:.\s]+$/, ''); };
  // Điểm đánh giá chỉ nhận thang 5, có tên trang và số lượt
  P.rating = r => r && +r.score >= 1 && +r.score <= 10 && +r.count > 0 && r.by ? { score: Math.round(+r.score * 10) / 10, count: Math.round(+r.count), by: str(r.by, 40) } : null;
  P.KINDS = ['sea', 'mountain', 'terrace', 'oldtown', 'city', 'island', 'forest', 'river', 'market', 'cafe', 'temple', 'festival', 'museum', 'park', 'show', 'shopping', 'spa', 'eat', 'stay'];
  P.cleanPlace = (x, cat, sources) => {
    if (!x || !str(x.name)) return null;
    let lo = num(x.lo), hi = num(x.hi); if (lo == null) lo = hi; if (hi == null || hi < lo) hi = lo;
    const lat = +x.lat, lng = +x.lng, okGeo = lat > 7 && lat < 24 && lng > 101 && lng < 118 || (x.abroad && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && (lat || lng));
    const c = ['stay', 'eat', 'see'].includes(cat) ? cat : ['stay', 'eat', 'see'].includes(x.cat) ? x.cat : 'see';
    return { id: P.uid(), cat: c, kind: P.KINDS.includes(x.kind) ? x.kind : c === 'eat' ? 'eat' : c === 'stay' ? 'stay' : 'city', name: str(x.name, 90), area: str(x.area, 90), addr: str(x.addr, 160),
      lat: okGeo ? lat : null, lng: okGeo ? lng : null, lo, hi, unit: ['nguoi', 'phong', 'nhom'].includes(x.unit) ? x.unit : c === 'stay' ? 'phong' : 'nguoi', priceDate: str(x.priceDate, 30),
      open: P.min(x.open) != null ? P.hm(P.min(x.open)) : '', close: P.min(x.close) != null ? P.hm(P.min(x.close)) : '', dur: +x.dur > 0 ? Math.min(480, Math.max(15, +x.dur)) : null,
      why: str(x.why, 260), dish: str(x.dish, 120), caution: str(x.caution, 200), phone: P.phone(x.phone), links: P.checkLinks(x.links, sources), by: x.by || 'ai', leg: x.leg | 0, lib: str(x.lib, 40), rating: P.rating(x.rating) };
  };
  P.key = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();
  P.cleanPlan = (x, trip, pace) => {
    const has = id => trip.places[id], dates = P.days(trip), used = new Set();
    const L = P.legs(trip), want = Array.isArray(x.stays) ? x.stays : [x.stay], stays = L.map((_, l) => { if (L.length > 1 && !P.sleeps(trip, l)) return null; const w = has(want[l]); return w && w.cat === 'stay' && (L.length < 2 || (w.leg | 0) === l) ? want[l] : (Object.values(trip.places).find(p => p.cat === 'stay' && (L.length < 2 || (p.leg | 0) === l)) || {}).id || null; }), stay = stays.find(Boolean) || null;
    const plan = { id: P.uid(), name: str(x.name, 60), pitch: str(x.pitch, 260), good: (x.good || []).map(s => str(s, 90)).slice(0, 3), tradeoff: str(x.tradeoff, 160), stay, stays, spare: [], days: dates.map((date, i) => {
      const d = (x.days || [])[i] || {};
      return { date, title: str(d.title, 70), rain: str(d.rain, 160), stops: (d.stops || []).filter(s => s && has(s.p) && !(has(s.p).cat === 'see' && used.has(s.p)) && (used.add(s.p), true)).map(s => ({ id: P.uid(), p: s.p, dur: Math.min(480, Math.max(15, +s.dur || has(s.p).dur || ((root.TOUR_RULES || {}).durations || {})[has(s.p).kind] || 60)), slot: MEAL[s.slot] != null && has(s.p).cat === 'eat' ? s.slot : '', when: has(s.p).cat === 'see' && WHEN[s.when] != null ? s.when : '', note: str(s.note, 160), st: 'todo' })) };
    }) };
    P.ensureStay(trip, plan, pace);
    plan.days.forEach((d, i) => { plan.spare.push(...P.fit(trip, plan, i, pace).map(s => s.p)); });
    if (!x.partial) P.fill(trip, plan, pace);
    return plan;
  };
  // Lấy JSON từ câu trả lời, kể cả khi bị cắt giữa chừng
  P.json = (text, listKey) => {
    let t = String(text || ''); const f = /```(?:json)?\s*([\s\S]*?)(```|$)/.exec(t); if (f && f[1].includes('{')) t = f[1];
    const a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a >= 0 && b > a) try { return JSON.parse(t.slice(a, b + 1)); } catch (e) { }
    if (!listKey) return null;
    const at = t.indexOf(`"${listKey}"`); if (at < 0) return null;
    const list = []; let depth = 0, st = -1, q = false, esc = false;
    for (let i = t.indexOf('[', at) + 1; i > 0 && i < t.length; i++) {
      const c = t[i]; if (esc) { esc = false; continue; } if (c === '\\') { esc = true; continue; } if (c === '"') { q = !q; continue; } if (q) continue;
      if (c === '{') { if (!depth++) st = i; } else if (c === '}') { if (!--depth && st >= 0) { try { list.push(JSON.parse(t.slice(st, i + 1))); } catch (e) { } st = -1; } } else if (c === ']' && !depth) break;
    }
    return list.length ? { [listKey]: list } : null;
  };
  // Lịch trình mẫu để chia sẻ: chỉ giữ địa điểm, không giữ người, ngày, tiền đã tiêu
  P.template = trip => {
    const plan = trip.plan; return { dest: trip.dest, destKey: P.key(trip.dest), legs: P.legs(trip).map(l => ({ dest: l.dest, nights: l.nights })), dayCount: plan.days.length, title: plan.name || trip.dest, types: trip.types || [], days: plan.days.map(d => ({ title: d.title || '', stops: d.stops.filter(s => s.st !== 'skip').map(s => {
      const p = trip.places[s.p]; return { name: p.name, area: p.area, cat: p.cat, kind: p.kind, lat: p.lat, lng: p.lng, lo: p.lo, hi: p.hi, unit: p.unit, open: p.open, close: p.close, dur: s.dur, slot: s.slot || '', rate: s.rate || 0, links: p.links || [], phone: p.by === 'ai' ? p.phone : '' };
    }) })) };
  };
  root.Plan = P; if (typeof module !== 'undefined') module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
