# Builds docs/storyboard.html: one self-contained page (all images and fonts inlined).
import base64, io, os
from PIL import Image, ImageFilter
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def b64(path, w=None, blur=0, fmt='JPEG', q=80):
    im = Image.open(os.path.join(R, path)); im = im.convert('RGBA' if fmt == 'PNG' else 'RGB')
    if w: im = im.resize((w, int(im.size[1] * w / im.size[0])), Image.LANCZOS)
    if blur: im = im.filter(ImageFilter.GaussianBlur(blur))
    buf = io.BytesIO(); im.save(buf, fmt, quality=q) if fmt == 'JPEG' else im.save(buf, fmt)
    return f"data:image/{fmt.lower()};base64," + base64.b64encode(buf.getvalue()).decode()
font = lambda f: "data:font/woff2;base64," + base64.b64encode(open(os.path.join(R, 'public/fonts', f), 'rb').read()).decode()
S = 0.2  # 1080 -> 216
home = b64('public/screens/home.png', 216); homeB = b64('public/screens/home.png', 216, blur=1.6)
search = b64('public/screens/search.png', 216)
res = {k: b64(f'public/screens/results_{k}.png', 216) for k in ('mixer', 'shower', 'toilet')}
resB = {k: b64(f'public/screens/results_{k}.png', 216, blur=1.4) for k in ('mixer', 'shower', 'toilet')}
prod = {k: b64(f'public/products/{k}.png', 260, fmt='PNG') for k in ('mixer', 'shower', 'toilet')}
logo = b64('public/brand/logo_light.png', 300, fmt='PNG')
names = {'mixer': ('خلاط', 'خلاط مطبخ جداري كروم'), 'shower': ('دش', 'سماعه دش سبعة اوضاع لون رمادي'), 'toilet': ('كرسي', 'كرسي حمام أفرنجي مقاس 30سم')}
tile = [591, 906, 1002, 1317]; tx, ty, tw, th = tile[0]*S, tile[1]*S, (tile[2]-tile[0])*S, (tile[3]-tile[1])*S
cart = (68, 339)  # their cart icon in the bottom bar (1080px: 341,1697)

css = f"""
@font-face{{font-family:Almarai;font-weight:400;src:url({font('almarai-arabic-400-normal.woff2')})}}
@font-face{{font-family:Almarai;font-weight:800;src:url({font('almarai-arabic-800-normal.woff2')})}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{font-family:Almarai,sans-serif;background:#eef2f8;color:#14233b;padding:40px 24px 80px;direction:rtl}}
.wrap{{max-width:980px;margin:auto}}
h1{{font-size:34px;font-weight:800}} .lead{{margin:10px 0 28px;color:#46566f;line-height:1.8}}
.card{{display:flex;gap:26px;background:#fff;border-radius:22px;padding:22px;margin-bottom:18px;box-shadow:0 4px 18px rgba(20,35,59,.07)}}
.frame{{width:216px;height:384px;flex:none;border-radius:16px;overflow:hidden;position:relative;background:#000}}
.frame>*{{position:absolute}}
.frame img.bg{{left:0;top:0;width:216px;height:384px}}
.t{{font-size:13px;color:#1772d0;font-weight:800;margin-bottom:6px;direction:ltr;text-align:right}}
.txt h3{{font-size:21px;font-weight:800;margin-bottom:10px}} .txt p{{line-height:1.85;color:#2c3c55;font-size:15px}}
.txt b{{color:#14233b}} .tag{{display:inline-block;background:#eef4fd;color:#1772d0;border-radius:8px;padding:2px 9px;margin:8px 0 0 6px;font-size:13px}}
.strip{{display:flex;gap:16px;background:#14233b;border-radius:22px;padding:22px;margin-bottom:18px}}
.strip figure{{flex:1;text-align:center;color:#cfe0f7;font-size:13px}} .strip img{{height:170px;max-width:100%;object-fit:contain}}
.box{{background:#fff;border-radius:22px;padding:24px;margin-bottom:18px;line-height:1.9}} .box h2{{font-size:22px;margin-bottom:8px}}
.box li{{margin-right:20px}} .rec{{color:#0c8a4c;font-weight:800}}
.q{{font-weight:800;color:#14233b;white-space:nowrap;font-size:19px;left:0;right:0;text-align:center}}
.hand{{width:14px;height:14px;border-radius:50%;background:rgba(23,114,208,.55);border:2px solid #fff}}
.mark{{bottom:6px;left:0;right:0;text-align:center;font-size:8px;color:#14233b;opacity:.7;direction:ltr}}
@keyframes w1{{0%,8%{{opacity:0;transform:translateY(8px)}}20%,100%{{opacity:1;transform:none}}}}
@keyframes w2{{0%,25%{{opacity:0;transform:translateY(8px)}}38%,100%{{opacity:1;transform:none}}}}
@keyframes w3{{0%,43%{{opacity:0;transform:translateY(8px)}}56%,100%{{opacity:1;transform:none}}}}
@keyframes push{{0%{{transform:scale(1)}}100%{{transform:scale(1.06)}}}}
@keyframes srchOut{{0%,45%{{opacity:1}}55%,100%{{opacity:0}}}}
@keyframes open{{0%,30%{{opacity:0}}45%,100%{{opacity:1}}}}
@keyframes tapS{{0%,15%{{opacity:0;transform:scale(1.6)}}22%{{opacity:1;transform:scale(1)}}32%,100%{{opacity:0}}}}
@keyframes intoBar{{0%,40%{{top:150px;font-size:19px;right:0;left:0}}75%,100%{{top:13px;font-size:5px;right:-120px;left:0}}}}
@keyframes type{{0%,10%{{width:0}}45%,100%{{width:22px}}}}
@keyframes resIn{{0%,52%{{opacity:0;transform:scale(1.25)}}62%,100%{{opacity:1;transform:none}}}}
@keyframes lift{{0%,30%{{left:{tx}px;top:{ty}px;width:{tw}px;opacity:1}}48%,68%{{left:28px;top:90px;width:160px;opacity:1}}86%{{left:{cart[0]-6}px;top:{cart[1]-10}px;width:12px;opacity:1}}88%,100%{{opacity:0;left:{cart[0]-6}px;top:{cart[1]-10}px;width:12px}}}}
@keyframes hole{{0%,30%{{opacity:0}}31%,100%{{opacity:1}}}}
@keyframes tap{{0%,18%{{opacity:0;transform:scale(1.6)}}24%{{opacity:1;transform:scale(1)}}30%,100%{{opacity:0}}}}
@keyframes blurBg{{0%,40%{{filter:none}}50%,90%{{filter:blur(1.5px)}}100%{{filter:none}}}}
@keyframes badge{{0%,86%{{transform:scale(1)}}92%{{transform:scale(1.5)}}100%{{transform:scale(1)}}}}
@keyframes dive{{0%{{transform:scale(1);transform-origin:{cart[0]}px {cart[1]}px}}60%{{transform:scale(5);opacity:1;transform-origin:{cart[0]}px {cart[1]}px}}75%,100%{{transform:scale(5);opacity:0;transform-origin:{cart[0]}px {cart[1]}px}}}}
@keyframes cartIn{{0%,60%{{opacity:0;transform:scale(.8)}}80%,100%{{opacity:1;transform:none}}}}
@keyframes wave{{0%,10%{{left:-260px;opacity:0}}20%{{opacity:1}}55%{{left:216px;opacity:1}}60%,100%{{left:216px;opacity:0}}}}
@keyframes splitL{{0%,50%{{transform:none}}80%,100%{{transform:translateX(-40px) rotate(-3deg);opacity:.0}}}}
@keyframes splitR{{0%,50%{{transform:none}}80%,100%{{transform:translateX(40px) rotate(3deg);opacity:0}}}}
@keyframes end1{{0%,15%{{opacity:0;transform:translateY(14px)}}30%,100%{{opacity:1;transform:none}}}}
@keyframes end2{{0%,32%{{opacity:0;transform:scale(.9)}}46%,100%{{opacity:1;transform:none}}}}
@keyframes end3{{0%,52%{{opacity:0}}64%,100%{{opacity:1}}}}
"""
A = lambda name, dur, extra='': f"animation:{name} {dur}s ease-in-out infinite {extra}"
mark = '<div class="mark">@your.handle · Instagram · TikTok · Snapchat</div>'
cards = []
def card(t, title, body, frame, tags=()):
    tg = ''.join(f'<span class="tag">{x}</span>' for x in tags)
    cards.append(f'<div class="card"><div class="frame">{frame}{mark}</div><div class="txt"><div class="t">{t}</div><h3>{title}</h3><p>{body}</p>{tg}</div></div>')

card('0.0 – 2.2 s', 'البداية: واجهتهم الحقيقية، مغبّشة شوي',
     'شاشة بايوني الرئيسية كما تطلع على الجوال (الشعار، «أسعار أقل .. وثقة أكبر»، «16 فرع»)، مغبّشة خفيف عشان تنعرف من أول ثانية. '
     'السؤال يطلع كلمة كلمة: <b>«وش ناقص في حمّامك؟»</b> والكاميرا تقرّب ببطء.',
     f'<img class="bg" src="{homeB}" style="{A("push",4,"alternate")}"><div style="left:0;top:0;width:216px;height:384px;background:rgba(238,242,248,.35)"></div>'
     f'<div class="q" style="top:150px"><span style="display:inline-block;{A("w1",3.5)}">وش</span> <span style="display:inline-block;{A("w2",3.5)}">ناقص</span> <span style="display:inline-block;{A("w3",3.5)}">في حمّامك؟</span></div>',
     ['ضربة عميقة واحدة في البداية'])
card('2.2 – 3.4 s', 'السؤال يدخل خانة بحثهم',
     'نقرة على «بحث» في شريطهم السفلي، تنفتح نافذة البحث الحقيقية، والسؤال يصغر ويدخل خانة «ابحث» مكان النص الرمادي. '
     'خانة البحث نعيد بناءها بالكود بخطهم (Almarai) ونطابقها حرف بحرف عشان تبقى حادة لما نقرّب.',
     f'<img class="bg" src="{homeB}"><img class="bg" src="{search}" style="{A("open",3)}"><div class="hand" style="left:91px;top:330px;{A("tapS",3)}"></div>'
     f'<div class="q" style="{A("intoBar",3)}">وش ناقص في حمّامك؟</div>',
     ['نقرة لمس (هابتك)', 'هواء ناعم مع الحركة'])
for i, (k, (q, nm)) in enumerate(names.items()):
    t0 = 3.4 + i * 4.5
    card(f'{t0:.1f} – {t0+4.5:.1f} s', f'«{q}»: يُكتب، يطلع من بلاطته، ويدخل السلة',
         f'نكتب <b>«{q}»</b> داخل خانتهم حرف حرف، Enter يغوص في الخانة على صفحة نتائجهم الحقيقية. '
         f'أول نتيجة: <b>{nm}</b>. نقرة على أيقونة السلة في البلاطة، وصورة المنتج الحقيقية تطلع من مكانها بالضبط، تكبر وتثبت ثانية، '
         f'والشاشة تتغبّش خفيف، وبعدها تنزل وتختفي داخل أيقونة السلة في شريطهم، والعداد يزيد ({i+1}).',
         f'<img class="bg" src="{res[k]}">'
         f'<img class="bg" src="{search}" style="{A("srchOut",4.5)}"><div style="left:62px;top:15px;font-size:6px;font-weight:800;overflow:hidden;white-space:nowrap;direction:rtl;{A("type",4.5)}">{q}</div>'
         f'<div style="left:{tx}px;top:{ty}px;width:{tw}px;height:{th}px;background:#f3f6fa;border-radius:6px;{A("hole",4.5,"0s")}"></div>'
         f'<img src="{prod[k]}" style="{A("lift",4.5)};object-fit:contain">'
         f'<div class="hand" style="left:{tx+20}px;top:{ty+th+28}px;{A("tap",4.5)}"></div>'
         f'<div style="left:{cart[0]+3}px;top:{cart[1]-8}px;width:12px;height:12px;border-radius:6px;background:#4a86d6;color:#fff;font-size:8px;text-align:center;line-height:12px;{A("badge",4.5)}">{i+1}</div>',
         ['نقرات كيبورد آيفون لكل حرف', 'نقرة على السلة', 'هواء ناعم', 'دقّة خفيفة لما يدخل السلة'])
card('16.9 – 19.0 s', 'الغوص في السلة: صفحة سلتهم الحقيقية',
     'الكاميرا تغوص في أيقونة السلة وتطلع على صفحة سلة بايوني الحقيقية فيها الثلاث قطع وزر «إتمام الطلب». '
     '(هذي الشاشة نصوّرها بعد ما نضيف القطع الثلاث لسلة زائر على موقعهم، بدون تسجيل دخول ولا طلب فعلي، وهذا يحتاج موافقتك تحت.)',
     f'<img class="bg" src="{res["toilet"]}" style="{A("dive",3)}"><div style="left:0;top:0;width:216px;height:384px;background:#f2f5fa;{A("cartIn",3)}">'
     f'<img src="{logo}" style="position:absolute;left:68px;top:14px;width:80px"><div style="position:absolute;top:64px;right:12px;left:12px;font-size:11px;font-weight:800">السلة (3)</div>'
     + ''.join(f'<div style="position:absolute;top:{88+j*70}px;right:12px;left:12px;height:62px;background:#fff;border-radius:8px"><img src="{prod[kk]}" style="position:absolute;right:6px;top:6px;height:50px;width:50px;object-fit:contain"><div style="position:absolute;right:64px;top:12px;font-size:8px;width:120px">{names[kk][1]}</div></div>' for j, kk in enumerate(names))
     + '<div style="position:absolute;bottom:28px;left:20px;right:20px;height:26px;border-radius:13px;background:#1772d0;color:#fff;font-size:10px;text-align:center;line-height:26px">إتمام الطلب</div></div>',
     ['هواء عميق مع الغوص', '(تمثيل تقريبي للسلة، الحقيقية تُصوّر بعد موافقتك)'])
card('19.0 – 20.5 s', 'الضربة: موجة شعارهم تشق الشاشة',
     'بدل النجمة، الموجة الزرقاء من شعار بايوني نفسه تعدي على الشاشة مثل شفرة بأثر أزرق فاتح، والنصين يتفارقون على نفس الشاشة مغبّشة وخافتة.',
     f'<img class="bg" src="{homeB}" style="filter:blur(3px)"><div style="left:0;top:0;width:216px;height:384px;background:rgba(242,245,250,.78)"></div>'
     f'<div style="left:0;top:0;width:108px;height:384px;overflow:hidden;{A("splitL",2.5)}"><div style="width:216px;height:384px;background:#f2f5fa"><img src="{logo}" style="position:absolute;left:68px;top:14px;width:80px"></div></div>'
     f'<div style="left:108px;top:0;width:108px;height:384px;overflow:hidden;{A("splitR",2.5)}"><div style="width:216px;height:384px;margin-left:-108px;background:#f2f5fa"><img src="{logo}" style="position:absolute;left:68px;top:14px;width:80px"></div></div>'
     f'<div style="top:150px;width:260px;height:26px;border-radius:50%;background:linear-gradient(90deg,transparent,#bcd3f0,#4a86d6);transform:rotate(-58deg);{A("wave",2.5)}"></div>',
     ['ووش حاد (خنجر) واحد'])
card('20.5 – 26.5 s', 'الختام بكلامهم هم',
     'على نفس الشاشة مغبّشة: شعارهم، وبعدها جملتهم من موقعهم <b>«أسعار أقل .. وثقة أكبر»</b> أكبر، وتحتها سطر صغير من مميزاتهم المكتوبة: '
     '«16 فرع في المنطقة الشرقية · شحن سريع وآمن حتى باب منزلك». تحت: حسابك بأيقونات المنصات، وbayounishop.com.sa. ولا شي غيرها.',
     f'<img class="bg" src="{homeB}" style="filter:blur(3px) brightness(1.05)"><div style="left:0;top:0;width:216px;height:384px;background:rgba(242,245,250,.78)"></div>'
     f'<img src="{logo}" style="left:48px;top:96px;width:120px;{A("end1",4.5)}">'
     f'<div class="q" style="top:176px;font-size:17px;color:#1452a8;{A("end2",4.5)}">أسعار أقل .. وثقة أكبر</div>'
     f'<div class="q" style="top:214px;font-size:8px;font-weight:400;color:#46566f;{A("end3",4.5)}">16 فرع في المنطقة الشرقية · شحن سريع وآمن حتى باب منزلك</div>'
     f'<div class="q" style="top:300px;font-size:9px;direction:ltr;{A("end3",4.5)}">@your.handle<br><span style="font-weight:400;font-size:8px">bayounishop.com.sa</span></div>',
     ['ضربة عميقة واحدة في النهاية'])

strip = ''.join(f'<figure><img src="{prod[k]}"><figcaption>{names[k][1]}<br>(صورتهم الأصلية، مقصوصة من خلفيتها)</figcaption></figure>' for k in names)
html = f"""<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>بايوني: القصة المصوّرة</title><style>{css}</style></head><body><div class="wrap">
<h1>إعلان بايوني: القصة المصوّرة</h1>
<p class="lead">27 ثانية تقريباً، طولي 1080×1920، 60 إطار بالثانية، مبني في Remotion. الإعلان كله داخل موقع بايوني الحقيقي على الجوال: تبحث، المنتج يطلع من بلاطته، ويدخل سلتهم، وتنتهي على صفحة السلة، وموجة شعارهم تشقها وتفتح على جملتهم. كل الشاشات والصور والشعار والجمل من موقعهم اليوم. الإطارات الصغيرة تحت متحركة وتقريبية، الحركة الحقيقية أنعم.</p>
{''.join(cards)}
<div class="strip">{strip}</div>
<div class="box"><h2>الصوت</h2>بدون موسيقى. أصوات حقيقية من مكتبات مجانية: ضربة عميقة في البداية والنهاية، نقرة كيبورد آيفون لكل حرف، نقرة لمس على السلة، هواء ناعم مع كل حركة، دقّة خفيفة لما المنتج يدخل السلة، هواء عميق مع الغوص، وووش حاد مع الموجة.<br><b>ممنوع:</b> فقاعات، رنات، نوابض، صوت صاعد (رايزر)، أو أي صوت كرتوني.<br>هذي الأصوات تنزل من Pixabay أو Mixkit، وموقعهم مقفل في هذي الجلسة، فأستأذنك أضيفه وقتها.</div>
<div class="box"><h2>قرارات تحتاج ردك (اقتراحي أول)</h2><ol>
<li><b>المنتجات:</b> <span class="rec">خلاط ← دش ← كرسي</span> (صورها نظيفة وتنقص بدون خربطة). أو أضيف مغسلة ومراية، بس صورهم في الموقع داخل حمامات كاملة، فتطلع كصورة ببطاقتها مو مقصوصة.</li>
<li><b>وين تدخل المنتجات:</b> <span class="rec">أيقونة السلة في شريطهم</span> (كله داخل الموقع، وبايوني ما عندهم كيس خاص). أو كرتون بشعارهم، بس هذا لازم أصنعه، فما يكون من أصولهم.</li>
<li><b>شاشة النهاية:</b> <span class="rec">أضيف القطع الثلاث لسلة زائر على متجرهم وأصوّر صفحة السلة</span> (بدون دخول ولا طلب، والسلة تنمسح بعدها). أو ننتهي على نتيجة آخر منتج بدون سلة.</li>
<li><b>جملة الختام:</b> <span class="rec">«أسعار أقل .. وثقة أكبر»</span> من موقعهم. أو جملتك «بايوني يكسر الساحة».</li>
<li><b>الصوت:</b> <span class="rec">كتابة فقط في هذي النسخة</span>. أو تعليق صوتي من ElevenLabs تولّده أنت (أكتب لك السكربت).</li>
<li><b>حسابك:</b> وش هو، وعلى أي منصات؟ (مكانه محجوز تحت بـ @your.handle).</li>
<li><b>لمين الإعلان:</b> لبايوني نفسهم، أو تصوّر شخصي منك؟ إذا شخصي يُكتب عليه «إعلان غير رسمي».</li>
<li><b>الأسعار والعروض:</b> <span class="rec">ما نبرز أي سعر ولا عرض «الجمعة البيضاء 50%»</span> لأنها تتغير. الأسعار اللي تبين داخل البلاطات تبقى مثل ما هي على الموقع.</li>
</ol></div></div></body></html>"""
open(os.path.join(R, 'docs/storyboard.html'), 'w').write(html)
print('docs/storyboard.html', len(html) // 1024, 'KB')
