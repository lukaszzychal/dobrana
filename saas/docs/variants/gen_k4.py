# K4 mockups (Dobrana Studio): three layouts of the florist workspace + the widget on a sample florist site.
# Run: python3 gen_k4.py  (writes a/, b/, c/, widget/ index.html). Static mockups, not production code.
import html, os

OUT = os.path.dirname(os.path.abspath(__file__))
E = html.escape
IMG = "../../../../orders/web/public/img/{}.webp"

B = [
    ("koralowy-wieczor", "Koralowy Wieczór", 279, ["partner"], ["rocznica", "randka"], ["romantyczny", "elegancki"]),
    ("mala-wiosna", "Mała Wiosna", 249, ["partner", "przyjaciółka"], ["urodziny", "randka"], ["delikatny", "romantyczny"]),
    ("cieply-papier", "Ciepły Papier", 189, ["mama", "praca"], ["urodziny", "podziękowanie"], ["radosny", "naturalny"]),
    ("biala-karta", "Biała Karta", 159, ["mama", "praca"], ["podziękowanie", "bez okazji"], ["delikatny", "elegancki"]),
    ("rozowy-wiatr", "Różowy Wiatr", 219, ["przyjaciółka", "mama"], ["urodziny"], ["radosny", "romantyczny"]),
    ("gesty-ogrod", "Gęsty Ogród", 269, ["partner", "mama"], ["rocznica", "podziękowanie"], ["elegancki", "naturalny"]),
    ("polna-laka", "Polna Łąka", 169, ["przyjaciółka", "partner"], ["randka", "bez okazji"], ["naturalny", "radosny"]),
    ("sloneczna", "Słoneczna", 149, ["mama", "praca"], ["urodziny", "podziękowanie"], ["radosny", "naturalny"]),
]
WEIGHTS = [("Dla kogo", 3), ("Okazja", 3), ("Nastrój", 2), ("Budżet", 2)]
RANK = [("Ciepły Papier", 10), ("Słoneczna", 9), ("Biała Karta", 7)]

STYLE = """
.sbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.ws{font:500 14px/20px var(--sans);color:var(--mid)}
.pill{display:inline-flex;align-items:center;gap:6px;padding:4px 8px;border:1px solid var(--rule);border-radius:2px;font:500 12px/16px var(--sans);letter-spacing:.06em;text-transform:uppercase}
.pill.pro{border-color:var(--poppy);color:var(--poppy)}
.note-login{font-size:14px;line-height:20px;color:var(--mid);border-left:3px solid var(--green);padding:8px 12px;background:var(--card)}
.thumb{width:56px;height:70px;object-fit:cover;border-radius:2px;background:var(--paper);flex:0 0 auto}
.tags{display:flex;flex-wrap:wrap;gap:6px}.tg{font-size:13px;line-height:18px;padding:2px 8px;background:var(--paper);border-radius:2px}
.range{display:grid;grid-template-columns:110px 1fr 28px;align-items:center;gap:12px;min-height:44px}.range input{width:100%;accent-color:var(--poppy)}
.rank{list-style:none;margin:0;padding:0;display:grid;gap:6px}.rank li{display:flex;justify-content:space-between;padding:8px 12px;background:var(--card);border:1px solid var(--rule);border-radius:2px}
.rank li:first-child{border-color:var(--poppy)}
.code{font:13px/20px ui-monospace,Menlo,monospace;background:var(--green-deep);color:var(--ivory);padding:14px;border-radius:2px;overflow-x:auto;white-space:pre}
.upload{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.upload button[disabled]{opacity:1;background:var(--paper);color:var(--mid);border:1px dashed var(--rule);cursor:not-allowed}
.lock{font-size:13px;line-height:18px;color:var(--mid)}
.layA>*,.layB>*,.layC>*,.card{min-width:0}
.card{background:var(--card);border:1px solid var(--rule);border-radius:2px;padding:16px}
.sec h2{font-size:26px;line-height:32px;margin-bottom:10px}
.phone{width:300px;max-width:100%;border:10px solid var(--ink);border-radius:28px;background:var(--ivory);padding:14px;margin-inline:auto}
.phone h3{font-size:22px;line-height:28px}.opt{display:block;width:100%;text-align:left;min-height:44px;padding:10px 12px;margin-top:8px;border:1px solid var(--rule);border-radius:2px;background:var(--card);font:inherit;font-size:15px}
.opt.on{border-color:var(--poppy);box-shadow:inset 0 0 0 1px var(--poppy)}
"""

def page(title, body, style=""):
    return f'''<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>{E(title)}</title><link rel="stylesheet" href="../shared.css"><style>{STYLE}{style}</style></head><body>
<div class="demo-bar">Demo: Dobrana Studio, kreator bukietów dla kwiaciarni. Płatności w trybie testowym</div>
<header class="top"><div class="wrap sbar" style="justify-content:space-between"><span class="sbar"><span class="logo">Dobrana Studio</span><span class="ws">Pracownia demo „Kwiaty u Ani”</span></span><span class="pill">Plan darmowy · 14 dni Pro gratis</span></div></header>
{body}
</body></html>'''

def tags(b):
    return '<div class="tags">' + "".join(f'<span class="tg">{E(t)}</span>' for t in b[3] + b[4] + b[5]) + "</div>"

def row(b, sel=False):
    return f'''<li class="brow{' sel' if sel else ''}"><img class="thumb" src="{IMG.format(b[0])}" alt=""><div class="bmeta"><h3>{E(b[1])}</h3><p class="hint" style="margin:2px 0 6px">{b[2]} zł</p>{tags(b)}</div></li>'''

def editor(b):
    return f'''<div class="card"><p class="label">Edycja bukietu</p><h2 style="font-size:28px;line-height:34px;margin:4px 0 12px">{E(b[1])}</h2>
<div class="field"><label for="n">Nazwa</label><input id="n" value="{E(b[1])}"></div>
<div class="field" style="margin-top:12px"><label for="p">Cena (zł)</label><input id="p" value="{b[2]}" inputmode="numeric"></div>
<p class="label" style="margin-top:16px">Zdjęcie</p><div class="upload"><img class="thumb" src="{IMG.format(b[0])}" alt=""><button class="btn ghost" type="button">Wybierz z galerii</button><button class="btn" type="button" disabled aria-describedby="lock">Wgraj własne zdjęcie</button></div>
<p class="lock" id="lock">Wgrywanie jest zablokowane w demo. W produkcji: plik JPG/PNG/WebP do 5 MB, zapis w R2.</p>
<p class="label" style="margin-top:16px">Dla kogo · okazja · nastrój</p>{tags(b)}
<div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap"><button class="btn" type="button">Zapisz</button><button class="btn ghost" type="button">Ukryj w kreatorze</button></div></div>'''

def weights():
    rows = "".join(f'<div class="range"><label for="w{i}">{n}</label><input id="w{i}" type="range" min="0" max="5" value="{v}"><b>{v}</b></div>' for i, (n, v) in enumerate(WEIGHTS))
    rank = "".join(f"<li><span>{i+1}. {E(n)}</span><b>{p} pkt</b></li>" for i, (n, p) in enumerate(RANK))
    return f'''<div class="card"><p class="label">Zasady dopasowania</p><h2 style="font-size:28px;line-height:34px;margin:4px 0 12px">Co liczy się bardziej?</h2>{rows}
<p class="label" style="margin-top:16px">Podgląd: mama, urodziny, radosny, do 200 zł</p><ol class="rank">{rank}</ol></div>'''

def widget_code():
    return '''<div class="card"><p class="label">Widżet na Twoją stronę</p><h2 style="font-size:28px;line-height:34px;margin:4px 0 12px">Wklej jedną linijkę</h2>
<pre class="code">&lt;script src="https://dobrana-studio.lukaszzychal.dev/w.js"
        data-studio="ks_7f3a…" async&gt;&lt;/script&gt;</pre>
<div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap"><button class="btn" type="button">Kopiuj kod</button><a class="btn ghost" href="../widget/index.html">Zobacz na stronie testowej</a></div></div>'''

def phone():
    return '''<div class="phone" aria-label="Podgląd widżetu"><p class="label">Krok 3 z 4</p><h3>Jaki ma być nastrój?</h3>
<button class="opt" type="button">Romantyczny</button><button class="opt on" type="button">Radosny</button><button class="opt" type="button">Delikatny</button>
<p class="hint" style="margin-top:12px">Na razie pasuje: <b>Ciepły Papier</b></p></div>'''

LOGIN = '<p class="note-login">Wchodzisz przez link z kluczem, zapamiętany w tej przeglądarce. W prawdziwym produkcie zamiast tego byłoby logowanie (link e-mail albo passkey). W demo chodzi o to, żeby nie trzeba było niczego wypełniać.</p>'

# A: list + details (classic admin with side navigation)
navA = "".join(f'<a href="#" class="nav{" on" if i == 0 else ""}">{n}</a>' for i, n in enumerate(["Bukiety", "Dopasowanie", "Widżet", "Plan", "Statystyki"]))
styleA = """.layA{display:grid;gap:16px;padding-block:16px 48px}.navs{display:flex;gap:6px;overflow-x:auto}.nav{flex:0 0 auto;min-height:44px;display:inline-flex;align-items:center;padding:0 14px;border:1px solid var(--rule);border-radius:2px;color:var(--ink);text-decoration:none;font-size:15px}.nav.on{background:var(--green);color:var(--ivory);border-color:var(--green)}
.blist{list-style:none;margin:0;padding:0;display:grid;gap:8px}.brow{display:flex;gap:12px;padding:10px;background:var(--card);border:1px solid var(--rule);border-radius:2px}.brow h3{font-size:20px;line-height:24px}.brow.sel{border-color:var(--poppy);box-shadow:inset 0 0 0 1px var(--poppy)}
@media (min-width:1000px){.layA{grid-template-columns:200px minmax(0,1fr) 420px;align-items:start}.navs{flex-direction:column}}"""
bodyA = f'''<main class="wrap layA"><nav class="navs" aria-label="Sekcje pracowni">{navA}</nav>
<section class="sec"><div class="sbar" style="justify-content:space-between;margin-bottom:10px"><h2>Bukiety <span class="hint">8 z 8 w planie darmowym</span></h2><button class="btn ghost" type="button">Dodaj bukiet</button></div>
<ul class="blist">{"".join(row(b, i == 2) for i, b in enumerate(B))}</ul><div style="margin-top:14px">{LOGIN}</div></section>
<aside>{editor(B[2])}</aside></main>'''
open(f"{OUT}/a/index.html", "w").write(page("K4 A: lista i szczegóły", bodyA, styleA))

# B: workshop with a live widget preview always in view
styleB = """.layB{display:grid;gap:18px;padding-block:16px 96px}.tabs{display:flex;gap:6px}.tab{min-height:44px;display:inline-flex;align-items:center;padding:0 14px;border:1px solid var(--rule);border-radius:2px;font-size:15px}.tab.on{background:var(--green);color:var(--ivory);border-color:var(--green)}
.chips{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}.chip{flex:0 0 auto;display:flex;gap:8px;align-items:center;padding:6px 10px 6px 6px;border:1px solid var(--rule);border-radius:2px;background:var(--card);font-size:15px}.chip img{width:36px;height:44px;object-fit:cover;border-radius:2px}.chip.on{border-color:var(--poppy)}
.previewbar{position:fixed;left:0;right:0;bottom:0;background:#fffaf0;border-top:2px solid var(--poppy);padding:10px var(--pad);display:flex;justify-content:space-between;align-items:center;gap:12px}
.pv{display:none}
@media (min-width:1000px){.layB{grid-template-columns:minmax(0,1fr) 360px;align-items:start}.pv{display:block;position:sticky;top:16px}.previewbar{display:none}}"""
chips = "".join(f'<span class="chip{" on" if i == 2 else ""}"><img src="{IMG.format(b[0])}" alt="">{E(b[1])}</span>' for i, b in enumerate(B))
bodyB = f'''<main class="wrap layB"><div><nav class="tabs" aria-label="Edytujesz"><span class="tab on">Bukiety</span><span class="tab">Wagi</span><span class="tab">Widżet</span></nav>
<div class="chips" style="margin:14px 0">{chips}</div>{editor(B[2])}<div style="margin-top:16px">{weights()}</div><div style="margin-top:16px">{LOGIN}</div></div>
<aside class="pv"><p class="label" style="margin-bottom:8px">Tak widzi to klient · na żywo</p>{phone()}<p class="hint" style="text-align:center;margin-top:10px">Zmiany w bukietach i wagach od razu w podglądzie.</p></aside></main>
<div class="previewbar"><span><b>Podgląd widżetu</b><br><span class="hint" style="margin:0">Na razie pasuje: Ciepły Papier</span></span><button class="btn" type="button">Pokaż ↑</button></div>'''
open(f"{OUT}/b/index.html", "w").write(page("K4 B: warsztat z podglądem", bodyB, styleB))

# C: launch checklist first, then the tools behind each step
steps = [("Bukiety", "8 bukietów z przykładu. Popraw ceny i zdjęcia.", True),
         ("Dopasowanie", "Ustaw, co liczy się bardziej: okazja czy nastrój.", True),
         ("Widżet", "Skopiuj jedną linijkę na swoją stronę.", False),
         ("Plan", "14 dni Pro za darmo, potem 49 zł/mies. albo plan darmowy.", False)]
stepsH = "".join(f'''<li class="step{' done' if d else ''}{' cur' if i == 2 else ''}"><span class="n">{"✓" if d else i+1}</span><div><h3>{E(t)}</h3><p class="hint" style="margin:2px 0 0">{E(x)}</p></div></li>''' for i, (t, x, d) in enumerate(steps))
styleC = """.layC{display:grid;gap:18px;padding-block:16px 48px}.steps{list-style:none;margin:0;padding:0;display:grid;gap:10px}.step{display:flex;gap:14px;align-items:flex-start;padding:14px;background:var(--card);border:1px solid var(--rule);border-radius:2px}.step h3{font-size:22px;line-height:28px}
.step .n{flex:0 0 36px;height:36px;display:grid;place-items:center;border:1px solid var(--rule);border-radius:50%;font:500 15px/1 var(--sans)}.step.done .n{background:var(--green);color:var(--ivory);border-color:var(--green)}.step.cur{border-color:var(--poppy);box-shadow:inset 0 0 0 1px var(--poppy)}
.prog{height:4px;background:var(--rule);margin:8px 0 16px}.prog i{display:block;height:4px;width:50%;background:var(--poppy)}
@media (min-width:1000px){.layC{grid-template-columns:420px minmax(0,1fr);align-items:start}}"""
bodyC = f'''<main class="wrap layC"><section><h1 style="font-size:clamp(30px,5vw,40px);line-height:1.1">Uruchom kreator na swojej stronie</h1><div class="prog" aria-label="Postęp: 2 z 4"><i></i></div><ol class="steps">{stepsH}</ol><div style="margin-top:14px">{LOGIN}</div></section>
<section style="display:grid;gap:16px">{widget_code()}{phone()}</section></main>'''
open(f"{OUT}/c/index.html", "w").write(page("K4 C: kroki uruchomienia", bodyC, styleC))

# Widget on a sample florist site (same for every variant)
styleW = """.site{font-family:Georgia,serif;background:#fff;color:#222}.site header{padding:16px var(--pad);border-bottom:1px solid #ddd;display:flex;justify-content:space-between}.site h1{font:400 34px/1.15 Georgia,serif;margin:24px 0 8px}
.wbox{border:1px solid var(--rule);border-radius:2px;background:var(--ivory);padding:18px;margin:16px 0;font-family:var(--sans)}.wbox h2{font-size:26px;line-height:32px}.mark{font-size:12px;color:var(--mid);margin-top:10px}"""
bodyW = f'''<div class="site"><header><b>Kwiaty u Ani</b><span>Kontakt</span></header><main class="wrap" style="padding-block:8px 48px"><p style="color:#666">Przykładowa strona florysty (fikcyjna). Poniżej widżet osadzony jedną linijką.</p><h1>Nie wiesz, jakie kwiaty wybrać?</h1>
<div class="wbox"><p class="label">Kreator bukietu · krok 1 z 4</p><h2>Dla kogo są kwiaty?</h2><button class="opt" type="button">Dla partnera</button><button class="opt on" type="button">Dla mamy</button><button class="opt" type="button">Dla przyjaciółki</button><button class="opt" type="button">Do pracy</button>
<p class="mark">Kreator: Dobrana Studio (plan darmowy)</p></div></main></div>'''
open(f"{OUT}/widget/index.html", "w").write(page("K4: widżet na stronie florysty", bodyW, styleW))
print("ok")
