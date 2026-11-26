# Klikalny prototyp R2-3 (po uwagach autora 2026-11-26): działające przyciski, arkusz z zamykaniem, wspólny stan Kolejka/Tablica.
# Korzysta z danych i funkcji rundy 2 (gen_k3_r2.py).
import os
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, "gen_k3_r2.py"), encoding="utf-8").read())

import json
REC = json.load(open(os.path.join(HERE, "..", "..", "src", "data", "recipes.json"), encoding="utf-8"))
IDS = {"Koralowy Wieczór":"koralowy-wieczor","Mała Wiosna":"mala-wiosna","Ciepły Papier":"cieply-papier","Biała Karta":"biala-karta","Różowy Wiatr":"rozowy-wiatr","Gęsty Ogród":"gesty-ogrod","Polna Łąka":"polna-laka","Słoneczna":"sloneczna"}
IMG = lambda o: f"../../../web/public/img/{IDS[o['b']]}.webp"
mine.update(phone="600 100 200", flat="m. 4", street="ul. Puławska 12", courier="Domofon 4, drugie piętro.", surprise=False)

def ticket_p(o):
    r = REC[IDS[o["b"]]]
    items = "".join(f"<li>{E(x)}</li>" for x in r["items"])
    return f'''<section class="ticket" aria-labelledby="th">
<div class="row top"><p class="label">Twoje zamówienie testowe</p><button class="close" id="close" type="button" aria-label="Zamknij">×</button></div>
<p>Status: <span data-mst class="st paid">Opłacone</span> · dostawa dziś {o["win"]}, wyjazd 14:00</p>
<div class="acts"><button class="btn wide" type="button" data-act>Zacznij układać</button><button class="linkbtn undo" type="button" data-undo hidden>Cofnij</button></div>
<ol class="steps" aria-label="Etapy zamówienia"><li class="on">Opłacone</li><li>Układane</li><li>W drodze</li><li>Dostarczone</li></ol>
<div class="sec"><h3>Co ułożyć</h3><div class="what2"><img src="{IMG(o)}" alt="" width="96" height="120"><div><p class="bk">Bukiet <span class="qn">× {o["q"]}</span><b id="th">{E(o["b"])}</b></p><ul class="rec">{items}</ul><p class="meta">{E(r["size"])} · {E(r["wrap"])}</p></div></div></div>
<div class="sec"><h3>Bilecik do napisania</h3><p class="bil">„{E(o["note"])}”</p></div>
<div class="sec"><h3>Dostawa</h3><dl class="dl"><div><dt>Numer</dt><dd>{o["num"]}</dd></div><div><dt>Odbiorca</dt><dd>{E(o["to"])}, tel. {o["phone"]}</dd></div><div><dt>Adres</dt><dd>{E(o["street"])} {o["flat"]}, Warszawa</dd></div><div><dt>Dla kuriera</dt><dd>{E(o["courier"])}</dd></div><div><dt>Niespodzianka</dt><dd>nie (kurier może zadzwonić wcześniej)</dd></div></dl></div>
<p class="howto">Przesuwasz tylko swoje zamówienie; przykładowe zmieniają się same. Pomyłka? „Cofnij” wraca o jeden etap. <button class="linkbtn" id="reset" type="button">Zacznij od nowa</button></p></section>'''

def mini(o):
    lab, cls, _ = ST[o["st"]]
    tags = ('<span class="tag surprise">Niespodzianka</span>' if o.get("surprise") else "") + '<span class="tag">Przykład</span>'
    warn = f'<p class="warn">Kurier: {E(o["warn"])}</p>' if o.get("warn") else ""
    r = REC[IDS[o["b"]]]
    return f'''<article class="ocard mini{" done-card" if o["st"]=="done" else ""}"><div class="mrow"><img src="{IMG(o)}" alt="" width="56" height="70" loading="lazy"><div class="mbody"><h3>{E(o["b"])}{q(o)}</h3><span class="st {cls}">{lab}</span><p class="meta">{E(", ".join(r["items"][:2]))}…</p></div></div>
<p class="note sm">„{E(o["note"])}”</p><p class="to">Dla: <b>{E(o["to"])}</b>, {E(o["street"])}</p>{warn}<div class="row"><span class="num">{o["num"]}</span><span class="tags">{tags}</span></div></article>'''

css_p = css_t + """.sheet{left:0;right:0;margin:0 auto;width:min(100%,560px);padding:0 0 calc(12px + env(safe-area-inset-bottom))}
/* Komputer: arkusz jako panel z prawej, pełna wysokość (bez centrowania przez transform, które gryzło się z animacją). */
@media (min-width:900px){.sheet{inset:0 0 0 auto;margin:0;width:480px;max-height:none;padding:0}.sheet .ticket{height:100%;max-height:none;border-width:0 0 0 2px;border-radius:0;box-shadow:-12px 0 40px rgba(0,0,0,.18)}.sheet .ticket::before{display:none}}
.close{min-width:44px;min-height:44px;border:1px solid var(--rule);background:transparent;border-radius:2px;font-size:24px;line-height:1;color:var(--ink);cursor:pointer}
.linkbtn{background:none;border:0;padding:0;color:inherit;text-decoration:underline;text-underline-offset:3px;font:inherit;cursor:pointer;min-height:24px}
button.minelink{width:100%;text-align:left;background:transparent;font:inherit;cursor:pointer}
button.what{background:none;border:0;text-align:left;cursor:pointer;font:inherit;padding:0}
.btn:disabled{background:var(--paper);color:var(--mid);cursor:default}
.sec{border-top:1px dashed var(--rule);padding-top:12px;display:grid;gap:8px}.sec h3{font:500 12px/16px var(--sans);letter-spacing:.1em;text-transform:uppercase;color:var(--mid)}
.what2{display:flex;gap:14px;align-items:flex-start}.what2 img{width:96px;height:120px;object-fit:cover;border-radius:2px;flex:0 0 auto}.bk{font-size:15px}.bk b{font:400 26px/30px var(--serif);display:block}
.rec{margin:6px 0;padding-left:18px;font-size:15px;line-height:22px}.meta{font-size:14px;line-height:20px;color:var(--mid)}
.dl{display:grid;gap:6px;margin:0}.dl div{display:flex;gap:12px}.dl dt{flex:0 0 104px;font-size:14px;color:var(--mid)}.dl dd{margin:0;font-size:15px}
.ticket .row.top{flex-wrap:nowrap;align-items:flex-start}.ticket .row.top .label{flex:1;min-width:0}.qn{color:var(--mid)}.acts{display:grid;gap:6px}.undo{justify-self:start;min-height:44px;color:var(--mid)}
.mrow{display:flex;gap:12px;align-items:flex-start}.mrow img{width:56px;height:70px;object-fit:cover;border-radius:2px;flex:0 0 auto}.mbody{flex:1;min-width:0;display:grid;gap:2px}
.ticket .bil{font:italic 400 22px/30px var(--serif);border:0;padding:0}
.sheet .ticket{max-height:88vh;overflow:auto}
@media (min-width:900px){.bar{width:560px}}.bar .what{white-space:normal}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}"""

bar_p = '<div class="bar" role="region" aria-label="Twoje zamówienie"><button class="what" type="button" data-open aria-haspopup="dialog">Twoje · 14–16 · <span data-mst class="st paid">Opłacone</span><b>Słoneczna ↑</b></button><button class="btn" type="button" data-act>Zacznij układać</button></div>'
sheet_p = f'<div class="scrim" id="scrim" hidden></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="th" hidden>{ticket_p(mine)}</div><p class="sr" id="live" aria-live="polite"></p><script src="proto.js?v={int(os.path.getmtime(os.path.join(OUT, "r2-3", "proto.js")))}"></script>'
mine_q = '<button class="minelink" type="button" data-open aria-haspopup="dialog">Twoje zamówienie: <b>Słoneczna</b> · <span data-mst class="st paid">Opłacone</span> · szczegóły ↑</button>'

def queue_p():
    old = '<a class="minelink" href="#twoje">Twoje zamówienie: <b>Słoneczna</b> · Opłacone ↑</a>'
    html = queue(skip_mine=True)
    assert old in html
    return html.replace(old, mine_q)

def board_p():
    out = []
    for k, n in [("paid", "Do ułożenia"), ("prep", "Układane"), ("way", "W drodze"), ("done", "Dostarczone")]:
        lst = [o for o in O if o["st"] == k and not o.get("mine")]
        mine_html = '<button class="minelink" id="mineCard" type="button" data-open aria-haspopup="dialog">Twoje zamówienie: <b>Słoneczna</b> · 14–16 · szczegóły ↑</button>' if k == "paid" else ""
        out.append(f'<section class="col" data-st="{k}"><h2>{n} <span>{len(lst)}</span></h2><div class="list">{mine_html}{"".join(mini(o) for o in lst)}</div></section>')
    return '<div class="cols">' + "".join(out) + '</div>'

open(f"{OUT}/r2-3/index.html", "w").write(page("K3 R2-3: kolejka (prototyp)", f'<main class="wrap page">{DAY}{TOG("q")}<div class="wins">{queue_p()}</div></main>{bar_p}{sheet_p}', css_p))
open(f"{OUT}/r2-3/tablica.html", "w").write(page("K3 R2-3: tablica (prototyp)", f'<main class="wrap page">{DAY}{TOG("t")}{board_p()}</main>{bar_p}{sheet_p}', css_p))
# --- Oś ruchu (2026-11-26): przełącznik wariantu ruchu (tylko makieta), symulacja nowego zamówienia, toast. ---
NEW = dict(num="DB-1124-B7C8D9", win="14–16", b="Różowy Wiatr", q=1, note="Spóźnione, ale z serca. Wszystkiego dobrego!", to="Kasia", street="ul. Nowowiejska", st="paid")
MOTION_UI = ('<aside class="mock" aria-label="Makieta: porównanie wariantów ruchu"><p class="mtitle">Porównanie ruchu (tylko makieta)</p>'
  '<div class="mseg"><a data-motion="spokojny" href="?ruch=spokojny">1 Spokojny</a><a data-motion="fizyczny" href="?ruch=fizyczny">2 Fizyczny</a><a data-motion="bilecik" href="?ruch=bilecik">3 Bilecik</a><a data-motion="polaczenie" href="?ruch=polaczenie">4 Połączenie (rekomendacja)</a></div>'
  '<ol class="msteps"><li><button class="btn ghost" id="simulate" type="button">Symuluj nowe zamówienie</button></li><li>Kliknij czerwony przycisk w pasku na dole</li><li>Kliknij nazwę bukietu w pasku (otwiera arkusz)</li></ol></aside>')
EXTRA = f'<template id="newOrder">{mini(NEW)}</template><div class="toast" id="toast" role="status" hidden></div>'
MCSS = """.mock{border:2px dashed var(--green);background:#eef4ef;padding:12px 14px;margin:0 0 16px;display:grid;gap:10px;font-size:15px}
.mtitle{font:600 13px/16px var(--sans);letter-spacing:.08em;text-transform:uppercase;color:var(--green)}
.mseg{display:flex;flex-wrap:wrap;gap:6px}.mseg a{min-height:44px;display:inline-flex;align-items:center;padding:0 16px;border:1px solid var(--green);border-radius:2px;color:var(--green);text-decoration:none;background:var(--ivory);font-weight:500}.mseg a[aria-current]{background:var(--green);color:var(--ivory)}
.msteps{margin:0;padding-left:20px;display:grid;gap:6px;color:var(--ink)}.msteps .btn{min-height:44px;padding:0 14px;font-size:15px}
@media (min-width:900px){.mock{grid-template-columns:auto auto 1fr;align-items:center;gap:10px 18px}.msteps{grid-auto-flow:column;gap:18px}
html[data-motion=fizyczny] .sheet.open .ticket{animation-name:mRight}html[data-motion=bilecik] .sheet.open .ticket{transform-origin:100% 50%;animation-name:mFold}}
@keyframes mRight{from{transform:translateX(100%)}to{transform:none}}
@keyframes mFold{from{opacity:.2;transform:scaleX(.6)}to{opacity:1;transform:none}}
.toast[hidden]{display:none!important}.toast{bottom:auto;top:72px}
.ocard{position:relative}.stamp{position:absolute;right:12px;top:50%;font:600 13px/1 var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--poppy);border:2px solid var(--poppy);padding:6px 8px;border-radius:2px;pointer-events:none;opacity:0;background:#fffaf0;box-shadow:0 2px 8px rgba(0,0,0,.12)}
.steps li{transition:border-color .3s var(--ease)}
/* 1 Spokojny: zanikanie i krótkie podświetlenie */
[data-motion=spokojny] .is-new{animation:mFade .45s var(--ease) both,mGlow 1.8s ease-out .1s}
[data-motion=spokojny] .is-moved{animation:mFade .35s var(--ease) both}
[data-motion=spokojny] .sheet.open{animation:mFade .2s var(--ease) both}
/* 2 Fizyczny: wjazd z rozsunięciem listy, przesunięcie między kolumnami (FLIP), arkusz z dołu */
[data-motion=fizyczny] .is-new{animation:mGrow .42s var(--ease) both}
[data-motion=fizyczny] .sheet.open .ticket{animation:mUp .32s var(--ease) both}
[data-motion=fizyczny] button.minelink.is-moved,[data-motion=fizyczny] .bar.is-moved{animation:mNudge .4s var(--ease)}
.minelink{position:relative}
@keyframes mNudge{0%{transform:translateX(0)}40%{transform:translateX(8px)}100%{transform:none}}
[data-motion=fizyczny] .scrim:not([hidden]){animation:mFade .2s linear both}
/* 3 Bilecik: zamówienie spada jak karteczka, pieczątka przy zmianie statusu, arkusz rozkłada się */
[data-motion=bilecik] .is-new{animation:mDrop .55s cubic-bezier(.34,1.4,.64,1) both}
/* 4 Połączenie: karteczka dla nowego zamówienia, przejazd karty w Tablicy (JS), w Kolejce mała krótka pieczątka na krawędzi (nie zasłania tekstu) */
[data-motion=polaczenie] .is-new{animation:mDrop .55s cubic-bezier(.34,1.4,.64,1) both}
[data-motion=polaczenie] button.minelink .stamp{top:-11px;right:10px;font-size:11px;padding:3px 6px;border-width:1.5px}
[data-motion=polaczenie] button.minelink:not(#mineCard).is-moved .stamp{animation:mStampSm .75s var(--ease) both}
@keyframes mStampSm{0%{opacity:0;transform:scale(1.3) rotate(-5deg)}25%{opacity:1;transform:scale(1) rotate(-5deg)}75%{opacity:1;transform:rotate(-5deg)}100%{opacity:0;transform:rotate(-5deg)}}
[data-motion=bilecik] .is-moved .stamp,[data-motion=bilecik] .bar.is-moved .stamp{animation:mStamp .9s var(--ease) both}
[data-motion=bilecik] .sheet.open .ticket{transform-origin:50% 0;animation:mUnfold .34s var(--ease) both}
@keyframes mFade{from{opacity:0}to{opacity:1}}
@keyframes mGlow{0%{box-shadow:0 0 0 3px rgba(168,47,28,.35)}100%{box-shadow:0 0 0 0 rgba(168,47,28,0)}}
@keyframes mGrow{from{opacity:0;transform:translateY(-14px);max-height:0}to{opacity:1;transform:none;max-height:420px}}
@keyframes mUp{from{transform:translateY(100%)}to{transform:none}}
@keyframes mDrop{from{opacity:0;transform:translateY(-28px) rotate(-3deg)}to{opacity:1;transform:none}}
@keyframes mStamp{0%{opacity:0;transform:translateY(-50%) scale(1.6) rotate(-8deg)}35%{opacity:1;transform:translateY(-50%) scale(1) rotate(-8deg)}80%{opacity:1}100%{opacity:0;transform:translateY(-50%) scale(1) rotate(-8deg)}}
@keyframes mUnfold{from{opacity:.2;transform:scaleY(.55)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}"""
for name in ("index.html", "tablica.html"):
    fp = f"{OUT}/r2-3/{name}"
    h = open(fp, encoding="utf-8").read()
    h = h.replace('</nav>', '</nav>' + MOTION_UI, 1).replace('<script src="proto.js', EXTRA + '<script src="proto.js', 1).replace('</style>', MCSS + '</style>', 1)
    open(fp, "w", encoding="utf-8").write(h)

# Numer wersji w odnośnikach między widokami: przeglądarka nie użyje starej kopii strony z pamięci podręcznej.
import time
VER = str(int(time.time()))
for name in ("index.html", "tablica.html"):
    fp = f"{OUT}/r2-3/{name}"
    h = open(fp, encoding="utf-8").read().replace('href="index.html"', f'href="index.html?v={VER}"').replace('href="tablica.html"', f'href="tablica.html?v={VER}"')
    open(fp, "w", encoding="utf-8").write(h)
print("wersja", VER)
# Stary statyczny arkusz: przekierowanie do prototypu z otwartym arkuszem (zrzuty i README go używały).
open(f"{OUT}/r2-3/arkusz.html", "w").write('<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=index.html#arkusz"><title>Arkusz</title><a href="index.html#arkusz">Prototyp z otwartym arkuszem</a>')
print("prototyp ok")
