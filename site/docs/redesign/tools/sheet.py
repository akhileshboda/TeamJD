# Lay screens side by side (n per sheet) with a gap and an index label, for reviewing many at once.
import sys, glob, os
from PIL import Image, ImageDraw
src, n = sys.argv[1], int(sys.argv[2])
files = sorted(glob.glob(f'{src}/[0-9][0-9].png'))
for k in range(0, len(files), n):
    ims = [Image.open(f) for f in files[k:k+n]]
    w, h = ims[0].size
    sheet = Image.new('RGB', (n * w + (n - 1) * 16, h + 28), (255, 0, 255))
    d = ImageDraw.Draw(sheet)
    for i, im in enumerate(ims):
        sheet.paste(im, (i * (w + 16), 28))
        d.text((i * (w + 16) + 6, 6), os.path.basename(files[k+i]), fill=(0, 0, 0))
    sheet.save(f'{src}/sheet-{k//n:02d}.png')
print(len(files))
