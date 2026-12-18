"""Draw the original postcard illustrations. Run from the Astro project root."""
import random as R, math as M, subprocess,io
from pathlib import Path
from PIL import Image
import numpy as np
Path('review').mkdir(exist_ok=True)
R.seed(31)
rand=R.uniform
pick=R.choice
ink='#103e30';pine='#086443';leaf='#389047';mint='#70ac4a';lime='#c5d943'
ivory='#fff8e7';cream='#fcf8ed';gold='#ffbc36';sun='#ffcd51';red='#ed4826';rust='#b72e1a';coral='#fa7954'
sky='#8dcfc2';lake='#348c86';teal='#136566';blue='#295985';sea='#6099c2';pink='#ffad99'
def emit(s): data.append(s)
def path(d,c,st='none',w=1,extra=''):emit(f'<path fill="{c}" stroke="{st}" stroke-width="{w}" d="{d}" {extra}/>')
def line(d,c=ink,w=1,more=''):path(d,'none',c,w,more)
def oval(x,y,a,b,c,rot=0):emit(f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{c}" transform="rotate({rot} {x} {y})"/>')
def rect(x,y,w,h,c):emit(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}"/>')
def group(x,y,s=1,r=0,flip=1):emit(f'<g transform="translate({x} {y}) rotate({r}) scale({s*flip} {s})">')
def end():emit('</g>')
def clip(name,d):emit(f'<clipPath id="{name}"><path d="{d}"/></clipPath><g clip-path="url(#{name})">')
def start(w=400,h=246):
 global data
 data=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" stroke-linecap="round" stroke-linejoin="round">']
def save(name,scale=1.6):
 emit('</svg>')
 svg=''.join(data).encode()
 png=subprocess.run(['node','-e',f"""const sharp=require('sharp');sharp(require('fs').readFileSync(0),{{density:{int(72*scale)}}}).png().toBuffer().then(b=>process.stdout.write(b))"""],input=svg,stdout=subprocess.PIPE,check=True).stdout
 im=Image.open(io.BytesIO(png)).convert('RGBA')
 w,h=im.size; rng=np.random.default_rng(41)
 pix=np.array(im).astype(float)
 # Soft paper tooth, scattered ink and uneven print coverage.
 grain=rng.normal(0,12,(h,w))+np.array(Image.fromarray(rng.normal(0,5,(h//5,w//5)).astype('f')).resize((w,h),Image.Resampling.BICUBIC))
 grain+=rng.exponential(32,(h,w))*(rng.random((h,w))<.04)
 grain-=rng.exponential(28,(h,w))*(rng.random((h,w))<.026)
 pix[:,:,:3]+=grain[:,:,None]
 out=Image.fromarray(np.clip(pix,0,255).astype('uint8'))
 out.save('public/art/'+name+'.webp',quality=87,method=5)
 out.thumbnail((780,560)); out.save('review/'+name+'.png')
def clouds(x,y,s,c=ivory):
 group(x,y,s);path('M0 0Q3 -5 28 -6Q34 -16 48 -12Q68 -48 90 -15Q108 -20 113 -6L151 -3L144 0Z',c);oval(92,5,35,1.2,c);end()
def birds(x,y,s=1,c=ink):
 for dx,dy,sz in [(0,0,1),(26,-12,.8),(38,6,.57)]:
  group(x+dx*s,y+dy*s,s*sz,-8);path('M0 0Q9 -3 13 4Q18 -4 30 -3Q20 -1 13 9Q8 2 0 0Z',c);end()
def skyline(x,y,w,h,c,windows=0):
 a=x
 while a<x+w:
  b=rand(8,23)*h/82; height=rand(.3,1)*h; rect(a,y-height,b,height+1,c)
  if R.random()<.45:rect(a+b*.28,y-height-5,b*.6,6,c)
  if windows:
   for j in range(int(b//5)):
    for z in range(int(height//7)):
     if R.random()<.42:rect(a+2+5*j,y-height+3+z*7,1.8,3,windows)
  a+=b-0.3
def empire(x,y,s,c):
 group(x,y,s);path('M-24 0V-86H-18V-107H-14V-148H-10V-158H-6V-167H-3L0 -204L3 -167H6V-158H10V-148H14V-107H18V-86H24V0Z',c)
 for a in [-9,-5,2,6]:rect(a,-144,1.3,132,sky)
 end()
def eiffel(x,y,s,c):
 group(x,y,s)
 for f in [-1,1]:
  group(0,0,1,0,f);path('M0 -211L3 -194L6 -192V-184H4Q8 -69 63 0H45Q22 -43 12 -81L0 -148Z',c)
  line('M0 -130Q6 -52 40 -2M0 -146V-224',c,2)
  for i in range(7):
   dy=-124+i*15;dx=4+i*i*.55
   line(f'M{dx} {dy}l12 12m-2 -12l-6 12',c,1.7)
  end()
 path('M-45 -3Q-33 -34 0 -34Q32 -34 45 -3L35 -43H-35Z',c)
 for y,w in [(-78,22),(-44,37),(-189,6)]:rect(-w,y,w*2,5,c)
 end()
def pagoda(x,y,s,c,roof):
 group(x,y,s);line('M0 -130V-198',roof,2)
 for i in range(6):oval(0,-168-3*i,4-i*.45,1.1,roof)
 for i in range(5):
  group(0,-132+i*27,.72+i*.095)
  rect(-30,0,60,35,c);rect(-27,7,54,11,ivory)
  for j in range(-26,28,6):rect(j,6,3,19,c)
  path('M-55 -6Q-31 -3 0 -35Q27 -6 55 -6Q41 6 0 4Q-48 7 -55 -6Z',roof)
  line('M-51 -6Q-37 -5 0 -29Q30 -6 51 -6',ivory,1.4)
  rect(-40,3,80,3,c);end()
 end()
def palm(x,y,s,r=0,c=ink):
 group(x,y,s,r)
 path('M-6 1Q7 -60 0 -122Q9 -91 6 1Z',c)
 for a in [-135,-97,-61,-18,35,78,121]:
  group(1,-118,rand(.66,1),a)
  path('M0 1Q-26 -56 24 -74Q12 -64 10 -53L5 -52L9 -50L4 -39L-2 -37L4 -36L2 -25L-4 -24L2 -21Z',c)
  end()
 end()
def frond(x,y,s,r,c=leaf,vein=lime):
 group(x,y,s,r)
 path('M0 0Q-10 -19 -16 -22Q-34 -39 -20 -59L-25 -75Q-19 -98 -3 -114Q13 -101 21 -77L17 -71L25 -62Q31 -19 0 0Z',c)
 line('M0 -1Q-5 -60 -2 -101',vein,1.7)
 for i in range(4):
  yy=-22-i*16;line(f'M-3 {yy}l18 -18 M-3 {yy-4}l-14 -13',vein,1.5)
 end()
def lemon(x,y,s,r):
 group(x,y,s,r)
 oval(0,0,52,52,gold);oval(0,0,47,47,ivory)
 for a in range(0,360,40):
  group(0,0,1,a);path('M0 -6L-12 -40Q-3 -46 13 -40Z',sun);line('M1 -33L-1 -15',gold,2);end()
 end()
def tomato(x,y,s,r):
 group(x,y,s,r);oval(0,0,43,39,rust);oval(-2,-3,41,37,red)
 for a in range(0,360,120):
  group(-2,-3,1,a);path('M-24 -15Q0 -42 24 -15Q18 -6 -22 -7Z',rust)
  for j in range(5):oval(-15+j*7,-12-rand(1,7),1.8,3,sun,j*15)
  end()
 path('M-4 -3L-16 -23L-1 -9L18 -21L8 -4L15 20L-3 5L-25 12Z',coral);end()
def tofu(x,y,s,r):
 group(x,y,s,r);path('M-33 -17L15 -24L37 -5L32 23L-8 35L-37 15Z','#bf5523')
 path('M-33 -17L-8 3L-8 35L-37 15Z','#f38622');path('M-33 -17L15 -24L37 -5L-8 5Z','#ffd478')
 for a in range(4):line(f'M{-24+10*a} {-15-1.65*a}l18 14','#ed8a30',3)
 for i in range(13):oval(rand(-29,15),rand(3,16),1.4,1,ink)
 end()
def avo(x,y,s,r):
 group(x,y,s,r)
 for i in range(5):
  group(i*13,-i*7)
  path('M-70 19Q-50 -83 52 -35Q-17 -42 -30 21Q-36 46 -70 19Z',pine)
  path('M-67 12Q-50 -83 52 -35Q-17 -42 -30 19Q-40 35 -67 12Z',lime)
  path('M-49 18Q-38 -52 45 -36Q-17 -42 -30 19Z','#e3e972')
  for j in range(7):oval(rand(-51,-35),rand(-7,11),1.4,2.6,ink,rand(-55,55))
  end()
 end()
def cover():
 start(740,520)
 oval(366,483,212,12,'#eedcb3')
 oval(358,224,193,193,'#ffcb55')
 for i in range(18):oval(rand(316,420),rand(140,250),rand(80,190),rand(.6,2),'#ffb635')
 clouds(140,124,1.35,cream);clouds(380,98,1.32,cream);clouds(505,178,.94,'#f0e6c9')
 path('M104 257Q180 223 208 181L257 201L359 118L460 196L509 141L608 240L554 301Z','#8eb896')
 path('M325 146L359 118L389 142L369 138L373 149L349 134L340 146L341 139Z',ivory)
 skyline(200,269,294,91,'#4d9983')
 empire(316,244,.87,teal)
 eiffel(233,253,.96,ink)
 pagoda(478,246,.85,rust,ink)
 skyline(256,263,155,67,pine,'#f9d37d')
 for px,py,sz,rt in [(155,273,.86,-7),(524,258,.78,19),(549,269,.55,38)]:palm(px,py,sz,rt)
 birds(253,100,.75);birds(526,87,.6)
 line('M52 170C12 54 197 59 162 106C133 143 70 50 167 35C235 23 316 82 425 33',ink,2,'stroke-dasharray="6 7"')
 group(438,27,.92,-24);path('M-36 1L-47 -15L-40 -15L-26 -5H-6L-21 -34L-10 -34L13 -6L36 -6Q52 -4 51 1Q46 7 32 7L11 6L-14 32H-23L-7 5L-29 5L-41 9L-46 8Z',ink);end()
 for x,y,s,a,c in [(148,303,1.07,-54,leaf),(170,320,1.21,-26,pine),(149,332,1.2,-79,mint),(549,336,1.12,55,pine),(534,307,.85,27,leaf),(574,341,1.19,74,leaf)]:
  frond(x,y,s,a,c)
 # Chopsticks behind the bowl
 for ax,ay in [(638,51),(691,94)]:
  line(f'M443 329L{ax} {ay}',rust,10)
  line(f'M443 328L{ax-2} {ay-2}',red,6)
  for j in range(3):
   t=.81+j*.024
   line(f'M{443+(ax-443)*t-4} {329+(ay-329)*t-3}l8 6',sun,2.4)
 oval(359,310,240,80,ink);oval(359,307,235,75,ivory);oval(359,306,224,66,pine)
 # Kale, noodles, tofu, pickles, peas
 for i in range(42):
  x=rand(151,553);y=rand(234,303)+.0012*(x-360)**2
  frond(x,y,rand(.26,.63),rand(-63,69),pick([pine,leaf,mint,ink]))
 lemon(351,233,.94,-8)
 for i in range(12):
  x=rand(298,390);y=rand(256,315)
  d=f'M{x-48} {y+18}q36 -72 80 -13t52 -23'
  line(d,rust,9);line(d,sun,6)
 for i in range(23):
  x=rand(175,254);y=rand(268,319)
  oval(x,y,10,11,pine);oval(x-2,y-3,8,8,lime)
 tomato(225,255,1.03,-20); tomato(177,285,.66,23)
 tofu(431,248,.91,12);tofu(395,303,1,15);tofu(463,286,.9,-14)
 for i in range(22):
  x=rand(476,550);y=rand(279,315);oval(x,y,14,21,'#c8284a',33);oval(x+1,y-3,12,19,'#ffafb0',33)
 avo(295,322,1.15,3)
 frond(492,335,.48,49,leaf);frond(482,324,.54,-14,pine)
 for i in range(65):
  oval(rand(177,531),rand(267,343),1.4,3,pick([ink,ivory]),rand(-82,82))
 # Painted ceramic bowl
 path('M279 439L286 480Q346 499 432 479L439 433Z',ink)
 line('M287 471Q353 486 431 470',ivory,3)
 d='M119 302C151 380 556 380 599 302C578 407 481 469 360 470C238 471 142 421 119 302Z'
 path(d,ink);clip('cup',d)
 path('M129 299Q238 493 517 436L586 350Z','#165741')
 for x in range(126,605,34):
  y=388-((x-360)/231)**2*56
  group(x,y,1,-(x-360)*.11)
  line('M0 6V40',ivory,2.4)
  for j in range(3):
   for f in [-1,1]:
    group(0,9+j*11,1,0,f)
    path('M0 7Q-15 0 -12 -10Q-2 -7 0 7Z',ivory);end()
  oval(0,-6,3,9,ivory);end()
 line('M130 331C225 400 510 400 591 331',ivory,3.4)
 line('M132 344Q355 548 587 339',ivory,3)
 end()
 line('M120 302C151 380 556 380 598 302',ink,10)
 line('M123 302C154 380 554 380 595 302',ivory,6)
 line('M128 319C193 392 537 383 591 316',gold,4)
 # Fresh herbs outside the bowl
 for x,y,s,r in [(183,454,.78,-75),(162,448,.65,-21),(196,454,.64,5),(541,452,.71,34),(526,459,.81,67),(530,458,.56,-14)]:frond(x,y,s,r,pick([leaf,pine]),mint)
 tomato(568,447,.8,9)
 for x,y,a in [(225,454,30),(498,471,60),(147,469,-7),(599,437,50),(121,346,17)]:
  oval(x,y,4,9,ink,a)
 for x,y,s in [(42,300,1.2),(668,207,.95),(97,393,.84),(589,25,.66),(622,372,1.25),(393,106,.55),(89,138,.78)]:
  group(x,y,s);path('M0 -14Q0 0 10 0Q0 1 0 14Q0 1 -10 0Q0 0 0 -14Z',red);end()
 save('bowl',2.2)
cover()
def river(y,c,light):
 rect(0,y,400,246-y,c)
 for i in range(66):
  oval(rand(0,410),rand(y,246),rand(2,31),rand(.7,1.8),light)
def bushes(x,y,n,s,c):
 for i in range(n):oval(x+rand(-s*2,s*2),y+rand(-s,s),rand(.5,1.2)*s,rand(.4,1.4)*s,c)
def buildings(x,y,n,pal):
 for i in range(n):
  h=rand(26,72);w=rand(27,54);c=pick(pal)
  rect(x,y-h,w,h,c);path(f'M{x-4} {y-h}l{w/2+4} -17L{x+w+3} {y-h}Z',pick([rust,red,teal]))
  for j in range(int(h//16)):
   for k in range(int(w//10)):rect(x+4+k*10,y-h+4+j*16,4,8,ink)
  x+=w
def boat(x,y,s,c):
 group(x,y,s);path('M0 0H32L25 6H5ZM6 -3L17 -35V-3ZM20 -28L29 -3H20Z',c);end()
start();rect(0,0,400,246,'#96d0ca');oval(98,84,56,56,sun)
clouds(-15,67,.73);clouds(242,45,.82);birds(143,46,.68)
skyline(0,197,400,112,'#609d9a');empire(140,199,.83,teal);skyline(0,201,390,89,pine,ivory)
river(197,lake,sky)
# Suspension bridge
for x,h in [(36,116),(276,57)]:
 group(x,h,(225-h)/165)
 path('M-19 161L-16 0L-10 -6L-4 0H5L13 -6L17 0L20 161H9L8 35Q1 12 -7 35L-9 161Z',rust)
 for a in [-14,10]:rect(a,4,3,151,coral)
 for j in [54,87,121]:rect(-10,j,22,7,rust)
 end()
for x in range(40,276,9):
 t=(x-36)/240;y=116-59*t+200*t*(1-t)
 line(f'M{x} {y}V171',rust,1.4)
line('M-15 158Q18 146 36 116Q161 189 276 57Q326 158 421 142',rust,4)
line('M-10 181L410 160',rust,11);line('M-10 175L410 154',coral,3)
boat(187,207,.8,ivory);boat(113,225,.5,sun)
bushes(390,230,14,31,ink);bushes(10,255,15,18,ink)
save('north-america')
start();rect(0,0,400,246,'#ffb79a');oval(263,86,58,58,'#ffedab');clouds(86,56,.76);clouds(242,86,.64);birds(173,30,.69)
skyline(0,166,400,57,'#dd7661');eiffel(146,182,.76,'#283e49')
buildings(200,187,7,[ivory,'#e69d60',coral]);river(180,'#568da3',sky)
path('M-20 170L420 162V207H378C377 165 266 168 259 208H234C225 167 111 171 111 215H87Q55 163 -20 209Z',ink)
line('M-5 171L420 162',teal,9)
for i in range(13):rect(i*34,151,2,18,ink);oval(i*34,151,4,6,ink)
for x in [12,44,69,396,368]:
 rect(x,116,6,100,ink);bushes(x,130,13,19,pine);bushes(x-4,104,10,15,leaf)
boat(193,225,.76,ivory);bushes(390,263,20,24,ink);bushes(17,234,16,29,ink)
save('europe')
start();rect(0,0,400,246,'#a3d6d8');oval(161,77,46,46,'#f05433')
clouds(0,99,.95);clouds(246,79,.85)
path('M-25 185Q104 150 179 64L211 63Q254 128 414 173V225H0Z',blue)
path('M117 120L179 64L211 63L256 111L217 93L222 110L196 87L200 107L181 88L165 111L164 98Z',ivory)
path('M0 165Q57 113 132 156T300 139T410 128V218H0Z','#4c888a')
pagoda(294,190,.86,red,ink)
bushes(286,184,32,26,pine);bushes(368,158,13,26,ink);river(193,teal,sky)
birds(75,54,.75);boat(173,224,.47,ivory)
line('M-12 248Q60 233 36 144Q55 100 109 124M37 164Q21 128 -4 122',ink,11)
for x,y in [(14,102),(47,127),(95,120),(3,147),(363,173),(399,133)]:
 bushes(x,y,14,18,'#f47f77');bushes(x+4,y-13,12,12,pink)
bushes(300,230,25,26,ink);bushes(30,246,15,29,ink)
save('asia-pacific')
start();rect(0,0,400,246,'#ffce68');oval(292,63,43,43,ivory);clouds(130,58,.8);clouds(0,100,.92)
path('M0 114L63 90L131 136L168 105L276 152L404 82V210H0Z','#93b78b')
path('M0 178Q50 148 92 151Q116 97 147 154Q193 145 231 161C245 150 242 71 277 92Q293 108 300 149L369 159L416 135V205H0Z',lake)
river(173,'#5fbbb0','#c6e3c6');birds(210,34,.61)
path('M90 247Q312 193 355 176Q331 183 419 169V251Z','#fff0be')
skyline(314,177,90,24,ivory)
buildings(-6,212,4,[gold,pink,coral]);buildings(-33,233,6,[red,sun,ivory])
boat(202,194,.56,ivory);boat(255,184,.28,ivory)
bushes(-8,255,20,29,pine);bushes(390,242,18,27,pine)
palm(28,240,1.14,14);palm(80,259,.75,29);palm(374,253,.83,-16);palm(330,247,.5,-42)
save('latin-america')
start();rect(0,0,400,246,'#f9966c');oval(229,94,66,66,'#ffe497');clouds(31,62,.83);clouds(256,112,.69);birds(276,52,.59)
path('M-20 167Q81 113 160 145T399 127V235H0Z','#d16947')
for x,y,s in [(88,162,.61),(304,177,.74),(170,181,1)]:
 group(x,y,s)
 path('M-122 0L0 -113L116 0Z','#ffc365');path('M0 -113L8 0H116Z','#ac432a')
 for i in range(12):oval(rand(-43,-2),rand(-55,-9),rand(2,17),1,'#f7a451')
 end()
path('M0 185Q50 155 187 183T409 166V260H0Z','#f5a347')
path('M0 212Q73 165 170 199T410 182V250H0Z','#ce613c')
path('M-15 184Q140 265 270 218T420 204V250H-5Z',teal)
palm(31,220,.87,-4,ink);palm(56,227,.57,32,ink);palm(376,221,.79,-18,ink)
bushes(11,251,29,26,ink);bushes(372,246,24,17,ink)
save('africa-middle-east')
# A still life for the practical details, independent of city or cuisine.
start(480,186)
rect(0,0,480,186,'#f6c955')
for i in range(24):
 x=rand(-20,504); y=rand(33,185)
 oval(x,y,rand(8,35),3,'#e7a02d',-14)
for x,y,s,r,c in [(81,137,1.14,-42,pine),(58,181,1.3,-77,teal),(54,122,1,2,leaf),(410,129,1.3,51,leaf),(421,171,1.1,80,pine),(377,115,.95,11,pine),(281,102,.76,57,leaf),(191,153,1.29,-38,leaf),(163,161,.93,-66,pine)]:
 frond(x,y,s,r,c)
lemon(340,121,1.06,50);tomato(117,127,1.26,17);tomato(406,154,.91,54)
avo(217,147,1.33,2)
frond(355,188,.73,-71,pine);frond(39,188,.52,45,pine)
for x,y,s in [(95,26,.57),(324,46,.94),(456,19,.64),(204,46,1)]:
 group(x,y,s);path('M0 -14Q0 0 10 0Q0 1 0 14Q0 1 -10 0Q0 0 0 -14Z',ivory);end()
save('market')
