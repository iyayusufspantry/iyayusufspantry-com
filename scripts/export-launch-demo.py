"""Create the client walkthrough from genuine captures and labeled local demos."""
from pathlib import Path
from html import escape
import json, os, re
from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader

ROOT = Path(__file__).resolve().parents[1]
MEDIA = ROOT / 'artifacts/launch-demo-2026-11-15/screenshots'
OUT = ROOT / 'output/pdf/Iya-Yusufs-Pantry-Launch-Demo-November-15.pdf'
FONTS = Path(os.environ.get('WINDIR', 'C:/Windows')) / 'Fonts'
for name, file in [('Body','segoeui.ttf'),('Bold','segoeuib.ttf'),('Italic','segoeuii.ttf'),('Display','georgiab.ttf')]:
    pdfmetrics.registerFont(TTFont(name, str(FONTS/file)))
pdfmetrics.registerFontFamily('Body', normal='Body', bold='Bold', italic='Italic', boldItalic='Bold')
W,H = landscape(A4)
M, CW = 35, W-70
INK, GREEN, MUTED, PAPER, PALE, LINE = [colors.HexColor(v) for v in ['#29325f','#087862','#586760','#fcfaf5','#e7f4ec','#dce3d9']]
OUT.parent.mkdir(parents=True, exist_ok=True)
c = canvas.Canvas(str(OUT), pagesize=(W,H), pageCompression=1)
c.setTitle("Iya Yusuf's Pantry | Website & Checkout Walkthrough")
c.setAuthor('Zulzidan')
c.setSubject('Screenshot demo, tax setup progress and final owner review - 15 November 2026')
page=0
review=[]

def box(x,top,w,h,fill,stroke=None,r=8):
    c.setFillColor(fill)
    c.setStrokeColor(stroke or fill)
    c.roundRect(x,H-top-h,w,h,r,fill=1,stroke=int(stroke is not None))

def txt(s,x,top,w,size=10.5,font='Body',color=INK,leading=None,maxh=None):
    p=Paragraph(s,ParagraphStyle('p',fontName=font,fontSize=size,leading=leading or size*1.4,textColor=color))
    _,h=p.wrap(w,H)
    if maxh is not None and h>maxh+.2: raise ValueError(f'Page {page}: text too tall ({h}>{maxh}): {s[:60]}')
    if top+h>H-28: raise ValueError(f'Page {page}: text crosses footer: {s[:60]}')
    p.drawOn(c,x,H-top-h)
    return h

def new(title,kicker='WEBSITE WALKTHROUGH',note=''):
    global page
    if page: c.showPage()
    page+=1
    c.setFillColor(PAPER);c.rect(0,0,W,H,fill=1,stroke=0)
    c.setFillColor(GREEN);c.rect(0,H-7,W,7,fill=1,stroke=0)
    txt("IYA YUSUF'S PANTRY",M,23,400,8.5,'Bold',GREEN)
    txt('FOR SIMBIAT SANNI  /  15 NOVEMBER 2026',W-330,23,295,8,'Body',MUTED)
    txt(kicker,M,48,CW,8,'Bold',GREEN)
    txt(title,M,65,CW,25,'Display',INK,29,maxh=60)
    if note: txt(note,M,102,CW,10,'Body',MUTED,13,maxh=30)
    c.setStrokeColor(LINE);c.line(M,28,W-M,28)
    c.setFont('Body',7.5);c.setFillColor(MUTED)
    c.drawString(M,14,'Prepared by Zulzidan  |  Review copy - real customer sales are not open')
    c.setFont('Bold',8);c.setFillColor(GREEN);c.drawRightString(W-M,14,f'{page:02d}')
    review.extend([f'## {page:02d} {title}',note,''])

def image(name,x,top,w,h,contain=True):
    file=MEDIA/f'{name}.png'
    if not file.exists(): raise FileNotFoundError(file)
    im=Image.open(file)
    iw,ih=im.size
    scale=min(w/iw,h/ih)
    dw,dh=iw*scale,ih*scale
    left=x+(w-dw)/2
    box(left-1,top-1,dw+2,dh+2,colors.white,LINE,6)
    c.drawImage(ImageReader(im),left,H-top-dh,dw,dh,mask='auto')
    return dh

def caption(s,x=M,top=535,w=CW):
    txt(s,x,top,w,8.3,'Body',MUTED,11,maxh=30)

def screen(title,name,note,caption_text,tag='PUBLIC WEBSITE - CURRENT SCREEN'):
    new(title,tag,note)
    image(name,M,138,CW,385)
    caption(caption_text)

def card(title,body,x,top,w,h):
    box(x,top,w,h,PALE)
    txt(title,x+17,top+16,w-34,13,'Bold',GREEN,maxh=40)
    txt(body,x+17,top+52,w-34,11,'Body',INK,16,maxh=h-65)

new('Your pantry, ready for a final look','CUSTOMER JOURNEY + OWNER WALKTHROUGH')
txt('A visual guide to the website, payment journey and everyday owner tasks.',M,111,245,14,'Body',INK,20,maxh=85)
txt('Prepared for Simbiat Sanni<br/>15 November 2026',M,208,245,11,'Body',MUTED,16)
box(M,275,240,176,PALE)
txt('WHERE THINGS STAND',M+16,291,210,9,'Bold',GREEN)
txt('<b>Website and tax integration:</b> deployed.<br/><br/><b>Texas collection:</b> scheduled for 23 November, midnight Texas time.<br/><br/><b>Customer checkout:</b> still in test mode.',M+16,315,208,11,leading=16,maxh=130)
image('home',306,138,W-341,313)
caption('Screenshots show the public website unless labeled local demo or Stripe test. Sample owner screens contain no customer records.',top=477)
txt('<link href="https://www.iyayusufspantry.com" color="#087862">Open www.iyayusufspantry.com</link>',M,515,CW,11,'Bold')

screen('01 / Browse pantry products','shop','Customers can explore the catalog, search and choose a category.','Review: product names, photos and descriptions. Screenshot shows the visible top of the shop page.')
screen('02 / Check a product before buying','palm-oil','Product pages bring together photography, sizes, price and product information.','Review: the correct size and price should be clear before the customer adds the item to their bag.')
screen('03 / Shop the merchandise collection','merch','Two T-shirt designs at $25 each and the adjustable Pantry People Cap at $35.','Recorded stock: 12 per shirt size for each design, plus 12 adjustable caps. These are starting quantities, not a stock reset.')

new('04 / View details and enlarge photos',note='Customers can inspect the actual supplied product photography before ordering.')
image('cap',M,140,375,365)
if (MEDIA/'cap-zoom.png').exists():
    image('cap-zoom',W-M-375,140,375,365)
else:
    image('palm-oil',W-M-375,140,375,365)
txt('Choose the right item',M,406,360,13,'Bold',GREEN)
txt('The detail page shows the price, fit and quantity controls before adding to the bag.',M,433,360,11,leading=16,maxh=58)
txt('Inspect the photograph',W-M-375,406,360,13,'Bold',GREEN)
txt('The viewer enlarges the photo and lets the customer move between the supplied views.',W-M-375,433,360,11,leading=16,maxh=58)
caption('Public product detail and image viewer. Review: the adjustable size, $35 cap price and all gallery views.')

screen('05 / Review the bag','bag','This demo selects one $35 cap and one $25 T-shirt: $60 in merchandise.','Selections exist only in the capture browser. No order, stock reservation or payment is created by viewing this bag.')
screen('06 / Current public checkout','checkout-public','The website currently offers sandbox checkout while the remaining launch checks are completed.','This is the real public screen. It is deliberately labeled as a test purchase and must not be mistaken for open customer sales.')
screen('07 / Pay on Stripe - test demonstration','stripe-hosted','The website hands payment details to Stripe rather than collecting card numbers itself.','Actual Stripe-hosted TEST session. No card, address or payment was submitted; the session was expired. Tax was disabled for this hosted layout demo.','STRIPE TEST MODE - UNPAID DEMO')
screen('08 / Preview the live checkout wording','checkout-live-preview','The live-mode interface shows delivery charges and explains that tax is calculated at checkout.','Local preview of the deployed application UI with live mode simulated and payment requests blocked. This does not mean real sales are enabled.','LOCAL UI PREVIEW - PAYMENTS BLOCKED')

new('09 / Confirmation and customer receipt','SAMPLE SCREENS - NO PAYMENT OR EMAIL SENT','The example total is $64.95: $60 merchandise, $0 shipping and $4.95 estimated Texas tax.')
image('confirmation',M,145,450,300)
image('receipt-excerpt',W-M-295,140,295,380)
txt('After Stripe confirms a payment',M,465,440,12,'Bold',GREEN)
txt('The website waits for verified payment status before displaying confirmation. The receipt includes the full paid total and the order reference.',M,488,440,10.5,leading=15,maxh=48)
caption('Confirmation uses a sample paid-status response. Receipt excerpt is the actual email template with sample details, not an inbox delivery.',top=538)

screen('10 / Owner dashboard overview','owner-orders','Your private workspace brings orders, stock and communications into one place.','Actual owner component, rendered locally with invented demo records. All counts, names and orders in this screen are examples.','LOCAL OWNER DEMO - SAMPLE DATA ONLY')
screen('11 / Review an order and fulfillment','owner-details','Open an order to inspect its items, customer details and delivery information.','Final workflow approval can use a sandbox order. A dashboard status change does not physically ship a parcel.','LOCAL OWNER DEMO - SAMPLE DATA ONLY')
screen('12 / Keep stock up to date','owner-stock','Each variant has its own on-hand, reserved and available quantities.','Demo values only. In the owner walkthrough, we will explain stock adjustments and why reserved units cannot be removed. No real stock was changed.','LOCAL OWNER DEMO - SAMPLE DATA ONLY')

new('13 / Manage messages and email','LOCAL OWNER DEMO - SAMPLE DATA ONLY','Contact messages and subscription/email status are separate from order fulfillment.')
image('owner-inbox',M,141,CW,169)
image('owner-email',M,326,CW,200)
caption('Invented contact message and email counts. We will verify the business reply workflow during handover; this PDF does not prove inbox delivery.')

new('14 / Tell the pantry story','PUBLIC WEBSITE - OVERVIEW GALLERY','About, recipes, the journal and community stories support the shop experience.')
for name,label,x,top in [('about','About the pantry',M,140),('recipes','Recipes',W/2+8,140),('journal','Journal',M,340),('stories','Community stories',W/2+8,340)]:
    txt(label,x,top,360,11,'Bold',GREEN)
    image(name,x,top+22,370,169)
caption('Overview captures; open the website to review full articles and recipes. Editorial content is separate from the pending physical-product launch.',top=540)

screen('Contact the pantry','contact','The contact page gives customers a way to ask about products and orders.','Public page only; no message was sent. The final walkthrough will confirm the business reply workflow and support details.')

new('15 / Review the mobile experience','PUBLIC WEBSITE - MOBILE CAPTURES','The same storefront and checkout are available on a smaller screen.')
for name,label,x in [('mobile-home','Homepage',55),('mobile-merch','Merchandise',286),('mobile-checkout','Test checkout',517)]:
    txt(label,x,139,200,11,'Bold',GREEN)
    image(name,x,162,181,365)
caption('Public captures at a 390-pixel viewport. These are screenshots of the current website, not device mockups.',top=538)

new('16 / What has been checked','PAYMENTS + TAX - VERIFIED 14 NOVEMBER','The following are completed technical checks, not an approval to open real sales.')
rows=[
('Stripe account','Payments and payouts enabled; card payments active.'),
('Texas tax collection','Scheduled for 23 November 2026, 12:00 AM CST.'),
('Product tax setup','19 products / 28 prepared variants mapped; five food reviews pending.'),
('Payment reliability','16 payment/database tests passed, including duplicate events and stock protection.'),
('Checkout screens','10 desktop/mobile checkout checks passed.'),
('Receipts','Four email-rendering tests passed; real receipt delivery still needs acceptance.'),
('Tax calculations','Six estimates passed: before start, exempt, taxable, mixed, free shipping and another state.'),
('Unpaid live check','One session expired correctly; genuine webhook received and original stock restored.'),
]
top=143
for i,(a,b) in enumerate(rows):
    if i%2==0:box(M,top,CW,40,PALE,r=0)
    txt(a,M+12,top+10,165,10,'Bold',GREEN)
    txt(b,M+190,top+10,CW-205,10,leading=14,maxh=31)
    top+=43
caption('Tax figures depend on date, address and product classification. No real charge, payout or physical shipment was completed by these checks.',top=505)
txt('Technical evidence is recorded in the project handoff notes. The PDF contains no taxpayer number, identity document or secret key.',M,535,CW,8.3,'Body',MUTED,11)

new('17 / Final review and approval','NEXT STEP - REVIEW AT YOUR CONVENIENCE','Please send your feedback and product details by email. Approval instructions updated 16 November 2026.')
gap=15
col=(CW-2*gap)/3
card('1. Two product questions',
     '<b>Snack jars:</b> Are any of the 16 oz jars labeled as one serving? Are eating utensils supplied?<br/><br/><b>Tiger Nut Drink:</b> Is it labeled or marketed as a milk substitute?<br/><br/>We handle the tax-code choices. No need to resend prices, stock or ingredients.',M,151,col,303)
card('2. Permit and launch date',
     'We will check the Texas register ourselves before launch.<br/><br/>The last lookup (14 November) showed inactive with a 23 November start.<br/><br/>Contact the Comptroller only if the date is wrong or the permit remains inactive. The date alone does not automatically launch the store.',M+col+gap,151,col,303)
card('3. Sandbox approval',
     'A sandbox order can demonstrate the checkout, confirmation, saved order, stock update and fulfillment steps.<br/><br/>The receipt shown here is a labeled template preview, not proof of inbox delivery.<br/><br/>No real purchase or card is needed to approve the workflow. Real customer sales open separately after the launch checks.',M+2*(col+gap),151,col,303)
box(M,471,CW,57,colors.HexColor('#f1eadc'))
txt('BEFORE REAL SALES',M+15,481,145,9,'Bold',GREEN)
txt('Resolve the food facts, verify active permit status, confirm delivery/policy details and complete final acceptance. Checkout stays in test mode until these are ready.',M+165,481,CW-185,10,leading=14,maxh=40)

c.save()
(ROOT/'artifacts/launch-demo-2026-11-15/pdf-outline.txt').write_text('\n'.join(review),encoding='utf-8')
print(f'Created {OUT} ({page} pages)')
