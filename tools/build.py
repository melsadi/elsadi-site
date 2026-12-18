#!/usr/bin/env python3
"""Builds public/index.html (Arabic), public/en/index.html (English) and the privacy pages.
Edit the CONTENT below, then run:  python3 tools/build.py
"""
from html import escape as e
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "public"
SITE = "https://elsadi.net"
WHATSAPP = "97455553179"
EMAIL = "mohamed@elsadi.net"
LINKEDIN = "https://www.linkedin.com/in/melsadi/"
YOUTUBE = "https://www.youtube.com/channel/UCj_LoZzkmMbLLkW6r3VjzUg"


def drive(file_id):
    return f"https://drive.google.com/uc?export=download&id={file_id}"


# ---------- BOOKS ----------
# cover: image path, or None for a typographic cover (c1/c2 = its colours)
BOOKS = [
    dict(id="seo-48", cat="mgmt", cover="/assets/img/book-seo.webp", file=drive("1npRtTziqyZbaLTxxTkOkwwbJijFmJq1I"),
         ar=("48 قانونًا للسيطرة على السيو", "قواعد عملية في تحسين الظهور في محركات البحث: من فهم نية الباحث إلى السيو التقني وبناء المحتوى."),
         en=("48 Laws of Power on SEO", "Practical rules for search visibility, from search intent to technical SEO and content.")),
    dict(id="digital-marketer-2026", cat="mgmt", cover="/assets/img/book-digital-marketer-2026.webp", file=drive("1qNsgRVRXAOsuL7h5w7hTstMFV8ltOzEh"),
         ar=("المسوق الرقمي في 2026", "خريطة المسوق للعام الجديد: ثورة الذكاء الاصطناعي، ومستقبل المحتوى، وGEO مقابل SEO، والبيانات والخصوصية، والتجارة الاجتماعية."),
         en=("The Digital Marketer in 2026", "A marketer's map for the new year: the AI shift, the future of content, GEO vs SEO, data and privacy, and social commerce.")),
    dict(id="digital-consumer", cat="mgmt", cover="/assets/img/book-consumer.webp", file=drive("1vtuiHT4PFrgyjb9jjZyirPLc9n5peoEr"),
         ar=("سلوك المستهلك الرقمي", "دليل تحليلي لفهم الرحلة الرقمية للعميل واتخاذ القرار التسويقي الذكي، من التتبع إلى التخصيص الفائق."),
         en=("Digital Consumer Behavior", "An analytical guide to the customer's digital journey and smarter marketing decisions, from tracking to hyper-personalization.")),
    dict(id="backlinks", cat="mgmt", cover="/assets/img/book-backlinks.webp", file=drive("1xNg53mRA1W5EHknohj-Gjmn8ueLOxdQw"),
         ar=("أسرار بناء الروابط الخلفية", "خطوة بخطوة لتحقيق النجاح الرقمي، بأمثلة عملية واستراتيجيات مدروسة لبناء روابط قوية لموقعك."),
         en=("Secrets of Building Backlinks", "A step-by-step guide with practical examples and proven strategies for earning strong links.")),
    dict(id="idh-qamu", cat="faith", cover="/assets/img/book-idh-qamu.webp", file=drive("1oOtn1DQ1evI3PZRkrL3To_e4Y9ZmCjFZ"),
         ar=("إذ قاموا فقالوا", "حين يسبق الفعلُ القولَ: مرجع تنفيذي في فقه القيام والعمل والاجتهاد، بنصوص موثّقة من كتب أهل العلم."),
         en=("Idh Qamu Faqalu", "When action comes before words: a practical guide to rising, working and striving, with documented scholarly sources.")),
    dict(id="iftiqar", cat="faith", cover="/assets/img/book-iftiqar.webp", file=drive("1TxQmKg3qU-Qh2yT5pbIdGZGvi6xEJeWw"),
         ar=("الافتقار إلى الله", "الباب الذي لا يُغلق: كتاب عملي يقود القارئ ليعيش الافتقار إلى الله حالًا في القلب، مع نصوص موثّقة من كتب ابن القيم وغيره."),
         en=("Need for God", "The door that never closes: a practical book on living one's need for God as a state of the heart, drawing on Ibn al-Qayyim and others.")),
    dict(id="al-midmar", cat="faith", cover="/assets/img/book-al-midmar.webp", file=drive("1cKeAHpvDZz1zq0FM7T-Tyz2k574ZANsD"),
         ar=("المضمار: لنحيا مع رمضان", "دليل عملي لاغتنام شهر رمضان، بخطط وجداول متابعة يومية."),
         en=("Al-Midmar: Living Ramadan", "A practical guide to making the most of Ramadan, with plans and daily tracking sheets.")),
    dict(id="password", cat="novels", cover="/assets/img/book-password.webp", file=drive("15ZubMVDkCqLq6b82v_7BZRlaPiXpICdW"),
         ar=("كلمة مرور", "رواية بوليسية مشوّقة تتكشّف أسرارها مع كل صفحة."),
         en=("Password", "A gripping detective novel whose secrets unfold page by page.")),
]
BOOK_TABS = {
    "ar": [("mgmt", "الإدارة والتسويق"), ("faith", "كتب دينية وثقافية"), ("novels", "روايات بوليسية")],
    "en": [("mgmt", "Management & Marketing"), ("faith", "Faith & Culture"), ("novels", "Detective Novels")],
}


# ---------- ARTICLES (Al Arab newspaper) ----------
# Newest first. To add one: put it at the top and remove the last.
ALARAB_WRITER = "https://alarab.qa/opinion/writer/678-%D9%85%D8%AD%D9%85%D8%AF-%D8%A7%D9%84%D8%B5%D8%A7%D8%AF%D9%8A"
ALARAB_COUNT = 51
ARTICLES = [
    dict(topic="econ", date=("5 مايو 2026", "May 5, 2026"), url="https://alarab.qa/opinion/05/05/2026/نفط-130-دولارا-عبء-عالمي-جديد",
         ar="نفط 130 دولارًا.. عبء عالمي جديد", en="$130 Oil: A New Global Burden"),
    dict(topic="tech", date=("28 أبريل 2026", "April 28, 2026"), url="https://alarab.qa/opinion/28/04/2026/التكنولوجيا-تعيد-تعريف-السيادة",
         ar="التكنولوجيا تعيد تعريف السيادة", en="Technology Is Redefining Sovereignty"),
    dict(topic="econ", date=("14 أبريل 2026", "April 14, 2026"), url="https://alarab.qa/opinion/14/04/2026/الذهب-أحلام-الصعود-وصدمة-الواقع",
         ar="الذهب.. أحلام الصعود.. وصدمة الواقع", en="Gold: Dreams of a Rally, and a Reality Check"),
    dict(topic="econ", date=("27 ديسمبر 2025", "December 27, 2025"), url="https://alarab.qa/opinion/27/12/2025/صعود-الذهب-مرآة-لقلق-عالمي",
         ar="صعود الذهب.. مرآة لقلق عالمي", en="Gold's Rise Mirrors Global Anxiety"),
    dict(topic="econ", date=("16 ديسمبر 2025", "December 16, 2025"), url="https://alarab.qa/opinion/16/12/2025/هل-أصبح-التباطؤ-الاقتصادي-هو-الوضع-الطبيعي-الجديد",
         ar="هل أصبح التباطؤ الاقتصادي هو «الوضع الطبيعي» الجديد؟", en="Is Economic Slowdown the New Normal?"),
    dict(topic="tech", date=("4 أغسطس 2025", "August 4, 2025"), url="https://alarab.qa/opinion/04/08/2025/الذكاء-الاصطناعي-والتحديات-في-العالم-الرقمي",
         ar="الذكاء الاصطناعي والتحديات في العالم الرقمي", en="Artificial Intelligence and the Challenges of the Digital World"),
]
TOPICS = {"ar": {"all": "الكل", "econ": "اقتصاد وأسواق", "tech": "تقنية وذكاء اصطناعي"},
          "en": {"all": "All", "econ": "Economy & Markets", "tech": "Technology & AI"}}

# ---------- COURSES ----------
TRACKS = [
    (("التسويق الإلكتروني", "Digital Marketing"), [
        ("content-launch", "انطلاق المحتوى: صياغة المحتوى الفعّال للمنصات الرقمية", "Content Launch: Writing Effective Content for Digital Platforms", "للمسوقين المبتدئين وكتاب المحتوى ورواد الأعمال.", "For new marketers, content writers and entrepreneurs.", "تأسيسي", "Foundation"),
        ("seo-beginners", "مهارات السيو للمبتدئين: كيف تجعل محركات البحث تجدك", "SEO for Beginners: Getting Found by Search Engines", "للمدونين ومطوري الويب ومن يدير موقعًا إلكترونيًا.", "For bloggers, web developers and website owners.", "تأسيسي", "Foundation"),
        ("social-media", "إدارة حسابات التواصل: بناء وتفعيل الحضور على السوشيال ميديا", "Social Media Management: Building an Active Presence", "لمنسقي التواصل الاجتماعي وأصحاب الحسابات التجارية.", "For social media coordinators and business account owners.", "تأسيسي", "Foundation"),
        ("growth-hacking", "استراتيجيات النمو الرقمي المتقدمة (Growth Hacking)", "Advanced Digital Growth Strategies (Growth Hacking)", "لقادة النمو ومتخصصي التحويل والمسوقين ذوي الخبرة.", "For growth leads, CRO specialists and experienced marketers.", "متقدم", "Advanced"),
        ("advanced-seo", "هندسة السيو المتقدمة: استراتيجيات الأداء والتحليل العميق", "Advanced SEO Engineering: Performance and Deep Analytics", "لمتخصصي السيو وقادة فرق التسويق الرقمي.", "For SEO specialists and digital marketing team leads.", "متقدم", "Advanced"),
    ]),
    (("العلاقات العامة", "Public Relations"), [
        ("press-release", "إتقان البيان الصحفي: فن الكتابة الإعلامية المؤثرة", "Mastering the Press Release", "لمتخصصي العلاقات العامة ومدراء الاتصال والمتحدثين الرسميين.", "For PR specialists, communication managers and spokespeople.", "تطبيقي", "Practical"),
        ("digital-pr", "العلاقات العامة الرقمية: إدارة الوجود والسمعة على الإنترنت", "Digital PR: Managing Online Presence and Reputation", "لمتخصصي الاتصال المؤسسي ومدراء السمعة الرقمية.", "For corporate communication and online reputation managers.", "متوسط", "Intermediate"),
        ("crisis", "إدارة الأزمات: التعرف على المخاطر والخطوات الأولى للاستجابة", "Crisis Management: Spotting Risks and First Response", "لفرق الاتصال والمدراء التنفيذيين ومتخصصي المخاطر.", "For communication teams, executives and risk specialists.", "تأسيسي", "Foundation"),
    ]),
    (("العروض التقديمية ومخاطبة الجمهور", "Presentation & Persuasion"), [
        ("slides", "تصميم شرائح العرض البصرية: البساطة هي القوة", "Visual Slide Design: Simplicity Is Power", "لكل من يصمم عروض مبيعات أو تدريب أو عروضًا داخلية.", "For anyone building sales, training or internal decks.", "تطبيقي", "Practical"),
        ("exec-persuasion", "الإقناع التنفيذي: تصميم عروض لصناع القرار", "Executive Persuasion: Presenting to Decision-Makers", "للمدراء التنفيذيين ومديري المشاريع ورؤساء الأقسام.", "For executives, project managers and department heads.", "متقدم", "Advanced"),
    ]),
    (("الذكاء الاصطناعي", "AI Applications"), [
        ("gen-ai", "الذكاء الاصطناعي التوليدي: الأدوات والإنتاجية", "Generative AI: Tools and Productivity", "للمهنيين في جميع المجالات والجدد على أدوات الذكاء الاصطناعي.", "For professionals in every field who are new to AI tools.", "تأسيسي", "Foundation"),
        ("prompting", "صياغة الأوامر الاحترافية (Prompt Engineering)", "Professional Prompt Engineering", "لمستخدمي أدوات الذكاء الاصطناعي ومتخصصي المحتوى والتسويق.", "For regular AI users and content and marketing specialists.", "تطبيقي", "Practical"),
        ("ai-comms", "الذكاء الاصطناعي في الاتصال المؤسسي: صياغة المسودات وتوقع المخاطر", "AI in Corporate Communication: Drafting and Risk Foresight", "لمتخصصي الاتصال المؤسسي ومديري العلاقات العامة.", "For corporate communication specialists and PR managers.", "متخصص", "Specialist"),
    ]),
]

# ---------- TEXT ----------
TX = {
"ar": dict(
    dir="rtl", title="محمد الصادي | خبير تنفيذي ومدرب ومؤلف",
    desc="محمد الصادي: خبير تنفيذي ومدرب معتمد ومؤلف في الإدارة والتسويق والاتصال المؤسسي. حمّل كتبه مجانًا وسجّل في دوراته التدريبية.",
    name="محمد الصادي", alt_name="Mohamed Elsadi", other_lang="EN", other_href="/en/", consult="اطلب استشارة",
    menu=[("#about", "من أنا"), ("#articles", "مقالات"), ("#experience", "الخبرات"), ("#books", "الكتب"), ("#courses", "الدورات"), ("#contact", "تواصل")],
    tag="خبير تنفيذي · مدرب معتمد · مؤلف", tag2="كاتب رأي في جريدة العرب القطرية",
    hero='<span data-years>28</span> عامًا من العمل في الإدارة التنفيذية العليا والتخطيط الاستراتيجي والتسويق والاتصال المؤسسي. أشارك خبرتي العملية في كتب ودورات مجانية تساعدك على التطبيق الفوري في بيئة عملك.',
    cta1="حمّل كتبي مجانًا", cta2="تصفّح الدورات",
    stats=[('<span data-years>28</span>', "عامًا من الخبرة"), ('+<span data-count="15">15</span>', "عامًا في التدريب"), ('<span data-count="8">8</span>', "كتب مجانية"), ("MBA", "تخطيط استراتيجي")],
    photo_alt="صورة محمد الصادي", badge=("رئيس العمليات التنفيذي", "دلالة للوساطة والاستثمار القابضة"),
    about_h="من أنا",
    about=["مدرب معتمد واستشاري استراتيجي، أجمع بين الإدارة التنفيذية العليا والتخطيط الاستراتيجي والعمل الريادي. أعمل رئيسًا للعمليات التنفيذي في شركة دلالة للوساطة والاستثمار القابضة منذ 2021، وأشرف على المالية والموارد البشرية والشؤون الإدارية والتسويق.",
           "بدأت مسيرتي صحفيًا ومحررًا أول في وكالة أنباء الشرق الأوسط، ثم قدت التسويق والاتصال المؤسسي وأمانة سر مجلس الإدارة لأكثر من 16 عامًا. أسست منصتي Marketing Bay وBosla.net، وأكتب في الإدارة والتسويق والثقافة والرواية البوليسية.",
           "أدرّب بمنهجية تطبيقية قائمة على الكوتشينج (Coaching-Based Approach) تنقل المعرفة إلى نتائج ملموسة داخل المؤسسة."],
    skills=["التخطيط الاستراتيجي", "التسويق الرقمي والسيو", "الاتصال المؤسسي والإعلام", "علاقات المستثمرين", "الحوكمة والاستدامة ESG", "إدارة الأزمات", "التحول الرقمي", "بناء الفرق وقيادتها"],
    exp_h="المسيرة المهنية",
    jobs=[("2021 - الآن", "رئيس العمليات التنفيذي (COO)", "دلالة للوساطة والاستثمار القابضة - الدوحة", "قيادة استراتيجيات النمو والتحول الرقمي، ومتابعة مؤشرات الأداء الاستراتيجية للمجموعة وشركاتها التابعة، والإشراف على علاقات المستثمرين."),
          ("2005 - 2021", "مدير التسويق والاتصال للمجموعة", "دلالة للوساطة والاستثمار القابضة - الدوحة", "إدارة حملات إعلامية في قطر و7 دول عربية، وبناء شراكات مع كبرى وسائل الإعلام، والعمل متحدثًا رسميًا للشركة."),
          ("2005 - 2021", "أمين سر مجلس الإدارة", "دلالة للوساطة والاستثمار القابضة - الدوحة", "تنظيم اجتماعات المجلس واللجان والجمعية العامة، ومتابعة تنفيذ القرارات وسياسات الحوكمة."),
          ("1998 - 2005", "صحفي ثم محرر أول", "وكالة أنباء الشرق الأوسط - القاهرة", "الترجمة والتحرير في الديسك الخارجي والمجلة الاقتصادية وإدارة الإنترنت والإعلام الجديد.")],
    chips=["ماجستير إدارة الأعمال MBA - الجامعة الأمريكية بالقاهرة 2011", "بكالوريوس الإعلام - جامعة الزقازيق 1998", "دبلوم العلاقات العامة - معهد الجزيرة للإعلام"],
    tips_h="من دفتر خبرتي", tips_lead="ثلاث قواعد تعلّمتها في الإدارة والتسويق، وأعود إليها كل يوم.",
    tips=[("الهدف الذي لا يُقاس لا يُدار", "حوّل كل هدف استراتيجي إلى رقم واضح، ومسؤول واحد عنه، وموعد محدد. الخطط التي تبقى عبارات جميلة في العروض التقديمية لا تتحرك، أما التي تُتابع شهريًا بمؤشر واحد فتنجز وحدها نصف الطريق."),
          ("ابدأ من مشكلة العميل لا من منتجك", "العميل لا يبحث عن مزاياك، بل عن حل لمشكلته. اسأل قبل أي حملة: ما الذي يؤرقه؟ وبأي كلمات يبحث عنه؟ حين تكتب بلغة عميلك، يصبح تسويقك إجابة ينتظرها، لا إعلانًا يتجاوزه."),
          ("الثقة أغلى ما تملكه المؤسسة", "في الأزمات، الصراحة السريعة تحمي السمعة أكثر من الصمت الطويل. قل ما تعرفه، وما تفعله، ومتى تعود بالجديد. السمعة تُبنى في سنوات وقد تهتز في ساعة، فاجعل الشفافية عادة قبل أن تصبح ضرورة.")],
    sig_alt="توقيع محمد الصادي",
    art_h="مقالاتي في جريدة العرب", art_lead="تحليلات في الاقتصاد والأسواق والتقنية، تُنشر بانتظام في صفحة الرأي بجريدة العرب القطرية.",
    art_count="مقالًا منشورًا", art_src="جريدة العرب", art_all="كل مقالاتي على جريدة العرب", art_note="",
    books_h="مكتبتي", books_lead="كل الكتب مجانية: أدخل اسمك وبريدك وحمّل الكتاب فورًا.", get_book="تحميل مجاني (PDF)", book_by="محمد الصادي",
    courses_h="الدورات التدريبية", courses_lead="13 دورة في أربعة مسارات، لكل دورة ملف PDF وفيديو مسجّل. الدورات قيد الإعداد: سجّل الآن لتصلك أول دورة مجانًا فور إطلاقها.",
    soon="قريبًا", fmt="PDF + فيديو", notify="أبلغني عند الإطلاق",
    nl_h="نشرة الخبير", nl_p="جديد الكتب والدورات ومقالات الإدارة والتسويق، مباشرة إلى بريدك.", nl_ph="بريدك الإلكتروني", nl_btn="اشترك",
    ct_h="لنعمل معًا", ct_p="تدريب الفرق، والمحاضرات، والاستشارات في الاستراتيجية والتسويق والاتصال المؤسسي.",
    ct=[("البريد", EMAIL), ("واتساب", "+974 5555 3179"), ("لينكدإن", "Mohamed Elsadi"), ("يوتيوب", "قناة ميزان السوق")],
    gate_p="أدخل اسمك وبريدك الإلكتروني للمتابعة.", g_name="الاسم", g_email="البريد الإلكتروني",
    g_consent='أوافق على استلام رسائل بريدية من محمد الصادي، ويمكنني إلغاء الاشتراك في أي وقت. <a href="/privacy.html">سياسة الخصوصية</a>',
    g_submit="متابعة", g_close="إغلاق", book_prefix="تحميل: ", course_prefix="دورة: ",
    privacy="سياسة الخصوصية", rights="جميع الحقوق محفوظة", wa_label="راسلني على واتساب",
),
"en": dict(
    dir="ltr", title="Mohamed Elsadi | Executive, Trainer and Author",
    desc="Mohamed Elsadi: executive, certified trainer and author in management, marketing and corporate communication. Download his books for free and join his courses.",
    name="Mohamed Elsadi", alt_name="محمد الصادي", other_lang="عربي", other_href="/", consult="Book a consultation",
    menu=[("#about", "About"), ("#articles", "Articles"), ("#experience", "Experience"), ("#books", "Books"), ("#courses", "Courses"), ("#contact", "Contact")],
    tag="Executive · Certified trainer · Author", tag2="Opinion columnist, Al Arab (Qatar)",
    hero='<span data-years>28</span> years in senior executive management, strategic planning, marketing and corporate communication. I share what I have learned in free books and courses you can apply at work right away.',
    cta1="Download my books free", cta2="Browse courses",
    stats=[('<span data-years>28</span>', "years of experience"), ('<span data-count="15">15</span>+', "years of training"), ('<span data-count="8">8</span>', "free books"), ("MBA", "strategic planning")],
    photo_alt="Photo of Mohamed Elsadi", badge=("Chief Operating Officer", "Dlala Brokerage & Investment Holding"),
    about_h="About me",
    about=["I am a certified trainer and strategy consultant who combines senior executive management, strategic planning and entrepreneurship. Since 2021 I have been Chief Operating Officer of Dlala Brokerage & Investment Holding, overseeing finance, human resources, administration and marketing.",
           "I started as a journalist and senior editor at the Middle East News Agency, then led marketing, corporate communication and the board secretariat for more than 16 years. I founded Marketing Bay and Bosla.net, and I write on management, marketing and culture, as well as detective fiction.",
           "My training follows a coaching-based approach that turns knowledge into measurable results inside the organization."],
    skills=["Strategic planning", "Digital marketing & SEO", "Corporate communication & media", "Investor relations", "Governance & ESG", "Crisis management", "Digital transformation", "Team building & leadership"],
    exp_h="Career",
    jobs=[("2021 - Present", "Chief Operating Officer (COO)", "Dlala Brokerage & Investment Holding - Doha", "Leading growth strategy and digital transformation, tracking strategic KPIs across the group and its subsidiaries, and overseeing investor relations."),
          ("2005 - 2021", "Group Marketing & Communications Manager", "Dlala Brokerage & Investment Holding - Doha", "Ran media campaigns in Qatar and 7 Arab countries, built partnerships with leading outlets, and served as official spokesperson."),
          ("2005 - 2021", "Board of Directors Secretary", "Dlala Brokerage & Investment Holding - Doha", "Organized board, committee and general assembly meetings, and followed up on resolutions and governance policies."),
          ("1998 - 2005", "Journalist, then Senior Editor", "Middle East News Agency - Cairo", "Translation and editing on the foreign desk, the economic magazine and the internet and new media department.")],
    chips=["MBA, Strategic Planning - American University in Cairo, 2011", "BA, Mass Communication - Zagazig University, 1998", "Public Relations Diploma - Al Jazeera Media Institute"],
    tips_h="From my notebook", tips_lead="Three rules I learned in management and marketing, and come back to every day.",
    tips=[("If you can't measure it, you can't manage it", "Turn every strategic goal into a clear number, one owner and a deadline. Plans that stay as nice phrases in a slide deck never move. Plans tracked monthly against one indicator get halfway there on their own."),
          ("Start from the customer's problem, not your product", "Customers aren't looking for your features; they want their problem solved. Before any campaign, ask what keeps them up at night and what words they search with. Write in their language and your marketing becomes an answer they were waiting for, not an ad they skip."),
          ("Trust is your organization's most valuable asset", "In a crisis, fast honesty protects a reputation better than long silence. Say what you know, what you are doing, and when you will update. Reputations take years to build and can shake in an hour, so make transparency a habit before it becomes a necessity.")],
    sig_alt="Mohamed Elsadi's signature",
    art_h="My columns in Al Arab", art_lead="Analysis of the economy, markets and technology, published regularly on the opinion page of Qatar's Al Arab newspaper.",
    art_count="published articles", art_src="Al Arab", art_all="All my articles on Al Arab", art_note="Articles are in Arabic.",
    books_h="My library", books_lead="All books are free: enter your name and email and download instantly. Books are in Arabic.", get_book="Free download (PDF)", book_by="Mohamed Elsadi",
    courses_h="Training courses", courses_lead="13 courses in four tracks, each with a PDF and recorded video. Courses are in production: join the list and get the first one free at launch.",
    soon="Coming soon", fmt="PDF + video", notify="Notify me at launch",
    nl_h="The Expert's Newsletter", nl_p="New books, courses and articles on management and marketing, straight to your inbox.", nl_ph="Your email", nl_btn="Subscribe",
    ct_h="Let's work together", ct_p="Team training, talks and consulting in strategy, marketing and corporate communication.",
    ct=[("Email", EMAIL), ("WhatsApp", "+974 5555 3179"), ("LinkedIn", "Mohamed Elsadi"), ("YouTube", "Mizan Al-Sooq channel")],
    gate_p="Enter your name and email to continue.", g_name="Name", g_email="Email",
    g_consent='I agree to receive emails from Mohamed Elsadi and can unsubscribe at any time. <a href="/en/privacy.html">Privacy policy</a>',
    g_submit="Continue", g_close="Close", book_prefix="Download: ", course_prefix="Course: ",
    privacy="Privacy policy", rights="All rights reserved", wa_label="Message me on WhatsApp",
),
}

WA_SVG = '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3Z"/></svg>'


def head(t, lang, path, title=None):
    alt = "/en/" if lang == "ar" else "/"
    return f"""<!doctype html>
<html lang="{lang}" dir="{t['dir']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title or t['title'])}</title>
<meta name="description" content="{e(t['desc'])}">
<link rel="canonical" href="{SITE}{path}">
<link rel="alternate" hreflang="ar" href="{SITE}/">
<link rel="alternate" hreflang="en" href="{SITE}/en/">
<link rel="alternate" hreflang="x-default" href="{SITE}/">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(title or t['title'])}">
<meta property="og:description" content="{e(t['desc'])}">
<meta property="og:url" content="{SITE}{path}">
<meta property="og:image" content="{SITE}/assets/img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1C1F55">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@500;700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/style.css">
</head>
<body>
<header class="top"><div class="wrap">
<a class="logo" href="{'/' if lang == 'ar' else '/en/'}"><b aria-hidden="true">{'ص' if lang == 'ar' else 'E'}</b><span><strong>{e(t['name'])}</strong><small>{e(t['alt_name'])}</small></span></a>
<nav class="menu" aria-label="{'القائمة' if lang == 'ar' else 'Main'}">{''.join(f'<a href="{"" if path in ("/", "/en/") else ("/" if lang == "ar" else "/en/")}{h}">{e(l)}</a>' for h, l in t['menu'])}</nav>
<div class="acts"><a class="btn btn-ghost" href="{alt}" lang="{'en' if lang == 'ar' else 'ar'}">{t['other_lang']}</a><a class="btn btn-dark" href="https://wa.me/{WHATSAPP}" target="_blank" rel="noopener">{e(t['consult'])}</a></div>
</div></header>
"""


def foot(t, lang):
    pv = "/privacy.html" if lang == "ar" else "/en/privacy.html"
    return f"""<footer><div class="wrap">
<span>© <span data-year>2026</span> {e(t['name'])} · elsadi.net · {e(t['rights'])}</span>
<span><a href="{pv}">{e(t['privacy'])}</a> · <a href="https://marketingbay.co" target="_blank" rel="noopener">Marketing Bay</a> · <a href="https://bosla.net" target="_blank" rel="noopener">Bosla.net</a></span>
</div></footer>
<a class="wa" href="https://wa.me/{WHATSAPP}" target="_blank" rel="noopener" aria-label="{e(t['wa_label'])}">{WA_SVG}</a>
<script src="/assets/app.js" defer></script>
</body>
</html>
"""


def book_card(b, t, lang):
    title, desc = b[lang]
    if b["cover"]:
        cover = f'<img src="{b["cover"]}" alt="{e(title)}" loading="lazy" width="300" height="400">'
    else:
        c1, c2 = b["c"]
        cover = f'<div class="tcover" style="--c1:{c1};--c2:{c2}" aria-hidden="true"><small>{e(t["book_by"])}</small><strong>{e(title)}</strong><em>elsadi.net</em></div>'
    return f"""<article class="book" data-cat="{b['cat']}">
<div class="cover">{cover}</div>
<div class="body"><h3>{e(title)}</h3><p>{e(desc)}</p>
<button type="button" class="btn btn-primary" data-gate data-type="book" data-item="{b['id']}" data-file="{e(b['file'])}" data-title="{e(t['book_prefix'] + title)}">{e(t['get_book'])}</button></div>
</article>"""


def home(lang):
    t = TX[lang]
    path = "/" if lang == "ar" else "/en/"
    stats = "".join(f'<div class="stat"><b>{v}</b><span>{e(l)}</span></div>' for v, l in t["stats"])
    about = "".join(f"<p>{e(p)}</p>" for p in t["about"])
    skills = "".join(f"<div>{e(s)}</div>" for s in t["skills"])
    jobs = "".join(f'<div class="job"><span class="yr">{e(y)}</span><h3>{e(r)}</h3><p class="org">{e(o)}</p><p>{e(d)}</p></div>' for y, r, o, d in t["jobs"])
    tips = "".join(f'<div class="tip"><span class="tip-n">{i}</span><h3>{e(h)}</h3><p>{e(b)}</p></div>' for i, (h, b) in enumerate(t["tips"], 1))
    tp = TOPICS[lang]
    art_filters = "".join(f'<button type="button" data-topic="{k}" aria-pressed="{str(k == "all").lower()}">{e(v)}</button>' for k, v in tp.items())
    def art_card(a):
        d = a["date"][0 if lang == "ar" else 1]
        orig = "" if lang == "ar" else f'<span class="art-orig" lang="ar" dir="rtl">{e(a["ar"])}</span>'
        return (f'<a class="art" data-topic="{a["topic"]}" href="{e(a["url"])}" target="_blank" rel="noopener">'
                f'<span class="art-tag">{e(tp[a["topic"]])}</span><h3>{e(a[lang])}</h3>{orig}'
                f'<span class="art-meta"><time>{e(d)}</time><span>{e(t["art_src"])} ↗</span></span></a>')
    arts = "".join(art_card(a) for a in ARTICLES)
    chips = "".join(f"<span>{e(c)}</span>" for c in t["chips"])
    tabs = "".join(f'<button type="button" role="tab" data-tab="{k}" aria-selected="false">{e(l)}</button>' for k, l in BOOK_TABS[lang])
    books = "\n".join(book_card(b, t, lang) for b in BOOKS)
    li = 0 if lang == "ar" else 1
    tracks = ""
    for n, ((tn_ar, tn_en), items) in enumerate(TRACKS, 1):
        cards = ""
        for cid, tar, ten, war, wen, lar, len_ in items:
            title, who, lvl = (tar, war, lar) if lang == "ar" else (ten, wen, len_)
            cards += f"""<article class="course"><div class="meta"><span class="soon">{e(t['soon'])}</span><span>{e(lvl)}</span><span>{e(t['fmt'])}</span></div>
<h4>{e(title)}</h4><p>{e(who)}</p>
<button type="button" class="btn btn-line" data-gate data-type="course" data-item="{cid}" data-title="{e(t['course_prefix'] + title)}">{e(t['notify'])}</button></article>"""
        tracks += f'<div class="track"><h3><span>{n}</span>{e((tn_ar, tn_en)[li])}</h3><div class="cgrid">{cards}</div></div>'
    ct_links = [f"mailto:{EMAIL}", f"https://wa.me/{WHATSAPP}", LINKEDIN, YOUTUBE]
    ct = "".join(f'<li>{e(k)}: <a href="{h}"{"" if h.startswith("mailto") else " target=\"_blank\" rel=\"noopener\""} dir="ltr">{e(v)}</a></li>' if i < 2 else f'<li>{e(k)}: <a href="{h}" target="_blank" rel="noopener">{e(v)}</a></li>' for i, ((k, v), h) in enumerate(zip(t["ct"], ct_links)))
    person = f'{{"@context":"https://schema.org","@type":"Person","name":"{t["name"]}","alternateName":"{t["alt_name"]}","url":"{SITE}{path}","image":"{SITE}/assets/img/mohamed-elsadi.webp","jobTitle":"{t["badge"][0]}","worksFor":{{"@type":"Organization","name":"{t["badge"][1]}"}},"alumniOf":"American University in Cairo","sameAs":["{LINKEDIN}","{YOUTUBE}"]}}'
    return head(t, lang, path) + f"""<script type="application/ld+json">{person}</script>
<main>
<section class="band soft hero" id="top"><div class="wrap">
<div class="hero-text">
<div class="tags"><span class="tag">{e(t['tag'])}</span><a class="tag tag-press" href="#articles">{e(t['tag2'])}</a></div>
<h1>{e(t['name'])}</h1>
<p>{t['hero']}</p>
<div class="cta"><a class="btn btn-primary" href="#books">{e(t['cta1'])}</a><a class="btn btn-ghost" href="#courses">{e(t['cta2'])}</a></div>
<div class="stats">{stats}</div>
</div>
<div class="portrait"><img src="/assets/img/mohamed-elsadi.webp" alt="{e(t['photo_alt'])}" width="714" height="900" fetchpriority="high">
<div class="badge"><strong>{e(t['badge'][0])}</strong><span>{e(t['badge'][1])}</span></div></div>
</div></section>

<section class="band" id="about"><div class="wrap two">
<div><h2>{e(t['about_h'])}</h2>{about}</div>
<div class="skills">{skills}</div>
</div></section>

<section class="band soft" id="tips"><div class="wrap">
<h2 class="sec-h">{e(t['tips_h'])}</h2><p class="lead">{e(t['tips_lead'])}</p>
<div class="tips">{tips}</div>
<div class="sign"><img src="/assets/img/signature.webp" alt="{e(t['sig_alt'])}" width="520" height="358" loading="lazy"><span>{e(t['name'])}</span></div>
</div></section>

<section class="band" id="articles"><div class="wrap">
<div class="art-head"><div><h2 class="sec-h">{e(t['art_h'])}</h2><p class="lead">{e(t['art_lead'])}{(' ' + e(t['art_note'])) if t['art_note'] else ''}</p></div>
<div class="art-count"><b data-count="{ALARAB_COUNT}">{ALARAB_COUNT}</b><span>{e(t['art_count'])}</span></div></div>
<div class="art-filters" role="group" aria-label="{e(t['art_h'])}">{art_filters}</div>
<div class="arts">{arts}</div>
<div class="art-more"><a class="btn btn-ghost" href="{ALARAB_WRITER}" target="_blank" rel="noopener">{e(t['art_all'])} {'←' if lang == 'ar' else '→'}</a></div>
</div></section>

<section class="band dark" id="experience"><div class="wrap">
<h2 class="sec-h">{e(t['exp_h'])}</h2>
<div class="jobs">{jobs}</div>
<div class="chips">{chips}</div>
</div></section>

<section class="band" id="books"><div class="wrap">
<div class="head-row"><div><h2 class="sec-h">{e(t['books_h'])}</h2><p class="lead">{e(t['books_lead'])}</p></div>
<div class="tabs" role="tablist">{tabs}</div></div>
<div class="grid">
{books}
</div>
</div></section>

<section class="band soft" id="courses"><div class="wrap">
<h2 class="sec-h">{e(t['courses_h'])}</h2>
<p class="lead">{e(t['courses_lead'])}</p>
{tracks}
</div></section>

<section class="band" id="contact"><div class="wrap boxes">
<div class="nl"><h2>{e(t['nl_h'])}</h2><p>{e(t['nl_p'])}</p>
<form id="nl-form"><label class="sr" for="nl-email">{e(t['g_email'])}</label><input id="nl-email" name="email" type="email" required placeholder="{e(t['nl_ph'])}" dir="ltr"><button class="btn btn-dark" type="submit">{e(t['nl_btn'])}</button></form>
<p class="msg" id="nl-msg" role="status"></p></div>
<div class="ct"><h2>{e(t['ct_h'])}</h2><p>{e(t['ct_p'])}</p><ul>{ct}</ul></div>
</div></section>
</main>

<div class="gate" id="gate" hidden><div class="gbox" role="dialog" aria-modal="true" aria-labelledby="gate-title">
<h3 id="gate-title"></h3>
<form><p>{e(t['gate_p'])}</p>
<label for="g-name">{e(t['g_name'])}</label><input id="g-name" name="name" type="text" required autocomplete="name">
<label for="g-email">{e(t['g_email'])}</label><input id="g-email" name="email" type="email" required autocomplete="email" dir="ltr">
<label class="consent"><input type="checkbox" required> <span>{t['g_consent']}</span></label>
<button class="btn btn-primary" type="submit">{e(t['g_submit'])}</button><p class="err" role="alert"></p></form>
<div class="result" role="status" hidden></div>
<button type="button" class="btn btn-ghost close">{e(t['g_close'])}</button>
</div></div>
""" + foot(t, lang)


PRIVACY = {
"ar": ("سياسة الخصوصية", [
    ("ما البيانات التي نجمعها؟", "عند تحميل كتاب أو التسجيل في دورة أو الاشتراك في النشرة، نجمع اسمك وبريدك الإلكتروني، واسم الكتاب أو الدورة التي طلبتها."),
    ("كيف نستخدمها؟", "نستخدم بريدك لإرسال ما طلبته، ولإبلاغك بالكتب والدورات الجديدة ومقالات النشرة. لا نبيع بياناتك ولا نشاركها مع أي طرف لأغراض تسويقية."),
    ("أين تُحفظ؟", "تُحفظ البيانات لدى خدمة البريد Sender.net التي نستخدمها لإدارة الاشتراكات وإرسال الرسائل."),
    ("إلغاء الاشتراك وحذف البيانات", f"كل رسالة تحتوي على رابط لإلغاء الاشتراك. ولحذف بياناتك نهائيًا راسلنا على {EMAIL}."),
    ("ملفات تعريف الارتباط", "لا يستخدم الموقع ملفات تتبع إعلانية. نحفظ اسمك وبريدك في متصفحك فقط حتى لا تكتبهما مرة أخرى عند التحميل التالي."),
]),
"en": ("Privacy policy", [
    ("What we collect", "When you download a book, join a course list or subscribe to the newsletter, we collect your name, your email address and the item you requested."),
    ("How we use it", "We use your email to send what you asked for and to tell you about new books, courses and newsletter articles. We never sell your data or share it for marketing."),
    ("Where it is stored", "Your data is stored with Sender.net, the email service we use to manage subscriptions and send emails."),
    ("Unsubscribing and deletion", f"Every email has an unsubscribe link. To delete your data completely, write to {EMAIL}."),
    ("Cookies", "The site uses no advertising trackers. Your name and email are saved only in your own browser so you don't have to type them again."),
]),
}


def privacy(lang):
    t = TX[lang]
    h, secs = PRIVACY[lang]
    path = "/privacy.html" if lang == "ar" else "/en/privacy.html"
    body = "".join(f"<h2>{e(a)}</h2><p>{e(b)}</p>" for a, b in secs)
    return head(t, lang, path, f"{h} | {t['name']}") + f'<main class="band"><div class="legal"><h1>{e(h)}</h1>{body}</div></main>\n' + foot(t, lang)


if __name__ == "__main__":
    (ROOT / "en").mkdir(parents=True, exist_ok=True)
    (ROOT / "index.html").write_text(home("ar"), encoding="utf-8")
    (ROOT / "en" / "index.html").write_text(home("en"), encoding="utf-8")
    (ROOT / "privacy.html").write_text(privacy("ar"), encoding="utf-8")
    (ROOT / "en" / "privacy.html").write_text(privacy("en"), encoding="utf-8")
    print("built")
