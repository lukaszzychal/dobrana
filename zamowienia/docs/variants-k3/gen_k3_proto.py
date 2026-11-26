# Klikalny prototyp R2-3 (po uwagach autora 2026-11-26): działające przyciski, arkusz z zamykaniem, wspólny stan Kolejka/Tablica.
# Korzysta z danych i funkcji rundy 2 (gen_k3_r2.py).
import os
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, "gen_k3_r2.py"), encoding="utf-8").read())

def ticket_p(o):
    return f'''<section class="ticket" aria-labelledby="th">
<div class="row"><p class="label">Twoje zamówienie testowe · dziś {o["win"]}</p><button class="close" id="close" type="button" aria-label="Zamknij">×</button></div>
<h2 id="th">{E(o["b"])}{q(o)}</h2>
<p class="bil">„{E(o["note"])}”</p>
<p class="to">Dla: <b>{E(o["to"])}</b>, {E(o["street"])} · <span class="num">{o["num"]}</span></p>
<p>Status: <span data-mst class="st paid">Opłacone</span></p>
<button class="btn wide" type="button" data-act>Zacznij układać</button>
<ol class="steps" aria-label="Etapy zamówienia"><li class="on">Opłacone</li><li>Układane</li><li>W drodze</li><li>Dostarczone</li></ol>
<p class="howto">Przesuwasz tylko swoje zamówienie. Przykładowe zmieniają się same. <button class="linkbtn" id="reset" type="button">Zacznij od nowa</button></p></section>'''

css_p = css_t + """.sheet{left:50%;right:auto;transform:translateX(-50%);width:min(100%,560px);padding:0 0 calc(12px + env(safe-area-inset-bottom))}
.close{min-width:44px;min-height:44px;border:1px solid var(--rule);background:transparent;border-radius:2px;font-size:24px;line-height:1;color:var(--ink);cursor:pointer}
.linkbtn{background:none;border:0;padding:0;color:inherit;text-decoration:underline;text-underline-offset:3px;font:inherit;cursor:pointer;min-height:24px}
button.minelink{width:100%;text-align:left;background:transparent;font:inherit;cursor:pointer}
button.what{background:none;border:0;text-align:left;cursor:pointer;font:inherit;padding:0}
.btn:disabled{background:var(--paper);color:var(--mid);cursor:default}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}"""

bar_p = '<div class="bar" role="region" aria-label="Twoje zamówienie"><button class="what" type="button" data-open aria-haspopup="dialog">Twoje · 14–16 · <span data-mst class="st paid">Opłacone</span><b>Słoneczna ↑</b></button><button class="btn" type="button" data-act>Zacznij układać</button></div>'
sheet_p = f'<div class="scrim" id="scrim" hidden></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="th" hidden>{ticket_p(mine)}</div><p class="sr" id="live" aria-live="polite"></p><script src="proto.js"></script>'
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
# Stary statyczny arkusz: przekierowanie do prototypu z otwartym arkuszem (zrzuty i README go używały).
open(f"{OUT}/r2-3/arkusz.html", "w").write('<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=index.html#arkusz"><title>Arkusz</title><a href="index.html#arkusz">Prototyp z otwartym arkuszem</a>')
print("prototyp ok")
