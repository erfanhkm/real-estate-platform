// blog-data.js — EH Realty blog post registry.
// HOW TO ADD A POST: add one entry here, add one content file per language
// (blog-<slug>.html + fa-/hi-/zh-/es- variants, built from
// blog-post-template.html), then regenerate blog-feed.xml and
// blog-sitemap.xml from this registry (see APPLY.md in the SEO-BLOG pack).
// Consumed by the blog index renderer and the feed/sitemap generators.
module.exports = [
  {
    slug: "bc-home-flipping-tax",
    datePublished: "2026-12-15",
    dateModified: "2026-12-15",
    category: { en: "Selling", fa: "فروش", hi: "बिक्री", zh: "出售", es: "Venta" },
    image: "photos/hero.webp",
    readingMinutes: 7,
    title: {
      en: "BC Home Flipping Tax in 2027: The 20% Rate, the 730-Day Clock and the $20,000 Deduction",
      fa: "مالیات فروش سریع ملک در بریتیش کلمبیا در ۲۰۲۷: نرخ ۲۰٪، ساعت ۷۳۰ روزه و کسر ۲۰٬۰۰۰ دلاری",
      hi: "2027 में BC होम फ़्लिपिंग टैक्स: 20% दर, 730-दिन की घड़ी और $20,000 की कटौती",
      zh: "2027年BC省房屋快炒税：20%税率、730天时钟与$20,000扣除",
      es: "Impuesto de BC a la reventa rápida de viviendas en 2027: la tasa del 20%, el reloj de 730 días y la deducción de $20,000"
    },
    desc: {
      en: "How does the BC home flipping tax work? Sell a BC home within 365 days and 20% of the profit is taxed; the rate then falls daily to zero at 730 days.",
      fa: "مالیات فروش سریع ملک در بریتیش کلمبیا چگونه کار می‌کند؟ فروش خانه در ۳۶۵ روز نخست یعنی ۲۰٪ سود مشمول مالیات است؛ سپس نرخ هر روز کم می‌شود تا در روز ۷۳۰ به صفر برسد.",
      hi: "BC होम फ़्लिपिंग टैक्स कैसे काम करता है? BC का घर 365 दिनों के भीतर बेचें तो लाभ का 20% कर लगता है; फिर दर हर दिन घटकर 730 दिनों पर शून्य हो जाती है।",
      zh: "BC省房屋快炒税如何运作？365天内出售BC省房屋，利润的20%将被征税；此后税率每日下降，到730天归零。",
      es: "¿Cómo funciona el impuesto de BC a la reventa rápida? Vende una vivienda en BC dentro de 365 días y el 20% de la ganancia paga impuestos; luego la tasa baja cada día hasta cero a los 730 días."
    },
    keyword: { en: "BC home flipping tax", fa: "مالیات فروش سریع ملک بریتیش کلمبیا", hi: "BC होम फ़्लिपिंग टैक्स", zh: "BC省房屋快炒税", es: "impuesto BC reventa rápida viviendas" },
    sources: ["Province of British Columbia — BC home flipping tax", "Canada Revenue Agency — Residential property flipping rule"]
  },
  {
    slug: "bc-first-time-buyer-property-transfer-tax",
    datePublished: "2026-12-07",
    dateModified: "2026-12-07",
    category: { en: "Buying Guides", fa: "راهنمای خرید", hi: "खरीद गाइड", zh: "购房指南", es: "Guías de compra" },
    image: "photos/hero.webp",
    readingMinutes: 7,
    title: {
      en: "BC Property Transfer Tax for First-Time Buyers in 2027: Rates, the $8,000 Exemption and the $860,000 Cliff",
      fa: "مالیات انتقال ملک در بریتیش کلمبیا برای خریداران خانه‌اولی در ۲۰۲۷: نرخ‌ها، معافیت ۸٬۰۰۰ دلاری و پرتگاه ۸۶۰٬۰۰۰ دلاری",
      hi: "2027 में BC में पहली बार घर खरीदने वालों के लिए संपत्ति हस्तांतरण कर: दरें, $8,000 की छूट और $860,000 की सीमा",
      zh: "2027年BC省首次购房者物业转让税：税率、8,000加元减免与860,000加元悬崖",
      es: "Impuesto de transferencia de propiedad en BC para compradores primerizos en 2027: tasas, la exención de $8,000 y el corte de $860,000"
    },
    desc: {
      en: "How much is BC property transfer tax for a first-time buyer? The exemption saves up to $8,000 on homes up to $835,000 — and disappears at $860,000.",
      fa: "مالیات انتقال ملک در بریتیش کلمبیا برای خریدار خانه‌اولی چقدر است؟ معافیت تا ۸٬۰۰۰ دلار برای خانه‌های تا ۸۳۵٬۰۰۰ دلار — و در ۸۶۰٬۰۰۰ دلار کاملاً از بین می‌رود.",
      hi: "BC में पहली बार घर खरीदने वाले को कितना संपत्ति हस्तांतरण कर देना होता है? $835,000 तक के घरों पर छूट से $8,000 तक की बचत — और $860,000 पर यह पूरी तरह समाप्त।",
      zh: "BC省首次购房者要交多少物业转让税？房价不超过835,000加元可省最高8,000加元——而到860,000加元减免完全消失。",
      es: "¿Cuánto impuesto de transferencia paga un comprador primerizo en BC? La exención ahorra hasta $8,000 en viviendas de hasta $835,000, y desaparece a los $860,000."
    },
    keyword: { en: "BC property transfer tax first-time buyer", fa: "مالیات انتقال ملک خریدار خانه‌اولی بریتیش کلمبیا", hi: "BC संपत्ति हस्तांतरण कर पहली बार खरीदने वाला", zh: "BC省首次购房者物业转让税", es: "impuesto de transferencia BC comprador primerizo" },
    sources: ["Province of British Columbia — Property transfer tax", "Province of British Columbia — First time home buyers' program", "Province of British Columbia — Newly built home exemption", "Canada Revenue Agency — Opening your FHSAs", "Canada Revenue Agency — The Home Buyers' Plan"]
  },
  {
    slug: "average-rent-vancouver",
    datePublished: "2026-12-02",
    dateModified: "2026-12-02",
    category: { en: "Renting in BC", fa: "اجاره در بریتیش کلمبیا", hi: "BC में किराया", zh: "在BC租房", es: "Alquilar en BC" },
    image: "photos/hero.webp",
    readingMinutes: 6,
    title: {
      en: "Average Rent in Vancouver in 2026: Prices, Vacancy and the Two-Rent Gap",
      fa: "میانگین اجاره در ونکوور در ۲۰۲۶: قیمت‌ها، نرخ خالی‌بودن و شکاف دو اجاره",
      hi: "2026 में वैंकूवर में औसत किराया: कीमतें, रिक्ति दर और दो-किरायों का अंतर",
      zh: "2026年温哥华平均租金：价格、空置率与两种租金的差距",
      es: "Alquiler promedio en Vancouver en 2026: precios, vacancia y la brecha de dos alquileres"
    },
    desc: {
      en: "What is the average rent in Vancouver? CMHC data puts the average two-bedroom at $2,364 with vacancy at 3.7% — the highest since 1988.",
      fa: "میانگین اجاره در ونکوور چقدر است؟ داده‌های CMHC میانگین دوخوابه را ۲٬۳۶۴ دلار و نرخ خالی‌بودن را ۳٫۷٪ نشان می‌دهد — بالاترین از ۱۹۸۸.",
      hi: "वैंकूवर में औसत किराया कितना है? CMHC डेटा के अनुसार औसत दो-बेडरूम $2,364 है और रिक्ति दर 3.7% — 1988 के बाद सबसे अधिक।",
      zh: "温哥华的平均租金是多少？CMHC数据显示两居室平均租金为2,364加元，空置率3.7%——为1988年以来最高。",
      es: "¿Cuál es el alquiler promedio en Vancouver? CMHC sitúa el promedio de dos dormitorios en $2,364 con una vacancia del 3.7%, la más alta desde 1988."
    },
    keyword: { en: "average rent in Vancouver", fa: "میانگین اجاره در ونکوور", hi: "वैंकूवर में औसत किराया", zh: "温哥华平均租金", es: "alquiler promedio en Vancouver" },
    sources: ["CMHC 2025 Rental Market Report", "CMHC Housing Market Information Portal (Oct 2025)", "CMHC 2026 Mid-Year Rental Market Update", "Province of British Columbia — Rent increases", "BC Gov News 2026HMA0085-000982"]
  }
];
if (typeof window !== "undefined") window.BLOG_POSTS = module.exports;
