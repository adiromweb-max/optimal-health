from PIL import Image, ImageDraw, ImageFont, ImageFilter
import sys
R='/home/claude/optimal-health/'
W,H=1920,1080
bg=Image.new('RGB',(W,H),(11,22,48))
glow=Image.new('L',(W,H),0); d=ImageDraw.Draw(glow)
d.ellipse((W/2-700,H/2-520,W/2+700,H/2+420),fill=110)
glow=glow.filter(ImageFilter.GaussianBlur(220))
teal=Image.new('RGB',(W,H),(38,160,150))
bg=Image.composite(teal,bg,glow)
logo=Image.open(R+'brand/youtube/crops/logo-glyph.png').convert('RGBA')
s=300/logo.height; logo=logo.resize((int(logo.width*s),300),Image.LANCZOS)
bg.paste(logo,((W-logo.width)//2,170),logo)
d=ImageDraw.Draw(bg)
def ctext(t,y,size,font,fill):
    f=ImageFont.truetype(R+'brand/fonts/'+font,size)
    w=d.textlength(t,font=f,direction='rtl',language='he')
    d.text(((W-w)/2,y),t,font=f,fill=fill,direction='rtl',language='he')
ctext('אופטימל',520,120,'Heebo-Black.ttf',(255,255,255))
ctext('תקין זה עוד לא מיטבי',680,72,'Heebo-Bold.ttf',(124,230,214))
f=ImageFont.truetype(R+'brand/fonts/Heebo-Medium.ttf',46)
t='optimal.a-webm.com'; w=d.textlength(t,font=f)
d.text(((W-w)/2,820),t,font=f,fill=(200,214,235))
bg.save(sys.argv[1])
