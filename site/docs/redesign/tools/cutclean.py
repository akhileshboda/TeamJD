# Clean a cut-out's edge so it sits on both page tones (PAGE-PLAYBOOK.md, Asset QC): pull the matte in
# about 1px and soften it, and recolour the edge pixels from inside the figure, so no backdrop halo
# shows over dark and no scissor edge over light. Crops to the figure and saves an RGBA PNG.
#   swiftc -O docs/redesign/tools/cut.swift -o /tmp/cut && /tmp/cut in.png cut.png 0.5 0.5
#   python3 docs/redesign/tools/cutclean.py cut.png clean.png
#   sips -Z 1600 clean.png --out clean-1600.png && cwebp -q 84 -alpha_q 100 clean-1600.png -o out.webp
import sys
from PIL import Image, ImageFilter, ImageMath, ImageChops

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGBA')
im = im.crop(im.getbbox())
r, g, b, a = im.split()
matte = a.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.9))
core = a.point(lambda v: 255 if v >= 250 else 0).filter(ImageFilter.MinFilter(7))
core_blur = core.filter(ImageFilter.GaussianBlur(5))
channels = []
for ch in (r, g, b):
    smeared = ImageChops.multiply(ch, core).filter(ImageFilter.GaussianBlur(5))
    fill = ImageMath.lambda_eval(lambda e: e['convert'](e['min'](e['float'](e['p']) * 255 / (e['float'](e['c']) + 0.001), 255), 'L'), p=smeared, c=core_blur)
    channels.append(Image.composite(ch, fill, core))
Image.merge('RGBA', (*channels, matte)).save(out)
print(out, im.size)
