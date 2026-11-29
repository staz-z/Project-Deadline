"""Builds the game's body font (a readable 8-bit style font with lowercase letters) and embeds it in css/fonts-body.css.
You never need to run this unless you edit the glyphs below. To rebuild:
    pip install fonttools
    python3 tools/make-body-font.py
Each line is:  character  top-row  then the rows of the glyph (5 columns wide, X = a filled pixel).
Capitals are 7 rows tall (rows 0 to 6). Small letters are 5 rows tall and start at row 2 ("top-row" 2). Letters like g, j, p, q, y hang below the line.
"""
import base64, os
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

GLYPHS = r"""
A 0 .XXX. X...X X...X XXXXX X...X X...X X...X
B 0 XXXX. X...X X...X XXXX. X...X X...X XXXX.
C 0 .XXX. X...X X.... X.... X.... X...X .XXX.
D 0 XXXX. X...X X...X X...X X...X X...X XXXX.
E 0 XXXXX X.... X.... XXXX. X.... X.... XXXXX
F 0 XXXXX X.... X.... XXXX. X.... X.... X....
G 0 .XXX. X...X X.... X.XXX X...X X...X .XXXX
H 0 X...X X...X X...X XXXXX X...X X...X X...X
I 0 .XXX. ..X.. ..X.. ..X.. ..X.. ..X.. .XXX.
J 0 ..XXX ...X. ...X. ...X. ...X. X..X. .XX..
K 0 X...X X..X. X.X.. XX... X.X.. X..X. X...X
L 0 X.... X.... X.... X.... X.... X.... XXXXX
M 0 X...X XX.XX X.X.X X.X.X X...X X...X X...X
N 0 X...X X...X XX..X X.X.X X..XX X...X X...X
O 0 .XXX. X...X X...X X...X X...X X...X .XXX.
P 0 XXXX. X...X X...X XXXX. X.... X.... X....
Q 0 .XXX. X...X X...X X...X X.X.X X..X. .XX.X
R 0 XXXX. X...X X...X XXXX. X.X.. X..X. X...X
S 0 .XXXX X.... X.... .XXX. ....X ....X XXXX.
T 0 XXXXX ..X.. ..X.. ..X.. ..X.. ..X.. ..X..
U 0 X...X X...X X...X X...X X...X X...X .XXX.
V 0 X...X X...X X...X X...X X...X .X.X. ..X..
W 0 X...X X...X X...X X.X.X X.X.X XX.XX X...X
X 0 X...X X...X .X.X. ..X.. .X.X. X...X X...X
Y 0 X...X X...X .X.X. ..X.. ..X.. ..X.. ..X..
Z 0 XXXXX ....X ...X. ..X.. .X... X.... XXXXX
0 0 .XXX. X...X X..XX X.X.X XX..X X...X .XXX.
1 0 ..X.. .XX.. ..X.. ..X.. ..X.. ..X.. .XXX.
2 0 .XXX. X...X ....X ...X. ..X.. .X... XXXXX
3 0 XXXXX ...X. ..X.. ...X. ....X X...X .XXX.
4 0 ...X. ..XX. .X.X. X..X. XXXXX ...X. ...X.
5 0 XXXXX X.... XXXX. ....X ....X X...X .XXX.
6 0 ..XX. .X... X.... XXXX. X...X X...X .XXX.
7 0 XXXXX ....X ...X. ..X.. .X... .X... .X...
8 0 .XXX. X...X X...X .XXX. X...X X...X .XXX.
9 0 .XXX. X...X X...X .XXXX ....X ...X. .XX..
a 2 .XXX. ....X .XXXX X...X .XXXX
b 0 X.... X.... XXXX. X...X X...X X...X XXXX.
c 2 .XXX. X...X X.... X...X .XXX.
d 0 ....X ....X .XXXX X...X X...X X...X .XXXX
e 2 .XXX. X...X XXXXX X.... .XXX.
f 0 ..XX. .X..X .X... XXX.. .X... .X... .X...
g 2 .XXXX X...X X...X .XXXX ....X X...X .XXX.
h 0 X.... X.... XXXX. X...X X...X X...X X...X
i 0 ..X.. ..... .XX.. ..X.. ..X.. ..X.. .XXX.
j 0 ...X. ..... ..XX. ...X. ...X. ...X. ...X. X..X. .XX..
k 0 X.... X.... X..X. X.X.. XX... X.X.. X..X.
l 0 .XX.. ..X.. ..X.. ..X.. ..X.. ..X.. .XXX.
m 2 XX.X. X.X.X X.X.X X.X.X X.X.X
n 2 XXXX. X...X X...X X...X X...X
o 2 .XXX. X...X X...X X...X .XXX.
p 2 XXXX. X...X X...X XXXX. X.... X.... X....
q 2 .XXXX X...X X...X .XXXX ....X ....X ....X
r 2 X.XX. XX..X X.... X.... X....
s 2 .XXXX X.... .XXX. ....X XXXX.
t 0 .X... .X... XXX.. .X... .X... .X..X ..XX.
u 2 X...X X...X X...X X...X .XXXX
v 2 X...X X...X X...X .X.X. ..X..
w 2 X...X X...X X.X.X X.X.X .X.X.
x 2 X...X .X.X. ..X.. .X.X. X...X
y 2 X...X X...X X...X .XXXX ....X X...X .XXX.
z 2 XXXXX ...X. ..X.. .X... XXXXX
. 6 ..X..
, 6 ..X.. .X...
: 3 ..X.. ..... ..... ..X..
; 3 ..X.. ..... ..... ..X.. .X...
! 0 ..X.. ..X.. ..X.. ..X.. ..X.. ..... ..X..
? 0 .XXX. X...X ....X ...X. ..X.. ..... ..X..
' 0 ..X.. ..X.. .X...
" 0 .X.X. .X.X.
- 3 .XXX.
+ 1 ..X.. ..X.. XXXXX ..X.. ..X..
/ 0 ....X ....X ...X. ..X.. .X... X.... X....
( 0 ...X. ..X.. .X... .X... .X... ..X.. ...X.
) 0 .X... ..X.. ...X. ...X. ...X. ..X.. .X...
% 0 XX..X XX..X ...X. ..X.. .X... X..XX X..XX
£ 0 ..XX. .X..X .X... XXX.. .X... .X... XXXXX
& 0 .XX.. X..X. X.X.. .X... X.X.X X..X. .XX.X
= 2 XXXXX ..... XXXXX
* 1 X.X.X .XXX. XXXXX .XXX. X.X.X
_ 8 XXXXX
> 1 X.... .X... ..X.. .X... X....
< 1 ....X ...X. ..X.. ...X. ....X
# 0 .X.X. .X.X. XXXXX .X.X. XXXXX .X.X. .X.X.
@ 0 .XXX. X...X X.XXX X.X.X X.XXX X.... .XXX.
| 0 ..X.. ..X.. ..X.. ..X.. ..X.. ..X.. ..X..
[ 0 .XXX. .X... .X... .X... .X... .X... .XXX.
] 0 .XXX. ...X. ...X. ...X. ...X. ...X. .XXX.
$ 0 ..X.. .XXXX X.X.. .XXX. ..X.X XXXX. ..X..
"""

PX = 100
ALIASES = {'\u2019': "'", '\u2018': "'", '\u201c': '"', '\u201d': '"', '\u2013': '-', '\u2014': '-', '\u00d7': 'x', '\u00a0': ' '}

glyphs = {}
for line in GLYPHS.strip().splitlines():
    parts = line.split()
    ch, top, rows = parts[0], int(parts[1]), parts[2:]
    assert all(len(r) == 5 and set(r) <= set('.X') for r in rows), (ch, rows)
    glyphs[ch] = (top, rows)

def build(ch):
    top, rows = glyphs[ch]
    cols = [c for r in rows for c, v in enumerate(r) if v == 'X']
    lo, hi = min(cols), max(cols)
    pen = TTGlyphPen(None)
    for k, row in enumerate(rows):
        rr = top + k                                  # row 0 sits on top: row 6 is on the baseline
        y0 = (6 - rr) * PX
        x = 0
        while x < 5:
            if row[x] == 'X':
                s = x
                while x < 5 and row[x] == 'X': x += 1
                x0, x1 = (s - lo) * PX, (x - lo) * PX
                pen.moveTo((x0, y0)); pen.lineTo((x0, y0 + PX)); pen.lineTo((x1, y0 + PX)); pen.lineTo((x1, y0)); pen.closePath()
            else: x += 1
    return pen.glyph(), (hi - lo + 2) * PX

order, cmap, drawn, metrics = ['.notdef', 'space'], {32: 'space', 160: 'space'}, {}, {}
drawn['.notdef'] = TTGlyphPen(None).glyph(); metrics['.notdef'] = (600, 0)
drawn['space'] = TTGlyphPen(None).glyph(); metrics['space'] = (400, 0)
for ch in sorted(glyphs):
    name = 'uni%04X' % ord(ch)
    g, adv = build(ch)
    drawn[name] = g; metrics[name] = (adv, 0); order.append(name); cmap[ord(ch)] = name
for alias, target in ALIASES.items():
    if target == ' ': continue
    cmap[ord(alias)] = 'uni%04X' % ord(target)

fb = FontBuilder(900, isTTF=True)
fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(drawn); fb.setupHorizontalMetrics(metrics)
fb.setupHorizontalHeader(ascent=700, descent=-200)
fb.setupNameTable({'familyName': 'Deadline Body', 'styleName': 'Regular'})
fb.setupOS2(sTypoAscender=700, sTypoDescender=-200, usWinAscent=700, usWinDescent=200, sTypoLineGap=0)
fb.setupPost()
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.join(root, 'assets/fonts/body.ttf')
fb.save(out)
data = base64.b64encode(open(out, 'rb').read()).decode()
open(os.path.join(root, 'css/fonts-body.css'), 'w').write(
    "/* Generated by tools/make-body-font.py: the readable 8-bit body font, embedded so it works offline. */\n"
    "@font-face { font-family: 'DeadlineBody'; font-display: block;\n  src: url(data:font/ttf;base64," + data + ") format('truetype'); }\n")
print(len(glyphs), 'glyphs;', os.path.getsize(out), 'bytes')
