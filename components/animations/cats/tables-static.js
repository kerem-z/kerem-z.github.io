// Static table designs. T() turns a small text format into a table; each item adds its own CSS.
// Rows are lines, cells are split by "|". "#" starts a head row, "=" a group row, "-" a total row.
// Cell marks: * best, ~ quiet, ^2: spans two columns, <: forces left.
const cell = (raw, tag) => {
  let x = raw.trim(), at = "", cl = [];
  const sp = x.match(/^\^(\d+):/);
  if (sp) { at = ` colspan="${sp[1]}"`; x = x.slice(sp[0].length); cl.push("span"); }
  if (x[0] === "*") { cl.push("best"); x = x.slice(1); }
  if (x[0] === "~") { cl.push("quiet"); x = x.slice(1); }
  if (/^[−+\-]?[\d][\d.,  ]*(%|°|×)?(\s*±\s*[\d.]+)?\**$/.test(x) || x === "–") cl.push("n");
  return `<${tag}${at}${cl.length ? ` class="${cl.join(" ")}"` : ""}>${x}</${tag}>`;
};
const T = (text, o = {}) => {
  const head = [], body = [];
  for (const line of text.trim().split("\n")) {
    const l = line.trim(), k = "#=-".includes(l[0]) && l[1] === " " ? l[0] : "";
    const cells = (k ? l.slice(2) : l).split("|");
    if (k === "#") head.push(`<tr>${cells.map((c) => cell(c, "th")).join("")}</tr>`);
    else body.push(`<tr class="${k === "=" ? "group" : k === "-" ? "total" : ""}">${cells.map((c, i) => cell(c, i === 0 && !o.plain ? "th" : "td")).join("")}</tr>`);
  }
  return `<div class="w">${o.cap ? `<p class="cap">${o.cap}</p>` : ""}<table class="${o.cls || ""}">${head.length ? `<thead>${head.join("")}</thead>` : ""}<tbody>${body.join("")}</tbody></table>${o.foot ? `<p class="foot">${o.foot}</p>` : ""}</div>`;
};
const base = `.stage{container-type:size;padding:4%}
.w{font-size:clamp(9px,min(3.7cqw,5.2cqh),19px);line-height:1.35;max-width:100%}
table{font-size:1em}th{font-weight:400;text-align:left}td,th{padding:.28em .7em;vertical-align:baseline}
.n{text-align:right;font-variant-numeric:tabular-nums lining-nums}.best{font-weight:600}.quiet{color:var(--faint)}
.cap{margin-bottom:.5em;color:var(--muted);font-size:.95em}.cap b{color:var(--ink);font-weight:600}.foot{margin-top:.5em;color:var(--muted);font-size:.84em}
thead th.span{text-align:center}svg{overflow:visible}`;
const items = [];
let group = "";
const add = (name, note, html, css = "", extra = {}) => items.push({ name, group, note, html, css: base + css, ...extra });

// ---- data (planets: NASA fact sheet; iris: Fisher 1936 means; blur: box blur counts of the owner's reproduction)
const planets = `# Planet|Diameter, km|Distance, AU|Year
Mercury|4 879|0.39|0.24
Venus|12 104|0.72|0.62
Earth|12 756|1.00|1.00
Mars|6 792|1.52|1.88
Jupiter|142 984|5.20|11.9`;
const iris = `# Species|Sepal length|Sepal width|Petal length|Petal width
setosa|5.01|3.43|1.46|0.25
versicolor|5.94|2.77|4.26|1.33
virginica|6.59|2.97|5.55|2.03`;
const sorts = `# Algorithm|Best|Average|Worst|Stable
Insertion|<i>n</i>|<i>n</i>²|<i>n</i>²|yes
Merge|<i>n</i> log <i>n</i>|<i>n</i> log <i>n</i>|<i>n</i> log <i>n</i>|yes
Heap|<i>n</i> log <i>n</i>|<i>n</i> log <i>n</i>|<i>n</i> log <i>n</i>|no
Quick|<i>n</i> log <i>n</i>|<i>n</i> log <i>n</i>|<i>n</i>²|no`;
const peaks = `# Mountain|Height, m|First climbed
Everest|8 849|1953
K2|8 611|1954
Kangchenjunga|8 586|1955
Lhotse|8 516|1956
Makalu|8 485|1955`;
const blurRows = { 3: [45, 44, 44, 44, 44], 5: [44, 44, 43, 41, 36], 7: [44, 42, 34, 25, 20], 9: [44, 36, 24, 17, 9] };
const blurSizes = [3, 5, 7, 9], blurZ = ["0.2", "0.4", "0.6", "0.8", "1.0"];
const blur = (f = (v) => v) => `# <i>s</i>|${blurZ.join("|")}\n` + blurSizes.map((s) => `${s}|${blurRows[s].map((v, i) => f(v, s, i)).join("|")}`).join("\n");
const moons = `# Planet|Known since|Rings
Saturn|antiquity|yes
Uranus|1781|yes
Neptune|1846|yes`;

const rules = `thead tr:first-child th{border-top:.12em solid var(--ink)}thead tr:last-child th{border-bottom:.07em solid var(--ink)}tbody tr:last-child>*{border-bottom:.12em solid var(--ink)}`;

// ==== Papers
group = "In a paper";
add("Booktabs three rules", "The standard of good journals: three horizontal rules and no vertical ones.", T(planets, { cap: "<b>Table 1.</b> The inner planets and Jupiter." }), rules);
add("Spanner heads", "One head cell covers several columns, with a short rule under it.", T(`# |^2:Sepal|^2:Petal
# Species|length|width|length|width
setosa|5.01|3.43|1.46|0.25
versicolor|5.94|2.77|4.26|1.33
virginica|6.59|2.97|5.55|2.03`, { cap: "<b>Table 2.</b> Mean size of three irises, in cm." }), rules + `thead tr:last-child th{text-align:right}thead tr:last-child th:first-child{text-align:left}.span{position:relative}.span::after{content:"";position:absolute;left:.7em;right:.2em;bottom:0;border-bottom:.07em solid var(--ink)}`);
add("Best value in bold", "The winner of each column is bold, so the eye finds it without color.", T(`# Method|Acc.|F1|Time, s
Baseline|81.2|79.8|*3.1
Method A|84.9|83.0|5.7
Method B|*86.3|*85.1|9.4`, { cap: "<b>Table 3.</b> Made-up scores.", foot: "Best value of each column in bold." }), rules);
add("Mean and deviation", "Each value carries its spread, set smaller so the mean stays readable.", T(`# Model|Clean|Noisy|Blurred
A|91.2<s>±0.3</s>|84.0<s>±0.9</s>|79.6<s>±1.2</s>
B|92.0<s>±0.2</s>|86.7<s>±0.5</s>|80.1<s>±1.6</s>
C|90.4<s>±0.6</s>|87.9<s>±0.4</s>|85.3<s>±0.7</s>`, { cap: "<b>Table 4.</b> Mean over five seeds (made up)." }), rules + `s{text-decoration:none;font-size:.78em;color:var(--faint);margin-left:.25em}td,thead th+th{text-align:right;font-variant-numeric:tabular-nums}`);
add("Panels A and B", "Two small tables under one caption, each with its own panel title.", T(`# |Low|High
= ^3:Panel A. Short run
Price|0.12|0.31
Income|0.40|0.58
= ^3:Panel B. Long run
Price|0.25|0.66
Income|0.71|0.93`, { cap: "<b>Table 5.</b> Made-up elasticities." }), rules + `.group .span{font-style:italic;text-align:center;padding-top:.6em}`);
add("Regression table", "Coefficients with standard errors in parentheses below, as in economics papers.", T(`# |(1)|(2)|(3)
Schooling|0.082***|0.075***|0.071***
~ |(0.006)|(0.007)|(0.007)
Experience||0.031**|0.029**
~ ||(0.012)|(0.012)
- <i>N</i>|1 200|1 200|1 180
- <i>R</i>²|0.14|0.19|0.22`, { foot: "Made-up data. ** <i>p</i> &lt; 0.05, *** <i>p</i> &lt; 0.01." }), rules + `td,thead th+th{text-align:right}tbody tr:nth-child(even) td{color:var(--muted);padding-top:0}.total:nth-child(5)>*{border-top:.07em solid var(--ink)}.total td{color:var(--ink)!important;padding-top:.28em!important}`);
add("Lower triangle correlations", "A correlation table needs only half of its cells. These are Fisher's iris correlations.", T(`# |SL|SW|PL|PW
Sepal length|1|||
Sepal width|−0.12|1||
Petal length|0.87|−0.43|1|
Petal width|0.82|−0.37|0.96|1`), rules + `thead th+th{text-align:right}td{text-align:right}`);
add("Ablation check marks", "Which parts are on in each run, with a filled or empty dot in place of yes and no.", T(`# Norm|Skip|Augm.|Accuracy
○|○|○|71.4
●|○|○|78.2
●|●|○|84.6
●|●|●|*88.1`, { cap: "<b>Table 6.</b> Made-up ablation.", plain: 1 }), rules + `td:not(.n){text-align:center;color:var(--accent)}th:not(:last-child){text-align:center}`);
add("Rotated column heads", "Long names over narrow columns, turned so the columns stay narrow.", T(`# |<b>Reflexive</b>|<b>Symmetric</b>|<b>Transitive</b>|<b>Antisymm.</b>
Equality|●|●|●|●
Order ≤|●|·|●|●
Divides on ℕ|●|·|●|●
Parallel or equal|●|●|●|·
Strict order &lt;|·|·|●|●`), `thead th{height:5.6em;vertical-align:bottom;padding-bottom:.4em}thead b{font-weight:400;display:block;width:1.2em;transform:rotate(-50deg);transform-origin:0 100%;white-space:nowrap;margin-left:.6em}td{text-align:center}tbody tr>*{border-top:1px solid var(--line)}`);
add("Lettered table notes", "Small letters point to notes under the table instead of crowding the cells.", T(`# Constant|Value|Unit
Speed of light<sup>a</sup>|299 792 458|m/s
Planck constant<sup>a</sup>|6.626 × 10⁻³⁴|J s
Gravitational constant<sup>b</sup>|6.674 × 10⁻¹¹|N m²/kg²`, { foot: "<sup>a</sup> Exact by definition since 2019 (light: 1983).<br><sup>b</sup> Measured." }), rules + `td:nth-child(2){text-align:right}td{white-space:nowrap}td,th{padding:.28em .45em}sup{font-size:.7em;color:var(--accent);line-height:0}`);
add("Notation table", "Symbols on the left, meaning on the right. Good at the start of a long paper.", T(`<i>x</i>|input image
<i>K</i>(<i>z</i>)|kernel at strength <i>z</i>
<i>s</i>|kernel size
<i>f</i>|network
<i>δ</i>|tolerance of the check`, { cap: "<b>Notation</b>" }), `tbody th{text-align:right;min-width:3.5em;color:var(--accent)}`);
add("Confusion matrix", "True classes in rows, predicted ones in columns, right answers on the diagonal.", T(`# |cat|dog|fox
cat|<b>46</b>|3|1
dog|4|<b>43</b>|3
fox|2|6|<b>42</b>`, { cap: "Predicted →", foot: "Made-up counts." }), `td{width:3.6em;height:2.3em;text-align:center;border:1px solid var(--line)}td:has(b){background:color-mix(in srgb,var(--accent) 16%,transparent)}b{font-weight:600}thead th{text-align:center;color:var(--muted)}`);
add("Hyperparameter list", "Settings of a run in two quiet columns, names in mono.", T(`optimizer|AdamW
learning rate|3e-4
batch size|128
weight decay|0.01
epochs|30
seeds|0, 1, 2`, { cap: "<b>Table A1.</b> Example settings." }), `tbody tr>*{border-bottom:1px dotted var(--faint)}td{font-family:var(--mono);font-size:.88em;text-align:right;padding-left:4em}`);
add("Complexity table", "Running times of sorting algorithms, set in math italics.", T(sorts, { cap: "<b>Table 7.</b> Comparisons, up to a constant." }), rules);
add("Decimal aligned column", "Numbers of different length line up at the decimal point.", T(`# Quantity|Value
π|<u>3</u>.14159
e|<u>2</u>.71828
100/7|<u>14</u>.2857
√2 × 1000|<u>1414</u>.21
1/8|<u>0</u>.125`), rules + `td{text-align:left;font-variant-numeric:tabular-nums;padding-left:2.5em}u{text-decoration:none;display:inline-block;width:2.4em;text-align:right}`);
add("Side by side with the paper", "Two small grids with the same shape, mine next to the published one.", `<div class="two"><div>${T(blur(), { cap: "<b>Mine</b>" })}</div><div>${T(blur(), { cap: "<b>Paper</b>" })}</div></div>`, `.two{display:flex;gap:4cqw}.w{font-size:clamp(9px,3cqw,16px)}td,th{padding:.28em .3em}thead th{border-bottom:1px solid var(--ink);text-align:right}thead th:first-child{text-align:left}`);
add("Long table continued", "The foot of one page and the head of the next, with the heads repeated.", `<div class="pg">${T(`# Element|Z|Symbol
Hydrogen|1|H
Helium|2|He`, { cap: "<b>Table 8.</b> Light elements." })}<p class="c">continued on the next page</p></div><div class="pg">${T(`# Element|Z|Symbol
Lithium|3|Li
Beryllium|4|Be`, { cap: "<b>Table 8</b> (continued)." })}</div>`, rules + `.stage{align-content:center;gap:2.5cqh;padding:0}.cap{margin:0 0 .2em}.pg .w{line-height:1.15}.pg{padding:1.5cqh 5cqw;border:1px solid var(--line);background:var(--bg)}.w{font-size:clamp(9px,min(3.2cqw,4cqh),16px)}td,th{padding:.12em .7em}.c{font:italic 9px/1.2 var(--serif);text-align:right;color:var(--faint)}`);
add("Decision table", "Conditions on top, actions below, one rule in each column.", T(`# |1|2|3|4
Valid input|Y|Y|N|N
Cache hit|Y|N|Y|N
= Return cached|×|||
Compute||×||
Show error|||×|×`), rules + `td{text-align:center;border-left:1px solid var(--line)}thead th+th{text-align:center;color:var(--faint)}.group>*{border-top:.07em solid var(--ink)}`);

// ==== Editorial
group = "Editorial and print";
add("Menu with dot leaders", "Dots lead the eye from the name to the number, as in menus and tables of contents.", `<ol class="w">${[["Definitions", 1], ["The adjunction", 9], ["Two examples", 17], ["Limits", 28], ["Open questions", 41]].map(([a, b]) => `<li><span>${a}</span><i></i><b>${b}</b></li>`).join("")}</ol>`, `.w{list-style:none;width:74cqw}li{display:flex;align-items:baseline;gap:.4em;padding:.32em 0}i{flex:1;border-bottom:.12em dotted var(--faint)}b{font-weight:400;font-variant-numeric:tabular-nums}`);
add("Railway timetable", "Stations down, trains across, with a quiet arrow where the train does not stop.", T(`# Station|<b>101</b>|<b>205</b>|<b>317</b>
North Gate|07:10|07:42|08:15
Mill Bridge|07:24|↓|08:29
Old Harbor|07:41|↓|08:46
University|07:55|08:13|09:00
South End|08:12|08:28|09:17`, { cap: "Example line, weekdays" }), `td{font-family:var(--mono);font-size:.88em;text-align:center}thead th{border-bottom:2px solid var(--ink)}thead b{font-family:var(--mono);font-weight:500}tbody tr:nth-child(4)>*{background:var(--raised);font-weight:600}`);
add("Ledger page", "Ruled paper, a double red margin and a double line under the sum.", T(`# Date|Item|Amount
3 Mar|Paper|12.40
9 Mar|Ink|7.85
17 Mar|Binding|31.00
- |Total|51.25`, { plain: 1 }), `tr>*{border-bottom:1px solid color-mix(in srgb,var(--p3) 35%,transparent)}td,th{height:1.95em;padding:0 .9em;vertical-align:middle}td:first-child,th:first-child{border-right:3px double var(--p1)}.total .n{border-bottom:3px double var(--ink)}thead th{font-style:italic;color:var(--muted)}`);
add("Newspaper box", "A narrow table with a heavy top bar and a bold short title.", T(`Highest|Everest|8 849 m
Deepest lake|Baikal|1 642 m
Longest coast|Canada|202 080 km
Largest desert|Antarctica|14.2 M km²`, { cap: "<b>By the numbers</b>" }), `.w{border-top:.5em solid var(--ink);padding-top:.3em}.cap b{font-size:1.35em}tbody tr>*{border-top:1px solid var(--line)}td:last-child{text-align:right;font-weight:600}tbody th{color:var(--muted)}`);
add("Almanac page", "Tiny type, many columns and thin rules, like an old almanac. It gives the length of the day at 40° north.", T(`# Day|Jan|Apr|Jul|Oct
1|9:23|12:37|14:59|11:49
11|9:32|13:03|14:50|11:23
21|9:47|13:28|14:37|10:58`, { cap: "<b>Length of day</b>, about 40° N, hours and minutes" }), `table{border:.2em double var(--ink)}td,th{border-left:1px solid var(--faint);text-align:center!important}thead th{border-bottom:1px solid var(--ink);font-variant:small-caps}`);
add("Library index card", "One record on a card with a red head line and a punched hole.", T(`Author|Euler, Leonhard
Title|Introductio in analysin infinitorum
Place|Lausanne
Year|1748
Shelf|QA 35 .E8`), `.w{border:1px solid var(--line);background:var(--bg);padding:1em 1.2em 1.6em;position:relative;box-shadow:0 1px 0 var(--line)}.w::after{content:"";position:absolute;left:50%;bottom:.5em;width:.8em;height:.8em;border-radius:50%;border:1px solid var(--faint)}tbody tr:first-child>*{border-bottom:1.5px solid var(--p1)}tbody th{font-style:italic;color:var(--muted)}.w td{font-family:var(--mono);font-size:.85em;text-align:left}`);
add("Colophon columns", "Two narrow columns in small capitals, for credits at the end of a page.", T(`text|Newsreader
code|IBM Plex Mono
mathematics|KaTeX
paper|none
printed|never`), `tbody th{text-align:right;font-variant:small-caps;letter-spacing:.06em;color:var(--faint)}td{padding-left:.4em}`);
add("Chess crosstable", "Every player meets every other. Your own square is black. Made-up results.", T(`# |1|2|3|4|Σ
1 Ada|■|1|½|1|*2.5
2 Emmy|0|■|1|½|1.5
3 Kurt|½|0|■|1|1.5
4 Alan|0|½|0|■|0.5`), `td{text-align:center!important;border:1px solid var(--faint);width:2.2em}thead th{text-align:center}td:last-child{border-width:1px 0 1px 3px;border-style:solid solid solid double}`);
add("Musical program", "A concert program: work, movement and length, with composers in small capitals.", T(`<b>Bach</b>|Cello Suite No. 1|18′
<b>Schubert</b>|Impromptu, Op. 90 No. 3|6′
~ |<i>Interval</i>|
<b>Debussy</b>|Clair de lune|5′
<b>Bartók</b>|Romanian Folk Dances|6′`), `b{font-weight:400;font-variant:small-caps;letter-spacing:.05em}td:last-child{text-align:right;color:var(--faint)}tr:nth-child(3) td{text-align:center;padding:1em 0;color:var(--accent)}`);
add("Weather column", "A week at a glance: day, sky sign and two temperatures. Made-up forecast.", T(`Mon|○|24°|13°
Tue|◐|22°|12°
Wed|●|17°|11°
Thu|☂|15°|9°
Fri|○|21°|10°`, { foot: "○ clear  ◐ mixed  ● cloud  ☂ rain" }), `td:nth-child(2){color:var(--accent);text-align:center;font-size:1.15em}td:last-child{color:var(--faint)}tbody tr+tr>*{border-top:1px solid var(--line)}`);
add("Errata slip", "Page, line, what is printed and what it should say.", T(`# Page|Line|For|Read
12|4|<s>injective</s>|surjective
30|17|<s><i>n</i> + 1</s>|<i>n</i> − 1
58|2|<s>Lemma 3</s>|Lemma 4`, { cap: "<b>Errata</b>", plain: 1 }), `s{text-decoration-color:var(--p1);color:var(--faint)}td:last-child{color:var(--accent)}thead th{font-style:italic;color:var(--muted);border-bottom:1px solid var(--ink)}`);
add("Specimen of type sizes", "The table that shows its own subject: each row is set in the size it names.", `<table class="w">${[["Nonpareil", 6], ["Brevier", 8], ["Long primer", 10], ["Pica", 12], ["Great primer", 18]].map(([n, p]) => `<tr><td class="n">${p} pt</td><td style="font-size:${(0.62 + p / 14).toFixed(2)}em">${n}</td></tr>`).join("")}</table>`, `.n{color:var(--faint);font-family:var(--mono);font-size:.8em}td{padding:.12em .7em}`);

// ==== Quiet web styles
group = "Quiet web styles";
add("Hairlines only", "One thin line between rows and nothing else.", T(planets), `tr+tr>*,tbody tr>*{border-top:1px solid var(--line)}thead th{color:var(--faint);font-size:.88em}td,th{padding:.45em .7em}`);
add("Soft zebra", "Every second row has a light tint, for long rows.", T(planets), `tbody tr:nth-child(odd){background:var(--raised)}thead th{color:var(--muted)}td,th{padding:.42em .8em}`);
add("No lines at all", "Only space and alignment hold the table together.", T(peaks), `td,th{padding:.42em 1.5em .42em 0}thead th{color:var(--faint);font-style:italic}`);
add("Mono caps head", "Small mono capitals over a serif table, the look of this site.", T(peaks), `thead th{font-family:var(--mono);font-size:.7em;letter-spacing:.08em;text-transform:uppercase;color:var(--faint);border-bottom:1px solid var(--faint)}tbody tr>*{border-bottom:1px solid var(--line);padding:.5em .7em}`);
add("Tinted key column", "One column has a soft background, because it is the one to read.", T(iris), `td:nth-child(4),th:nth-child(4){background:color-mix(in srgb,var(--accent) 12%,transparent);color:var(--accent)}thead th{font-size:.82em;vertical-align:bottom}thead th+th{text-align:right}td,th{padding:.5em .55em}`);
add("Marked row", "A bar at the left marks the one row the text talks about.", T(planets), `tbody tr:nth-child(3)>*{background:color-mix(in srgb,var(--accent) 10%,transparent)}tbody tr:nth-child(3) th{box-shadow:inset .22em 0 0 var(--accent);font-weight:600}thead th{color:var(--faint)}`);
add("Rows as cards", "Each row is a separate strip of paper with space between.", T(peaks), `table{border-collapse:separate;border-spacing:0 .35em}tbody tr>*{background:var(--bg);border:solid var(--line);border-width:1px 0;padding:.42em .8em}tbody th{border-left-width:1px}tbody td:last-child{border-right-width:1px}thead th{color:var(--faint);font-size:.85em}`);
add("Columns as cards", "Each column is one card, made for comparing a few options.", `<div class="w c">${[["Interval", "loose", "very fast"], ["CROWN", "tighter", "fast"], ["MILP", "exact", "slow"]].map((r, i) => `<div class="${i === 1 ? "on" : ""}"><h4>${r[0]}</h4><p>Bounds<b>${r[1]}</b></p><p>Speed<b>${r[2]}</b></p></div>`).join("")}</div>`, `.c{display:flex;gap:2cqw}.c div{border:1px solid var(--line);padding:1em 1em 1.1em;background:var(--bg);min-width:25cqw}.on{border-color:var(--accent)!important}h4{font-weight:500;font-size:1.15em}p{color:var(--faint);font-size:.82em;margin-top:.6em}p b{display:block;color:var(--ink);font-weight:400;font-size:1.2em}`);
add("Key and value list", "Two columns without a head, for the facts beside an article.", T(`Born|1707, Basel
Died|1783, Saint Petersburg
Fields|analysis, graphs, mechanics
Teacher|Johann Bernoulli`, { cap: "<b>Leonhard Euler</b>" }), `tbody th{color:var(--faint);padding-left:0}.cap{font-size:1.2em}tbody tr>*{padding-top:.3em}.w{border-left:2px solid var(--accent);padding-left:1.1em}`);
add("Definition grid", "Term on the left in bold, explanation wrapped on the right.", T(`<b>Sound</b>|Never says safe when it is not.
<b>Complete</b>|Always gives an answer in the end.
<b>Tight</b>|The bound is close to the true value.`), `.w{width:82cqw}tbody tr>*{border-top:1px solid var(--line);padding:.6em .5em .6em 0}b{font-weight:600}td{color:var(--muted)}`);
add("Two line rows", "The second line of each row holds the detail in small type.", T([["Everest", "Nepal and China", "8 849"], ["K2", "Pakistan and China", "8 611"], ["Kangchenjunga", "Nepal and India", "8 586"], ["Lhotse", "Nepal and China", "8 516"]].map((r) => `${r[0]}<br><small>${r[1]}</small>|${r[2]}`).join("\n")), `small{color:var(--faint);font-size:.78em}tbody tr>*{border-top:1px solid var(--line);vertical-align:middle;padding:.3em .3em}.n{font-size:1.25em;padding-left:4em}`);
add("Dotted grid", "Dots at the crossings of rows and columns, with no lines between.", T(blur()), `td,th{padding:.5em .9em;background:radial-gradient(circle at 0 0,var(--faint) .09em,transparent .1em)}thead th{text-align:right}tbody th,thead th:first-child{text-align:left;color:var(--accent)}`);
add("Numbered margin", "Row numbers hang in the margin, outside of the table.", T(peaks.split("\n").map((l, i) => (i ? `${i}|${l}` : `# |${l.slice(2)}`)).join("\n")), `tbody th{color:var(--faint);font-family:var(--mono);font-size:.75em;border:0!important;padding-right:1.4em}tbody td,thead th+th{border-bottom:1px solid var(--line)}`);
add("Corner bracket frame", "Four corner marks in place of a border.", T(moons), `.w{padding:1.2em;background:linear-gradient(var(--accent),var(--accent)) 0 0/1.2em 1px,linear-gradient(var(--accent),var(--accent)) 0 0/1px 1.2em,linear-gradient(var(--accent),var(--accent)) 100% 0/1.2em 1px,linear-gradient(var(--accent),var(--accent)) 100% 0/1px 1.2em,linear-gradient(var(--accent),var(--accent)) 0 100%/1.2em 1px,linear-gradient(var(--accent),var(--accent)) 0 100%/1px 1.2em,linear-gradient(var(--accent),var(--accent)) 100% 100%/1.2em 1px,linear-gradient(var(--accent),var(--accent)) 100% 100%/1px 1.2em;background-repeat:no-repeat}thead th{color:var(--faint)}.w td{text-align:left}`);
add("Inverted head", "A dark head bar over a light body.", T(planets), `thead th{background:var(--ink);color:var(--panel);padding:.5em .8em}tbody tr>*{border-bottom:1px solid var(--line);padding:.4em .8em}`);
add("Group heads in the margin", "The group name stands once at the left and covers its rows.", `<div class="w"><table><tr><th rowspan="3">Convex</th><td>Triangle</td><td class="n">3</td></tr><tr><td>Square</td><td class="n">4</td></tr><tr><td>Pentagon</td><td class="n">5</td></tr><tr class="g"><th rowspan="2">Star</th><td>Pentagram</td><td class="n">5</td></tr><tr><td>Octagram</td><td class="n">8</td></tr></table></div>`, `th{vertical-align:top;font-style:italic;color:var(--accent);padding-right:2em}.g>*,tr:first-child>*{border-top:1px solid var(--ink)}tr:not(.g):not(:first-child)>td{border-top:1px solid var(--line)}`);

// ==== Plain text
group = "Plain text tables";
const pre = (name, note, text, css = "") => add(name, note, `<pre class="w">${text}</pre>`, `.w{font-family:var(--mono);font-size:clamp(9px,min(2.9cqw,4.6cqh),16px);line-height:1.4;font-variant-ligatures:none}` + css);
pre("Box drawing table", "Line characters of the terminal, with a double line under the head.", `┌─────────┬────────┬──────┐
│ planet  │ km     │ year │
╞═════════╪════════╪══════╡
│ Venus   │  12104 │ 0.62 │
│ Earth   │  12756 │ 1.00 │
│ Mars    │   6792 │ 1.88 │
└─────────┴────────┴──────┘`, ".w{line-height:1.22}");
pre("ASCII plus and dash", "The oldest form, made with plus, minus and pipe.", `+---------+--------+------+
| planet  | km     | year |
+---------+--------+------+
| Venus   |  12104 | 0.62 |
| Earth   |  12756 | 1.00 |
| Mars    |   6792 | 1.88 |
+---------+--------+------+`);
pre("Markdown source", "The table as it is typed in a README file.", `| planet | km    | year |
|--------|------:|-----:|
| Venus  | 12104 | 0.62 |
| Earth  | 12756 | 1.00 |
| Mars   |  6792 | 1.88 |`);
pre("LaTeX source", "The code of a booktabs table, with commands in color.", `<b>\\begin</b>{tabular}{lrr}
  <b>\\toprule</b>
  Planet &amp; km &amp; Year \\\\
  <b>\\midrule</b>
  Venus &amp; 12104 &amp; 0.62 \\\\
  Earth &amp; 12756 &amp; 1.00 \\\\
  <b>\\bottomrule</b>
<b>\\end</b>{tabular}`, "b{font-weight:400;color:var(--accent)}");
pre("Rainbow CSV", "Raw comma separated text where each column has its own color.", [["planet", "km", "year"], ["Venus", "12104", "0.62"], ["Earth", "12756", "1.00"], ["Mars", "6792", "1.88"]].map((r) => r.map((c, i) => `<i class="c${i}">${c}</i>`).join(",")).join("\n"), "i{font-style:normal}.c0{color:var(--p0)}.c1{color:var(--p1)}.c2{color:var(--p3)}.w{line-height:1.8}");
pre("Unicode bar table", "Block characters draw the bars, so it works in any terminal.", peaks.split("\n").slice(1).map((l) => l.split("|")).map(([n, h]) => `${n.padEnd(14)}${"█".repeat(Math.round((+h.replace(/\D/g, "") - 8400) / 35))} ${h}`).join("\n") + "\n\nbars start at 8 400 m", ".w{line-height:1.7}");
pre("Query result", "What a database prints after a question, with the row count below.", `<b>select</b> name, height <b>from</b> peaks
<b>where</b> climbed &lt; 1955;

 name    | height
---------+--------
 Everest |   8849
 K2      |   8611
(2 rows)`, "b{font-weight:500;color:var(--accent)}");
pre("Diff of two tables", "Removed and added rows with a mark at the left.", `  planet   moons
  Earth    1
  Mars     2
<del>- Pluto    5</del>
<ins>+ Jupiter  95</ins>
  Venus    0`, "del,ins{text-decoration:none;display:inline-block;width:100%}del{color:var(--p1);background:color-mix(in srgb,var(--p1) 12%,transparent)}ins{color:var(--p5);background:color-mix(in srgb,var(--p5) 14%,transparent)}");
pre("Hex dump", "Address, sixteen bytes and their letters. It says a real sentence.", (() => { const s = "A table is a map from two names to a value."; let o = ""; for (let i = 0; i < s.length; i += 8) { const p = s.slice(i, i + 8); o += `<i>${i.toString(16).padStart(4, "0")}</i>  ${[...p].map((c) => c.charCodeAt(0).toString(16).padStart(2, "0")).join(" ").padEnd(23)}  <b>${p}</b>\n`; } return o; })(), "i{font-style:normal;color:var(--faint)}b{font-weight:400;color:var(--accent)}");
pre("Stem and leaf plot", "A table that is also a histogram: tens at the left, ones at the right.", `stem | leaf
   1 | 1 3 7 9
   2 | 3 9
   3 | 1 7
   4 | 1 3 7
   5 | 3 9
   6 | 1 7

the primes from 11 to 67`);

// ==== Data inside the cells
group = "Data inside the cells";
const heat = (v, lo, hi, col = "--accent") => `<em style="--k:${Math.round(((v - lo) / (hi - lo)) * 100)}%;--c:var(${col})">${v}</em>`;
const heatCss = `td{padding:1px}em{font-style:normal;display:grid;place-items:center;min-width:3.4em;height:2.5em;background:color-mix(in srgb,var(--c) var(--k),var(--panel))}thead th{text-align:center!important;color:var(--muted)}tbody th{color:var(--muted)}`;
add("Heat table", "Each cell is colored by its number. Safe images under box blur, from my reproduction.", T(blur((v) => heat(v, 5, 60)), { cap: "Safe of 45, by size <i>s</i> and strength" }), heatCss);
add("Heat without numbers", "Only the color stays. The numbers are left to the caption.", T(blur((v) => heat(v, 5, 48)), { foot: "dark: all 45 safe, light: 9 safe" }), heatCss + `em{color:transparent;height:2em}`);
add("Diverging colors", "Two colors run away from zero, one for gains and one for losses.", T(`# |Q1|Q2|Q3|Q4
North|${[4, 2, -1, 5].map((v) => heat2(v)).join("|")}
East|${[-3, -5, 1, 2].map((v) => heat2(v)).join("|")}
South|${[1, 0, 3, -2].map((v) => heat2(v)).join("|")}
West|${[-4, -1, -2, 4].map((v) => heat2(v)).join("|")}`, { foot: "Made-up change, %." }), heatCss);
function heat2(v) { return `<em style="--k:${Math.abs(v) * 14}%;--c:var(${v < 0 ? "--p1" : "--p3"})">${v < 0 ? "−" + -v : v > 0 ? "+" + v : 0}</em>`; }
const bar = (v, max, extra = "") => `<span class="bar" style="--v:${((v / max) * 100).toFixed(1)}%">${extra}</span>`;
const barCss = `.bar{display:block;width:32cqw;height:.9em;background:linear-gradient(var(--accent),var(--accent)) 0/var(--v) 100% no-repeat}`;
add("Bars in a column", "A bar next to each number, all on one scale that starts at zero.", T(planets.split("\n").slice(1).map((l) => l.split("|")).map(([n, d]) => `${n}|${d}|${bar(+d.replace(/\D/g, ""), 142984)}`).join("\n"), { cap: "Diameter, km" }), barCss + `td,th{padding:.42em .6em}`);
add("Bars behind numbers", "The bar is the background of the cell, so no extra column is needed.", T(planets.split("\n").slice(1).map((l) => l.split("|")).map(([n, , a]) => `${n}|${bar(+a, 5.2, a)}`).join("\n"), { cap: "Distance from the Sun, AU" }), barCss + `.bar{height:1.7em;line-height:1.7em;padding-left:.5em;width:46cqw;background-image:linear-gradient(color-mix(in srgb,var(--accent) 28%,transparent) 0 0)}`);
add("Bars from the middle", "Negative values go left, positive ones go right.", T([["Moon", -20], ["Ankara, January", 0], ["Ankara, July", 24], ["Vostok, July", -67]].slice(1).concat([["Death Valley, July", 39]]).map(([n, v]) => `${n}|<span class="d"><i style="${v < 0 ? "right:36%" : "left:64%"};width:${Math.abs(v) * 0.9}%;background:var(${v < 0 ? "--p3" : "--p1"})"></i></span>|${v < 0 ? "−" + -v : v}°`).join("\n"), { cap: "Mean temperature, rounded, °C" }), `.d{display:block;position:relative;width:34cqw;height:1em;background:linear-gradient(var(--faint),var(--faint)) 64% 0/1px 100% no-repeat}.d i{position:absolute;top:.1em;height:.8em}`);
const dot = (v, lo, hi) => `<span class="dl"><i style="left:${(((v - lo) / (hi - lo)) * 100).toFixed(1)}%"></i></span>`;
add("Dot on a line", "A dot on a thin axis in every row: more exact to read than a bar when zero is far away.", T(peaks.split("\n").slice(1).map((l) => l.split("|")).map(([n, h]) => `${n}|${dot(+h.replace(/\D/g, ""), 8450, 8880)}|${h}`).join("\n")), `.dl{display:block;position:relative;width:32cqw;height:1em;background:linear-gradient(var(--line),var(--line)) 0 50%/100% 1px no-repeat}.dl i{position:absolute;top:.2em;width:.6em;height:.6em;margin-left:-.3em;border-radius:50%;background:var(--accent)}td,th{padding:.45em .6em}`);
const sparkline = (v, w = 90, h = 22, extra = "") => { const lo = Math.min(...v), hi = Math.max(...v); const pt = v.map((y, i) => `${((i / (v.length - 1)) * w).toFixed(1)},${(h - ((y - lo) / (hi - lo || 1)) * h).toFixed(1)}`); return `<svg viewBox="0 0 ${w} ${h}" style="width:${w / 14}em;height:${h / 14}em"><polyline points="${pt.join(" ")}" fill="none" stroke="var(--accent)" stroke-width="1.4" vector-effect="non-scaling-stroke"/>${extra}<circle cx="${w}" cy="${pt[pt.length - 1].split(",")[1]}" r="2.2" fill="var(--p1)"/></svg>`; };
const fn = { "sin <i>x</i>": (x) => Math.sin(x), "<i>x</i> sin <i>x</i>": (x) => x * Math.sin(x), "sin <i>x</i> / <i>x</i>": (x) => (x ? Math.sin(x) / x : 1), "e<sup>−x/4</sup>": (x) => Math.exp(-x / 4) };
const xs = Array.from({ length: 60 }, (_, i) => (i / 59) * 12.566);
add("Sparkline column", "A word-sized line chart in each row. These draw the functions they name.", T("# Function|From 0 to 4π|End\n" + Object.entries(fn).map(([n, f]) => `${n}|${sparkline(xs.map(f))}|${f(12.566).toFixed(2).replace("-0.00", "0.00")}`).join("\n")), `td,th{padding:.55em .8em;vertical-align:middle}thead th{color:var(--faint)}sup{line-height:0}`, { src: "https://www.edwardtufte.com/notebook/sparkline-theory-and-practice-edward-tufte/" });
add("Win and loss ticks", "Ticks up for wins and down for losses, one for each game. Made-up season.", T(["1101110100111", "0011010110101", "1000101000110"].map((r, i) => `Team ${"ABC"[i]}|<span class="wl">${[...r].map((c) => `<i class="${c === "1" ? "u" : "o"}"></i>`).join("")}</span>|${[...r].filter((c) => c === "1").length}–${[...r].filter((c) => c === "0").length}`).join("\n")), `.wl{display:flex;gap:.22em;height:1.8em;align-items:center}.wl i{width:.32em;height:.75em}.u{background:var(--accent);transform:translateY(-55%)}.o{background:var(--p1);transform:translateY(55%)}td,th{vertical-align:middle;padding:.5em .7em}`);
add("Circle size table", "The area of the circle is the number, so the pattern shows before you read.", T(blur((v) => `<i style="--r:${Math.sqrt(v / 45).toFixed(3)}"></i>`), { foot: "Full circle: all 45 images safe." }), `td{width:3.2em;height:2.6em;text-align:center;vertical-align:middle;border:1px solid var(--line);padding:0}td i{display:inline-block;width:calc(var(--r)*2em);height:calc(var(--r)*2em);border-radius:50%;background:var(--accent)}thead th{text-align:center;color:var(--muted)}tbody th{vertical-align:middle}`);
const pie = (q) => `<svg viewBox="-10 -10 20 20" style="width:1.35em;height:1.35em;vertical-align:middle"><circle r="9" fill="none" stroke="var(--ink)" stroke-width="1.4"/>${q === 4 ? `<circle r="9" fill="var(--ink)"/>` : q ? `<path d="M0 0V-9A9 9 0 ${q > 2 ? 1 : 0} 1 ${q === 1 ? "9 0" : q === 2 ? "0 9" : "-9 0"}Z" fill="var(--ink)"/>` : ""}</svg>`;
add("Harvey balls", "Quarter-filled circles for soft judgments that are not numbers.", T(`# |Speed|Exact|Easy
By hand|${pie(0)}|${pie(4)}|${pie(2)}
Intervals|${pie(4)}|${pie(1)}|${pie(4)}
Solver|${pie(1)}|${pie(4)}|${pie(3)}`, { foot: "An opinion, not a measurement." }), `td,thead th+th{text-align:center}tbody tr>*{border-top:1px solid var(--line);padding:.55em .9em}thead th{color:var(--muted)}`);
add("Rank change arrows", "Place, arrow and how many places it moved. Made-up ranking.", T([["Lisp", 1, 2], ["ML", 2, -1], ["Forth", 3, 0], ["APL", 4, 3], ["Algol", 5, -2]].map(([n, r, d]) => `${r}|${n}|<i class="${d > 0 ? "u" : d < 0 ? "o" : "z"}">${d > 0 ? "▲ " + d : d < 0 ? "▼ " + -d : "–"}</i>`).join("\n")), `tbody th{color:var(--faint);font-size:1.3em}i{font-style:normal;font-size:.85em}.u{color:var(--p5)}.o{color:var(--p1)}.z{color:var(--faint)}tbody tr+tr>*{border-top:1px solid var(--line)}td:nth-child(2){padding-right:3em}`);
add("Range bars", "From lowest to highest in one bar with the middle marked. Liquid range of some metals, °C.", T([["Mercury", -39, 357], ["Gallium", 30, 2204], ["Tin", 232, 2602], ["Lead", 327, 1749]].map(([n, a, b]) => `${n}|<span class="r"><i style="left:${(a + 40) / 27}%;width:${(b - a) / 27}%"></i></span>|${String(a).replace("-", "−")} to ${b}`).join("\n")), `.r{display:block;position:relative;width:34cqw;height:1em;background:linear-gradient(var(--line),var(--line)) 0 50%/100% 1px no-repeat}.r i{position:absolute;top:.28em;height:.45em;background:var(--accent);border-radius:1em}td:last-child{color:var(--muted);font-size:.85em}`);
add("Stacked share bars", "Each row adds up to one full bar. Main gases of three atmospheres, by volume.", T([["Earth", [78, 21, 0, 1]], ["Venus", [3.5, 0, 96.5, 0]], ["Mars", [2.8, 0.2, 95, 2]]].map(([n, v]) => `${n}|<span class="st">${v.map((x, i) => `<i style="width:${x}%;background:var(--p${[3, 0, 1, 2][i]})"></i>`).join("")}</span>`).join("\n"), { foot: `<b style="color:var(--p3)">nitrogen</b>  <b style="color:var(--p0)">oxygen</b>  <b style="color:var(--p1)">CO₂</b>  <b style="color:var(--p2)">other</b>` }), `.st{display:flex;width:58cqw;height:1.4em}td,th{padding:.4em .6em}`);
add("Unit squares", "One square for one thing, ten in a row, so counts can be seen and counted.", T([["safe", 36, 0], ["unsafe", 9, 1]].map(([n, k, c]) => `${n}<br><b>${k}</b>|<span class="u" style="--c:var(--p${c})">${"<i></i>".repeat(k)}</span>`).join("\n"), { cap: "45 images, 5 × 5 blur at full strength" }), `.u{display:grid;grid-template-columns:repeat(12,1.15em);gap:.25em}.u i{height:1.15em;background:var(--c)}b{font-size:1.5em;font-weight:500}td,th{padding:.5em .7em;vertical-align:top}`);
add("Bullet bars", "A bar for the value, a tick for the goal and grey bands for good and bad.", T([["Reading", 62, 70], ["Writing", 78, 60], ["Proofs", 45, 80]].map(([n, v, g]) => `${n}|<span class="bl"><i style="width:${v}%"></i><b style="left:${g}%"></b></span>`).join("\n"), { foot: "Made-up progress in percent. Tick: goal." }), `.bl{display:block;position:relative;width:52cqw;height:1.6em;background:linear-gradient(90deg,var(--line) 50%,var(--raised) 50% 80%,transparent 80%)}.bl i{position:absolute;top:.5em;height:.6em;background:var(--ink)}.bl b{position:absolute;top:.2em;height:1.2em;width:2px;background:var(--p1)}td,th{vertical-align:middle;padding:.5em .6em}`);
add("Tally marks in fives", "Four strokes and a line across, the way counting is done on paper.", T([["Vowels", 11], ["Spaces", 8], ["Commas", 2]].map(([n, k]) => `${n}|${"<s>||||</s> ".repeat(Math.floor(k / 5))}${"|".replace("|", "&#124;").repeat(k % 5)}|${k}`.replace(/\|\|\|\|/g, "&#124;&#124;&#124;&#124;")).join("\n")), `td:nth-child(2){font-family:var(--mono);letter-spacing:.02em;font-size:1.3em}s{text-decoration-thickness:.09em;text-decoration-color:var(--p1)}tbody tr>*{border-top:1px solid var(--line)}`);
add("Small multiples row", "The same tiny chart in each column, so the shapes are compared, not the numbers.", T(`# <i>s</i> = 3|<i>s</i> = 5|<i>s</i> = 7|<i>s</i> = 9\n` + blurSizes.map((s) => `<span class="col">${blurRows[s].map((v) => `<i style="height:${v / 45 * 100}%"></i>`).join("")}</span>`).join("|"), { plain: 1, cap: "Safe images as the blur gets stronger" }), `.col{display:flex;align-items:flex-end;gap:2px;height:6em;border-bottom:1px solid var(--ink)}.col i{width:.75em;background:var(--accent)}thead th{color:var(--muted)}`);
add("Font size by value", "The bigger the number, the bigger it is set.", T(`# <i>s</i>|${blurZ.join("|")}\n` + blurSizes.map((s) => `${s}|${blurRows[s].map((v) => `<span style="font-size:${(0.7 + v / 40).toFixed(2)}em">${v}</span>`).join("|")}`).join("\n")), `td{width:3.6em;height:2.4em;text-align:center;vertical-align:middle;padding:0;line-height:1}thead th{text-align:center;color:var(--faint)}tbody th{color:var(--faint);vertical-align:middle}`);
add("Ink by value", "Small numbers fade away, so only the large ones speak.", T(iris.replace(/\d\.\d\d/g, (m) => `<span style="opacity:${(0.18 + (+m / 6.6) * 0.82).toFixed(2)}">${m}</span>`)), `thead th{font-size:.8em;color:var(--faint);vertical-align:bottom}td{font-size:1.15em;text-align:right}thead th+th{text-align:right}td,th{padding:.5em .55em}`);
add("Colored text by group", "No fills or lines, only the color of the type shows the group.", T(`Lithium|3|metal
Carbon|6|nonmetal
Neon|10|noble gas
Sodium|11|metal
Argon|18|noble gas`.split("\n").map((l) => { const c = l.includes("noble") ? 3 : l.includes("nonmetal") ? 5 : 1; return l.split("|").map((x) => `<span style="color:var(--p${c})">${x}</span>`).join("|"); }).join("\n")), `td,th{padding:.36em 1em}`);

// ==== Mathematics and logic
group = "Mathematics and logic";
const grid = (n, m, f, css = "") => `<table class="w g">${Array.from({ length: n }, (_, i) => `<tr>${Array.from({ length: m }, (_, j) => f(i, j)).join("")}</tr>`).join("")}</table>` + (css ? `<style>${css}</style>` : "");
const gcss = `.g td{width:2.2em;height:2.2em;padding:0;text-align:center;vertical-align:middle}`;
const tt = (rows) => T(rows, { plain: 1 });
add("Truth table of implication", "Four rows decide what if-then means. The only false row is marked.", tt(`# <i>p</i>|<i>q</i>|<i>p</i> → <i>q</i>
T|T|T
T|F|<b>F</b>
F|T|T
F|F|T`), `td,th{text-align:center;padding:.4em 1.3em}thead th{border-bottom:1px solid var(--ink)}td:last-child,th:last-child{border-left:1px solid var(--ink)}b{color:var(--p1);font-weight:600}`);
add("Truth table with working", "The value of each part stands under its sign, and the main column is framed.", tt(`# <i>p</i>|<i>q</i>|¬|(<i>p</i>|∧|<i>q</i>)
T|T|F|~T|T|~T
T|F|T|~T|F|~F
F|T|T|~F|F|~T
F|F|T|~F|F|~F`), `td,th{text-align:center;padding:.38em .8em}thead th{border-bottom:1px solid var(--ink)}td:nth-child(2),th:nth-child(2){border-right:1px solid var(--ink)}td:nth-child(3){color:var(--accent);font-weight:600;border:solid var(--accent);border-width:0 1px}`);
const klein = ["e", "a", "b", "c"];
add("Cayley table of Klein four", "The group where every element is its own inverse. One color for each element.", grid(5, 5, (i, j) => i && j ? `<td style="background:color-mix(in srgb,var(--p${(i - 1) ^ (j - 1)}) 26%,transparent)">${klein[(i - 1) ^ (j - 1)]}</td>` : `<td class="h">${i || j ? klein[(i || j) - 1] : "·"}</td>`), gcss + `td{font-style:italic;font-size:1.15em}.h{color:var(--faint)}`);
add("Multiplication modulo seven", "Every row holds each number once, because seven is prime.", grid(7, 7, (i, j) => i && j ? `<td style="background:color-mix(in srgb,var(--accent) ${((i * j) % 7) * 11}%,transparent)">${(i * j) % 7}</td>` : `<td class="h">${i || j || "×"}</td>`), gcss + `.h{color:var(--faint)}`);
add("Multiplication table with squares", "The square numbers run down the diagonal.", grid(9, 9, (i, j) => `<td class="${i === j ? "q" : ""}">${(i + 1) * (j + 1)}</td>`), gcss + `.stage{padding:1%}.w{font-size:clamp(8px,min(3.4cqw,4.3cqh),17px)}.g td{border:1px solid var(--line);color:var(--muted)}.g .q{background:var(--accent);color:var(--panel)}`);
add("Pascal triangle as a table", "Binomial numbers, with the odd ones shaded.", (() => { const r = [[1]]; for (let i = 1; i < 9; i++) r.push([1, ...r[i - 1].slice(1).map((x, k) => x + r[i - 1][k]), 1]); return `<div class="w p">${r.map((x) => `<div>${x.map((v) => `<i class="${v % 2 ? "o" : ""}">${v}</i>`).join("")}</div>`).join("")}</div>`; })(), `.p div{display:flex;justify-content:center}.p i{font-style:normal;width:2.3em;height:1.9em;margin:1px;display:grid;place-items:center;font-size:.9em}.o{background:color-mix(in srgb,var(--accent) 22%,transparent)}`);
add("Karnaugh map", "Neighbor cells differ in one variable, so groups of ones give a short formula.", grid(5, 5, (i, j) => { const h = ["00", "01", "11", "10"]; if (!i || !j) return `<td class="h">${i ? h[i - 1] : j ? h[j - 1] : "ab\\cd"}</td>`; const on = j === 2 || j === 3 || (i === 4 && j === 4) || (i === 4 && j === 1); return `<td class="${j === 2 || j === 3 ? "a" : ""} ${i === 4 ? "b" : ""}">${on ? 1 : 0}</td>`; }), gcss + `.g td{width:2.8em;border:1px solid var(--line)}.g .h{border:0;color:var(--faint);font-family:var(--mono);font-size:.8em}.a{background:color-mix(in srgb,var(--p3) 22%,transparent)}.b{box-shadow:inset 0 .2em 0 var(--p1),inset 0 -.2em 0 var(--p1)}`);
add("Magic square of Dürer", "The 1514 square: rows, columns and diagonals all add up to 34.", (() => { const d = [[16, 3, 2, 13], [5, 10, 11, 8], [9, 6, 7, 12], [4, 15, 14, 1]]; return grid(4, 4, (i, j) => `<td class="${i === 3 && (j === 1 || j === 2) ? "y" : ""}">${d[i][j]}</td>`); })(), gcss + `.g{border:2px solid var(--ink)}.g td{border:1px solid var(--ink);width:2.4em;height:2.3em;font-size:1.25em}.y{color:var(--p1);font-weight:600}`);
add("Greek and Latin square", "Two Latin squares on top of each other: every pair of letters appears once.", (() => { const a = "ABCDE", b = "αβγδε"; return grid(5, 5, (i, j) => `<td style="background:color-mix(in srgb,var(--p${(i + j) % 5}) 20%,transparent)">${a[(i + j) % 5]}${b[(i + 2 * j) % 5]}</td>`); })(), gcss + `.g td{width:2.7em;height:2.3em;border:2px solid var(--panel);font-size:1.1em}`);
add("Matrix in brackets", "A matrix with its brackets drawn by the table border.", `<div class="w m"><i>A</i> = ${grid(3, 3, (i, j) => `<td>${[[2, "−1", 0], ["−1", 2, "−1"], [0, "−1", 2]][i][j]}</td>`)}</div>`, gcss + `.m{display:flex;align-items:center;gap:.5em;font-size:clamp(12px,6cqw,28px)}.g{font-size:1em;position:relative;margin-left:.2em}.g::before,.g::after{content:"";position:absolute;top:0;bottom:0;width:.35em;border:1.5px solid var(--ink)}.g::before{left:-.3em;border-right:0}.g::after{right:-.3em;border-left:0}`);
add("Augmented matrix", "Equations as numbers, with a line before the right-hand side.", `<div class="w"><table class="g">${[["1", "2", "−1", "3"], ["0", "1", "4", "2"], ["0", "0", "1", "1"]].map((r) => `<tr>${r.map((x, j) => `<td class="${j === 3 ? "r" : ""}">${x}</td>`).join("")}</tr>`).join("")}</table><p class="foot">Row echelon form, ready for back substitution.</p></div>`, gcss + `.w{text-align:center}.g{font-size:1.8em;margin:auto;border:solid var(--ink);border-width:0 1.5px;border-radius:.6em/50%}.r{border-left:1px dashed var(--accent);color:var(--accent)}`);
add("Payoff matrix", "The prisoner's dilemma, years in prison for the row and column player.", `<table class="w"><tr><td></td><th>silent</th><th>betray</th></tr><tr><th>silent</th><td class="c"><b>1</b><i>1</i></td><td class="c"><b>3</b><i>0</i></td></tr><tr><th>betray</th><td class="c"><b>0</b><i>3</i></td><td class="c e"><b>2</b><i>2</i></td></tr></table>`, `.c{position:relative;width:20cqw;height:22cqh;border:1px solid var(--ink);background:linear-gradient(to top right,transparent 49.7%,var(--line) 49.8% 50.2%,transparent 50.3%)}.c b,.c i{position:absolute;font-size:1.5em;font-style:normal;font-weight:400;line-height:1}.c b{left:18%;bottom:14%;color:var(--p0)}.c i{right:18%;top:14%;color:var(--p1)}.e{box-shadow:inset 0 0 0 2px var(--accent)}th{vertical-align:middle;text-align:center}`);
add("Finite differences", "Differences of the cubes: the third row down is constant.", (() => { let r = [1, 8, 27, 64, 125, 216]; const rows = [r]; for (let k = 0; k < 3; k++) rows.push((r = r.slice(1).map((x, i) => x - r[i]))); return `<div class="w p">${rows.map((x, i) => `<div class="${i === 3 ? "z" : ""}">${x.map((v) => `<i>${v}</i>`).join("")}</div>`).join("")}</div>`; })(), `.p div{display:flex;justify-content:center;border-top:1px solid var(--line)}.p i{font-style:normal;width:4em;padding:.5em 0;text-align:center}.z{color:var(--accent);font-weight:600}`);
add("Synthetic division", "Horner's table for dividing x³ − 6x² + 11x − 6 by x − 1. The rest is 0.", T(`1|1|−6|11|−6
~ ||1|−5|6
- |1|−5|6|<b>0</b>`), `td{text-align:right;width:3em}tbody tr:first-child th{border-right:1px solid var(--ink);color:var(--accent)}tbody tr:nth-child(2) th{border-right:1px solid var(--ink)}.total td{border-top:1px solid var(--ink)}b{color:var(--p1);font-weight:600}.w{font-size:clamp(11px,4.8cqw,24px)}`);
add("Simplex tableau", "A linear program as a table, with the pivot in a ring.", T(`# |<i>x</i>|<i>y</i>|<i>u</i>|<i>v</i>|
<i>u</i>|2|1|1|0|8
<i>v</i>|1|<b>3</b>|0|1|9
- |−3|−5|0|0|0`), `td{text-align:right;width:2.7em}thead th{text-align:right;color:var(--muted);border-bottom:1px solid var(--ink)}td:last-child{border-left:1px solid var(--ink)}.total>*{border-top:1px solid var(--ink)}b{font-weight:600;display:inline-grid;place-items:center;width:1.7em;height:1.7em;margin:-.3em -.5em;border:1.5px solid var(--p1);border-radius:50%}`);
add("Character table of S₃", "Three irreducible characters over three conjugacy classes.", T(`# |1|3 (12)|2 (123)
trivial|1|1|1
sign|1|−1|1
standard|2|0|−1`), `td,thead th+th{text-align:center}thead th{border-bottom:1px solid var(--ink)}th:first-child{border-right:1px solid var(--ink)}td,th{padding:.5em 1.1em}`);
add("Powers of two", "Exponent, value and the common name.", T(`# <i>n</i>|2<sup><i>n</i></sup>|
8|256|one byte of values
10|1 024|one KiB
16|65 536|
32|4 294 967 296|old address limit
64|18 446 744 073 709 551 616|`), `sup{line-height:0}td:last-child{color:var(--faint);font-size:.85em}tbody tr>*{border-top:1px solid var(--line)}.w{font-size:clamp(9px,3.2cqw,17px)}`);
add("State transition table", "A machine that accepts binary numbers divisible by three.", T(`# State|read 0|read 1
→ <b>r0</b> ◎|r0|r1
r1|r2|r0
r2|r1|r2`, { foot: "→ start, ◎ accept" }), rules + `td,thead th+th{text-align:center;font-family:var(--mono);font-size:.9em}tbody th{text-align:right;font-family:var(--mono);font-size:.9em}b{font-weight:400}`);
add("Edit distance grid", "The full table for kitten and sitting, with one shortest path. The answer is 3.", (() => { const a = "kitten", b = "sitting", D = Array.from({ length: 7 }, (_, i) => Array.from({ length: 8 }, (_, j) => (i ? (j ? 0 : i) : j))); for (let i = 1; i < 7; i++) for (let j = 1; j < 8; j++) D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); const on = new Set(); let i = 6, j = 7; on.add("6,7"); while (i || j) { if (i && j && D[i][j] === D[i - 1][j - 1] + (a[i - 1] !== b[j - 1])) { i--; j--; } else if (j && D[i][j] === D[i][j - 1] + 1) j--; else i--; on.add(i + "," + j); } return grid(8, 9, (r, c) => !r || !c ? `<td class="h">${!r ? (c > 1 ? b[c - 2] : "") : r > 1 ? a[r - 2] : ""}</td>` : `<td class="${on.has(r - 1 + "," + (c - 1)) ? "on" : ""}">${D[r - 1][c - 1]}</td>`); })(), gcss + `.w{font-size:clamp(9px,min(3.4cqw,4.6cqh),17px)}.g td{border:1px solid var(--line);color:var(--muted)}.g .h{border:0;font-family:var(--mono);color:var(--ink)}.g .on{background:var(--accent);color:var(--panel)}`);

// ==== Structure
group = "Structure and layout";
add("Indented hierarchy", "Rows have levels, shown only by indentation and weight.", T([["Numbers", 0], ["Real", 1], ["Rational", 2], ["Integer", 3], ["Irrational", 2], ["Imaginary", 1]].map(([n, d], i) => `<span style="padding-left:${d * 1.4}em;${d ? "" : "font-weight:600"}">${n}</span>|${["ℂ", "ℝ", "ℚ", "ℤ", "ℝ ∖ ℚ", "<i>i</i>ℝ"][i]}`).join("\n")), `tbody tr>*{border-top:1px solid var(--line)}td{text-align:right;padding-left:4em;color:var(--accent)}`);
add("Tree lines in a table", "The first column draws the folder tree, the others hold facts.", `<pre class="w"><b>name                size</b>
site
├─ app
│  ├─ layout.tsx     2.1 kB
│  └─ page.tsx       3.4 kB
├─ content
│  └─ notes.mdx     12.8 kB
└─ package.json      0.9 kB</pre>`, `.w{font-family:var(--mono);font-size:clamp(9px,3.1cqw,15px);line-height:1.5}b{font-weight:400;color:var(--faint)}`);
add("Nested tables", "A cell that opens into its own small table.", T(`# Group|Order|Subgroups
C₂|2|<table><tr><td>1</td><td>C₂</td></tr></table>
C₄|4|<table><tr><td>1</td><td>C₂</td><td>C₄</td></tr></table>
C₆|6|<table><tr><td>1</td><td>C₂</td><td>C₃</td><td>C₆</td></tr></table>`), `td table td{border:1px solid var(--faint);padding:.15em .6em;color:var(--accent)}.w>table>tbody>tr>*{border-top:1px solid var(--line);vertical-align:middle;padding:.55em .8em}thead th{color:var(--muted)}`);
add("Transposed table", "Things in columns and facts in rows. Better when there are few things and many facts.", T(`# |Earth|Mars|Venus
Diameter, km|12 756|6 792|12 104
Year|1.00|1.88|0.62
Moons|1|2|0
Mean temp., °C|15|−65|464`), rules + `thead th+th{text-align:right;font-weight:600}tbody th{color:var(--muted)}`);
add("Pivot with margins", "Totals of rows and columns stand outside a frame around the data.", T(`# |yes|no|<i>sum</i>
left|18|7|25
right|12|23|35
- <i>sum</i>|30|30|60`, { foot: "Made-up survey." }), `td{width:4em}thead th+th{text-align:right}td:last-child,.total>*,thead th:last-child{color:var(--faint)}tbody tr:nth-child(1) td:nth-child(2){border-left:1.5px solid var(--ink)}tbody tr:nth-child(2) td:nth-child(2){border-left:1.5px solid var(--ink)}tbody tr:not(.total) td:nth-child(3){border-right:1.5px solid var(--ink)}tbody tr:first-child td:not(:last-child){border-top:1.5px solid var(--ink)}tbody tr:nth-child(2) td:not(:last-child){border-bottom:1.5px solid var(--ink)}`);
add("Month calendar", "January 2027 as a table of weeks, with one marked day.", (() => { let s = `<table class="w g"><caption>January 2027</caption><tr>${["M", "T", "W", "T", "F", "S", "S"].map((d) => `<td class="h">${d}</td>`).join("")}</tr>`; const first = 4; for (let w = 0; w < 5; w++) { s += "<tr>"; for (let d = 0; d < 7; d++) { const n = w * 7 + d - first + 1; s += `<td class="${d > 4 ? "e" : ""} ${n === 4 ? "x" : ""}">${n > 0 && n < 32 ? n : ""}</td>`; } s += "</tr>"; } return s + "</table>"; })(), gcss + `caption{font-size:1.3em;text-align:left;padding:0 0 .4em .5em}.h{color:var(--faint);font-family:var(--mono);font-size:.75em}.e{color:var(--faint)}.x{background:var(--accent);color:var(--panel);border-radius:50%}`);
add("Weekly schedule", "Hours down and days across, with blocks that cover several hours.", (() => { const b = { "0,1": ["Algebra", 2, 0], "2,0": ["Seminar", 1, 1], "1,3": ["Logic", 2, 3], "3,4": ["Tea", 1, 2], "2,2": ["Office", 2, 5] }, skip = new Set(["1,1", "2,3", "3,2"]); return `<table class="w g"><tr><td></td>${["Mon", "Tue", "Wed", "Thu", "Fri"].map((d) => `<td class="h">${d}</td>`).join("")}</tr>${[9, 10, 11, 12].map((h, i) => `<tr><td class="h">${h}:00</td>${[0, 1, 2, 3, 4].map((d) => { const x = b[i + "," + d]; return skip.has(i + "," + d) ? "" : x ? `<td rowspan="${x[1]}" class="b" style="--c:var(--p${x[2]})">${x[0]}</td>` : "<td></td>"; }).join("")}</tr>`).join("")}</table>`; })(), gcss + `.g td{width:16cqw;height:14cqh;border:1px solid var(--line)}.g .h{border:0;height:auto;color:var(--faint);font-size:.85em}.g .b{font-size:.88em;background:color-mix(in srgb,var(--c) 22%,transparent);border-left:.22em solid var(--c)}.g tr>td:first-child{width:12cqw;border:0}`);
add("Timeline table", "A line runs through the middle column and each row hangs on it.", T(`1879|<i></i>|Frege, Begriffsschrift
1931|<i></i>|Gödel, incompleteness
1936|<i></i>|Turing, computable numbers
1969|<i></i>|Howard, formulae as types`), `td:nth-child(2){position:relative;width:1.6em;background:linear-gradient(var(--faint),var(--faint)) 50% 0/1px 100% no-repeat;padding:0}td i{position:absolute;left:50%;top:50%;width:.6em;height:.6em;margin:-.3em;border-radius:50%;background:var(--accent)}tbody th{color:var(--muted);font-variant-numeric:tabular-nums}td,th{padding:.55em .7em}`);
add("Comparison with verdict", "The last row says in words what the numbers mean.", T(`# |Paper map|Phone map
Works offline|yes|partly
Shows traffic|no|yes
Battery|none|needed
- <i>Take it for</i>|<b>mountains</b>|<b>cities</b>`), `thead th{font-weight:600;border-bottom:1px solid var(--ink)}td{color:var(--muted)}.total>*{border-top:1px solid var(--ink);padding-top:.6em}b{color:var(--accent);font-weight:600}`);
add("Wide table with frozen names", "The names stay while the columns slide under them. A shadow shows that more is hidden.", `<div class="w f"><table><tr><th></th><th>Mass, 10²⁴ kg</th><th>Gravity, m/s²</th><th>Day, h</th></tr><tr><th>Earth</th><td>5.97</td><td>9.8</td><td>24.0</td></tr><tr><th>Mars</th><td>0.642</td><td>3.7</td><td>24.7</td></tr><tr><th>Jupiter</th><td>1898</td><td>24.8</td><td>9.9</td></tr></table></div>`, `.f{width:70cqw;overflow:hidden;border:1px solid var(--line)}.f th,.f td{white-space:nowrap;padding:.55em 1em;border-bottom:1px solid var(--line)}.f tr>th:first-child{position:sticky;left:0;background:var(--bg);box-shadow:.4em 0 .5em -.4em rgba(0,0,0,.25)}td{text-align:right}`);
add("Table with margin notes", "Comments stand beside the row they speak about, outside the lines.", T(`# Planet|Year|
Earth|1.00|
Mars|1.88|<i>almost two of ours</i>
Jupiter|11.9|
Saturn|29.4|<i>one return in a lifetime, maybe two or three</i>`), `td:last-child{color:var(--accent);font-size:.85em;max-width:32cqw;padding-left:1.4em;line-height:1.2}tbody tr>*:not(:last-child){border-top:1px solid var(--line)}thead th{color:var(--faint)}`);
add("Bracketed groups", "A brace at the left joins the rows that belong together.", `<div class="w b">${[["primes", ["2", "3", "5"]], ["squares", ["1", "4", "9"]]].map(([n, r]) => `<div><span>${n}</span><i></i><ul>${r.map((x) => `<li>${x}</li>`).join("")}</ul></div>`).join("")}</div>`, `.b{display:grid;gap:1em}.b div{display:flex;align-items:center;gap:.6em}.b span{width:5em;text-align:right;font-style:italic}.b i{align-self:stretch;width:.6em;border:1.5px solid var(--accent);border-right:0;border-radius:.6em 0 0 .6em}.b ul{list-style:none;padding:.3em 0}.b li{padding:.12em 0}`);
add("Alignment of two proteins", "Rows of letters with a middle line that marks equal pairs. Start of human and horse myoglobin.", `<pre class="w">human  MGLSDGEWQLVLNVWG
       ||||||||| |||| |
horse  MGLSDGEWQQVLNVWG</pre>`.replace(`||||||||| |||| |`, `||||||||| ||||||`), `.w{font-family:var(--mono);font-size:clamp(9px,3.6cqw,20px);line-height:1.5;color:var(--ink)}`);
add("Board with columns", "Cards in three columns, a table where the column is the state.", `<div class="w k">${[["To read", ["Kripke 1963", "Girard 1987"]], ["Reading", ["Martin-Löf 1984"]], ["Done", ["Turing 1936", "Howard 1980", "Curry 1934"]]].map(([h, c]) => `<div><h4>${h}</h4>${c.map((x) => `<p>${x}</p>`).join("")}</div>`).join("")}</div>`, `.k{display:flex;gap:2.4cqw}.k div{width:27cqw}h4{font:400 .78em var(--mono);color:var(--faint);padding-bottom:.5em;border-bottom:1px solid var(--faint)}.k p{margin-top:.5em;padding:.5em .6em;background:var(--bg);border:1px solid var(--line)}`);

// ==== History
group = "From history";
const cune = (n) => { const t = Math.floor(n / 10), u = n % 10; return `<span class="cu">${"𒌋".repeat(t)}${"𒁹".repeat(u)}</span>`; };
const wedge = (n) => { const t = Math.floor(n / 10), u = n % 10; let s = ""; for (let i = 0; i < t; i++) s += `<path d="M${7 + i * 8} 2l-6 6l6 6" />`; for (let i = 0; i < u; i++) { const c = i % 3, r = Math.floor(i / 3), x = t * 8 + 6 + c * 7, y = 1 + r * 6; s += `<path d="M${x - 2.5} ${y}h5l-2.5 2.6zM${x} ${y}v5"/>`; } return `<svg viewBox="0 0 ${t * 8 + 24} 19" style="height:1.7em;width:${(t * 8 + 24) / 11}em"><g fill="none" stroke="var(--ink)" stroke-width="1.2">${s}</g></svg>`; };
void cune;
add("Babylonian reciprocals", "Pairs that multiply to 60, written with wedges. Tables like this were used to divide.", T([[2, 30], [3, 20], [4, 15], [5, 12], [6, 10]].map(([a, b]) => `${wedge(a)}|${wedge(b)}|<span class="q">${a} × ${b}</span>`).join("\n"), { plain: 1 }), `.w{background:var(--raised);border-radius:1.6em 1.2em 1.8em 1.3em;padding:1em 1.4em}.q{color:var(--faint);font-size:.8em}td{vertical-align:middle;padding:.3em .8em}tr+tr td{border-top:1px solid var(--faint)}`);
add("Page of logarithms", "Four-place logarithms: find 2.3 at the left and 4 on top to read log 2.34.", (() => { let s = "# <i>x</i>|0|1|2|3|4"; for (let k = 21; k < 27; k++) s += `\n${(k / 10).toFixed(1)}|${[0, 1, 2, 3, 4].map((d) => { const v = Math.log10((k * 10 + d) / 100).toFixed(4).slice(1); return k === 23 && d === 4 ? `<b>${v}</b>` : v; }).join("|")}`; return T(s, { cap: "<b>Logarithms</b> to base ten" }); })(), `thead th{border-bottom:1px solid var(--ink);text-align:right}td,th{padding:.2em .55em;font-variant-numeric:tabular-nums}tbody th{font-weight:600;border-right:1px solid var(--ink)}tbody tr:nth-child(3)>*{background:color-mix(in srgb,var(--accent) 10%,transparent)}td:nth-child(6){background:color-mix(in srgb,var(--accent) 10%,transparent)}b{color:var(--p1)}`);
add("Mendeleev with a gap", "Part of the table as Mendeleev left it, with a predicted element before anyone had found it.", `<table class="w g"><tr>${["C 12", "N 14", "O 16"].map((x) => `<td>${x}</td>`).join("")}</tr><tr>${["Si 28", "P 31", "S 32"].map((x) => `<td>${x}</td>`).join("")}</tr><tr><td class="x">? 72</td><td>As 75</td><td>Se 78</td></tr><tr><td>Sn 118</td><td>Sb 122</td><td>Te 125</td></tr></table><p class="f">Germanium was found in 1886, with weight 72.6.</p>`, gcss + `.stage{align-content:center;gap:3cqh}.g td{width:22cqw;height:14cqh;border:1px solid var(--faint);font-size:1.15em}.x{border:1.5px dashed var(--p1)!important;color:var(--p1)}.f{font-size:clamp(9px,3.2cqw,15px);color:var(--muted)}`);
add("Counting board", "Four hundred and twenty-seven on a medieval counting board: stones on lines and between them.", `<svg class="w" viewBox="0 0 200 130"><g stroke="var(--faint)" fill="none">${[20, 50, 80, 110].map((y) => `<path d="M34 ${y}H190"/>`).join("")}</g><g fill="var(--muted)" font-size="10" text-anchor="end">${["M", "C", "X", "I"].map((t, i) => `<text x="26" y="${24 + i * 30}">${t}</text>`).join("")}</g><g fill="var(--accent)">${[[50, 4], [80, 2], [95, 1], [110, 2]].map(([y, n]) => Array.from({ length: n }, (_, i) => `<circle cx="${60 + i * 24}" cy="${y}" r="7"/>`).join("")).join("")}</g></svg>`, `.w{width:84cqw;max-height:86cqh}`);
add("Napier's bones", "Rods for 4, 2 and 5. Read the row of 7 along the diagonals to get 425 × 7 = 2975.", (() => { const d = [4, 2, 5]; return `<table class="w g">${[0, 5, 6, 7, 8].map((r) => `<tr><td class="h">${r || ""}</td>${d.map((x) => r ? `<td class="${r === 7 ? "on" : ""} dg"><i>${Math.floor((x * r) / 10)}</i><b>${(x * r) % 10}</b></td>` : `<td class="t">${x}</td>`).join("")}</tr>`).join("")}</table>`; })(), gcss + `.g td{width:3.4em;height:3em;border:1px solid var(--faint);position:relative}.g .h{border:0;color:var(--muted)}.dg{background:linear-gradient(to bottom right,transparent 49.4%,var(--faint) 49.6% 50.4%,transparent 50.6%);background:linear-gradient(to top left,transparent 49.4%,var(--line) 49.6% 50.4%,transparent 50.6%)}.dg i,.dg b{position:absolute;font-style:normal;font-weight:400}.dg i{left:.5em;top:.2em}.dg b{right:.5em;bottom:.2em}.on{box-shadow:inset 0 0 0 1.5px var(--accent);color:var(--accent)}.t{font-size:1.2em;font-weight:600}`);
add("Lo Shu square", "The oldest magic square, drawn with knots of dots. Every line adds up to 15.", (() => { const s = [[4, 9, 2], [3, 5, 7], [8, 1, 6]]; const p = { 1: [[0, 0]], 2: [[-1, 0], [1, 0]], 3: [[-1, 0], [0, 0], [1, 0]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]], 7: [-3, -2, -1, 0, 1, 2, 3].map((x) => [x / 1.7, 0]), 8: [[-1, -1.5], [1, -1.5], [-1, -.5], [1, -.5], [-1, .5], [1, .5], [-1, 1.5], [1, 1.5]], 9: [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((x) => [x / 2.2, 0]) }; let o = ""; s.forEach((r, i) => r.forEach((n, j) => { const x = 40 + j * 60, y = 34 + i * 50; const q = p[n].map(([a, b]) => [x + a * 10, y + b * 10]); o += `<polyline points="${q.map((z) => z.join()).join(" ")}" fill="none" stroke="var(--faint)"/>` + q.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3" fill="${n % 2 ? "var(--panel)" : "var(--ink)"}" stroke="var(--ink)"/>`).join(""); })); return `<svg class="w" viewBox="0 0 200 170">${o}</svg>`; })(), `.w{height:88cqh;max-width:92cqw}`);
add("Quipu knots", "An Inca record: each hanging cord is one number, with knots for hundreds, tens and ones.", (() => { const v = [132, 214, 40, 305]; let o = `<path d="M12 20H188" stroke="var(--ink)" stroke-width="3" fill="none"/>`; v.forEach((n, i) => { const x = 34 + i * 42; o += `<path d="M${x} 20C${x + 4} 60 ${x - 4} 90 ${x} 138" stroke="var(--p${[1, 2, 3, 5][i]})" stroke-width="1.6" fill="none"/>`; String(n).padStart(3, "0").split("").forEach((d, k) => { for (let j = 0; j < +d; j++) o += `<ellipse cx="${x}" cy="${36 + k * 36 + j * 5.5}" rx="3.6" ry="2" fill="var(--p${[1, 2, 3, 5][i]})"/>`; }); o += `<text x="${x}" y="154" text-anchor="middle" font-size="10" fill="var(--muted)">${n}</text>`; }); return `<svg class="w" viewBox="0 0 200 160">${o}</svg>`; })(), `.w{height:90cqh;max-width:94cqw}`);

const cat = { id: "tables-static", title: "Static tables", blurb: "Ways to set a table that does not move. Pick one by name for a paper, a post or a README.", items };
export default cat;
