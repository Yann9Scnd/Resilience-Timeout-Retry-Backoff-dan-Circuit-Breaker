import{c as e,l as t,n,r,s as i,t as a,u as o}from"./particles-D5hwyaAR.js";var s=`from datetime import datetime, timedelta

# SIMULASI CLOCK DRIFT DAN EVENT ORDERING
# Nilai laju clock sengaja dibuat ekstrem agar efek drift terlihat
# dalam demo singkat. Ini bukan laju drift perangkat nyata.

WAKTU_ACUAN = datetime(2026, 11, 26, 10, 0, 0)

NODES = {
    "Node A (Server Pemesanan)": 1.00,   # laju normal
    "Node B (Server Pembayaran)": 0.40,  # jam berjalan lebih lambat
    "Node C (Server Database)": 1.27,    # jam berjalan lebih cepat
}

EVENTS = [
    {"sequence": 1, "node": "Node A (Server Pemesanan)",
     "event": "Pesanan dibuat", "actual_seconds": 5},
    {"sequence": 2, "node": "Node B (Server Pembayaran)",
     "event": "Pembayaran berhasil", "actual_seconds": 8},
    {"sequence": 3, "node": "Node C (Server Database)",
     "event": "Status pesanan diperbarui", "actual_seconds": 11},
]


def timestamp_lokal(event, laju_clock):
    # Jam lokal bertambah sesuai laju clock masing-masing node.
    detik_lokal = event["actual_seconds"] * laju_clock
    return WAKTU_ACUAN + timedelta(seconds=detik_lokal)


def format_waktu(waktu):
    return waktu.strftime("%H:%M:%S.%f")[:-3]


def garis():
    print("-" * 88)


def tampilkan_kondisi_node(laju):
    print("\\nKONDISI CLOCK SETIAP NODE")
    garis()
    for nama, faktor in laju.items():
        if faktor < 1:
            kondisi = f"lebih lambat ({faktor:.2f} detik per 1 detik acuan)"
        elif faktor > 1:
            kondisi = f"lebih cepat ({faktor:.2f} detik per 1 detik acuan)"
        else:
            kondisi = "normal (1 detik per 1 detik acuan)"
        print(f"{nama:36} : {kondisi}")
    garis()


def tampilkan_event(laju, sudah_sinkron=False):
    hasil = []
    for event in EVENTS:
        hasil.append({
            **event,
            "timestamp": timestamp_lokal(event, laju[event["node"]])
        })

    print("\\nURUTAN PROSES SEBENARNYA")
    garis()
    for item in hasil:
        print(f"Urutan {item['sequence']} | {item['event']} | {item['node']}")

    print("\\nTIMESTAMP YANG DICATAT OLEH SETIAP NODE")
    garis()
    for item in hasil:
        print(f"{format_waktu(item['timestamp'])} | {item['node']} | {item['event']}")

    print("\\nJIKA LOG DIURUTKAN HANYA BERDASARKAN TIMESTAMP")
    garis()
    for nomor, item in enumerate(sorted(hasil, key=lambda x: x["timestamp"]), 1):
        print(f"{nomor}. {format_waktu(item['timestamp'])} | {item['event']}")

    if not sudah_sinkron:
        print("\\nKESIMPULAN:")
        print("- Jam Node B berjalan lebih lambat, sehingga pembayaran tampak lebih awal.")
        print("- Padahal urutan proses sebenarnya adalah pesanan -> pembayaran -> pembaruan status.")
        print("- Jam Node C yang lebih cepat juga mencatat waktu lebih maju.")
    else:
        print("\\nKESIMPULAN:")
        print("- Setelah laju clock diseragamkan pada simulasi, timestamp mengikuti urutan proses.")
        print("- Pada sistem nyata, sinkronisasi tidak menjamin semua jam selalu identik.")
        print("- Gunakan juga sequence number, event ID, atau aturan causal ordering.")

    garis()


def demo():
    while True:
        print("\\n" + "=" * 88)
        print(" DEMO CLOCK DRIFT DAN EVENT ORDERING - TIGA NODE")
        print("=" * 88)
        print("1. Jalankan simulasi sebelum sinkronisasi")
        print("2. Jalankan simulasi setelah sinkronisasi")
        print("3. Keluar")
        pilihan = input("\\nPilih menu (1/2/3): ").strip()

        if pilihan == "1":
            tampilkan_kondisi_node(NODES)
            tampilkan_event(NODES, sudah_sinkron=False)
        elif pilihan == "2":
            laju_normal = {nama: 1.0 for nama in NODES}
            tampilkan_kondisi_node(laju_normal)
            tampilkan_event(laju_normal, sudah_sinkron=True)
        elif pilihan == "3":
            print("\\nDemo selesai. Terima kasih!")
            break
        else:
            print("Pilihan tidak valid. Masukkan 1, 2, atau 3.")


if __name__ == "__main__":
    demo()
`,c=36e3,l=[{id:`A`,name:`Node A`,role:`Server Pemesanan`,rate:1},{id:`B`,name:`Node B`,role:`Server Pembayaran`,rate:.4},{id:`C`,name:`Node C`,role:`Server Database`,rate:1.27}],u=[`Pesanan dibuat`,`Pembayaran berhasil`,`Status pesanan diperbarui`],d=(e,t,n=0,r=0)=>n+t*(e-r);function f(e){return()=>{e=e+0x6d2b79f5|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function p({rates:n,gap:r=3,sync:a=!1,interval:s=1,seed:c=7}){let l=f(c),p=[5,5+r,5+2*r],m=p[2]+3,h=n.map((e,t)=>({i:t,rate:e,segs:[{start:0,base:0}]})),g=(e,t)=>{let n=e.segs[0];for(let r of e.segs)r.start<=t&&(n=r);return d(t,e.rate,n.base,n.start)},_=[];if(a){for(let e of h)for(let n=s*(e.i+1)/3;n<m;n+=s){let r=.02+l()*.1,i=.02+l()*.1,a=g(e,n),s=n+r,c=s+.001,u=g(e,c+i),d=o(a,s,c,u),f=t(a,s,c,u);e.segs.push({start:c+i,base:u+d}),_.push({node:e.i,T:n,at:c+i,t0:a,t1:s,t2:c,t3:u,offset:d,delay:f})}_.sort((e,t)=>e.at-t.at)}let v=[0,0,0],y=[],b=[],x=(e,t)=>y.push({seq:e+1,node:e,name:u[e],T:p[e],ts:g(h[e],p[e]),...t});v[0]=e(v[0]),x(0,{lc:v[0],calc:`kirim: 0 + 1 = ${v[0]}`}),b.push({from:0,to:1,T0:p[0],T1:p[1],v:v[0]});let S=v[1];v[1]=i(v[1],v[0]),x(1,{lc:v[1],calc:`terima: max(${S}, ${v[0]}) + 1 = ${v[1]}`});let C=v[1];v[1]=e(v[1]),b.push({from:1,to:2,T0:p[1],T1:p[2],v:v[1],calc:`kirim: ${C} + 1 = ${v[1]}`}),S=v[2],v[2]=i(v[2],v[1]),x(2,{lc:v[2],calc:`terima: max(${S}, ${v[1]}) + 1 = ${v[2]}`});let w=[];for(let e=0;e<=m+1e-9;e+=.05)w.push({T:e,d:h.map(t=>g(t,e)-e)});return{end:m,times:p,events:y,messages:b,syncs:_,samples:w,local:(e,t)=>g(h[e],t),orderTs:[...y].sort((e,t)=>e.ts-t.ts).map(e=>e.seq),orderLc:[...y].sort((e,t)=>e.lc-t.lc).map(e=>e.seq)}}function m(e){let t=Math.round((c+e)*1e3),n=(e,t=2)=>String(Math.floor(e)).padStart(t,`0`);return`${n(t/36e5)}:${n(t/6e4%60)}:${n(t/1e3%60)}.${n(t%1e3,3)}`}var h=e=>document.querySelector(e),g=[`#55E8F5`,`#FF83D0`,`#FFE66D`],_=235,v=975,y=[95,205,315],b={top:395,zero:455,bot:515},x=e=>String(e).replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]),S=(e,t=3)=>`${e>=0?`+`:``}${e.toFixed(t)}`,C={act:1,T:0,play:!1,speed:1,rB:.4,rC:1.27,gap:3,iv:2,tab:0,dirty:!0},w,T={1:[`MASALAH: CLOCK DRIFT`,`Skenario dari demo Python teman. Tiga node dengan laju jam berbeda (A 1.00, B 0.40, C 1.27). Proses nyata berurutan pesanan → pembayaran → status, tetapi jika log diurutkan per timestamp, pembayaran tampak terjadi sebelum pesanan.`],2:[`SINKRONISASI NTP`,`Setiap node menjalankan NTP secara berkala (rumus slide 11). Offset dikoreksi sehingga timestamp mendekati waktu nyata, tetapi drift tetap berjalan di antara sinkronisasi (grafik gergaji). Coba geser "Jarak event" ke 0.2 s: urutan kembali terbalik.`],3:[`SOLUSI: LAMPORT CLOCK`,`Event dikirim sebagai pesan antar node membawa counter Lamport (aturan slide 20). Jam fisik dibiarkan drift, tetapi log yang diurutkan per counter selalu mengikuti urutan sebab-akibat.`]},E=()=>[1,C.rB,C.rC],D={1:()=>({lines:[`// Laju jam tiap node (detik lokal per 1 detik nyata)`,`const laju = { A: 1.00, B: ${C.rB.toFixed(2)}, C: ${C.rC.toFixed(2)} };`,``,`function localTimestamp(t, rate) {`,`  return WAKTU_ACUAN + rate * t;   // jam ikut drift`,`}`,``,`// event terjadi pada detik nyata t`,`log.push({ event, ts: localTimestamp(t, laju[node]) });`,``,`// urutkan log hanya berdasarkan timestamp`,`log.sort((a, b) => a.ts - b.ts);`],hl:e=>e?e.kind===`end`?[11]:[3,4,8]:[1]}),2:()=>({lines:[`// dijalankan tiap interval oleh setiap node`,`function sinkronNTP(node) {`,`  const t0 = node.jam();        // klien kirim`,`  const t1 = server.terima();   // server terima`,`  const t2 = server.balas();    // server balas`,`  const t3 = node.jam();        // klien terima`,`  const delay  = (t3 - t0) - (t2 - t1);`,`  const offset = ((t1 - t0) + (t2 - t3)) / 2;`,`  node.setJam(t3 + offset);     // koreksi offset`,`}`,`// di antara sinkronisasi, drift tetap berjalan`,`log.push({ event, ts: node.jam() });`,`log.sort((a, b) => a.ts - b.ts);`],hl:e=>e?e.kind===`end`?[12]:e.kind===`sync`?[2,3,4,5,6,7,8]:[11]:[1]}),3:()=>({lines:[`let counter = 0;                      // per node`,``,`function kirim(data) {`,`  counter += 1;                       // Kirim Pesan: +1`,`  return { data, lc: counter };`,`}`,``,`function terima(msg) {`,`  counter = Math.max(counter, msg.lc) + 1;`,`}`,``,`log.sort((a, b) => a.lc - b.lc);     // urutan kausal`],hl:e=>e?e.kind===`end`?[11]:e.node===0?[2,3,4]:e.node===1?[7,8,3]:[7,8]:[0]})},O=s.replace(/\r/g,``).split(`
`),k=e=>O.findIndex(t=>t.includes(e)),A={ev:[k(`def timestamp_lokal`),k(`detik_lokal =`),k(`return WAKTU_ACUAN`)],end:[k(`sorted(hasil`)],none:[k(`NODES = {`)]};function j(){w=p({rates:E(),gap:C.gap,sync:C.act===2,interval:C.iv}),w.actions=[...w.events.map(e=>({kind:`ev`,t:e.T,node:e.node,e})),...w.syncs.map(e=>({kind:`sync`,t:e.at,node:e.node,s:e}))].sort((e,t)=>e.t-t.t),w.maxD=Math.max(.5,...w.samples.flatMap(e=>e.d.map(Math.abs))),C.T=Math.min(C.T,w.end),C.dirty=!0}var M=e=>_+e/w.end*740,N=()=>{let e=w.actions.filter(e=>e.t<=C.T+1e-9);return e.length&&C.T>=w.end-1e-9?{kind:`end`}:e[e.length-1]||null};function P(e,t){if(C.act!==3)return null;let n=0;for(let r of w.events)r.node===e&&r.T<=t&&(n=r.lc);for(let r of w.messages)r.from===e&&r.T0<=t&&(n=Math.max(n,r.v));return n}function F(){let e=C.T,t=M(e),n=`<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#F5EEFF"/></marker></defs>`;n+=`<text x="${_}" y="26" class="px2" font-size="15" fill="#b9a8e6">WAKTU NYATA</text><text x="${v}" y="26" text-anchor="end" class="mono" font-size="20" fill="#F5EEFF">${m(e)}</text>`;for(let e=0;e<=Math.floor(w.end);e++){let t=M(e);n+=`<line x1="${t}" y1="40" x2="${t}" y2="${b.bot}" stroke="#2a1a55" stroke-width="1"/>`,e%2==0&&(n+=`<text x="${t}" y="${b.bot+18}" text-anchor="middle" font-size="12" fill="#7d6aa8">${e}s</text>`)}if(l.forEach((t,r)=>{let i=y[r],a=w.local(r,e);n+=`<line x1="${_}" y1="${i}" x2="${v}" y2="${i}" stroke="${g[r]}" stroke-width="3" opacity=".7"/>`,n+=`<rect x="10" y="${i-46}" width="200" height="92" fill="#1f1340" stroke="${g[r]}" stroke-width="4"/>
<text x="22" y="${i-24}" class="px2" font-size="15" fill="${g[r]}">${t.name.toUpperCase()}</text>
<text x="198" y="${i-24}" text-anchor="end" font-size="13" fill="#b9a8e6">laju ${E()[r].toFixed(2)}</text>
<text x="22" y="${i+6}" class="mono" font-size="23" fill="#F5EEFF">${m(a)}</text>
<text x="22" y="${i+32}" font-size="15" fill="${Math.abs(a-e)>.05?`#FF5C7A`:`#7DFFB0`}">selisih ${S(a-e)} s</text>`;let o=P(r,e);o!==null&&(n+=`<text x="198" y="${i+32}" text-anchor="end" class="px2" font-size="15" fill="#FFE66D">LC=${o}</text>`)}),C.act===2)for(let t of w.syncs){if(t.at>e)continue;let r=M(t.at),i=y[t.node];n+=`<polygon points="${r},${i-9} ${r+7},${i} ${r},${i+9} ${r-7},${i}" fill="#7DFFB0"/>`}if(C.act===3)for(let t of w.messages){if(t.T0>e)continue;let r=Math.min(1,(e-t.T0)/(t.T1-t.T0)),i=M(t.T0),a=y[t.from],o=M(t.T1),s=y[t.to],c=i+(o-i)*r,l=a+(s-a)*r;n+=`<line x1="${i}" y1="${a}" x2="${c}" y2="${l}" stroke="#F5EEFF" stroke-width="3" stroke-dasharray="7 5"${r>=1?` marker-end="url(#ah)"`:``}/>`,r<1&&(n+=`<rect x="${c-22}" y="${l-14}" width="44" height="28" fill="#FFE66D"/><text x="${c}" y="${l+6}" text-anchor="middle" class="px2" font-size="14" fill="#17102d">lc=${t.v}</text>`)}for(let t of w.events){if(t.T>e)continue;let r=M(t.T),i=y[t.node];n+=`<rect x="${r-11}" y="${i-11}" width="22" height="22" fill="${g[t.node]}" stroke="#17102d" stroke-width="3"/>
<text x="${r}" y="${i-20}" text-anchor="middle" font-size="16" font-weight="700" fill="#F5EEFF">${t.seq}. ${x(t.name)}</text>
<text x="${r}" y="${i+34}" text-anchor="middle" class="mono" font-size="15" fill="#FFE66D">ts ${m(t.ts)}</text>`}n+=`<rect x="10" y="${b.top}" width="200" height="${b.bot-b.top}" fill="#1f1340" stroke="#5421A8" stroke-width="4"/>
<text x="22" y="${b.top+30}" class="px2" font-size="14" fill="#F5EEFF">SELISIH JAM</text><text x="22" y="${b.top+54}" font-size="13" fill="#b9a8e6">lokal − nyata (s)</text>
<text x="22" y="${b.top+78}" font-size="13" fill="#b9a8e6">skala ±${w.maxD.toFixed(1)} s</text>
<line x1="${_}" y1="${b.zero}" x2="${v}" y2="${b.zero}" stroke="#7d6aa8" stroke-width="2"/>`;let r=55/w.maxD;l.forEach((t,i)=>{let a=w.samples.filter(t=>t.T<=e).map(e=>`${M(e.T).toFixed(1)},${(b.zero-e.d[i]*r).toFixed(1)}`);a.length>1&&(n+=`<polyline points="${a.join(` `)}" fill="none" stroke="${g[i]}" stroke-width="3"/>`)}),n+=`<line x1="${t}" y1="40" x2="${t}" y2="${b.bot}" stroke="#F5EEFF" stroke-width="2"/><rect x="${t-5}" y="34" width="10" height="10" fill="#F5EEFF"/>`,h(`#vis`).innerHTML=n}function I(){let e=w.events.filter(e=>e.T<=C.T+1e-9),t=e.map(e=>e.seq),n=(e,n,r,i)=>{let a=i&&n.some((e,n)=>e.seq!==t[n]);return`<div class="dm-tbl${i&&n.length>1?a?` bad`:` ok`:``}"><h3>${e}</h3><ol>${n.map((e,n)=>`<li class="${i&&e.seq!==t[n]?`x`:``}"><b style="color:${g[e.node]}">${e.seq}. ${x(e.name)}</b><span>${r(e)}</span></li>`).join(``)||`<li class="empty">belum ada event</li>`}</ol>
${i&&n.length>1?`<p>${a?`✗ URUTAN SALAH`:`✓ URUTAN BENAR`}</p>`:``}</div>`},r=n(`URUTAN NYATA`,e,e=>`${l[e.node].name} • nyata ${m(e.T)}`,!1);r+=n(`URUT PER TIMESTAMP`,[...e].sort((e,t)=>e.ts-t.ts),e=>`ts ${m(e.ts)}`,!0),C.act===3&&(r+=n(`URUT PER LAMPORT`,[...e].sort((e,t)=>e.lc-t.lc),e=>`LC = ${e.lc}`,!0)),h(`#tables`).innerHTML=r,h(`#tables`).classList.toggle(`three`,C.act===3)}function L(e){if(!e)return`Tekan PLAY atau STEP. Waktu nyata mulai 10:00:00, event pada detik ke-${w.times.map(e=>+e.toFixed(1)).join(`, `)}.`;if(e.kind===`end`)return C.act===3?`Selesai. Urutan per Lamport = urutan nyata, walau timestamp fisik kacau.`:`Selesai. Bandingkan kolom "Urutan nyata" dan "Urut per timestamp".`;if(e.kind===`sync`){let t=e.s;return`<b>${l[t.node].name} sinkron NTP</b><br>t0=${m(t.t0)} t1=${m(t.t1)}<br>t2=${m(t.t2)} t3=${m(t.t3)}<br>delay = ${(t.delay*1e3).toFixed(0)} ms, offset = ${S(t.offset*1e3,0)} ms → jam dikoreksi`}let t=e.e,n=`<b>${l[t.node].name}: "${x(t.name)}"</b><br>nyata ${m(t.T)} • timestamp ${m(t.ts)} (${S(t.ts-t.T)} s)`;if(C.act===3){n+=`<br>Lamport ${t.calc}`;let e=w.messages.find(e=>e.from===t.node);e&&(n+=e.calc?`<br>lalu ${e.calc}, kirim ke ${l[e.to].name}`:`<br>pesan lc=${e.v} dikirim ke ${l[e.to].name}`)}return n}function R(){let e=N(),t=C.act===1?[`JavaScript (demo ini)`,`Python (demo teman)`]:[`JavaScript (demo ini)`];C.tab>=t.length&&(C.tab=0),h(`#tabs`).innerHTML=t.map((e,t)=>`<button data-tab="${t}" class="${t===C.tab?`on`:``}">${e}</button>`).join(``);let n,r;if(C.tab===1)n=O,r=e?e.kind===`end`?A.end:A.ev:A.none;else{let t=D[C.act]();n=t.lines,r=t.hl(e)}h(`#code`).innerHTML=n.map((e,t)=>`<span class="${r.includes(t)?`hl`:``}"><i>${t+1}</i>${x(e)||` `}</span>`).join(``),h(`#code .hl`)?.scrollIntoView({block:`nearest`}),h(`#now`).innerHTML=L(e)}var z=``;function B(){F();let e=`${C.act}|${C.tab}|${w.actions.filter(e=>e.t<=C.T+1e-9).length}|${C.T>=w.end-1e-9}|${C.rB}|${C.rC}|${C.gap}|${C.iv}`;e!==z&&(z=e,I(),R()),h(`#b-play`).textContent=C.play?`PAUSE`:C.T>=w.end-1e-9?`ULANG`:`PLAY`}function V(e){C.act=e,C.T=0,C.play=!1,C.tab=0,document.querySelectorAll(`[data-act]`).forEach(t=>t.classList.toggle(`on`,+t.dataset.act===e)),document.body.classList.toggle(`sync`,e===2),h(`#story-t`).textContent=T[e][0],h(`#story`).textContent=T[e][1],j()}function H(){C.play=!1;let e=w.actions.find(e=>e.t>C.T+1e-9);C.T=e?e.t:w.end,C.dirty=!0}function U(){C.T>=w.end-1e-9&&(C.T=0),C.play=!C.play,C.dirty=!0}function W(e,t,n,r=e=>e.toFixed(2)){let i=h(e);i.value=C[n];let a=()=>{h(t).textContent=r(C[n])};a(),i.oninput=()=>{C[n]=+i.value,a(),j()}}W(`#rB`,`#oB`,`rB`),W(`#rC`,`#oC`,`rC`),W(`#gap`,`#oG`,`gap`,e=>`${e.toFixed(1)} s`),W(`#iv`,`#oI`,`iv`,e=>`${e.toFixed(1)} s`),h(`#speed`).onchange=e=>{C.speed=+e.target.value},h(`#b-play`).onclick=U,h(`#b-step`).onclick=H,h(`#b-reset`).onclick=()=>{C.T=0,C.play=!1,C.dirty=!0},document.querySelectorAll(`[data-act]`).forEach(e=>{e.onclick=()=>V(+e.dataset.act)}),h(`#tabs`).onclick=e=>{let t=e.target.closest(`[data-tab]`);t&&(C.tab=+t.dataset.tab,C.dirty=!0)},document.addEventListener(`keydown`,e=>{e.ctrlKey||e.metaKey||e.altKey||[`INPUT`,`SELECT`].includes(e.target.tagName)||(e.key===`Escape`?location.href=`./index.html#33`:e.key===` `?(e.preventDefault(),U()):e.key===`ArrowRight`?H():e.key===`r`||e.key===`R`?h(`#b-reset`).click():[`1`,`2`,`3`].includes(e.key)&&V(+e.key))});var G=performance.now();function K(e){let t=Math.min(.1,(e-G)/1e3);G=e,C.play&&(C.T=Math.min(w.end,C.T+t*C.speed),C.T>=w.end&&(C.play=!1),C.dirty=!0),C.dirty&&(C.dirty=!1,B()),requestAnimationFrame(K)}document.documentElement.style.overflow=`auto`,n(h(`#city`)),r(h(`#clouds`)),a(h(`#amb`)).intensity=.3;var q=new URLSearchParams(location.search);V(Math.min(3,Math.max(1,+q.get(`babak`)||1))),q.has(`end`)&&(C.T=w.end),requestAnimationFrame(K);