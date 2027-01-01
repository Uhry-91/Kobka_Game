from PIL import Image, ImageDraw
import random
random.seed(7)
def C(h): return tuple(int(h[i:i+2],16) for i in (0,2,4))+(255,)
PAL={'w':C('d8cfb4'),'d':C('8d846c'),'k':C('120c10'),'r':C('e0322a'),'g':C('6d8a4a'),'G':C('46602f'),'n':C('6a4326'),'s':C('aab1c0'),'p':C('6a2c6e'),'P':C('3d1844')}
def outline(im):
    o=im.copy(); a=im.load(); b=o.load(); W,H=im.size
    for x in range(W):
        for y in range(H):
            if a[x,y][3]==0 and any(0<=x+i<W and 0<=y+j<H and a[x+i,y+j][3] for i,j in((1,0),(-1,0),(0,1),(0,-1))): b[x,y]=(6,4,6,255)
    return o
def sheet(name,body,legs,bob):
    S=Image.new('RGBA',(128,32))
    for f in range(4):
        im=Image.new('RGBA',(32,32)); p=im.load()
        for rows,y0 in ((body,8+bob[f]),(legs[f],8+len(body)+bob[f])):
            for y,row in enumerate(rows):
                for x,ch in enumerate(row):
                    if ch in PAL and 0<=y+y0<32: p[x+8,y+y0]=PAL[ch]
        S.paste(outline(im),(f*32,0))
    S.save(f'assets/{name}.png')
A=["....ww..ww......","....w....w......","...w......w....."]
sheet('skeleton',["......wwww......",".....wwwwww.....",".....wrwwrw.....",".....wwwwww.....","......wkkw....s.","....ddwwwwdd..s.","...w.wkwwkw.w.s.","...w.wwkkww..ws.","...w..wwww....n.","..ww.wkwwkw.....",".....wwwwww....."],
 [A,["......w..w......","......w..w......",".....ww..ww....."],A,["......w.w.......",".......ww.......",".......www......"]],[0,1,0,1])
B=["....GG...GG.....","....G.....G.....","...GG.....GG...."]
sheet('ghoul',["................",".....gggg.......","....gggggg......","....grggrg......","....ggkkgg......","..GGgkwwkgGG....",".GG.gggggg.GG...",".g..ggnngg..g...","ww..nnnnnn..ww..",".....nnnnn......",".....GG.GG......"],
 [B,[".....GG.GG......",".....G...G......","....GG...GG....."],B,["......GGG.......","......GG........",".....GGGG......."]],[0,1,0,1])
S=Image.new('RGBA',(128,32))
for f,wy in enumerate([-5,0,5,0]):
    im=Image.new('RGBA',(32,32)); d=ImageDraw.Draw(im)
    for s in(-1,1): d.polygon([(16,15),(16+s*8,15+wy),(16+s*15,13+wy*1.6),(16+s*12,19+wy),(16+s*8,18),(16+s*5,21)],fill=PAL['p'])
    d.ellipse((12,11,20,22),fill=PAL['P']); d.polygon([(12,13),(12,7),(15,11)],fill=PAL['P']); d.polygon([(20,13),(20,7),(17,11)],fill=PAL['P'])
    d.point([(14,14),(18,14)],fill=PAL['r']); d.point([(15,18),(17,18)],fill=PAL['w'])
    S.paste(outline(im),(f*32,0))
S.save('assets/bat.png')
def speck(d,poly,base,n,W,H):
    m=Image.new('1',(W,H)); ImageDraw.Draw(m).polygon(poly,fill=1); d.polygon(poly,fill=base+(255,))
    for _ in range(n):
        x,y=random.randrange(W),random.randrange(H)
        if m.getpixel((x,y)):
            k=random.choice((-12,-7,8)); d.point((x,y),fill=tuple(max(0,c+k) for c in base)+(255,))
f=Image.new('RGBA',(256,32))
for i,base in enumerate([(46,40,46),(40,35,42),(50,43,46),(38,33,38)]):
    t=Image.new('RGBA',(64,32)); d=ImageDraw.Draw(t); speck(d,[(31,0),(63,15),(63,16),(32,31),(31,31),(0,16),(0,15),(32,0)],base,260,64,32)
    d.line([(0,16),(31,31),(32,31),(63,16)],fill=(16,12,18,255)); d.line([(0,15),(31,0),(32,0),(63,15)],fill=(68,60,68,255))
    if i==2: d.line([(22,10),(30,15),(28,19),(38,23)],fill=(14,10,14,255))
    if i==3: d.line([(36,12),(46,16)],fill=(190,180,160,255),width=2)
    f.paste(t,(i*64,0))
f.save('assets/floor.png')
w=Image.new('RGBA',(64,96)); d=ImageDraw.Draw(w)
speck(d,[(0,16),(31,31),(31,95),(0,80)],(62,55,66),500,64,96)
speck(d,[(32,31),(63,16),(63,80),(32,95)],(40,35,46),500,64,96)
speck(d,[(31,0),(63,16),(32,31),(31,31),(0,16),(32,0)],(84,76,88),200,64,96)
for y in range(12,64,13):
    d.line([(0,16+y),(31,31+y)],fill=(18,14,22,255),width=2); d.line([(32,31+y),(63,16+y)],fill=(14,10,18,255),width=2)
    for x in (8+(y%2)*9,24): d.line([(x,16+y+x//2-12),(x,16+y+x//2)],fill=(18,14,22,255))
    for x in (40+(y%2)*8,56): d.line([(x,31+y-(x-32)//2-12),(x,31+y-(x-32)//2)],fill=(14,10,18,255))
w.save('assets/wall.png')
t=Image.new('RGBA',(64,32)); d=ImageDraw.Draw(t)
for i in range(4):
    x=i*16+8; h=[12,15,11,14][i]
    d.rectangle((x-1,20,x+1,30),fill=PAL['n']); d.rectangle((x-3,19,x+3,21),fill=(90,90,100,255))
    for col,wd,hh in (((180,40,14,255),4,h),((255,130,30,255),3,h-3),((255,240,140,255),1,h-7)):
        d.polygon([(x-wd,18),(x+((i%3)-1)*2,18-hh),(x+wd,18)],fill=col)
t.save('assets/torch.png')
