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

css_p = css_t + """.sheet{left:50%;right:auto;transform:translateX(-50%);width:min(100%,560px);padding:0 0 calc(12px + env(safe-area-inset-bottom))}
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
