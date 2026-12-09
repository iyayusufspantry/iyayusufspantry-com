"""Build the visual client proposal and matching text review copy."""
from functools import lru_cache
from html import unescape
from io import BytesIO
from pathlib import Path
import os
import re

from PIL import Image, ImageOps
from pypdf import PdfReader
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "output/pdf/Iya-Yusufs-Pantry-Social-Media-Proposal.pdf"
MEDIA = ROOT / "docs/assets/social-portfolio"
FONT_DIR = Path(os.environ.get("WINDIR", "C:/Windows")) / "Fonts"
for name, filename in [("Body", "segoeui.ttf"), ("Bold", "segoeuib.ttf"),
                       ("Italic", "segoeuii.ttf"), ("Display", "georgiab.ttf")]:
    pdfmetrics.registerFont(TTFont(name, str(FONT_DIR / filename)))
pdfmetrics.registerFontFamily("Body", normal="Body", bold="Bold", italic="Italic", boldItalic="Bold")
INK, GREEN, MUTED = [colors.HexColor(s) for s in ("#173B36", "#087D69", "#566A62")]
PALE, CREAM, PAPER, LINE = [colors.HexColor(s) for s in ("#E6F1E8", "#F5EDDC", "#FCFAF4", "#D7E1D5")]
WHITE = colors.white
W, H = A4
M, CW = 40, W-80
ACO = "https://www.youtube.com/@AcoDaily"
IG = "https://www.instagram.com/acodailyrill/"
FB = "https://www.facebook.com/presidenofjomblo/"
TT = "https://www.tiktok.com/@acodaily"
TAS = "https://www.tasfrl.org/"
CASE = "https://www.zulzidan.com/works/texas-agriforestry-small-farmers-ranchers-and-landowners-tasfrl/"
TIKTOK_SOURCE = "https://crevideo.com/tiktok/acodaily"
DEST.parent.mkdir(parents=True, exist_ok=True)
c = canvas.Canvas(str(DEST), pagesize=A4, pageCompression=1)
c.setTitle("Iya Yusuf's Pantry - Pantry Content & Care")
c.setAuthor("Zulzidan")
c.setSubject("US$500/month social content, article SEO and website care proposal")
review = ["# Pantry Content & Care", "", "For Simbiat Sanni | Iya Yusuf's Pantry",
          "Prepared by Zulzidan | 27 October 2026 | Proposal for review", ""]
page = 0

def box(x, top, w, h, fill, radius=0):
    c.setFillColor(fill)
    if radius:
        c.roundRect(x, H-top-h, w, h, radius, fill=1, stroke=0)
    else:
        c.rect(x, H-top-h, w, h, fill=1, stroke=0)

def text(s, x, top, width, size=10.5, leading=None, font="Body", color=INK,
         max_height=None, record=True):
    style = ParagraphStyle("local", fontName=font, fontSize=size,
                           leading=leading or size*1.4, textColor=color)
    para = Paragraph(s, style)
    _, height = para.wrap(width, H)
    if max_height is not None and height > max_height+.1:
        raise ValueError(f"Text exceeds box on page {page}: {s[:55]} ({height:.1f}>{max_height})")
    if top+height > 800:
        raise ValueError(f"Text reaches footer on page {page}: {s[:55]}")
    para.drawOn(c, x, H-top-height)
    if record:
        plain = re.sub(r'<link href="([^"]+)"[^>]*>(.*?)</link>', r'[\2](\1)', s)
        plain = plain.replace("<b>", "**").replace("</b>", "**").replace("<br/>", " ")
        review.extend([unescape(re.sub(r"<[^>]+>", "", plain)), ""])
    return height

def label(s, x, top, width=CW):
    return text(s, x, top, width, 8, 11, "Bold", GREEN)

def title(s, top=123, size=29):
    return text(s, M, top, CW, size, size*1.17, "Display")

def link(s, url, x, top, width, size=9, **kwargs):
    return text(f'<link href="{url}" color="#087D69">{s}</link>',
                x, top, width, size=size, color=GREEN, **kwargs)

@lru_cache(maxsize=30)
def photo_data(path):
    with Image.open(path) as source:
        img = ImageOps.exif_transpose(source).copy()
    img.thumbnail((1800, 1800), Image.Resampling.LANCZOS)
    if img.mode in ("RGBA", "LA"):
        reader = ImageReader(img)
    else:
        encoded = BytesIO()
        img.convert("RGB").save(encoded, format="JPEG", quality=87, optimize=True)
        encoded.seek(0)
        reader = ImageReader(encoded)
    return reader, img.width, img.height

def photo(path, x, top, w, h, fit="cover", url=None):
    path = Path(path)
    if not path.is_absolute():
        path = ROOT/path
    reader, iw, ih = photo_data(str(path))
    scale = max(w/iw, h/ih) if fit == "cover" else min(w/iw, h/ih)
    dw, dh = iw*scale, ih*scale
    c.saveState()
    clip = c.beginPath()
    clip.rect(x, H-top-h, w, h)
    c.clipPath(clip, stroke=0, fill=0)
    c.drawImage(reader, x+(w-dw)/2, H-top-h+(h-dh)/2, width=dw, height=dh, mask="auto")
    c.restoreState()
    if url:
        c.linkURL(url, (x, H-top-h, x+w, H-top), relative=0)

def rule(top):
    c.setStrokeColor(LINE)
    c.setLineWidth(.6)
    c.line(M, H-top, W-M, H-top)

def start(section):
    global page
    if page:
        c.showPage()
    page += 1
    box(0, 0, W, H, PAPER)
    photo("public/brand/iya-yusufs-pantry-horizontal.png", M, 29, 178, 40, fit="contain")
    label("PANTRY CONTENT & CARE", W-M-185, 34, 185)
    text("27 October 2026 / Proposal for review", W-M-185, 49, 185, 7.7, color=MUTED, record=False)
    rule(80)
    rule(804)
    c.setFont("Body", 7.2)
    c.setFillColor(MUTED)
    c.drawString(M, 18, "Zulzidan  /  zulzidan.com  /  zulzdn@gmail.com")
    c.drawRightString(W-M, 18, f"{section}  /  {page:02d}")
    review.extend([f"## Page {page}: {section}", ""])

def video(path, url, caption, x, top, width, height):
    photo(path, x, top, width, height, url=url)
    cx, cy = x+width-22, H-top-height+23
    c.setFillColor(INK)
    c.circle(cx, cy, 14, fill=1, stroke=0)
    p = c.beginPath()
    p.moveTo(cx-3.3, cy-5.5)
    p.lineTo(cx+5, cy)
    p.lineTo(cx-3.3, cy+5.5)
    p.close()
    c.setFillColor(WHITE)
    c.drawPath(p, fill=1, stroke=0)
    link(caption, url, x, top+height+9, width, size=8.7)

# 1 / The offer, led by the client's photography.
start("The offer")
label("FOR SIMBIAT SANNI", M, 101)
title("Your food. Your story.<br/>A month of content.", size=34)
text("Social content, SEO for your articles and routine website care in one monthly plan.", M, 215, 455, 12, max_height=38)
photo("public/assets/1789862882652blob.jpg", M, 269, 205, 267)
photo("public/assets/IMG_2998.jpeg", M+215, 269, CW-215, 129)
photo("public/1792604044512blob.jpg", M+215, 408, CW-215, 128, fit="contain")
label("YOUR PRODUCTS. YOUR KNOWLEDGE. YOUR OWN VOICE.", M, 548)
box(M, 575, CW, 88, GREEN, 8)
text("US$500", M+20, 588, 214, 33, 39, "Bold", WHITE)
text("per month", M+21, 630, 190, 9.5, color=WHITE)
text("Start with a 30-day paid pilot.<br/>Profile setup included in month one.", M+251, 596, CW-272, 12, 17, color=WHITE, max_height=54)
text("You supply clips, photos and article drafts. I prepare approved social content and blog posts, and help care for the existing pantry website remotely.", M, 685, CW, 11.2, 15.5, max_height=48)
for i, (heading, caption) in enumerate([
    ("SOCIAL CONTENT", "Videos, posts & Stories"),
    ("ARTICLE SEO", "2 supplied articles/month"),
    ("WEBSITE CARE", "Up to 1 hour/month"),
]):
    x = M+i*178
    text(heading, x, 749, 163, 10.5, 14, "Bold", GREEN)
    text(caption, x, 770, 163, 9.2, 12.5)
review.extend(["Visuals: supplied pantry photos and the client food collage. No website screenshots.", ""])

# 2 / Example directions and exact output.
start("Your month of content")
label("WHAT WE COULD MAKE", M, 101)
title("A month worth sharing.")
text("Introduce the food, explain what makes it special and give customers useful ideas.", M, 170, CW, 11.3, max_height=36)
gap = 13
card_w = (CW-2*gap)/3
concepts = [
    ("public/assets/1789862882652blob.jpg", "01 / INTRODUCE", "Meet a pantry favourite."),
    ("public/assets/IMG_3005.jpeg", "02 / EXPLAIN", "Take a closer look."),
    ("public/assets/IMG_3034.jpeg", "03 / INSPIRE", "How would you serve it?"),
]
for i, (path, kicker, copy) in enumerate(concepts):
    x = M+i*(card_w+gap)
    photo(path, x, 223, card_w, 178)
    box(x, 401, card_w, 76, PALE if i != 1 else CREAM)
    label(kicker, x+12, 412, card_w-24)
    text(copy, x+12, 432, card_w-24, 13.2, 16, "Bold", max_height=34)
text("Illustrative post directions using your supplied photos. These are concepts for review; final posts follow the approved brief.", M, 489, CW, 8.3, 11.5, color=MUTED, max_height=25)
for i, (name, copy) in enumerate([
    ("8 short videos", "Vertical edits, 15-45 seconds each, from up to 40 selected raw minutes monthly. Basic cuts, subtitles, on-screen text and covers."),
    ("4 image posts", "Single-image designs using your supplied photos and agreed templates. Captions and a clear next action included."),
    ("8 Story frames", "Instagram frames reused from the month's material: reminders, tips and prompts to explore the pantry."),
]):
    x = M+i*(card_w+gap)
    text(name, x, 539, card_w, 13.1, 17, "Bold", GREEN)
    text(copy, x, 569, card_w-3, 9.5, 13.3, max_height=96)
box(M, 677, CW, 63, INK, 7)
text("12 originals / 20 feed placements", M+16, 687, CW-32, 13.7, 18, "Bold", WHITE)
text("12 Instagram feed posts + the same 8 videos on TikTok, plus 8 Instagram Story frames.", M+16, 711, CW-32, 9, 12, color=WHITE, max_height=24)
text("A simple weekly rhythm: two videos and one image post. Calendar, prompts, captions and covers included. Product links use approved store pages once checkout is ready.", M, 751, CW, 9.2, 12.8, max_height=39)

# 3 / Bounded article SEO and website care within the same monthly fee.
start("Articles & website care")
label("ALSO INCLUDED IN US$500/MONTH", M, 101)
title("Help people find the pantry.", size=28)
text("Social posts introduce your products. Useful articles give readers more detail, while routine care keeps the existing website tidy.", M, 171, CW, 11, 15.5, max_height=35)
photo("public/assets/IMG_6415.jpeg", M, 236, 177, 290)
text("One useful product story can connect a social post, an article and the store.", M, 541, 177, 10.5, 14.5, max_height=60)
rx, rw = M+204, CW-204
label("SEO FOR NEWS & BLOGS", rx, 236, rw)
text("2 supplied articles per month", rx, 258, rw, 16, 20, "Bold")
text("Optimize existing posts or client-supplied drafts, up to 800 words each: topic focus, title, meta description, headings, URL slug, internal links, supplied-image alt text, formatting and publishing after approval. One consolidated revision round across the two articles.", rx, 291, rw, 10, 14, max_height=105)
label("ROUTINE WEBSITE MAINTENANCE", rx, 422, rw)
text("Up to 1 hour per month", rx, 444, rw, 16, 20, "Bold")
text("For the existing pantry site: scheduled checks of key pages, links and forms, plus minor text, image or display fixes that fit the allowance. Checks and fixes share the same hour. We agree priorities; unused time does not roll over. No emergency or 24/7 response is included.", rx, 477, rw, 10, 14, max_height=119)
flow_w = (CW-26)/3
for i, (heading, copy) in enumerate([
    ("SOCIAL", "Introduce the product"), ("ARTICLE", "Answer a useful question"), ("STORE", "Offer a clear next step"),
]):
    x = M+i*(flow_w+13)
    box(x, 635, flow_w, 57, PALE if i != 1 else CREAM, 5)
    label(heading, x+12, 645, flow_w-24)
    text(copy, x+12, 665, flow_w-24, 9.2, 12.5)
text("The monthly review includes article work, site tasks and available search data where access and tracking are configured. Search rankings, traffic and sales are not guaranteed.", M, 710, CW, 9.1, 12.5, max_height=28)
text("Separate quotes: article research or writing from scratch, extra articles, new pages or features, redesigns, migrations, major repairs and a full technical SEO campaign. Hosting, domain, email and other provider fees remain separate.", M, 752, CW, 8.6, 11.7, color=MUTED, max_height=38)

# 4 / Creator media and platform totals, with source dates.
start("Aco Daily")
photo(MEDIA/"aco-channel-banner.jpg", M, 99, CW, 85, fit="contain", url="https://acodaily.com/")
label("CREATOR WEBSITE / ACO DAILY", M, 201)
title("A recognizable creator world.", 221, 27)
text("Animation and storytelling across four public channels. Tap a preview to watch.", M, 264, CW, 10.5, max_height=30)
stats = [
    ("1.84M", "YouTube subscribers", "@AcoDaily", ACO),
    ("55K", "Instagram followers", "@acodailyrill", IG),
    ("119,239", "Facebook followers", "Aco Daily", FB),
    ("870.5K", "TikTok followers", "22 Jun 2026 snapshot", TT),
]
sw = (CW-24)/4
for i, (value, metric, handle, url) in enumerate(stats):
    x = M+i*(sw+8)
    box(x, 306, sw, 86, PALE, 5)
    link(value, url, x+11, 316, sw-20, 21, font="Bold", leading=25)
    text(metric, x+11, 347, sw-18, 8, 11)
    link(handle, url, x+11, 365, sw-18, 7.3)
text('YouTube, Instagram and Facebook checked 27 October 2026. TikTok is an older '
     f'<link href="{TIKTOK_SOURCE}" color="#087D69">Crevideo snapshot from 22 June 2026</link>, not a live count. Totals may be rounded.',
     M, 402, CW, 7.8, 10.8, color=MUTED, max_height=24)
vw = (CW-28)/3
for i, (filename, url, caption) in enumerate([
    ("aco-video-01-vertical.jpg", "https://www.youtube.com/shorts/6P-XJ_VlvwQ", "Adeknya bidadari betulan / Watch"),
    ("aco-video-02-vertical.jpg", "https://www.youtube.com/shorts/FsrdSTVviSU", "Enak juga lagunya / Watch"),
    ("aco-video-03-vertical.jpg", "https://www.youtube.com/shorts/X3rLPWLaXyk", "Siapa guru kamu Ucup? / Watch"),
]):
    video(MEDIA/filename, url, caption, M+i*(vw+14), 444, vw, 271)
text("Real YouTube video previews, linked to the published Shorts. Channel links come from Aco Daily's official website.", M, 749, CW, 7.8, 10.7, color=MUTED, max_height=22)
text('My contribution: <link href="https://acodaily.com/" color="#087D69">creator website development</link>. '
     "Audience totals describe Aco Daily's whole channels; they are not a growth result attributed to my website work.", M, 776, CW, 7.5, 10.1, color=MUTED, max_height=21)

# 5 / Work context and actual published video previews.
start("TASFRL & references")
label("CONTENT & COMMUNICATION / TASFRL", M, 101)
title("From a topic to a published story.", size=28)
text("Educational publishing, social support and AI-assisted video production, with planning, coordination, review and delivery.", M, 172, CW, 11, 15.5, max_height=34)
video(MEDIA/"tasfrl-video-1.jpg", "https://www.youtube.com/shorts/CvQBZDFgL_8", "Listening Session Recap / Watch", M, 232, 150, 267)
video(MEDIA/"tasfrl-video-2.jpg", "https://www.youtube.com/shorts/pxiVFJCztng", "Voices from the Land / Watch", M+166, 232, 150, 267)
rx, rw = M+337, CW-337
label("MY ROLE", rx, 234, rw)
for heading, copy, top in [
    ("Plan the message.", "Shape topics into a clear production brief and publishing plan.", 258),
    ("Coordinate production.", "Work through edits, feedback and quality checks.", 345),
    ("Keep delivery moving.", "Manage review and publishing workflows across the content process.", 431),
]:
    text(heading, rx, top, rw, 13, 17, "Bold")
    text(copy, rx, top+25, rw, 9.7, 13.5, max_height=55)
text("Published TASFRL video previews. The production uses AI-assisted imagery; these are not presented as event photographs.", M, 542, CW, 8.3, 11.5, color=MUTED, max_height=25)
link("Read the TASFRL case study", CASE, M, 583, 238, 10.5, font="Bold")
link("Website", TAS, M, 611, 85)
link("LinkedIn", "https://www.linkedin.com/company/tasfrl", M+92, 611, 90)
link("YouTube", "https://www.youtube.com/@tasfrl_ag", M+190, 611, 90)
rule(647)
text("Food & beverage references", M, 666, CW, 17, 22, "Bold")
for i, (brand, category) in enumerate([
    ("Kavi Coffee", "Coffee / Bone"), ("Bevpa", "Cake & bakery / Bone"), ("Kusuka Sushi", "Food / Instagram"),
]):
    x = M+i*(card_w+gap)
    box(x, 704, card_w, 49, PALE, 5)
    text(brand, x+11, 711, card_w-20, 11, 15, "Bold")
    if i == 2:
        link("@kusukasushi.premium", "https://www.instagram.com/kusukasushi.premium/", x+11, 733, card_w-20, 7.5)
    else:
        text(category, x+11, 733, card_w-20, 8, 11, color=MUTED)
text("Available through my contacts at these brands. Selected examples and each creator's contribution can be reviewed together.", M, 768, CW, 8.4, 11.5, color=MUTED, max_height=24)

# 6 / Responsibilities and commercial terms.
start("Working together")
label("A REMOTE SERVICE", M, 101)
title("You record. I edit and publish.", size=27)
text("Next step: agree the pilot and a start date once website readiness, usable content and account access are confirmed. You approve every post before it goes live.", M, 168, CW, 10.2, 14, max_height=30)
photo("public/assets/IMG_2998.jpeg", M, 207, CW, 128)
steps = [
    ("01 / PLAN", "I prepare the calendar, hooks, prompts and shot lists."),
    ("02 / RECORD", "You or your team send original clips, photos and product facts in two batches."),
    ("03 / APPROVE", "I deliver two batches of 6 originals. You give consolidated feedback and approve."),
    ("04 / PUBLISH", "I publish approved posts, organize the exports and review available results."),
]
step_w = (CW-30)/4
for i, (heading, copy) in enumerate(steps):
    x = M+i*(step_w+10)
    label(heading, x, 356, step_w)
    text(copy, x, 379, step_w, 9.2, 12.8, max_height=81)
rule(471)
col = (CW-25)/2
text("Timing & review", M, 490, col, 13.5, 18, "Bold")
text("First drafts are targeted within <b>7 business days</b> after the agreed brief and usable files arrive. Service, review and publication dates are confirmed at kickoff.", M, 520, col, 9.4, 13, max_height=67)
text("One consolidated creative revision round per batch is included. Corrections to our technical errors are included separately. Missing footage or late approvals move affected dates; carryover is agreed before renewal.", M, 594, col, 9.1, 12.5, max_height=90)
text("A monthly summary of available views, reach, saves, interactions, profile visits and website clicks informs the next plan. Review by message or an online call up to 20 minutes.", M, 692, col, 9.1, 12.5, max_height=78)
rx = M+col+25
text("US$500/month / paid pilot first", rx, 490, col, 13.5, 18, "Bold")
text("Paid in advance. Start with a 30-day paid pilot; renew only by agreement, with no minimum multi-month commitment. Month one includes client-owned profile setup, bio/link help, cover style, recording checklist and shared folder.", rx, 520, col, 9.1, 12.5, max_height=92)
text("The fully paid <b>US$500 one-time website build</b> is separate. This monthly fee includes the article SEO and maintenance labor on page 3. Hosting, domain, email, ads, paid tools and licensed assets remain separate costs.", rx, 620, col, 9.1, 12.5, max_height=65)
text("In-person shoots, filming, product photography, daily Stories, DMs/comment moderation, ad management, carousels and complex animation are outside this package. Audience growth and sales are not guaranteed.", rx, 693, col, 9.1, 12.5, max_height=80)
c.save()

reader = PdfReader(DEST)
assert len(reader.pages) == 6, f"Expected 6 pages, found {len(reader.pages)}"
extracted = " ".join(" ".join(p.extract_text().split()) for p in reader.pages)
for expected in ["US$500", "Aco Daily", "TASFRL", "Kavi", "Bevpa", "Kusuka Sushi", "1.84M", "55K", "119,239", "870.5K", "27 October 2026", "22 June 2026", "remote service", "You record. I edit and publish.", "In-person shoots", "product photography", "8 short videos", "4 image posts", "8 Story frames", "12 originals", "20 feed placements", "40 selected raw minutes", "one-time website build", "7 business days"]:
    assert expected.lower() in extracted.lower(), f"Missing required offer content: {expected}"
for expected in ["2 supplied articles per month", "800 words each", "Up to 1 hour per month", "does not roll over", "article research or writing from scratch", "Search rankings, traffic and sales are not guaranteed"]:
    assert expected.lower() in extracted.lower(), f"Missing bundle scope: {expected}"
for stale in ["US$200", "580.77", "4 short videos", "7-9 hours", "Muhzulzidan", "muhzulzidan.com"]:
    assert stale not in extracted, f"Stale or private content in PDF: {stale}"
links = [ann.get_object().get("/A", {}).get("/URI") for p in reader.pages for ann in p.get("/Annots", [])]
for expected in ["https://acodaily.com/", TAS, ACO, IG, TT, FB, CASE, TIKTOK_SOURCE, "https://www.linkedin.com/company/tasfrl", "https://www.instagram.com/kusukasushi.premium/", "https://www.youtube.com/shorts/6P-XJ_VlvwQ", "https://www.youtube.com/shorts/CvQBZDFgL_8"]:
    assert expected in links, f"Missing hyperlink: {expected}"
for i, p in enumerate(reader.pages):
    assert len(p.images) >= 2, f"Expected real visuals on page {i+1}"
(ROOT/"docs/simbiat-social-media-proposal.md").write_text("\n".join(review), encoding="utf-8")
print(f"{DEST}: {len(reader.pages)} pages, {DEST.stat().st_size//1024} KB; {len(links)} links verified.")
