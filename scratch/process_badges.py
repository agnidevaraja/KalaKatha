import numpy as np
from PIL import Image, ImageDraw, ImageFilter
src = r"information platform/stitch_kal_kath_indian_art_platform/"
out = r"frontend/public/assets/badges/"
m = {"screen 1":"tier-paramparacharya","2":"tier-kalarakshaka","3":"tier-anveshaka","4":"warli","5":"phad","6":"kalamkari","7":"madhubani","8":"gond"}
for k, name in m.items():
    im = Image.open(src + k + ".png").convert("RGB")
    w, h = im.size
    marker = (255, 0, 255)
    work = im.copy()
    for pt in [(0,0),(w-1,0),(0,h-1),(w-1,h-1),(w//2,0),(w//2,h-1),(0,h//2),(w-1,h//2)]:
        if work.getpixel(pt) != marker:
            ImageDraw.floodfill(work, pt, marker, thresh=28)
    a = np.array(work)
    bg = (a[:,:,0]==255)&(a[:,:,1]==0)&(a[:,:,2]==255)
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    am = Image.fromarray(alpha).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.0))
    rgba = im.convert("RGBA"); rgba.putalpha(am)
    bbox = am.point(lambda v: 255 if v>10 else 0).getbbox()
    rgba = rgba.crop(bbox)
    s = max(rgba.size)
    sq = Image.new("RGBA",(s,s),(0,0,0,0)); sq.paste(rgba,((s-rgba.width)//2,(s-rgba.height)//2))
    sq = sq.resize((600,600), Image.LANCZOS)
    sq.save(out + name + ".png", optimize=True)
    print(name, bbox, round(bg.mean(),3))
