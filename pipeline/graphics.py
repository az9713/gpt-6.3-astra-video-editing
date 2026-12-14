from PIL import Image, ImageDraw, ImageFont
import os
from pathlib import Path

os.chdir(Path(__file__).resolve().parent)

S = 2
ink = "#141D30"
paper = "#FFF4D9"
warm = "#FFAE6A"
cool = "#8BDAD0"
muted = "#CAD4E0"


def setup(bg):
    global im, d
    im = Image.new("RGBA", (1920 * S, 1080 * S), bg)
    d = ImageDraw.Draw(im)


def label(x, y, s, size, fill=paper, face="segoeui", anchor="mm"):
    f = ImageFont.truetype("C:/Windows/Fonts/" + face + ".ttf", round(size * S))
    d.text((x * S, y * S), s, font=f, fill=fill, anchor=anchor)


def line(coords, fill, w=3):
    d.line([(x * S, y * S) for x, y in coords], fill, width=w * S, joint="curve")


def box(x, y, r, color):
    d.rectangle(((x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S), color)


def dash(x, y, dx, dy, n, fill):
    for i in range(n):
        x1 = x + i * dx
        y1 = y + i * dy
        line([(x1, y1), (x1 + dx * 0.55, y1 + dy * 0.55)], fill, 3)


def arrow(x, y):
    line([(x - 37, y), (x + 37, y)], cool, 4)
    line([(x + 19, y - 18), (x + 37, y), (x + 19, y + 18)], cool, 4)


def save(name):
    p = im.resize((1920, 1080), Image.Resampling.LANCZOS)
    p.save(name + ".png")
    p.thumbnail((960, 540))
    p.save(name + "-preview.png")


setup(ink)
label(
    960,
    104,
    "E R I K   D E M A I N E     /     M A R T I N   D E M A I N E     /     A N N A   L U B I W",
    27,
    cool,
    "segoeuib",
)
label(960, 213, "The fold-and-cut theorem", 87, paper, "georgia")
label(
    960,
    315,
    "Any finite pattern of straight line segments can be made with one straight cut after folding.",
    38,
    muted,
)
y = 580
for x in [370, 1550]:
    box(x + 6, y + 8, 150, "#070F1E")
    box(x, y, 150, paper)
dash(370, 430, 0, 20, 15, ink)
dash(220, 580, 20, 0, 15, ink)
line(
    [
        (269, 482),
        (289, 467),
        (316, 459),
        (341, 457),
        (372, 457),
        (403, 460),
        (435, 470),
        (456, 487),
    ],
    ink,
    4,
)
line([(436, 487), (456, 487), (455, 467)], ink, 4)
line([(471, 690), (490, 661), (497, 630), (497, 591), (489, 553), (472, 527)], ink, 4)
line([(471, 548), (472, 527), (493, 528)], ink, 4)
arrow(672, y)
for i in [3, 2, 1, 0]:
    box(960 - i * 5, 580 + i * 5, 123, ink)
    box(960 - i * 5, 580 + i * 5, 121, paper)
line([(810, 502), (1038, 730)], "#AD3A20", 8)
line([(810, 502), (836, 528)], warm, 8)
line([(1010, 702), (1038, 730)], warm, 8)
label(965, 520, "CUT", 28, ink, "segoeuib")
arrow(1248, y)
poly = [(1550, 475), (1655, 580), (1550, 685), (1445, 580), (1550, 475)]
d.polygon([(x * S, y * S) for x, y in poly], fill=ink)
line(poly, warm, 5)
dash(1550, 430, 0, 15, 3, "#8C969F")
dash(1550, 685, 0, 15, 3, "#8C969F")
dash(1400, 580, 15, 0, 3, "#8C969F")
dash(1655, 580, 15, 0, 3, "#8C969F")
for x, k, sub in [
    (370, "Fold twice", "Left to right, then bottom to top"),
    (960, "Make one cut", "Across the folded corner"),
    (1550, "Unfold", "A diamond opens in the center"),
]:
    label(x, 823, k, 49, paper, "georgia")
    label(x, 897, sub, 31, muted)
save("fold")
setup((0, 0, 0, 0))
for y in range(1080):
    a = int(214 * min(1, max(0, (y - 220) / 500)))
    line([(0, y), (1920, y)], (5, 10, 20, a), 1)
line([(130, 681), (222, 681)], warm, 5)
label(130, 768, "Erik and Martin Demaine", 78, paper, "georgia", "lm")
label(
    133,
    879,
    "Original film by Turing     /     Five-minute edit by GPT-6.3 Astra",
    37,
    "#F4F5F6",
    "segoeui",
    "lm",
)
save("credit")
