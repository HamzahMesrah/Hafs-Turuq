import React, { useState, useMemo, useEffect, useRef } from 'react';
import D from './rawd-data.json';
import './rawd.css';

const { R, FH, SEC, NOTES, TK } = D;

const FAM = { 'الفيل': '#E5564F', 'زرعان': '#2D8CE0', 'الهاشمي': '#1FA55B', 'أبو طاهر': '#C9A400' };
const SS = ['قصر المنفصل', 'فويق القصر', 'توسط المدين', 'توسط المنفصل مع ترك الغنة والتكبير والسكت', 'توسط المنفصل مع السكت أو التكبير أو الغنة', 'فويق التوسط', 'فويق التوسط للمتصل'];
const UL = ['المد المنفصل', 'المد المتصل', 'الغنة', 'سكت عام', 'سكت خاص', 'تكبير عام', 'تكبير خاص'];
const YN = [['', 'الكل'], ['y', 'نعم'], ['n', 'لا'], ['w', 'وجهان']];
const TKO = [['', 'الكل'], ['none', 'بلا تكبير'], ['و', 'أوائل الختم (و)'], ['خ', 'أواخر الختم (خ)'], ['aam', 'عام أو وجهان']];
const IC = {
  menu: 'M4 6h16M4 12h16M4 18h16', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4-4', filter: 'M4 6h16M7 12h10M10 18h4',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', book: 'M4 5.5C4 4.7 4.7 4 5.5 4H12v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5c0-.8-.7-1.5-1.5-1.5H12v16h6.5c.8 0 1.5-.7 1.5-1.5z',
  gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1',
  close: 'M6 6l12 12M18 6 6 18', up: 'm6 15 6-6 6 6', down: 'm6 9 6 6 6-6', copy: 'M9 9h10v11H9zM5 15V4h10', pane: 'M4 5h16v14H4zM15 5v14',
  chev: 'm15 5-7 7 7 7', star: 'M12 4l2.4 5 5.6.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.6-.8z'
};
const Ic = ({ n }) => <svg className="ic" viewBox="0 0 24 24" aria-hidden="true"><path d={IC[n]} /></svg>;

const norm = s => s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[،,]/g, ' ').toLowerCase();
R.forEach(r => { r.h = norm([r.n, r.f, SS[r.s], r.j ? 'زيادات النشر الجزري' : '', r.id, ...r.u, ...r.v].join(' ')); });
const nums = v => v.split(/[،,]/).map(x => x.trim());
const first = v => parseFloat(nums(v)[0]) || 0;
const split = r => { const i = r.n.indexOf(' من '); return i < 0 ? [r.n, ''] : [r.n.slice(0, i), 'من ' + r.n.slice(i + 4)]; };
const matchYN = (v, m) => !m || (m === 'y' ? v.startsWith('✓') : m === 'n' ? v === '×' : v === 'وجهان');
const takOk = (r, m) => {
  const a = r.u[5], b = r.u[6];
  if (m === 'none') return a === '×' && b === '×';
  if (m === 'و' || m === 'خ') return (a + b).includes(m);
  if (m === 'aam') return a !== '×';
  return true;
};
const NF = { fam: [], sec: '', mun: [], mut: [], gh: '', sa: '', sk: '', tk: '', jz: false, fr: [] };
const countF = f => f.fam.length + (f.sec !== '' ? 1 : 0) + f.mun.length + f.mut.length + [f.gh, f.sa, f.sk, f.tk].filter(Boolean).length + (f.jz ? 1 : 0) + f.fr.filter(c => c.v !== '').length;
function applyFilters(q, f) {
  const qs = norm(q).split(/\s+/).filter(Boolean);
  return R.filter(r =>
    (!qs.length || qs.every(t => r.h.includes(t))) &&
    (!f.fam.length || f.fam.includes(r.f)) &&
    (f.sec === '' || r.s === +f.sec) &&
    (!f.mun.length || nums(r.u[0]).some(x => f.mun.includes(x))) &&
    (!f.mut.length || nums(r.u[1]).some(x => f.mut.includes(x))) &&
    matchYN(r.u[2], f.gh) && matchYN(r.u[3], f.sa) && matchYN(r.u[4], f.sk) && takOk(r, f.tk) &&
    (!f.jz || r.j === 1) && f.fr.every(c => c.v === '' || r.v[c.k] === c.v));
}
const COLS = [
  { id: 'id', t: 'م', get: r => r.id, cls: 'c1' },
  { id: 'n', t: 'الطريق', get: r => r.n, cls: 'c2' },
  { id: 'f', t: 'الراوي', get: r => r.f },
  ...UL.map((t, i) => ({ id: 'u' + i, t, get: r => (i < 2 ? first(r.u[i]) : r.u[i]) })),
  ...FH.map((t, i) => ({ id: 'v' + i, t, get: r => r.v[i], farsh: true }))
];
function sortRows(rows, s) {
  const c = COLS.find(x => x.id === s.k);
  if (!c) return rows;
  return [...rows].sort((a, b) => {
    const p = c.get(a), q = c.get(b);
    const d = typeof p === 'number' ? p - q : String(p).localeCompare(String(q), 'ar');
    return (d || a.o - b.o) * s.dir;
  });
}
const routeText = r => [`طريق ${r.id}: ${r.n}`, `الراوي: ${r.f}`, ...UL.map((l, i) => `${l}: ${r.u[i]}`), ...FH.map((l, i) => `${l}: ${r.v[i]}`)].join('\n');
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; }
  catch (e) {
    try { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; }
    catch (e2) { return false; }
  }
}

function useMobile() {
  const q = '(max-width: 820px)';
  const get = () => typeof matchMedia === 'function' && matchMedia(q).matches;
  const [m, setM] = useState(get);
  useEffect(() => { const mq = matchMedia(q); const h = e => setM(e.matches); mq.addEventListener('change', h); return () => mq.removeEventListener('change', h); }, []);
  return m;
}
function Val({ v }) {
  if (v === '×') return <span className="x">×</span>;
  if (v.startsWith('✓')) return <span className="ok">{v}</span>;
  if (v === 'وجهان') return <span className="wj">وجهان</span>;
  return <span>{v}</span>;
}
function Tags({ r }) {
  const [, , g, a, k, ta, tb] = r.u;
  const t = [];
  const add = (l, v) => { if (v !== '×') t.push([v === 'وجهان' ? 'w' : 'y', v === 'وجهان' ? l + ': وجهان' : l]); };
  add('غنة', g); add('سكت عام', a); add('سكت خاص', k); add('تكبير عام', ta);
  if (tb !== '×') t.push(['y', tb.includes('و') ? 'تكبير أوائل الختم' : 'تكبير أواخر الختم']);
  return <span className="tags">{t.map(([c, l]) => <span key={l} className={'tg ' + c}>{l}</span>)}</span>;
}
function Sel({ label, v, set, opts }) {
  return (
    <label className="fld"><span>{label}</span>
      <select value={v} onChange={e => set(e.target.value)}>{opts.map(([x, t]) => <option key={x} value={x}>{t}</option>)}</select>
    </label>
  );
}
function Toggles({ vals, sel, set }) {
  return (
    <div className="tgl">{vals.map(v => (
      <button key={v} className="tbtn" aria-pressed={sel.includes(v)} onClick={() => set(sel.includes(v) ? sel.filter(x => x !== v) : [...sel, v])}>{v}</button>
    ))}</div>
  );
}
function Switch({ on, set, label }) {
  return (
    <label className="swr"><span>{label}</span>
      <input type="checkbox" role="switch" className="sw" checked={on} onChange={e => set(e.target.checked)} />
    </label>
  );
}

function Flyout({ f, setF, n, close }) {
  const up = p => setF({ ...f, ...p });
  const uniq = a => [...new Set(a)];
  return (
    <>
      <div className="scrim" onClick={close} />
      <div className="fly" role="dialog" aria-label="تصفية">
        <div className="fh2"><b>تصفية الطرق</b><button className="btn sub" onClick={close} aria-label="إغلاق"><Ic n="close" /></button></div>
        <Sel label="نوع الطريق" v={f.sec} set={v => up({ sec: v })} opts={[['', 'كل الأنواع'], ...SS.map((s, i) => [String(i), s])]} />
        <div className="fld"><span>المد المنفصل (حركات)</span><Toggles vals={uniq(R.flatMap(r => nums(r.u[0]))).sort()} sel={f.mun} set={v => up({ mun: v })} /></div>
        <div className="fld"><span>المد المتصل (حركات)</span><Toggles vals={uniq(R.flatMap(r => nums(r.u[1]))).sort()} sel={f.mut} set={v => up({ mut: v })} /></div>
        <div className="two">
          <Sel label="الغنة" v={f.gh} set={v => up({ gh: v })} opts={YN} />
          <Sel label="السكت العام" v={f.sa} set={v => up({ sa: v })} opts={YN} />
          <Sel label="السكت الخاص" v={f.sk} set={v => up({ sk: v })} opts={YN} />
          <Sel label="التكبير" v={f.tk} set={v => up({ tk: v })} opts={TKO} />
        </div>
        <Switch on={f.jz} set={v => up({ jz: v })} label="الطرق الخمسة التي زادها الجزري" />
        <div className="fld"><span>شروط على الفرش</span>
          {f.fr.map((c, i) => (
            <div className="frr" key={i}>
              <select className="q" value={c.k} onChange={e => up({ fr: f.fr.map((x, j) => j === i ? { k: +e.target.value, v: '' } : x) })}>
                {FH.map((h, k) => <option key={k} value={k}>{h}</option>)}
              </select>
              <select className="q" value={c.v} onChange={e => up({ fr: f.fr.map((x, j) => j === i ? { ...x, v: e.target.value } : x) })}>
                <option value="">أي قيمة</option>
                {uniq(R.map(r => r.v[c.k])).map(v => <option key={v} value={v}>{v}</option>)}
              </select>
              <button className="btn sub" aria-label="حذف الشرط" onClick={() => up({ fr: f.fr.filter((x, j) => j !== i) })}><Ic n="close" /></button>
            </div>
          ))}
          <button className="btn" onClick={() => up({ fr: [...f.fr, { k: 0, v: '' }] })}>+ إضافة شرط</button>
        </div>
        <div className="ffoot"><button className="btn" onClick={() => setF(NF)}>إعادة تعيين</button><button className="btn acc" onClick={close}>عرض {n} طريقًا</button></div>
      </div>
    </>
  );
}

function Details({ r, i, total, move, close, copy }) {
  if (!r) return <aside className="pane"><div className="pe">اختر طريقًا من الجدول لعرض تفاصيله</div></aside>;
  const [c, s] = split(r);
  return (
    <aside className="pane" aria-label="تفاصيل الطريق" style={{ '--fc': FAM[r.f] }}>
      <div className="ph">
        <b>طريق {r.id}</b>
        <span className="pn">{i + 1} من {total}</span>
        <button className="btn sub" onClick={() => move(-1)} aria-label="السابق" disabled={i < 1}><Ic n="up" /></button>
        <button className="btn sub" onClick={() => move(1)} aria-label="التالي" disabled={i >= total - 1}><Ic n="down" /></button>
        <button className="btn sub" onClick={copy} aria-label="نسخ" title="نسخ (Ctrl+C)"><Ic n="copy" /></button>
        <button className="btn sub" onClick={close} aria-label="إغلاق اللوحة"><Ic n="close" /></button>
      </div>
      <div className="pb">
        <div className="hero"><span className="fam"><i />طريق {r.f}</span>{r.j ? <span className="tg w">من زيادات النشر</span> : null}</div>
        <h2 className="q">{c}</h2>
        <p className="mu">{s}</p>
        <p className="info">{SEC[r.s]}</p>
        <h3>الأصول</h3>
        <div className="kvs">{UL.map((l, k) => <div className="kv" key={l}><small>{l}</small><b><Val v={r.u[k]} /></b></div>)}</div>
        <h3>الفرش</h3>
        <div className="rows">{FH.map((l, k) => <div className="rw" key={k}><span className="q">{l}</span><b className="q"><Val v={r.v[k]} /></b></div>)}</div>
      </div>
    </aside>
  );
}

function Grid({ rows, sel, setSel, sort, setSort, openPane, showFarsh }) {
  const cols = COLS.filter(c => showFarsh || !c.farsh);
  return (
    <div className="card grid" role="region" aria-label="جدول الطرق">
      <table>
        <thead><tr>{cols.map(c => (
          <th key={c.id} className={(c.cls || '') + (c.farsh ? ' fh q' : '')} aria-sort={sort.k === c.id ? (sort.dir > 0 ? 'ascending' : 'descending') : 'none'}
            onClick={() => setSort(sort.k === c.id ? { k: c.id, dir: -sort.dir } : { k: c.id, dir: 1 })}>
            <span>{c.t}</span>{sort.k === c.id ? <Ic n={sort.dir > 0 ? 'up' : 'down'} /> : null}
          </th>))}</tr></thead>
        <tbody>{rows.map(r => {
          const [c, s] = split(r);
          return (
            <tr key={r.o} id={'r' + r.o} className={r.o === sel ? 'on' : ''} style={{ '--fc': FAM[r.f] }} aria-selected={r.o === sel}
              onClick={() => setSel(r.o)} onDoubleClick={() => { setSel(r.o); openPane(); }}>
              <td className="c1">{r.id}</td>
              <td className="c2 nm"><b className="q">{c}</b><small>{s}</small><Tags r={r} /></td>
              <td><span className="fam"><i />{r.f}</span></td>
              {r.u.map((v, k) => <td key={k}><Val v={v} /></td>)}
              {showFarsh ? r.v.map((v, k) => <td key={'v' + k} className="q"><Val v={v} /></td>) : null}
            </tr>);
        })}</tbody>
      </table>
    </div>
  );
}

function CardList({ rows, onOpen }) {
  return (
    <div className="cl">{rows.map(r => {
      const [c, s] = split(r);
      return (
        <button key={r.o} className="ci" style={{ '--fc': FAM[r.f] }} onClick={() => onOpen(r.o)}>
          <span className="av">{r.id}</span>
          <span className="ct"><b className="q">{c}</b><small>{s}</small><em>المنفصل {r.u[0]}، المتصل {r.u[1]}</em><Tags r={r} /></span>
          <Ic n="chev" />
        </button>);
    })}</div>
  );
}

function Notes() {
  return (
    <div className="page">
      <h1>التتمات</h1>
      {NOTES.map((n, i) => {
        const k = n.indexOf(':');
        const body = n.slice(k + 1).replace(/\n(?=-)/g, '\n\n').replace(/\n/g, ' ');
        return (
          <details className="exp" key={i} open={i === 0}>
            <summary>{n.slice(0, k).replace(/^\d+-\s*/, '')}<Ic n="down" /></summary>
            <div className="eb">{body.split(/ (?=[أبجد]- )/).map((p, j) => <p key={j}>{p}</p>)}</div>
          </details>
        );
      })}
      <p className="info">{TK}</p>
    </div>
  );
}

function Settings({ theme, setTheme, dense, setDense, farsh, setFarsh, mobile }) {
  const Rad = ({ v, cur, set, t }) => <label className="rad"><input type="radio" checked={cur === v} onChange={() => set(v)} />{t}</label>;
  return (
    <div className="page">
      <h1>الإعدادات</h1>
      <div className="card set"><b>المظهر</b>
        <div className="rads"><Rad v="system" cur={theme} set={setTheme} t="حسب النظام" /><Rad v="light" cur={theme} set={setTheme} t="فاتح" /><Rad v="dark" cur={theme} set={setTheme} t="داكن" /></div></div>
      {mobile ? null : <div className="card set"><b>كثافة الجدول</b>
        <div className="rads"><Rad v={false} cur={dense} set={setDense} t="مريحة" /><Rad v={true} cur={dense} set={setDense} t="مضغوطة" /></div></div>}
      {mobile ? null : <div className="card set"><Switch on={farsh} set={setFarsh} label="إظهار أعمدة الفرش في الجدول" /></div>}
      {mobile ? null : <div className="card set"><b>اختصارات لوحة المفاتيح</b>
        <dl className="keys"><dt><kbd>Ctrl</kbd> + <kbd>F</kbd></dt><dd>بحث</dd><dt><kbd>↑</kbd> <kbd>↓</kbd></dt><dd>التنقل بين الطرق</dd>
          <dt><kbd>Enter</kbd></dt><dd>إظهار أو إخفاء لوحة التفاصيل</dd><dt><kbd>Ctrl</kbd> + <kbd>C</kbd></dt><dd>نسخ الطريق المحدد</dd><dt><kbd>Esc</kbd></dt><dd>إغلاق النافذة أو مسح البحث</dd></dl></div>}
    </div>
  );
}

function RawdExplorer() {
  const [view, setView] = useState('routes');
  const [q, setQ] = useState('');
  const [f, setF] = useState(NF);
  const [sort, setSort] = useState({ k: 'id', dir: 1 });
  const [sel, setSel] = useState(0);
  const mobile = useMobile();
  const [sheet, setSheet] = useState(false);
  const [pane, setPane] = useState(() => typeof innerWidth === 'number' && innerWidth > 1100);
  const [fly, setFly] = useState(false);
  const [nav, setNav] = useState(true);
  const [dense, setDense] = useState(false);
  const [farsh, setFarsh] = useState(true);
  const [theme, setTheme] = useState('system');
  const [toast, setToast] = useState('');
  const sref = useRef(null);

  const rows = useMemo(() => sortRows(applyFilters(q, f), sort), [q, f, sort]);
  const idx = rows.findIndex(r => r.o === sel);
  const cur = idx >= 0 ? R[sel] : null;
  const nf = countF(f);

  useEffect(() => { if (idx < 0 && rows.length) setSel(rows[0].o); }, [rows]);
  useEffect(() => { const d = document.documentElement; if (theme === 'system') delete d.dataset.theme; else d.dataset.theme = theme; }, [theme]);
  useEffect(() => { const el = document.getElementById('r' + sel); if (el) el.scrollIntoView({ block: 'nearest' }); }, [sel]);
  useEffect(() => {
    const u = navigator.userAgent || '', p = navigator.platform || '';
    const os = /iPhone|iPad|iPod/.test(u) || (p === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios' : /Android/.test(u) ? 'android' : /Win/.test(p) ? 'win' : /Mac/.test(p) ? 'mac' : 'other';
    document.documentElement.dataset.os = os;
  }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 1800); return () => clearTimeout(t); }, [toast]);

  const move = d => { if (!rows.length) return; const n = Math.min(rows.length - 1, Math.max(0, idx + d)); setSel(rows[n].o); };
  const copy = async () => { if (cur) setToast((await copyText(routeText(cur))) ? 'تم نسخ الطريق' : 'تعذّر النسخ'); };

  useEffect(() => {
    const h = e => {
      const tag = e.target.tagName || '';
      const typing = /INPUT|SELECT|TEXTAREA/.test(tag);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') { e.preventDefault(); setView('routes'); if (sref.current) sref.current.focus(); return; }
      if (e.key === 'Escape') { if (sheet) setSheet(false); else if (fly) setFly(false); else if (q) setQ(''); return; }
      if (typing || view !== 'routes') return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); move(e.key === 'ArrowDown' ? 1 : -1); }
      else if (e.key === 'Enter' && tag !== 'BUTTON') setPane(p => !p);
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c' && !String(window.getSelection()).length) copy();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  const active = view !== 'routes' ? view : f.jz && !f.fam.length ? 'jz' : f.fam.length === 1 && !f.jz ? f.fam[0] : 'all';
  const goFam = fam => { setF(fam === 'jz' ? { ...NF, jz: true } : { ...NF, fam: fam ? [fam] : [] }); setQ(''); setView('routes'); };
  const Nav = ({ id, ic, t, n, on, dot }) => (
    <button className={'ni' + (active === id ? ' on' : '')} onClick={on} title={t} aria-current={active === id ? 'page' : undefined}>
      {dot ? <i className="nd" style={{ background: dot }} /> : <Ic n={ic} />}<span className="nl">{t}</span>{n != null ? <span className="nc">{n}</span> : null}
    </button>
  );

  const Tab = ({ id, ic, t }) => (
    <button className={'tab' + (view === id ? ' on' : '')} onClick={() => setView(id)} aria-current={view === id ? 'page' : undefined}><Ic n={ic} /><span>{t}</span></button>
  );
  const title = active === 'all' ? 'كل الطرق' : active === 'jz' ? 'زيادات الجزري' : 'طريق ' + active;
  return (
    <div className={'app' + (mobile ? ' mob' : '')}>
      <header className="tb">
        {mobile ? null : <button className="btn sub" onClick={() => setNav(!nav)} aria-label="القائمة"><Ic n="menu" /></button>}
        <div className="brand q">الروض الباسم</div>
        <div className="as">
          <input ref={sref} type="search" value={q} onChange={e => { setQ(e.target.value); setView('routes'); }} placeholder={mobile ? 'ابحث في الطرق' : 'ابحث في الطرق (Ctrl+F)'} aria-label="بحث" />
          {q ? <button className="clr" onClick={() => setQ('')} aria-label="مسح"><Ic n="close" /></button> : <Ic n="search" />}
        </div>
        <button className="btn" onClick={() => setFly(!fly)} aria-expanded={fly} aria-label="تصفية"><Ic n="filter" /><span className="bt">تصفية</span>{nf ? <span className="bdg">{nf}</span> : null}</button>
        {mobile ? null : <button className="btn sub" onClick={() => setPane(!pane)} aria-pressed={pane} aria-label="لوحة التفاصيل"><Ic n="pane" /></button>}
      </header>
      {mobile && view === 'routes' ? (
        <div className="chrow">
          {Object.keys(FAM).map(k => <button key={k} className="chip" style={{ '--fc': FAM[k] }} aria-pressed={f.fam.includes(k)} onClick={() => setF({ ...f, fam: f.fam.includes(k) ? f.fam.filter(x => x !== k) : [...f.fam, k] })}><i />{k}</button>)}
          <button className="chip" aria-pressed={f.jz} onClick={() => setF({ ...f, jz: !f.jz })}>زيادات الجزري</button>
        </div>
      ) : null}
      <div className="body">
        {mobile ? null : (
          <nav className={'nav' + (nav ? '' : ' sm')} aria-label="التنقل">
            <Nav id="all" ic="list" t="كل الطرق" n={R.length} on={() => goFam(null)} />
            <div className="ns">الرواة</div>
            {Object.keys(FAM).map(k => <Nav key={k} id={k} t={'طريق ' + k} n={R.filter(r => r.f === k).length} dot={FAM[k]} on={() => goFam(k)} />)}
            <Nav id="jz" ic="star" t="زيادات الجزري" n={R.filter(r => r.j).length} on={() => goFam('jz')} />
            <div className="ns">المزيد</div>
            <Nav id="notes" ic="book" t="التتمات" on={() => setView('notes')} />
            <Nav id="settings" ic="gear" t="الإعدادات" on={() => setView('settings')} />
          </nav>)}
        <main className={'main' + (dense ? ' dn' : '')}>
          {view === 'routes' ? (
            <>
              <div className="cmd">
                <h1>{title}</h1>
                <span className="mu" aria-live="polite">{rows.length} من {R.length}</span>
                {(nf || q) ? <button className="btn sub" onClick={() => { setF(NF); setQ(''); }}>مسح التصفية</button> : null}
              </div>
              {rows.length
                ? (mobile
                  ? <CardList rows={rows} onOpen={o => { setSel(o); setSheet(true); }} />
                  : <Grid rows={rows} sel={sel} setSel={setSel} sort={sort} setSort={setSort} openPane={() => setPane(true)} showFarsh={farsh} />)
                : <div className="card empty"><b>لا توجد طرق مطابقة</b><span>غيّر كلمة البحث أو خفّف التصفية.</span></div>}
            </>
          ) : view === 'notes' ? <Notes /> : <Settings theme={theme} setTheme={setTheme} dense={dense} setDense={setDense} farsh={farsh} setFarsh={setFarsh} mobile={mobile} />}
        </main>
        {!mobile && view === 'routes' && pane ? <Details r={cur} i={idx} total={rows.length} move={move} close={() => setPane(false)} copy={copy} /> : null}
      </div>
      {mobile ? (
        <nav className="tabs" aria-label="التنقل">
          <Tab id="routes" ic="list" t="الطرق" /><Tab id="notes" ic="book" t="التتمات" /><Tab id="settings" ic="gear" t="الإعدادات" />
        </nav>) : null}
      {mobile && sheet && view === 'routes' ? (
        <div className="msh"><div className="scrim2" onClick={() => setSheet(false)} /><Details r={cur} i={idx} total={rows.length} move={move} close={() => setSheet(false)} copy={copy} /></div>) : null}
      {fly ? <Flyout f={f} setF={setF} n={rows.length} close={() => setFly(false)} /> : null}
      {toast ? <div className="toast" role="status">{toast}</div> : null}
    </div>
  );
}

export default RawdExplorer;
