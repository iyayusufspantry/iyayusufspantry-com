"""Narrated screenshot walkthrough. No website changes or external API calls."""
from pathlib import Path
import json, math, os, subprocess, sys, wave
from PIL import Image, ImageDraw, ImageFont, ImageOps
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / 'artifacts/launch-video-2026-11-15'
SHOTS = ROOT / 'artifacts/launch-demo-2026-11-15/screenshots'
OUT = ROOT / 'output/video/Iya-Yusufs-Pantry-Video-Walkthrough-November-15.mp4'
WORK.mkdir(parents=True, exist_ok=True)
(WORK/'audio').mkdir(exist_ok=True)
(WORK/'frames').mkdir(exist_ok=True)
FONTS = Path(os.environ.get('WINDIR','C:/Windows'))/'Fonts'
INK='#29325f'; GREEN='#087862'; MUTED='#586760'; PAPER='#fcfaf5'; PALE='#e7f4ec'
W,H=1920,1080

SCENES = [
 dict(title='Welcome to your pantry',shot='home',kind='PUBLIC WEBSITE',points=['A review you can watch anytime','Storefront, checkout and owner tasks','Screenshot demo with synthetic narration'],say=["Welcome to this walkthrough of Iya Yusuf's Pantry. You can pause the video at any time to review a screen.","We will look at the customer journey and your owner tools. Sample screens are clearly labeled, and no real payment was made for this demo."]),
 dict(title='Browse the shop',shot='shop',kind='PUBLIC WEBSITE',points=['Search for a product','Browse product categories','Open an item for more detail'],say=["Customers can search the shop or browse by category. Opening a product shows its photos, description, available sizes and price."]),
 dict(title='Check the product details',shot='palm-oil',kind='PUBLIC WEBSITE',points=['Product photos and description','Available sizes and price','Add the selected item to the bag'],say=["Here is the palm oil product page. The customer can choose a size, check the price and quantity, and add the item to their bag."]),
 dict(title='Explore the merchandise',shot='merch',kind='PUBLIC WEBSITE',points=['Two T-shirt designs: $25 each','Adjustable cap: $35','Sizes and supplied photography'],say=["The merchandise collection includes both T-shirt designs at twenty-five dollars each, and the adjustable Pantry People Cap at thirty-five dollars.","Customers can inspect the supplied photos and choose the appropriate shirt size."]),
 dict(title='Look more closely',shot='cap-zoom',kind='PUBLIC WEBSITE',points=['Enlarge the photograph','Move between product views','Close the viewer to keep shopping'],say=["The photo viewer gives customers a closer look. They can move between the supplied images, zoom in, and return to the product page."]),
 dict(title='Review the shopping bag',shot='bag',kind='BROWSER-ONLY SAMPLE SELECTIONS',points=['One cap: $35','One T-shirt: $25','Merchandise subtotal: $60'],say=["This example bag contains one cap and one T-shirt, for sixty dollars in merchandise. Customers can change quantities or remove an item before continuing."]),
 dict(title='The current public checkout',shot='checkout-public',kind='PUBLIC WEBSITE - TEST MODE',points=['Real customer sales are not open','The public checkout is a sandbox','No real card is needed for a test'],say=["The public checkout currently stays in test mode. Its instructions make clear that sandbox purchases do not charge real money or ship goods."]),
 dict(title='Payment details stay with Stripe',shot='stripe-hosted',kind='STRIPE SANDBOX - UNPAID TEST',points=['Actual Stripe-hosted test screen','No card or address entered','Layout demo: tax is disabled here'],say=["Stripe hosts the payment form, where a customer enters contact, delivery and payment details. This screen is a genuine unpaid sandbox session, with tax disabled for the layout demonstration."]),
 dict(title='Preview the live checkout',shot='checkout-live-preview',kind='LOCAL PREVIEW - PAYMENTS BLOCKED',points=['US delivery','Standard shipping: $6.99','Free shipping from $60; tax at Stripe'],say=["This is a local preview of the live checkout wording, with payments blocked. Standard shipping is six dollars ninety-nine, or free from sixty dollars in merchandise, with tax calculated at Stripe."]),
 dict(title='Payment confirmation and receipt',shot='confirmation',second='receipt-excerpt',kind='LOCAL SAMPLE - NO PAYMENT OR EMAIL SENT',points=['Waits for verified payment status','Sample total: $64.95','Keep the order reference'],say=["After a verified payment, the customer sees an order confirmation and receives a receipt. These are sample screens, using a sixty-four dollar ninety-five example total, not a completed purchase."]),
 dict(title='Your owner dashboard',shot='owner-orders',kind='LOCAL OWNER DEMO - INVENTED RECORDS',points=['Orders and status','Stock overview','Contact and email tools'],say=["Your private dashboard brings together orders, stock and communications. Every order, name and count shown in this part of the video is invented demo data."]),
 dict(title='Review an order before fulfillment',shot='owner-details',kind='LOCAL OWNER DEMO - INVENTED RECORDS',points=['Open the order details','Check items and delivery information','Mark fulfilled after dispatch'],say=["Open an order to review its items, customer information and delivery address. Once you have dispatched the parcel, you can mark the order fulfilled. Clicking that button does not itself ship anything."]),
 dict(title='Keep stock accurate',shot='owner-stock',kind='LOCAL OWNER DEMO - INVENTED RECORDS',points=['On hand: total units','Reserved: units held for checkout','Available: units left to sell'],say=["Stock is tracked separately for each size or variant. The dashboard shows available and reserved units, and lets you update the on-hand quantity. No real stock was changed for this video."]),
 dict(title='Messages and newsletter status',shot='owner-inbox',second='owner-email',kind='LOCAL OWNER DEMO - INVENTED RECORDS',points=['Review incoming questions','Reply through business email','Monitor subscriptions and delivery'],say=["The inbox collects website questions, which you reply to through your business email. The email section shows subscriber and delivery status. These sample screens do not prove that an email reached an inbox."]),
 dict(title='The website on a phone',shot='mobile-home',second='mobile-merch',third='mobile-checkout',kind='PUBLIC WEBSITE - MOBILE CAPTURES',points=['Shop from a smaller screen','Browse merchandise','Review the test checkout'],say=["The same storefront is available on a phone. Customers can browse the pantry, explore the merchandise and continue to checkout from a smaller screen."]),
 dict(title='Two product details to confirm',shot='home',kind='REVIEW QUESTIONS - PLEASE REPLY BY EMAIL',points=['Snack jars: single-serving labels?','Are eating utensils supplied?','Tiger Nut Drink: marketed as a milk substitute?'],say=["To finish the food settings, please confirm whether any sixteen-ounce snack jars are labeled as one serving, and whether eating utensils are supplied.","Also, is Tiger Nut Drink labeled or marketed as a milk substitute? We handle choosing the tax codes from those details."]),
 dict(title='Review now; final acceptance later',shot='owner-orders',kind='NEXT STEPS - REAL SALES REMAIN OFF',points=['Send feedback whenever convenient','We check the Texas permit before launch','Agree the final purchase and owner review'],say=["Please send your feedback whenever convenient. We will check the Texas permit before launch. Its listed start date is November twenty-third, and the collection schedule does not automatically open the store.","When the remaining checks are ready, we will agree a purchase with an authorized payer, then verify the receipt and owner fulfillment steps together. No review call is needed just to watch this video."]),
]

def prepare():
    utterances=[]
    for scene_index,scene in enumerate(SCENES):
        for part,text in enumerate(scene['say']):
            key=f'{scene_index+1:02d}-{part+1:02d}'
            utterances.append(dict(key=key,text=text,scene=scene_index,wav=str(WORK/'audio'/f'{key}.wav')))
    (WORK/'plan.json').write_text(json.dumps(dict(scenes=SCENES,utterances=utterances),indent=2),encoding='utf-8')
    print(f'Prepared {len(SCENES)} chapters / {len(utterances)} narration segments',flush=True)

def font(size,bold=False):
    return ImageFont.truetype(str(FONTS/('segoeuib.ttf' if bold else 'segoeui.ttf')),size)

def wrap(text,f,width):
    words=text.split();lines=[];line=''
    for word in words:
        test=(line+' '+word).strip()
        if f.getlength(test)>width and line: lines.append(line);line=word
        else:line=test
    if line:lines.append(line)
    return lines

def paragraph(draw,text,xy,width,size=32,bold=False,color=INK,leading=None):
    x,y=xy;f=font(size,bold)
    for line in wrap(text,f,width): draw.text((x,y),line,font=f,fill=color);y+=leading or int(size*1.4)
    return y

def screenshot(canvas,name,rect):
    x,y,w,h=rect
    original=Image.open(SHOTS/f'{name}.png').convert('RGB')
    contained=ImageOps.contain(original,(w,h),Image.Resampling.LANCZOS)
    left=x+(w-contained.width)//2;top=y+(h-contained.height)//2
    ImageDraw.Draw(canvas).rounded_rectangle((left-2,top-2,left+contained.width+2,top+contained.height+2),radius=10,fill='white',outline='#dce3d9',width=2)
    canvas.paste(contained,(left,top))

def render_frame(scene,index,subtitle,out):
    im=Image.new('RGB',(W,H),PAPER);d=ImageDraw.Draw(im)
    d.rectangle((0,0,W,78),fill=INK)
    d.text((48,22),"IYA YUSUF'S PANTRY",font=font(27,True),fill='white')
    d.text((1420,25),'VIDEO REVIEW  |  15 NOV 2026',font=font(21),fill='white')
    d.rounded_rectangle((44,101,1454,153),radius=12,fill=PALE)
    d.text((64,112),scene['kind'],font=font(23,True),fill=GREEN)
    # Main screen area, above subtitles.
    if scene.get('third'):
        for n,k in enumerate(['shot','second','third']):screenshot(im,scene[k],(64+n*447,177,410,700))
    elif scene.get('second'):
        if scene['shot']=='confirmation':
            screenshot(im,scene['shot'],(48,177,856,700));screenshot(im,scene['second'],(928,177,490,700))
        else:
            screenshot(im,scene['shot'],(48,177,1360,290));screenshot(im,scene['second'],(48,489,1360,388))
    else:screenshot(im,scene['shot'],(48,177,1360,700))
    # Sidebar notes remain readable when narration pauses.
    d.rounded_rectangle((1450,176,1872,880),radius=18,fill=PALE)
    y=paragraph(d,scene['title'],(1480,203),360,39,True,INK,48)
    y+=32
    for point in scene['points']:
        d.ellipse((1482,y+11,1493,y+22),fill=GREEN)
        y=paragraph(d,point,(1510,y),326,27,color=INK,leading=37)+27
    if y>829:raise ValueError(f'Sidebar overflow in chapter {index+1}')
    d.text((1480,839),f'{index+1:02d} / {len(SCENES):02d}',font=font(22,True),fill=GREEN)
    d.rounded_rectangle((40,908,1880,1044),radius=16,fill=INK)
    lines=wrap(subtitle,font(32),1750)
    if len(lines)>3:raise ValueError('Subtitle exceeds three lines')
    y=908+(136-len(lines)*42)//2
    for line in lines:
        d.text(((W-font(32).getlength(line))/2,y),line,font=font(32),fill='white');y+=42
    d.rectangle((40,1061,1880,1067),fill='#dce3d9')
    d.rectangle((40,1061,40+int(1840*(index+1)/len(SCENES)),1067),fill=GREEN)
    im.save(out)

def stamp(seconds):
    ms=round(seconds*1000);h,ms=divmod(ms,3600000);m,ms=divmod(ms,60000);s,ms=divmod(ms,1000)
    return f'{h:02}:{m:02}:{s:02},{ms:03}'

def export():
    plan=json.loads((WORK/'plan.json').read_text(encoding='utf-8'))
    ffmpeg=imageio_ffmpeg.get_ffmpeg_exe()
    timeline=[];srt=[];parts=[];transcript=["Iya Yusuf's Pantry - video walkthrough",'15 November 2026','Synthetic narration over screenshots. Sample screens are labeled.','']
    all_audio=bytearray();params=None;elapsed=0;fps=24
    for n,u in enumerate(plan['utterances']):
        scene=plan['scenes'][u['scene']]
        with wave.open(u['wav'],'rb') as wav:
            values=(wav.getnchannels(),wav.getsampwidth(),wav.getframerate())
            if params is None:params=values
            assert values==params
            raw=wav.readframes(wav.getnframes());spoken=wav.getnframes()/wav.getframerate()
        # Short pauses; pad to whole video frames so subtitle timing and audio agree.
        seconds=math.ceil((spoken+.48)*fps)/fps
        silence_frames=round(seconds*params[2])-len(raw)//(params[0]*params[1])
        audio=b'\0'*(round(.18*params[2])*params[0]*params[1])+raw
        remaining=silence_frames-round(.18*params[2]);assert remaining>=0
        audio+=b'\0'*(remaining*params[0]*params[1]);all_audio.extend(audio)
        frame=WORK/'frames'/f'{u["key"]}.png'
        render_frame(scene,u['scene'],u['text'],frame)
        parts.extend([f"file '{frame.as_posix()}'",f'duration {seconds:.8f}'])
        srt.extend([str(n+1),f'{stamp(elapsed)} --> {stamp(elapsed+seconds)}',u['text'],''])
        timeline.append(dict(chapter=u['scene']+1,title=scene['title'],start=elapsed,duration=seconds,frame=str(frame),text=u['text']))
        transcript.extend([f'[{int(elapsed)//60:02}:{int(elapsed)%60:02}] {scene["title"]}',u['text'],''])
        elapsed+=seconds
    parts.append(f"file '{frame.as_posix()}'")
    with wave.open(str(WORK/'narration.wav'),'wb') as wav:
        wav.setnchannels(params[0]);wav.setsampwidth(params[1]);wav.setframerate(params[2]);wav.writeframes(all_audio)
    (WORK/'frames.txt').write_text('\n'.join(parts),encoding='utf-8')
    (WORK/'timeline.json').write_text(json.dumps(timeline,indent=2),encoding='utf-8')
    OUT.parent.mkdir(parents=True,exist_ok=True)
    OUT.with_suffix('.srt').write_text('\n'.join(srt),encoding='utf-8')
    OUT.with_suffix('.txt').write_text('\n'.join(transcript),encoding='utf-8')
    command=[ffmpeg,'-hide_banner','-y','-f','concat','-safe','0','-i',str(WORK/'frames.txt'),'-i',str(WORK/'narration.wav'),'-t',str(elapsed),'-vf',f'fps={fps},format=yuv420p','-c:v','libx264','-preset','fast','-tune','stillimage','-crf','24','-c:a','aac','-b:a','96k','-movflags','+faststart','-metadata',"title=Iya Yusuf's Pantry - Website and Owner Walkthrough",'-metadata','comment=Narrated screenshot demo. Synthetic voice. Sample owner/payment screens; no real purchase.',str(OUT)]
    print(f'Encoding {elapsed/60:.2f} minutes / {len(timeline)} captioned segments',flush=True)
    with (WORK/'ffmpeg.log').open('w',encoding='utf-8') as log:
        result=subprocess.run(command,stdout=log,stderr=log)
    if result.returncode:raise RuntimeError((WORK/'ffmpeg.log').read_text(encoding='utf-8')[-3000:])
    (WORK/'result.json').write_text(json.dumps(dict(file=str(OUT),durationSeconds=elapsed,chapters=len(SCENES),segments=len(timeline),bytes=OUT.stat().st_size,width=W,height=H,syntheticVoice='Microsoft Zira Desktop',sourceDate='2026-11-15'),indent=2),encoding='utf-8')
    print(f'Created {OUT} ({OUT.stat().st_size/1024/1024:.1f} MB)',flush=True)

if __name__=='__main__':
    if '--prepare' in sys.argv:prepare()
    else:export()
