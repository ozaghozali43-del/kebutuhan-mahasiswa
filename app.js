const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const rp = n => 'Rp ' + Math.round(n).toLocaleString('id-ID');
const S = {
    logged: false, u: { name: 'Rani Pratama', email: 'rani@kampus.ac.id', prodi: 'Teknik Informatika', sem: 5 },
    tasks: [{ id: 1, t: 'Laporan Praktikum Basis Data', d: '2026-11-19', c: 'Basis Data', p: 'Tinggi', x: 0 }, { id: 2, t: 'Makalah Etika Profesi', d: '2026-11-21', c: 'Etika Profesi', p: 'Sedang', x: 0 }, { id: 3, t: 'Quiz Algoritma', d: '2026-11-24', c: 'Algoritma', p: 'Tinggi', x: 0 }, { id: 4, t: 'Proposal PKM', d: '2026-11-28', c: 'Kewirausahaan', p: 'Sedang', x: 1 }],
    tx: [{ id: 1, t: 'Uang saku bulanan', a: 2000000, k: 'in', c: 'Kiriman', d: '2026-11-01' }, { id: 2, t: 'Beasiswa', a: 500000, k: 'in', c: 'Beasiswa', d: '2026-11-05' }, { id: 3, t: 'Makan & minum', a: 620000, k: 'out', c: 'Makanan', d: '2026-11-10' }, { id: 4, t: 'Kos', a: 700000, k: 'out', c: 'Tempat tinggal', d: '2026-11-02' }, { id: 5, t: 'Kuota internet', a: 100000, k: 'out', c: 'Internet', d: '2026-11-08' }, { id: 6, t: 'Buku & fotokopi', a: 85000, k: 'out', c: 'Kuliah', d: '2026-11-12' }],
    budget: 1800000, msgs: [{ r: 'b', t: 'Halo! Saya **KAMPUSAI**, asisten belajarmu. Tanyakan materi, minta ringkasan, atau coba tombol cepat di bawah ✨' }],
    code: 'def hitung_rata(data)\n    total = 0\n    for x in data:\n        total += x\n    print "Rata-rata:", total/len(data)\n\nnilai = [80, 75, 90, 85]\nhitung_rata(nilai)', codeOut: 'Klik “Perbaiki” atau “Jelaskan” untuk memulai.', mode: 'login'
};
const NAV = [['dashboard', '🏠', 'Dashboard'], ['chat', '💬', 'AI Chat'], ['planner', '🗓️', 'Planner'], ['code', '💻', 'Coding'], ['finance', '💰', 'Finance'], ['docs', '📄', 'Dokumen'], ['profile', '👤', 'Profil']];
const TITLES = { dashboard: ['Dashboard', 'Ringkasan aktivitas kampusmu hari ini'], chat: ['AI Chat', 'Tanya, jelaskan, rangkum'], planner: ['Study Planner', 'Jadwal, tugas, dan deadline'], code: ['Coding Workspace', 'Tulis, pahami, dan perbaiki kode'], finance: ['Finance Tracker', 'Pemasukan, pengeluaran, anggaran'], docs: ['Document Assistant', 'Makalah, PPT, dan analisis teks'], profile: ['Profil', 'Akun dan preferensi'] };
const TODAY = '2026-11-17';
const fd = d => new Date(d + 'T00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
const dleft = d => Math.round((new Date(d + 'T00:00') - new Date(TODAY + 'T00:00')) / 864e5);
const sums = () => { const i = S.tx.filter(t => t.k == 'in').reduce((a, t) => a + t.a, 0), o = S.tx.filter(t => t.k == 'out').reduce((a, t) => a + t.a, 0); return { i, o, b: i - o } };
function toast(m) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 1800) }
function md(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>').replace(/\n/g, '<br>') }

/* AI chat (simulasi lokal) */
const KB = { 'machine learning': '**Machine learning** adalah cabang AI di mana komputer belajar pola dari data tanpa diprogram aturan satu per satu. Tiga jenis utamanya: *supervised*, *unsupervised*, dan *reinforcement learning*.', 'basis data': '**Basis data** adalah kumpulan data terstruktur yang dikelola DBMS. Konsep kunci: tabel, primary key, foreign key, relasi, dan normalisasi (1NF–3NF) untuk mengurangi redundansi.', 'rekursi': '**Rekursi** adalah fungsi yang memanggil dirinya sendiri. Syaratnya: ada *base case* untuk berhenti dan *recursive case* yang mengecilkan masalah. Contoh: faktorial `n * fakt(n-1)`.', 'normalisasi': '**Normalisasi** merapikan tabel agar tidak ada data ganda. 1NF: nilai atomik. 2NF: tidak ada ketergantungan parsial. 3NF: tidak ada ketergantungan transitif.' };
function bot(q) {
    const l = q.toLowerCase(); for (const k in KB) if (l.includes(k)) return KB[k] + '\n\nMau saya buatkan contoh soal atau ringkasan poin-poinnya?';
    if (/rangkum|ringkas/.test(l)) return 'Tempel teks atau isi dokumenmu di menu **Dokumen**, lalu pilih “Ringkas”. Saya ambil poin utama dan buatkan kesimpulan singkat.';
    if (/python|kode|coding|program/.test(l)) return 'Buka **Coding Workspace**: tempel kodenya, lalu klik “Perbaiki” atau “Jelaskan”. Untuk Python, cek indentasi, tanda `:` dan kurung pada `print()`.';
    if (/tugas|deadline|jadwal/.test(l)) { const p = S.tasks.filter(t => !t.x).sort((a, b) => a.d > b.d ? 1 : -1); return p.length ? `Kamu punya **${p.length} tugas aktif**. Terdekat: **${p[0].t}** (${fd(p[0].d)}, ${dleft(p[0].d)} hari lagi). Mulai dari yang prioritasnya tinggi ya!` : 'Semua tugas selesai 🎉' }
    if (/uang|hemat|budget|keuangan|boros/.test(l)) { const s = sums(); return `Bulan ini pemasukan **${rp(s.i)}**, pengeluaran **${rp(s.o)}**, sisa **${rp(s.b)}**. Tips: sisihkan 20% di awal bulan dan batasi jajan harian.` }
    if (/halo|hai|hi\b/.test(l)) return `Halo ${S.u.name.split(' ')[0]}! Ada yang bisa dibantu hari ini?`;
    return 'Pertanyaan menarik! Versi prototype ini menjawab dengan aturan lokal. Coba tanya tentang *machine learning*, *basis data*, *rekursi*, *tugas*, atau *keuangan*. Di versi penuh, jawaban dihasilkan model AI.'
}

/* Code assistant (heuristik) */
function fixCode(c) { return c.split('\n').map(l => { let m = l.replace(/^(\s*)print\s+(?!\()(.+)$/, '$1print($2)'); if (/^\s*(def|if|elif|else|for|while|class|try|except)\b.*[^:\s]\s*$/.test(m) && !/[:,(\[{]$/.test(m.trim())) m = m.replace(/\s*$/, ':'); return m }).join('\n') }
function explain(c) { const o = []; c.split('\n').forEach((l, i) => { const t = l.trim(); if (!t) return; let e = 'Menjalankan perintah ini.'; if (/^def /.test(t)) e = 'Mendefinisikan fungsi `' + t.slice(4).split('(')[0] + '`.'; else if (/^for /.test(t)) e = 'Perulangan untuk setiap elemen.'; else if (/^while /.test(t)) e = 'Perulangan selama kondisi benar.'; else if (/^if |^elif |^else/.test(t)) e = 'Percabangan kondisi.'; else if (/print/.test(t)) e = 'Mencetak keluaran ke layar.'; else if (/^return/.test(t)) e = 'Mengembalikan nilai dari fungsi.'; else if (/^\w+\s*=/.test(t)) e = 'Menyimpan nilai ke variabel `' + t.split('=')[0].trim() + '`.'; o.push(`Baris ${i + 1}: ${t}\n   → ${e}`) }); return o.join('\n') }
function runCode(c) { const o = []; c.split('\n').forEach(l => { const m = l.match(/^\s*print\(\s*(["'])(.*?)\1\s*\)/); if (m) o.push(m[2]) }); return o.length ? o.join('\n') + '\n\n(simulasi: hanya print teks literal)' : 'Tidak ada keluaran. Prototype hanya mensimulasikan print("teks").' }

/* Dokumen */
function sumText(t) { const s = t.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+/g) || [t]; const k = s.slice(0, Math.min(3, s.length)).map(x => '• ' + x.trim()); return `RINGKASAN (${t.split(/\s+/).filter(Boolean).length} kata → ${k.join(' ').split(/\s+/).length} kata)\n\n${k.join('\n')}\n\nKata kunci: ${[...new Set(t.toLowerCase().match(/\b[a-z]{7,}\b/g) || [])].slice(0, 6).join(', ') || '-'}` }
const outline = t => `MAKALAH: ${t.toUpperCase()}\n\nBAB I PENDAHULUAN\n 1.1 Latar Belakang\n 1.2 Rumusan Masalah\n 1.3 Tujuan\nBAB II PEMBAHASAN\n 2.1 Konsep dasar ${t}\n 2.2 Permasalahan dan tantangan\n 2.3 Solusi dan penerapan\nBAB III PENUTUP\n 3.1 Kesimpulan\n 3.2 Saran\nDAFTAR PUSTAKA`;
const slides = t => `PPT: ${t}\n\nSlide 1 – Judul & identitas\nSlide 2 – Latar belakang\nSlide 3 – Rumusan masalah & tujuan\nSlide 4 – Konsep utama ${t}\nSlide 5 – Studi kasus / contoh\nSlide 6 – Analisis & solusi\nSlide 7 – Kesimpulan\nSlide 8 – Tanya jawab`;

/* Pages */
const P = {
    dashboard() {
        const s = sums(), pend = S.tasks.filter(t => !t.x).sort((a, b) => a.d > b.d ? 1 : -1), pc = Math.min(100, s.o / S.budget * 100);
        return `<div class="card" style="background:linear-gradient(135deg,var(--navy),#1d4ed8);color:#fff;margin-bottom:16px"><h2>Selamat datang, ${esc(S.u.name.split(' ')[0])} 👋</h2><p style="margin:6px 0 14px;color:#c7d6f5">Hari ini Selasa, 17 November 2026. Kamu punya ${pend.length} tugas aktif.</p><button class="btn" style="background:#fff;color:#1d4ed8" data-r="chat">Tanya KAMPUSAI</button></div>
<div class="grid g4" style="margin-bottom:16px"><div class="card stat"><span>Tugas aktif</span><b>${pend.length}</b></div><div class="card stat"><span>Deadline terdekat</span><b>${pend[0] ? dleft(pend[0].d) + ' hari' : '-'}</b></div><div class="card stat"><span>Saldo bulan ini</span><b>${rp(s.b)}</b></div><div class="card stat"><span>Streak belajar</span><b>🔥 7 hari</b></div></div>
<div class="grid g2"><div class="card"><div class="row sp"><h3>Deadline mendatang</h3><button class="btn g sm" data-r="planner">Lihat semua</button></div>${pend.slice(0, 4).map(t => `<div class="item"><div class="f"><b>${esc(t.t)}</b><div class="mut" style="font-size:13px">${esc(t.c)} · ${fd(t.d)}</div></div><span class="tag ${t.p}">${t.p}</span></div>`).join('') || '<p class="mut">Tidak ada tugas 🎉</p>'}</div>
<div class="card"><div class="row sp"><h3>Anggaran bulanan</h3><button class="btn g sm" data-r="finance">Detail</button></div><p class="mut" style="margin:8px 0">${rp(s.o)} dari ${rp(S.budget)}</p><div class="bar"><i style="width:${pc}%"></i></div><p style="font-size:13px" class="mut">${pc > 85 ? '⚠️ Hampir melewati anggaran' : '✅ Pengeluaran masih aman'}</p>
<h3 style="margin-top:18px">Aksi cepat</h3><div class="chips"><button data-r="code">💻 Perbaiki kode</button><button data-r="docs">📄 Buat makalah</button><button data-r="planner">➕ Tambah tugas</button></div></div></div>`},
    chat() {
        return `<div class="card chat"><div class="msgs" id="msgs">${S.msgs.map(m => `<div class="m ${m.r}">${md(m.t)}</div>`).join('')}</div>
<div class="chips">${['Jelaskan machine learning', 'Apa itu rekursi?', 'Apa tugas terdekatku?', 'Bagaimana keuanganku?'].map(q => `<button data-q="${q}">${q}</button>`).join('')}</div>
<div class="row"><input id="ci" placeholder="Ketik pertanyaanmu…" autocomplete="off"><button class="btn" id="cs">Kirim</button></div></div>`},
    planner() {
        const d = new Date(2026, 10, 1), off = (d.getDay() + 6) % 7, dls = S.tasks.filter(t => !t.x).map(t => +t.d.slice(8)); let cal = ['S', 'S', 'R', 'K', 'J', 'S', 'M'].map(x => `<b>${x}</b>`).join('') + '<div></div>'.repeat(off);
        for (let i = 1; i <= 30; i++)cal += `<div class="${i == 17 ? 'td' : ''} ${dls.includes(i) ? 'dl' : ''}">${i}</div>`;
        const sorted = [...S.tasks].sort((a, b) => a.x - b.x || (a.d > b.d ? 1 : -1));
        return `<div class="grid g2"><div class="card"><h3>Tugas & deadline</h3><div class="row" style="margin:12px 0;flex-wrap:wrap"><input id="tt" placeholder="Judul tugas" style="flex:2;min-width:150px"><input id="tc" placeholder="Mata kuliah" style="flex:1;min-width:110px"></div><div class="row" style="flex-wrap:wrap"><input id="td" type="date" value="2026-11-30" style="flex:1"><select id="tp" style="flex:1"><option>Tinggi</option><option selected>Sedang</option><option>Rendah</option></select><button class="btn" id="ta">Tambah</button></div>
<div style="margin-top:10px">${sorted.map(t => `<div class="item ${t.x ? 'done' : ''}"><input type="checkbox" style="width:18px" data-ck="${t.id}" ${t.x ? 'checked' : ''}><div class="f"><b class="t">${esc(t.t)}</b><div class="mut" style="font-size:13px">${esc(t.c || '-')} · ${fd(t.d)} ${!t.x && dleft(t.d) <= 3 ? '· ⏰ ' + dleft(t.d) + ' hari' : ''}</div></div><span class="tag ${t.p}">${t.p}</span><button class="btn o sm" data-del="${t.id}">✕</button></div>`).join('')}</div></div>
<div class="grid" style="align-content:start"><div class="card"><div class="row sp"><h3>November 2026</h3><span class="mut" style="font-size:12px">🟠 = deadline</span></div><div class="cal" style="margin-top:10px">${cal}</div></div>
<div class="card" style="overflow:auto"><h3>Jadwal kuliah</h3><table class="tbl"><tr><th>Hari</th><th>Jam</th><th>Mata kuliah</th></tr><tr><td>Senin</td><td>08.00</td><td>Algoritma</td></tr><tr><td>Selasa</td><td>10.00</td><td>Basis Data</td></tr><tr><td>Rabu</td><td>13.00</td><td>Etika Profesi</td></tr><tr><td>Kamis</td><td>08.00</td><td>Kewirausahaan</td></tr><tr><td>Jumat</td><td>09.30</td><td>Praktikum BD</td></tr></table></div></div></div>`},
    code() {
        return `<div class="grid g2"><div class="card"><div class="row sp" style="margin-bottom:10px"><h3>Editor</h3><select id="cl" style="width:auto"><option>Python</option><option>JavaScript</option><option>Java</option><option>C++</option></select></div><textarea id="ce" class="code" spellcheck="false">${esc(S.code)}</textarea>
<div class="row" style="margin-top:10px;flex-wrap:wrap"><button class="btn" data-c="fix">🛠 Perbaiki</button><button class="btn g" data-c="exp">📖 Jelaskan</button><button class="btn g" data-c="run">▶ Jalankan</button><button class="btn o" data-c="copy">Salin</button></div></div>
<div class="card"><h3 style="margin-bottom:10px">Hasil asisten</h3><div class="out" id="co" style="min-height:300px">${esc(S.codeOut)}</div></div></div>`
    },
    finance() {
        const s = sums(), pc = Math.min(100, s.o / S.budget * 100), cats = {}; S.tx.filter(t => t.k == 'out').forEach(t => cats[t.c] = (cats[t.c] || 0) + t.a);
        return `<div class="grid g4" style="margin-bottom:16px"><div class="card stat"><span>Pemasukan</span><b class="pos">${rp(s.i)}</b></div><div class="card stat"><span>Pengeluaran</span><b class="neg">${rp(s.o)}</b></div><div class="card stat"><span>Saldo</span><b>${rp(s.b)}</b></div><div class="card stat"><span>Anggaran</span><input id="fb" type="number" value="${S.budget}" style="margin-top:4px"></div></div>
<div class="card" style="margin-bottom:16px"><div class="row sp"><b>Pemakaian anggaran</b><span class="mut">${pc.toFixed(0)}%</span></div><div class="bar" style="margin-top:8px"><i style="width:${pc}%;${pc > 90 ? 'background:var(--bad)' : ''}"></i></div></div>
<div class="grid g2"><div class="card"><h3>Catat transaksi</h3><div class="row" style="margin:12px 0"><select id="fk"><option value="out">Pengeluaran</option><option value="in">Pemasukan</option></select><input id="fa" type="number" placeholder="Nominal"></div><div class="row"><input id="ft" placeholder="Keterangan"><select id="fc"><option>Makanan</option><option>Transport</option><option>Kuliah</option><option>Hiburan</option><option>Internet</option><option>Lainnya</option></select><button class="btn" id="fadd">Simpan</button></div>
<div style="margin-top:10px">${[...S.tx].reverse().map(t => `<div class="item"><div class="f"><b>${esc(t.t)}</b><div class="mut" style="font-size:13px">${esc(t.c)} · ${fd(t.d)}</div></div><span class="${t.k == 'in' ? 'pos' : 'neg'}">${t.k == 'in' ? '+' : '−'}${rp(t.a)}</span><button class="btn o sm" data-dt="${t.id}">✕</button></div>`).join('')}</div></div>
<div class="card" style="align-self:start"><h3 style="margin-bottom:12px">Pengeluaran per kategori</h3>${Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div style="margin-bottom:12px"><div class="row sp" style="font-size:13px"><span>${esc(k)}</span><b>${rp(v)}</b></div><div class="bar"><i style="width:${v / s.o * 100}%"></i></div></div>`).join('') || '<p class="mut">Belum ada data</p>'}</div></div>`
    },
    docs() {
        return `<div class="grid g2"><div class="card"><h3>Generator makalah & PPT</h3><label>Topik</label><input id="dt" value="Dampak AI pada pendidikan tinggi"><div class="row" style="margin-top:12px"><button class="btn" data-d="mk">📝 Kerangka makalah</button><button class="btn g" data-d="ppt">📊 Kerangka PPT</button></div>
<h3 style="margin-top:22px">Ringkas / analisis teks</h3><label>Tempel isi dokumen (PDF → salin teks)</label><textarea id="ds" rows="6" placeholder="Tempel teks di sini…">Kecerdasan buatan mengubah cara mahasiswa belajar. Platform adaptif dapat menyesuaikan materi dengan kecepatan setiap individu. Namun, penggunaannya perlu etika agar tidak menggantikan proses berpikir kritis. Kampus perlu menyusun panduan yang jelas tentang penggunaan AI.</textarea><button class="btn g" style="margin-top:10px" data-d="sum">✂ Ringkas teks</button></div>
<div class="card"><div class="row sp"><h3>Hasil</h3><button class="btn o sm" data-d="copy">Salin</button></div><div class="out" id="do" style="min-height:360px;margin-top:10px">Pilih salah satu aksi di sebelah kiri.</div></div></div>`},
    profile() {
        const dm = document.documentElement.dataset.theme == 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme:dark)').matches);
        return `<div class="grid g2"><div class="card"><div class="row"><div class="logo"><i style="width:56px;height:56px;font-size:24px;border-radius:50%">${esc(S.u.name[0])}</i></div><div><h3>${esc(S.u.name)}</h3><span class="mut">${esc(S.u.prodi)} · Semester ${S.u.sem}</span></div></div>
<label>Nama</label><input id="pn" value="${esc(S.u.name)}"><label>Email</label><input id="pe" value="${esc(S.u.email)}"><label>Program studi</label><input id="pp" value="${esc(S.u.prodi)}"><label>Semester</label><input id="ps" type="number" min="1" max="14" value="${S.u.sem}"><button class="btn" style="margin-top:16px" id="psv">Simpan perubahan</button></div>
<div class="card" style="align-self:start"><h3>Preferensi</h3><div class="item"><div class="f"><b>Mode gelap</b><div class="mut" style="font-size:13px">Nyaman untuk belajar malam</div></div><button class="sw ${dm ? 'on' : ''}" id="psw"></button></div><div class="item"><div class="f"><b>Pengingat deadline</b><div class="mut" style="font-size:13px">Notifikasi H-3</div></div><button class="sw on" data-tg></button></div><button class="btn o" style="margin-top:16px" id="lo">Keluar</button></div></div>`
    }
};

/* Router */
function show(v) { ['landing', 'auth', 'app'].forEach(x => $('#v-' + x).classList.toggle('hide', x != v)) }
function setMode(m) { S.mode = m; $('#t-login').className = m == 'login' ? 'on' : ''; $('#t-register').className = m == 'register' ? 'on' : ''; $('#f-name').classList.toggle('hide', m == 'login'); $('#a-go').textContent = m == 'login' ? 'Masuk' : 'Buat Akun' }
function route() {
    let h = location.hash.slice(1) || 'landing';
    if (h == 'landing') { show('landing'); return }
    if (h == 'auth' || !S.logged) { show('auth'); setMode(S.mode); if (!S.logged && h != 'auth') history.replaceState(null, '', '#auth'); return }
    if (!P[h]) h = 'dashboard'; show('app');
    $('#side').innerHTML = '<div class="logo"><i>✦</i>KAMPUSAI</div>' + NAV.map(n => `<a data-r="${n[0]}" class="${n[0] == h ? 'on' : ''}"><b style="font-weight:400">${n[1]}</b><span>${n[2]}</span></a>`).join('');
    $('#ptitle').textContent = TITLES[h][0]; $('#psub').textContent = TITLES[h][1]; $('#chip').textContent = '👤 ' + S.u.name.split(' ')[0];
    $('#page').innerHTML = P[h](); const m = $('#msgs'); if (m) m.scrollTop = m.scrollHeight; scrollTo(0, 0)
}
const go = r => { location.hash = r };
addEventListener('hashchange', route);
function login() { S.logged = true; go('dashboard'); route() }
function send(q) {
    q = (q || '').trim(); if (!q) return; S.msgs.push({ r: 'u', t: q }); route();
    const m = $('#msgs'); m.insertAdjacentHTML('beforeend', '<div class="m b" id="ty">Mengetik…</div>'); m.scrollTop = m.scrollHeight;
    setTimeout(() => { S.msgs.push({ r: 'b', t: bot(q) }); if (location.hash == '#chat') route() }, 700)
}
function setDark(d) { document.documentElement.dataset.theme = d ? 'dark' : 'light' }
const isDark = () => document.documentElement.dataset.theme == 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme:dark)').matches);

/* Events */
document.addEventListener('click', e => {
    const t = e.target.closest('button,a,[data-r],[data-go],[data-demo]'); if (!t) return; const D = t.dataset;
    if (D.demo !== undefined) { e.preventDefault(); login(); return }
    if (D.go) { S.mode = D.mode || 'login'; go('auth'); route(); return }
    if (D.mode) { setMode(D.mode); return }
    if (D.r) { go(D.r); return }
    if (D.q) { send(D.q); return }
    if (D.ck) { const k = S.tasks.find(x => x.id == D.ck); k.x = +!k.x; route() }
    if (D.del) { S.tasks = S.tasks.filter(x => x.id != D.del); route() }
    if (D.dt) { S.tx = S.tx.filter(x => x.id != D.dt); route() }
    if (D.tg !== undefined) t.classList.toggle('on');
    if (D.c) {
        const ed = $('#ce'); S.code = ed.value; const o = $('#co');
        if (D.c == 'fix') { const f = fixCode(S.code); S.codeOut = f == S.code ? '✅ Tidak ada kesalahan sintaks yang terdeteksi.' : 'Kode telah diperbaiki:\n\n' + f + '\n\nPerbaikan: tanda “:” pada definisi/blok dan print() dengan kurung.'; if (f != S.code) { S.code = f; ed.value = f } }
        if (D.c == 'exp') S.codeOut = explain(S.code); if (D.c == 'run') S.codeOut = runCode(S.code);
        if (D.c == 'copy') { navigator.clipboard && navigator.clipboard.writeText(S.code).then(() => toast('Kode disalin'), () => toast('Gagal menyalin')); return }
        o.textContent = S.codeOut
    }
    if (D.d) {
        const o = $('#do'), tp = $('#dt').value.trim() || 'Topik';
        if (D.d == 'mk') o.textContent = outline(tp); if (D.d == 'ppt') o.textContent = slides(tp); if (D.d == 'sum') o.textContent = sumText($('#ds').value.trim() || 'Teks kosong.');
        if (D.d == 'copy') { navigator.clipboard && navigator.clipboard.writeText(o.textContent).then(() => toast('Hasil disalin'), () => toast('Gagal menyalin')) }
    }
    switch (t.id) {
        case 'a-go': { const n = $('#a-name').value.trim(), em = $('#a-email').value.trim(); if (S.mode == 'register' && n) S.u.name = n; if (em) S.u.email = em; login(); break }
        case 'theme': case 'psw': { const d = !isDark(); setDark(d); if (t.id == 'psw') t.classList.toggle('on', d); break }
        case 'cs': send($('#ci').value); break;
        case 'ta': { const v = $('#tt').value.trim(); if (!v) return toast('Isi judul tugas'); S.tasks.push({ id: Date.now(), t: v, d: $('#td').value || TODAY, c: $('#tc').value.trim(), p: $('#tp').value, x: 0 }); route(); toast('Tugas ditambahkan'); break }
        case 'fadd': { const a = +$('#fa').value; if (!a || a <= 0) return toast('Isi nominal'); S.tx.push({ id: Date.now(), t: $('#ft').value.trim() || 'Transaksi', a, k: $('#fk').value, c: $('#fc').value, d: TODAY }); route(); toast('Transaksi disimpan'); break }
        case 'psv': S.u = { name: $('#pn').value || S.u.name, email: $('#pe').value, prodi: $('#pp').value, sem: $('#ps').value }; route(); toast('Profil disimpan'); break;
        case 'lo': S.logged = false; go('landing'); route(); break
    }
});
document.addEventListener('keydown', e => { if (e.key == 'Enter' && e.target.id == 'ci') send(e.target.value); if (e.key == 'Enter' && e.target.id == 'a-pass') $('#a-go').click() });
document.addEventListener('change', e => { if (e.target.id == 'fb') { S.budget = +e.target.value || S.budget; route() } });
route();

/* ===== Tema glass (default gelap) + latar dari galeri ===== */
if (!document.documentElement.dataset.theme) setDark(true);
function setBg(url) {
    document.body.classList.toggle('has-bg', !!url);
    document.body.style.background = url ? `linear-gradient(var(--ov),var(--ov)),url("${url}") center/cover fixed no-repeat` : '';
}
try { const saved = localStorage.getItem('kampusai-bg'); if (saved) setBg(saved) } catch (_) { }

const _profile = P.profile;
P.profile = () => _profile() + `
  <div class="card" style="margin-top:16px">
    <h3>Latar belakang</h3>
    <p class="mut">Pilih gambar dari galeri atau perangkatmu.</p>
    <input type="file" id="bgf" accept="image/*">
    <button class="btn o" style="margin-top:12px" id="bgr">Reset latar</button>
  </div>`;

document.addEventListener('change', e => {
    if (e.target.id !== 'bgf') return;
    const f = e.target.files[0]; if (!f) return;
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => {
        const s = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = img.width * s; c.height = img.height * s;
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const d = c.toDataURL('image/jpeg', .8);
        setBg(d);
        try { localStorage.setItem('kampusai-bg', d); toast('Latar belakang diterapkan') }
        catch (_) { toast('Terpasang, tapi tidak tersimpan (gambar terlalu besar)') }
        URL.revokeObjectURL(url);
    };
    img.src = url;
});
document.addEventListener('click', e => {
    if (e.target.id === 'bgr') { setBg(''); try { localStorage.removeItem('kampusai-bg') } catch (_) { } toast('Latar belakang direset') }
});