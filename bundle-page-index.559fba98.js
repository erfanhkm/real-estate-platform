    function monthlyCost(l){
      // Self-contained on purpose: paymentFor() lives in the calculator module,
      // which is not present on every page this card/dialog code ships to.
      var principal = l.price * 0.8;
      var rate = parseFloat(window.__portalRate); if (!(rate > 0 && rate < 25)) rate = 4.79;
      var r = Math.pow(1 + rate / 200, 2 / 12) - 1, n = 25 * 12;
      var mort = principal * r / (1 - Math.pow(1 + r, -n));
      var strata = l.strata || 0;
      var tax = (l.tax || 0) / 12;
      var heat = { condo: 75, townhouse: 120, house: 240 }[l.type] || 100;
      return { mort: mort, strata: strata, tax: tax, heat: heat, total: mort + strata + tax + heat };
    }
    function descTeaser(s){ // FIX-C1 #9 (Campaign 1): card teasers end at a word boundary with an ellipsis \u2014 the raw CSS line-clamp cut them mid-word; the detail modal always shows the full text
      s = String(s || "");
      if (s.length <= 110) return s;
      var cut = s.slice(0, 110), sp = cut.lastIndexOf(" ");
      if (sp > 60) cut = cut.slice(0, sp);
      return cut + "\u2026";
    }
    function cardHTML(l, why){
      var t = T();
      var specs = "<span><b>"+esc(l.beds)+"</b> "+t.beds+"</span><span><b>"+esc(l.baths)+"</b> "+t.baths+"</span>" +
        (l.sqft ? "<span><b>"+Number(l.sqft).toLocaleString(numLoc())+"</b> "+t.sqft+"</span>" : "") +
        (l.strata ? "<span><b>"+fmt(l.strata)+"</b> "+t.strata_mo+"</span>" : "");
      var preHTML = "";
      if (l.pt === "presale"){
        var pbits = [];
        if (l.project) pbits.push(esc(l.project));
        if (l.developer) pbits.push(esc(l.developer));
        if (l.completion) pbits.push(esc(t.completion) + " " + esc(l.completion));
        if (l.depositPct) pbits.push(esc(t.deposit) + " " + esc(l.depositPct) + "%" + (l.depositStruct ? " (" + esc(l.depositStruct) + ")" : ""));
        preHTML = '<div style="margin-top:6px;font-size:13.5px;color:#96762f">' + pbits.join(" · ") + "</div>" +
          ((l.assignment && l.originalPrice && l.price < l.originalPrice) ? '<div style="font-size:13.5px;color:#0e7a4f;font-weight:600">💎 ' + fmt(l.originalPrice - l.price) + " " + esc(t.under_orig) + "</div>" : (l.assignment ? '<div class="mut" style="font-size:13px">' + esc(t.assignment_ok) + "</div>" : ""));
      }
      var whyHTML = why ? '<div class="why">'+why.map(function(w){return "<span>"+esc(w)+"</span>";}).join("")+"</div>" : "";
      var cmpBtn = "";
      if (typeof cmpSel !== "undefined" && typeof renderCompare === "function"){
        var cOn = cmpSel.indexOf(l.mls) !== -1;
        var cMax = !cOn && cmpSel.length >= 4;
        cmpBtn = '<button type="button" class="btn '+(cOn ? "btn-line" : "btn-spruce")+' cmp-card-toggle" data-mls="'+esc(l.mls)+'" aria-pressed="'+(cOn ? "true" : "false")+'" style="padding:8px 15px;font-size:14.5px"'+(cMax ? " disabled" : "")+">"+esc(cOn ? t.cmp_remove : t.cmp_add)+"</button>";
      }
      return '<article class="card"><div class="ph"><img src="'+esc(l.photo)+'" alt="'+esc(t["type_"+l.type] || l.type)+" — "+esc(l.street)+", "+esc(l.city)+'" loading="lazy" />' +
        '<span class="badge'+(statusKey(l)==="active"?"":" "+statusKey(l))+'">'+esc(statusLabel(l, t)) /* DELTA-2 M3+I2: statusLabel — Sample for active samples, Pending/Sold take precedence */+'</span>' + (l.sample ? '<span class="sample-badge" style="position:absolute;bottom:10px;inset-inline-start:10px;background:#C9A24B;color:#15130E;font-size:12.5px;font-weight:800;padding:4px 10px;border-radius:999px;letter-spacing:.02em;z-index:2">' + esc(t.sample_badge || "Sample") + '</span>' : '') + '<button type="button" class="save-btn" data-save="'+esc(l.mls)+'" aria-pressed="false" aria-label="Save this home">♡</button></div>' +
        '<div class="body"><div class="price">'+fmt(l.price)+'</div><div class="mo" style="color:#96762f;font-size:14px;margin-top:1px">≈ '+fmt(Math.round(monthlyCost(l).total))+' '+esc(t.est_mo)+'</div><div class="addr">'+esc(l.street)+'</div><div class="city">'+esc(t.cities[l.city] || l.city)+", BC · "+esc(l.postal)+"</div>" +
        '<div class="specs">'+specs+'</div>'+preHTML+'<p class="desc">'+esc(descTeaser(l.desc[lang]||l.desc.en))+"</p>"+whyHTML +
        '<div class="foot"><span class="mls">' + (({en:"Sample ID",fa:"شناسه‌ی نمونه",hi:"नमूना आईडी",zh:"示例编号",es:"ID de muestra"})[(document.documentElement.lang||"en").slice(0,2)]||"Sample ID") + ' '+esc(l.mls)+" · "+esc(domOf(l))+" "+t.dom+'</span><span style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-line" style="padding:8px 15px;font-size:14.5px" data-open-listing="'+esc(l.mls)+'">'+esc(t.view)+"</button>"+cmpBtn+"</span></div></div></article>";
    }
    /* ---------- newsletter signup ---------- */
    var NL_URL = "https://newsletter-signup.erfanbillion.workers.dev";
    function nlShowStatus(kind, text){
      var st = $("nlStatus");
      st.textContent = text;
      st.className = "nl-status show " + kind;
      st.scrollIntoView({behavior:"smooth", block:"nearest"});
    }
    function nlMarkInvalid(ids){
      ids.forEach(function(id){ var el = $(id); if (el) el.classList.add("invalid"); });
    }
    function nlResetTurnstile(){ tsResetIn("#nlForm"); }
    ["nlFirst","nlLast","nlEmail","nlLang"].forEach(function(id){
      $(id).addEventListener("input", function(){ this.classList.remove("invalid"); });
      $(id).addEventListener("change", function(){ this.classList.remove("invalid"); });
    });
    $("nlForm").addEventListener("submit", function(e){
      e.preventDefault();
      var t = T();
      var firstName = $("nlFirst").value.trim(), lastName = $("nlLast").value.trim(),
          email = $("nlEmail").value.trim(), language = $("nlLang").value;
      ["nlFirst","nlLast","nlEmail","nlLang"].forEach(function(id){ $(id).classList.remove("invalid"); });
      var bad = [];
      if (!firstName) bad.push("nlFirst");
      if (!lastName) bad.push("nlLast");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) bad.push("nlEmail");
      if (bad.length){ nlMarkInvalid(bad); nlShowStatus("err", t.nl_err_validation); return; }
      var token = "";
      var resp = document.querySelector('#nlForm input[name="cf-turnstile-response"]');
      if (resp) token = resp.value || "";
      if (!token && window.turnstile && turnstile.getResponse) { try { token = turnstile.getResponse() || ""; } catch(e){} }
      if (!token){ nlShowStatus("err", t.nl_err_captcha); return; }
      var btn = $("nlSubmit"), btnLabel = btn.textContent;
      btn.disabled = true; btn.textContent = t.nl_sending;
      fetch(NL_URL, {
        method: "POST",
        headers: {"Content-Type": "application/json", "Accept": "application/json"},
        body: JSON.stringify({firstName: firstName, lastName: lastName, email: email, language: language, turnstileToken: token})
      }).then(function(res){
        return res.json().catch(function(){ return null; });
      }).then(function(data){
        if (data && data.ok){
          nlShowStatus("ok", t.nl_success);
          /* mirror the subscriber into the admin portal list (fire-and-forget) */
          try {
            fetch("https://api.ehrealtybc.com/api/newsletter/subscribe", {
              method: "POST",
              headers: {"Content-Type": "application/json"},
              body: JSON.stringify({name: (firstName + " " + lastName).trim(), email: email, lang: language})
            }).catch(function(){});
          } catch(e){}
          $("nlForm").reset();
          $("nlLang").value = lang;
        } else if (data && data.error === "validation"){
          var map = {firstName:"nlFirst", lastName:"nlLast", email:"nlEmail", language:"nlLang"}, ids = [];
          if (data.fields && data.fields.length) data.fields.forEach(function(f){ if (map[f]) ids.push(map[f]); });
          if (!ids.length){
            if (!firstName) ids.push("nlFirst");
            if (!lastName) ids.push("nlLast");
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ids.push("nlEmail");
          }
          if (!ids.length) ids = ["nlFirst","nlLast","nlEmail"];
          nlMarkInvalid(ids);
          nlShowStatus("err", t.nl_err_validation);
        } else if (data && data.error === "captcha"){
          nlShowStatus("err", t.nl_err_captcha);
        } else if (data && data.error === "subscribe"){
          nlShowStatus("err", t.nl_err_subscribe);
        } else {
          nlShowStatus("err", t.nl_err_generic);
        }
      }).catch(function(){
        nlShowStatus("err", t.nl_err_generic);
      }).then(function(){
        btn.disabled = false; btn.textContent = btnLabel;
        nlResetTurnstile();
      });
    });
    /* ---------- shared numeric input helper (from the buy-vs-rent module) ---------- */
    function numVal(id, d){ var x = parseFloat($(id).value); return isNaN(x) ? d : x; }
    /* ---------- AI tools dropdown ---------- */
    var toolsBtn = $("toolsBtn"), toolsList = $("toolsList");
    function closeTools(){ toolsList.classList.remove("open"); toolsBtn.setAttribute("aria-expanded", "false"); }
    toolsBtn.addEventListener("click", function(e){ e.stopPropagation(); var open = toolsList.classList.toggle("open"); toolsBtn.setAttribute("aria-expanded", open ? "true" : "false"); });
    document.addEventListener("click", function(e){ if (!$("toolsMenu").contains(e.target)) closeTools(); });
    document.addEventListener("keydown", function(e){ if (e.key === "Escape" && toolsList.classList.contains("open")){ var inMenu = $("toolsMenu").contains(document.activeElement); closeTools(); if (inMenu) toolsBtn.focus(); } });
    toolsList.querySelectorAll("a").forEach(function(a){ a.addEventListener("click", closeTools); });
    /* ---------- Live AI chat strings (site answers first, web search beyond the site) ---------- */
    var I18N12P = {
    en:{ai_sub:"Site answers first — web search for current market questions",
      as_sub:"Ask about buying a home in BC — the steps, down payments, taxes, the stress test, strata and more. Answers come from this page's guide and calculators; for current market questions the site doesn't cover, the assistant searches the web and answers briefly, with sources.",
      as_welcome:"Hi! I can chat about buying a home in BC — the steps, minimum down payments, property transfer tax and annual property taxes, closing costs, the FHSA, the stress test, GDS/TDS ratios, CMHC insurance, offer subjects, strata fees, neighbourhoods and typical rents. For questions this site doesn't cover — like comparing the Ontario and BC markets or the latest monthly numbers — I search the web and answer briefly, with sources. Pick a suggestion below or type your own question.",
      ai_thinking:"Thinking…",ai_sources:"Sources",
      ai_greet:"Hello! Great to meet you. Ask me anything about buying a home in BC — the steps, down payments, taxes, strata — or about the housing market; if the answer isn't on this site, I'll look it up on the web and reply briefly, with sources.",
      ai_thanks:"You're welcome! If anything else comes up about buying a home in BC, just ask.",
      ai_err:"I couldn't reach the live web search just now, so for the moment I can only answer from this site's own content. Try again in a little while — or ask me about the buying steps, down payments, taxes, the stress test, strata fees, or the listings here."},
    fa:{ai_sub:"اول پاسخ از همین سایت — برای پرسش‌های روز بازار، جست‌وجو در وب",
      as_sub:"درباره‌ی خرید خانه در BC بپرسید — مراحل، پیش‌پرداخت، مالیات، تست استرس، شارژ ساختمان و بیشتر. پاسخ‌ها از راهنما و ماشین‌حساب‌های همین صفحه می‌آیند؛ برای پرسش‌های روز بازار که این سایت پوشش نمی‌دهد، دستیار در وب جست‌وجو می‌کند و کوتاه و با ذکر منبع پاسخ می‌دهد.",
      as_welcome:"سلام! می‌تونم درباره‌ی خرید خانه در BC گپ بزنم — مراحل خرید، حداقل پیش‌پرداخت، مالیات انتقال ملک و مالیات سالانه‌ی ملک، هزینه‌های پایانی، FHSA، تست استرس، نسبت‌های GDS/TDS، بیمه‌ی CMHC، شروط پیشنهاد، شارژ ساختمان، محله‌ها و اجاره‌های معمول. برای پرسش‌هایی که این سایت پوشش نمی‌ده — مثل مقایسه‌ی بازار انتاریو و BC یا تازه‌ترین آمار ماهانه — در وب جست‌وجو می‌کنم و کوتاه و با ذکر منبع جواب می‌دم. یکی از پیشنهادهای زیر رو انتخاب کن یا سؤال‌تو بنویس.",
      ai_thinking:"در حال فکر کردن…",ai_sources:"منابع",
      ai_greet:"سلام! خوش اومدی. هر سؤالی درباره‌ی خرید خانه در BC داری بپرس — مراحل، پیش‌پرداخت، مالیات، شارژ ساختمان — یا درباره‌ی بازار مسکن؛ اگه جوابش توی این سایت نباشه، توی وب جست‌وجوش می‌کنم و کوتاه و با ذکر منبع جواب می‌دم.",
      ai_thanks:"خواهش می‌کنم! اگه سؤال دیگه‌ای درباره‌ی خرید خانه در BC داشتی، در خدمتم.",
      ai_err:"الان نتونستم به جست‌وجوی زنده‌ی وب وصل بشم، پس فعلاً فقط می‌تونم از محتوای همین سایت جواب بدم. چند لحظه‌ی دیگه دوباره امتحان کن — یا درباره‌ی مراحل خرید، پیش‌پرداخت، مالیات، تست استرس، شارژ ساختمان یا فایل‌های همین‌جا بپرس."},
    hi:{ai_sub:"पहले इस साइट से उत्तर — ताज़ा बाज़ार सवालों के लिए वेब खोज",
      as_sub:"BC में घर खरीदने के बारे में पूछें — चरण, डाउन पेमेंट, कर, स्ट्रेस टेस्ट, स्ट्राटा और बहुत कुछ। उत्तर इस पेज की मार्गदर्शिका और कैलकुलेटरों से आते हैं; ताज़ा बाज़ार सवालों के लिए, जो यह साइट कवर नहीं करती, सहायक वेब पर खोजकर स्रोतों के साथ संक्षिप्त उत्तर देता है।",
      as_welcome:"नमस्ते! मैं BC में घर खरीदने पर बातचीत कर सकता हूँ — खरीद के चरण, न्यूनतम डाउन पेमेंट, संपत्ति हस्तांतरण कर और वार्षिक संपत्ति कर, समापन लागतें, FHSA, स्ट्रेस टेस्ट, GDS/TDS अनुपात, CMHC बीमा, ऑफ़र की शर्तें, स्ट्राटा शुल्क, इलाके और सामान्य किराए। जिन सवालों का जवाब इस साइट पर नहीं है — जैसे ओंटारियो और BC के बाज़ारों की तुलना या ताज़ा मासिक आंकड़े — उनके लिए मैं वेब पर खोजकर स्रोतों के साथ संक्षिप्त उत्तर देता हूँ। नीचे दिए सुझावों में से चुनें या अपना प्रश्न लिखें।",
      ai_thinking:"सोच रहा हूँ…",ai_sources:"स्रोत",
      ai_greet:"नमस्ते! आपसे मिलकर खुशी हुई। BC में घर खरीदने के बारे में कुछ भी पूछें — चरण, डाउन पेमेंट, कर, स्ट्राटा — या आवास बाज़ार के बारे में; अगर जवाब इस साइट पर न हो, तो मैं वेब पर खोजकर स्रोतों के साथ संक्षिप्त उत्तर दूँगा।",
      ai_thanks:"आपका स्वागत है! BC में घर खरीदने के बारे में कोई और सवाल हो तो बेझिझक पूछें।",
      ai_err:"मैं अभी लाइव वेब खोज तक नहीं पहुँच पाया, इसलिए फ़िलहाल केवल इस साइट की सामग्री से उत्तर दे सकता हूँ। थोड़ी देर बाद फिर कोशिश करें — या खरीद के चरणों, डाउन पेमेंट, करों, स्ट्रेस टेस्ट, स्ट्राटा शुल्क या यहाँ की लिस्टिंग के बारे में पूछें।"},
    zh:{ai_sub:"先查本站——最新市场问题联网搜索",
      as_sub:"咨询在 BC 买房的问题——步骤、首付、税费、压力测试、物业管理等。答案来自本页的指南和计算器；对于本站未覆盖的最新市场问题，助手会联网搜索并简要作答、附上来源。",
      as_welcome:"您好！我可以和您聊在 BC 买房——购房步骤、最低首付、房产转让税和年度地税、过户费用、FHSA、压力测试、GDS/TDS 比率、CMHC 保险、报价条件、物业管理费、社区和典型租金。对于本站没有覆盖的问题——比如比较安大略省与 BC 的市场，或最新月度数据——我会联网搜索并简明作答、附上来源。请选择下方的建议问题，或直接输入您的问题。",
      ai_thinking:"思考中…",ai_sources:"来源",
      ai_greet:"您好！很高兴见到您。关于在 BC 买房的任何问题都可以问我——步骤、首付、税费、物业管理费——或者市场行情；如果本站没有，我会联网搜索并简要回答、附上来源。",
      ai_thanks:"不客气！如果还有关于在 BC 买房的问题，随时问我。",
      ai_err:"我现在连不上实时网络搜索，所以暂时只能根据本站内容回答。请过一会儿再试——也可以问我购房步骤、首付、税费、压力测试、物业管理费，或这里的房源。"},
    es:{
     "ai_sub": "Busca en los anuncios, guías y herramientas de este sitio",
     "as_sub": "Pregunte sobre comprar una casa en BC — los pasos, las cuotas iniciales, los impuestos, la prueba de estrés, la strata y más. Las respuestas se buscan en la guía y las calculadoras de esta misma página.",
     "as_welcome": "¡Hola! Soy el asistente inmobiliario en esta página — busco en las propiedades, guías y herramientas de esta página y respondo preguntas comunes sobre comprar una casa en BC: los pasos de compra, las cuotas iniciales mínimas, el impuesto de transferencia de propiedad y los impuestos prediales anuales, los costos de cierre, la FHSA, la prueba de estrés, los ratios GDS/TDS, el seguro de CMHC, las condiciones de la oferta, las cuotas de mantenimiento, los vecindarios y las rentas típicas. Elija una sugerencia a continuación o escriba su propia pregunta.",
     "ai_thinking": "Pensando…",
     "ai_sources": "Fuentes",
     "ai_greet": "¡Hola! Encantado de saludarte. Pregúntame lo que quieras sobre comprar una casa en BC — los pasos, la cuota inicial, los impuestos, la strata — o sobre el mercado de vivienda; si la respuesta no está en este sitio, la buscaré en la web y te responderé brevemente, con fuentes.",
     "ai_thanks": "¡Con gusto! Si te surge cualquier otra pregunta sobre comprar una casa en BC, solo pregunta.",
     "ai_err": "No pude acceder a la búsqueda web en vivo en este momento, así que por ahora solo puedo responder con el contenido de este sitio. Inténtalo de nuevo en un rato — o pregúntame sobre los pasos de compra, la cuota inicial, los impuestos, la prueba de resistencia, las cuotas de mantenimiento o las propiedades de aquí."
    }
    };
    for (var L12 in I18N12P) { if (I18N[L12]) { for (var k12 in I18N12P[L12]) I18N[L12][k12] = I18N12P[L12][k12]; } }

    /* ---------- Smart in-chat invitations: after a market answer, the assistant
       points the visitor to this site's own monthly market report (all 5 languages) ---------- */
    var I18N13P = {
    en:{ai_nl_pitch:"By the way — we publish a free monthly housing market report for BC & Canada: price trends, sales activity, interest-rate moves, and what they mean for buyers and sellers — in your language. Want it in your inbox each month? Joining takes about 20 seconds: just fill in the short form.",
      ai_nl_btn:"Get the free monthly report",close:"Close",m_city:"Preferred city"},
    fa:{ai_nl_pitch:"راستی — ما هر ماه یک گزارش رایگان از بازار مسکن BC و کانادا منتشر می‌کنیم: روند قیمت‌ها، حجم معاملات، تغییرات نرخ بهره و اینکه همه‌ی این‌ها برای خریدار و فروشنده چه معنایی دارد — به زبان خودتان. دوست دارید هر ماه در ایمیل‌تان باشد؟ عضویت فقط حدود ۲۰ ثانیه طول می‌کشد: کافی است فرم کوتاه اشتراک را پر کنید.",
      ai_nl_btn:"دریافت گزارش ماهانه‌ی رایگان",close:"بستن",m_city:"شهر ترجیحی"},
    hi:{ai_nl_pitch:"वैसे — हम हर महीने BC और कनाडा के लिए एक मुफ़्त आवास बाज़ार रिपोर्ट प्रकाशित करते हैं: कीमतों के रुझान, बिक्री गतिविधि, ब्याज दरों में बदलाव, और ख़रीदारों व विक्रेताओं के लिए इनका मतलब — आपकी भाषा में। क्या आप इसे हर महीने अपने इनबॉक्स में चाहते हैं? जुड़ने में बस 20 सेकंड लगते हैं: छोटा सा फ़ॉर्म भर दें।",
      ai_nl_btn:"मुफ़्त मासिक रिपोर्ट पाएं",close:"बंद करें",m_city:"पसंदीदा शहर"},
    zh:{ai_nl_pitch:"顺便提一下——我们每月发布一份免费的 BC 与加拿大住房市场报告：价格走势、成交动态、利率变化，以及这些对买卖双方意味着什么——并以您的语言发送。想每月在邮箱中收到吗？加入只需约 20 秒：填写简短的订阅表单即可。",
      ai_nl_btn:"获取免费月度报告",close:"关闭",m_city:"首选城市"},
    es:{
     "ai_nl_pitch": "Por cierto — publicamos un informe mensual gratuito del mercado de vivienda para BC y Canadá: tendencias de precios, actividad de ventas, movimientos de las tasas de interés y lo que significan para compradores y vendedores — en tu idioma. ¿Lo quieres en tu buzón cada mes? Unirte toma unos 20 segundos: solo completa el formulario corto.",
     "ai_nl_btn": "Obtener el informe mensual gratuito",
     "close": "Cerrar",
     "m_city": "Ciudad preferida"
    }
    };
    for (var L13 in I18N13P) { if (I18N[L13]) { for (var k13 in I18N13P[L13]) I18N[L13][k13] = I18N13P[L13][k13]; } }

    /* ---------- home buying assistant: site brain first, live AI + web search second ---------- */
    var AS_FALLBACK = {
      en:"I don't have a specific answer for that yet. I can help with the steps to buy a home in BC, minimum down payments, property transfer tax and the first-time buyer exemption, annual property taxes, closing costs, the FHSA, the stress test, GDS/TDS ratios, CMHC insurance, offer subjects, strata fees, the site's neighbourhood guides, and typical rents. You can also read the <a href='#guide'>first-time buyer guide</a> or try the <a href='#calculator'>mortgage calculator</a> and <a href='#afford'>affordability estimator</a>.",
      fa:"برای این پرسش هنوز پاسخ مشخصی ندارم. می‌توانم درباره‌ی مراحل خرید خانه در BC، حداقل پیش‌پرداخت، مالیات انتقال ملک و معافیت خریدار اولی، مالیات سالانه‌ی ملک، هزینه‌های پایانی، FHSA، تست استرس، نسبت‌های GDS/TDS، بیمه‌ی CMHC، شروط پیشنهاد، شارژ ساختمان، راهنماهای محله‌ی سایت و اجاره‌های معمول کمک کنم. همچنین می‌توانید <a href='#guide'>راهنمای خریدار اولی</a> را بخوانید یا <a href='#calculator'>ماشین‌حساب وام</a> و <a href='#afford'>برآوردگر توان خرید</a> را امتحان کنید.",
      hi:"इस प्रश्न का मेरे पास अभी कोई विशिष्ट उत्तर नहीं है। मैं BC में घर खरीदने के चरणों, न्यूनतम डाउन पेमेंट, संपत्ति हस्तांतरण कर और पहली बार खरीदार छूट, वार्षिक संपत्ति कर, समापन लागतों, FHSA, स्ट्रेस टेस्ट, GDS/TDS अनुपात, CMHC बीमा, ऑफ़र की शर्तों, स्ट्राटा शुल्क, साइट की इलाका मार्गदर्शिकाओं और सामान्य किराए में मदद कर सकता हूँ। आप <a href='#guide'>पहली बार खरीदार मार्गदर्शिका</a> भी पढ़ सकते हैं या <a href='#calculator'>मॉर्गेज कैलकुलेटर</a> और <a href='#afford'>खरीद क्षमता अनुमानक</a> आज़मा सकते हैं।",
      zh:"我暂时还没有这个问题的具体答案。我可以帮您了解在 BC 买房的步骤、最低首付、房产转让税与首次购房者减免、年度地税、过户费用、FHSA、压力测试、GDS/TDS 比率、CMHC 保险、报价条件、物业管理费、本站的社区指南和典型租金。您也可以阅读<a href='#guide'>首次购房指南</a>,或试试<a href='#calculator'>房贷计算器</a>和<a href='#afford'>负担能力估算器</a>。",
      es: "Todavía no tengo una respuesta específica para eso. Puedo ayudarte con estos temas: los pasos para comprar una vivienda en BC, la cuota inicial mínima, el impuesto de transferencia de propiedad y la exención para compradores primerizos, los impuestos anuales a la propiedad, los costos de cierre, la FHSA, la prueba de estrés, las proporciones GDS/TDS, el seguro de la CMHC, los subjects de una oferta, las cuotas de strata, las guías de barrios de este sitio y las rentas habituales. También puedes leer la <a href='#guide'>guía para compradores primerizos</a> o probar la <a href='#calculator'>calculadora de hipoteca</a> y el <a href='#afford'>estimador de capacidad de compra</a>."
    };
    var KB = [
      { id:"fthb", rev:"2026-11-16",
        kw:{en:["first-time buyer exemption","first time buyer exemption","ptt exemption","tax exemption","exemption","rebate"],
            fa:["معافیت خریدار اولی","معافیت مالیاتی","معافیت"],
            hi:["पहली बार खरीदार छूट","कर छूट","छूट"],
            zh:["首次购房者减免","首次购房减免","免转让税","减免","免税"]},
        ans:{en:"Qualifying first-time buyers in BC pay no property transfer tax on the first $500,000 of the price — a saving of up to $8,000 — on homes up to $835,000, with a partial exemption up to $860,000 (thresholds as of October 2026). You must be a Canadian citizen or permanent resident, a BC resident, and have never owned a principal residence anywhere in the world. The province sets the rules and they change over time — verify the current thresholds at gov.bc.ca. <a href='#guide'>See the exemption note in the guide</a>",
             fa:"خریداران اولی واجد شرایط در BC برای خانه‌های تا ۸۳۵ هزار دلار، روی ۵۰۰ هزار دلار اول قیمت هیچ مالیات انتقال ملکی نمی‌پردازند — تا ۸٬۰۰۰ دلار صرفه‌جویی — و تا ۸۶۰ هزار دلار معافیت نسبی می‌گیرند (سقف‌ها طبق اکتبر ۲۰۲۶). باید شهروند یا مقیم دائم کانادا و ساکن BC باشید و هرگز در هیچ‌کجای دنیا مالک محل سکونت اصلی نبوده باشید. قواعد را استان تعیین می‌کند و در طول زمان تغییر می‌کنند — آستانه‌های جاری را در gov.bc.ca بررسی کنید. <a href='#guide'>یادداشت معافیت در راهنما را ببینید</a>",
             hi:"BC में पात्र पहली बार खरीदार $835,000 तक के घरों पर कीमत के पहले $500,000 पर कोई संपत्ति हस्तांतरण कर नहीं देते — $8,000 तक की बचत — और $860,000 तक आंशिक छूट मिलती है (सीमाएँ अक्टूबर 2026 के अनुसार)। आपको कनाडा का नागरिक या स्थायी निवासी, BC निवासी होना चाहिए और दुनिया में कहीं भी कभी मुख्य निवास का मालिक नहीं होना चाहिए। नियम प्रांत तय करता है और वे समय के साथ बदलते हैं — gov.bc.ca पर वर्तमान सीमाएँ जाँचें। <a href='#guide'>मार्गदर्शिका में छूट नोट देखें</a>",
             zh:"符合条件的 BC 首次购房者购买 $835,000 以内的房屋,首 $500,000 部分免缴房产转让税——最高可省 $8,000;$860,000 以内可获部分减免(门槛截至 2026 年 10 月)。您必须是加拿大公民或永久居民、BC 居民,且从未在世界任何地方拥有过主要居所。规则由省政府制定且会随时间变化——请到 gov.bc.ca 核实当前门槛。<a href='#guide'>查看指南中的减免说明</a>"}},
      { id:"subjects", rev:"2026-11-16",
        kw:{en:["subject","subjects","offer conditions","conditional offer"],
            fa:["شروط","شرط","سابجکت","subjects"],
            hi:["शर्तें","शर्त","subjects","सब्जेक्ट"],
            zh:["附带条件","报价条件","subjects","条件"]},
        ans:{en:"“Subjects” are conditions written into a BC offer that must be satisfied by a set deadline before the deal becomes firm. The usual ones are subject to financing (your lender fully approves the mortgage), subject to inspection (a home inspection you are satisfied with), and, for strata properties, subject to reviewing the strata documents — minutes, financials, the depreciation report, and any special levies. If a subject can't be met, you can normally walk away and recover your deposit.",
             fa:"«شروط» (subjects) شرط‌هایی هستند که در پیشنهاد خرید در BC نوشته می‌شوند و باید تا مهلت مشخصی برآورده شوند تا معامله قطعی شود. رایج‌ترین‌ها: شرط تأمین مالی (تأیید کامل وام توسط وام‌دهنده)، شرط بازرسی (بازرسی خانه با نتیجه‌ی رضایت‌بخش) و برای ملک‌های دارای مدیریت ساختمان، شرط بررسی اسناد ساختمان — صورت‌جلسه‌ها، صورت‌های مالی، گزارش استهلاک و هزینه‌های ویژه (levy). اگر شرطی برآورده نشود، معمولاً می‌توانید از معامله کنار بکشید و ودیعه‌تان را پس بگیرید.",
             hi:"“Subjects” वे शर्तें हैं जो BC के ऑफ़र में लिखी जाती हैं और एक तय समय-सीमा तक पूरी होनी चाहिए, तभी सौदा पक्का होता है। आम शर्तें हैं: वित्तपोषण की शर्त (ऋणदाता मॉर्गेज को पूरी तरह मंज़ूरी दे), निरीक्षण की शर्त (ऐसा गृह निरीक्षण जिससे आप संतुष्ट हों), और स्ट्राटा प्रॉपर्टी के लिए स्ट्राटा दस्तावेज़ों की समीक्षा की शर्त — कार्यवृत्त, वित्तीय विवरण, मूल्यह्रास रिपोर्ट और कोई विशेष शुल्क। यदि कोई शर्त पूरी न हो, तो आप सामान्यतः सौदे से हट सकते हैं और जमा वापस पा सकते हैं।",
             zh:"“Subjects”(附带条件)是写在 BC 购房报价中的条件,必须在约定期限前满足,交易才能成为定局。常见的有:贷款条件(贷款机构完全批准房贷)、验房条件(验房结果令您满意),以及对于物业管理类房产,审阅物业文件——会议记录、财务报表、折旧报告和任何特别征费。如果某项条件无法满足,您通常可以退出交易并取回定金。"}},
      { id:"completion", rev:"2026-11-16",
        kw:{en:["completion day","possession day","completion","possession","closing day","get the keys"],
            fa:["روز تکمیل","روز تحویل","تکمیل معامله","تحویل خانه","کلیدها"],
            hi:["समापन दिवस","कब्ज़े का दिन","समापन","कब्ज़ा","चाबियाँ"],
            zh:["成交日","交房日","交房","拿钥匙"]},
        ans:{en:"Completion day and possession day are two different dates in a BC purchase. On completion day, your lawyer or notary registers the transfer and the seller is paid — you legally own the home. Possession day is usually one or two days later: that's when you get the keys and can move in, so plan movers and services around the possession date, not completion.",
             fa:"روز تکمیل (completion) و روز تحویل (possession) در خرید خانه در BC دو تاریخ متفاوت‌اند. در روز تکمیل، وکیل یا دفتر اسناد رسمی شما انتقال را ثبت می‌کند و پول به فروشنده پرداخت می‌شود — از نظر قانونی مالک خانه می‌شوید. روز تحویل معمولاً یک یا دو روز بعد است؛ آن روز کلیدها را می‌گیرید و می‌توانید اسباب‌کشی کنید، پس برنامه‌ی اسباب‌کشی و خدمات را بر اساس روز تحویل بچینید، نه روز تکمیل.",
             hi:"BC की खरीद में समापन दिवस (completion day) और कब्ज़े का दिन (possession day) दो अलग तिथियाँ हैं। समापन दिवस पर आपका वकील या नोटरी हस्तांतरण पंजीकृत करता है और विक्रेता को भुगतान होता है — कानूनी रूप से घर आपका हो जाता है। कब्ज़े का दिन आमतौर पर एक-दो दिन बाद होता है: तब आपको चाबियाँ मिलती हैं और आप शिफ़्ट कर सकते हैं, इसलिए मूवर्स और सेवाओं की योजना कब्ज़े की तिथि के अनुसार बनाएँ, समापन की नहीं।",
             zh:"在 BC 购房中,成交日(completion day)和交房日(possession day)是两个不同的日期。成交日当天,您的律师或公证人登记过户并向卖方付款——您在法律上成为房主。交房日通常在一两天后:那天您拿到钥匙并可以搬入,因此搬家和开通服务应按交房日安排,而不是成交日。"}},
      { id:"stress", rev:"2026-11-16",
        kw:{en:["stress test","qualifying rate","qualify"],
            fa:["تست استرس","استرس تست","نرخ احتسابی"],
            hi:["स्ट्रेस टेस्ट","योग्यता दर"],
            zh:["压力测试","审核利率","资格审核"]},
        ans:{en:"The mortgage stress test means you must qualify at a higher rate than you'll actually pay: your contract rate + 2%, or the federal benchmark rate, whichever is higher. Your lender checks that you could still afford the payments at that qualifying rate, which protects you if rates rise by renewal time. <a href='#calculator'>See the qualifying payment in the calculator</a>",
             fa:"تست استرس وام یعنی باید با نرخی بالاتر از نرخ واقعی‌تان واجد شرایط شوید: نرخ قرارداد + ۲٪، یا نرخ معیار فدرال — هرکدام بیشتر باشد. وام‌دهنده بررسی می‌کند که با آن نرخ احتسابی هم از پس اقساط برمی‌آیید؛ این کار اگر تا زمان تمدید وام نرخ‌ها بالا برود، از شما محافظت می‌کند. <a href='#calculator'>قسط احتسابی را در ماشین‌حساب ببینید</a>",
             hi:"मॉर्गेज स्ट्रेस टेस्ट का मतलब है कि आपको उस दर से ऊँची दर पर योग्य होना होगा जो आप वास्तव में चुकाएँगे: आपकी अनुबंध दर + 2%, या संघीय बेंचमार्क दर — जो भी अधिक हो। ऋणदाता जाँचता है कि उस योग्यता दर पर भी आप किस्तें चुका सकते हैं, ताकि नवीनीकरण तक दरें बढ़ने पर आप सुरक्षित रहें। <a href='#calculator'>कैलकुलेटर में योग्यता किस्त देखें</a>",
             zh:"房贷压力测试意味着您必须按高于实际利率的水平通过审核:合同利率 + 2%,或联邦基准利率,以较高者为准。贷款机构会核查您在该审核利率下仍能负担月供,这样即使续约时利率上升,您也有缓冲。<a href='#calculator'>在计算器中查看审核月供</a>"}},
      { id:"cmhc", rev:"2026-11-16",
        kw:{en:["cmhc","mortgage insurance","default insurance","insurance premium"],
            fa:["cmhc","بیمه وام","بیمه نکول","بیمه cmhc"],
            hi:["cmhc","मॉर्गेज बीमा","बीमा प्रीमियम"],
            zh:["cmhc","房贷保险","违约保险","保险费"]},
        ans:{en:"When your down payment is under 20%, mortgage default insurance (usually through CMHC) is mandatory. The premium depends on your down payment — roughly 4.00% of the mortgage with 5–10% down, 3.10% with 10–15% down, and 2.80% with 15–20% down — and it's added to your mortgage balance instead of being paid in cash. Homes priced at $1.5M or more can't get insured mortgages. <a href='#calculator'>The calculator estimates the premium for you</a>",
             fa:"وقتی پیش‌پرداخت کمتر از ۲۰٪ باشد، بیمه‌ی نکول وام (معمولاً از طریق CMHC) الزامی است. حق بیمه به میزان پیش‌پرداخت بستگی دارد — تقریباً ۴٫۰۰٪ وام با پیش‌پرداخت ۵ تا ۱۰٪، ۳٫۱۰٪ با ۱۰ تا ۱۵٪، و ۲٫۸۰٪ با ۱۵ تا ۲۰٪ — و به‌جای پرداخت نقدی، به مانده‌ی وام اضافه می‌شود. خانه‌های ۱٫۵ میلیون دلار و بیشتر نمی‌توانند وام بیمه‌شده بگیرند. <a href='#calculator'>ماشین‌حساب حق بیمه را برایتان برآورد می‌کند</a>",
             hi:"जब डाउन पेमेंट 20% से कम हो, तो मॉर्गेज चूक बीमा (आमतौर पर CMHC के माध्यम से) अनिवार्य है। प्रीमियम आपके डाउन पेमेंट पर निर्भर करता है — 5–10% डाउन पर मॉर्गेज का लगभग 4.00%, 10–15% डाउन पर 3.10%, और 15–20% डाउन पर 2.80% — और यह नकद चुकाने के बजाय आपके मॉर्गेज बकाये में जुड़ जाता है। $1.5M या अधिक के घरों को बीमित मॉर्गेज नहीं मिल सकता। <a href='#calculator'>कैलकुलेटर आपके लिए प्रीमियम का अनुमान लगाता है</a>",
             zh:"当首付低于 20% 时,必须购买房贷违约保险(通常通过 CMHC)。保费取决于首付比例——首付 5–10% 时约为贷款额的 4.00%,首付 10–15% 时为 3.10%,首付 15–20% 时为 2.80%——保费会计入贷款余额,无需现金支付。房价 $150 万或以上的房屋无法获得保险型房贷。<a href='#calculator'>计算器会为您估算保费</a>"}},
      { id:"gds", rev:"2026-11-16",
        kw:{en:["gds","tds","debt service","how much can i afford","ratios"],
            fa:["gds","tds","نسبت بدهی","نسبت‌های بدهی","توان خرید"],
            hi:["gds","tds","ऋण सेवा","अनुपात","खरीद क्षमता"],
            zh:["gds","tds","债务比率","负担能力","能买多贵"]},
        ans:{en:"Canadian lenders use two ratios to set your budget. GDS (Gross Debt Service) keeps total housing costs — mortgage payment, property tax, heating, and 50% of strata fees — at or under 39% of your gross income. TDS (Total Debt Service) keeps all of your debts, including car payments and credit cards, at or under 44%. Whichever ratio gives the lower number sets your maximum home price. <a href='#afford'>Try the affordability estimator</a>",
             fa:"وام‌دهنده‌های کانادایی برای تعیین بودجه‌ی شما از دو نسبت استفاده می‌کنند: GDS ‏(خدمات بدهی ناخالص) مجموع هزینه‌های مسکن — قسط وام، مالیات ملک، گرمایش و ۵۰٪ شارژ ساختمان — را حداکثر ۳۹٪ درآمد ناخالص نگه می‌دارد؛ و TDS ‏(مجموع خدمات بدهی) همه‌ی بدهی‌ها، از جمله اقساط خودرو و کارت اعتباری، را حداکثر ۴۴٪ نگه می‌دارد. هر نسبتی عدد کمتری بدهد، سقف قیمت خانه‌ی شما را تعیین می‌کند. <a href='#afford'>برآوردگر توان خرید را امتحان کنید</a>",
             hi:"कनाडाई ऋणदाता आपका बजट तय करने के लिए दो अनुपात इस्तेमाल करते हैं। GDS (Gross Debt Service) कुल आवास लागत — मॉर्गेज किस्त, संपत्ति कर, हीटिंग और स्ट्राटा शुल्क का 50% — को आपकी सकल आय के 39% तक रखता है। TDS (Total Debt Service) आपके सभी ऋणों, जिनमें कार किस्तें और क्रेडिट कार्ड शामिल हैं, को 44% तक रखता है। जो अनुपात कम आंकड़ा दे, वही आपके घर की अधिकतम कीमत तय करता है। <a href='#afford'>खरीद क्षमता अनुमानक आज़माएँ</a>",
             zh:"加拿大贷款机构用两个比率来确定您的预算:GDS(总债务偿还比率)将住房总成本——月供、地税、取暖费和 50% 的管理费——控制在总收入的 39% 以内;TDS(总债务比率)将您的全部债务(包括车贷和信用卡)控制在 44% 以内。两者中较低的数字决定您能买的最高房价。<a href='#afford'>试试负担能力估算器</a>"}},
      { id:"down", rev:"2026-11-16",
        kw:{en:["down payment","minimum down","how much down","downpayment"],
            fa:["پیش‌پرداخت","حداقل پیش‌پرداخت"],
            hi:["डाउन पेमेंट","न्यूनतम डाउन"],
            zh:["首付","最低首付"]},
        ans:{en:"The minimum down payment depends on the price: 5% on homes under $500,000; for homes from $500,000 to $1,499,999, it's 5% of the first $500,000 plus 10% of the portion above that; and 20% on homes of $1,500,000 or more. With less than 20% down, CMHC mortgage insurance is required and the premium is added to your mortgage. <a href='#guide'>More in the buyer guide</a>",
             fa:"حداقل پیش‌پرداخت به قیمت بستگی دارد: برای خانه‌های زیر ۵۰۰ هزار دلار، ۵٪؛ برای ۵۰۰ هزار تا ۱٬۴۹۹٬۹۹۹ دلار، ۵٪ از ۵۰۰ هزار دلار اول به‌علاوه‌ی ۱۰٪ از بخش بالاتر؛ و برای ۱٫۵ میلیون دلار و بیشتر، ۲۰٪. با پیش‌پرداخت کمتر از ۲۰٪، بیمه‌ی CMHC الزامی است و حق بیمه به وام اضافه می‌شود. <a href='#guide'>جزئیات بیشتر در راهنما</a>",
             hi:"न्यूनतम डाउन पेमेंट कीमत पर निर्भर करता है: $500,000 से कम के घरों पर 5%; $500,000 से $1,499,999 तक — पहले $500,000 का 5% और उससे ऊपर के हिस्से का 10%; और $1,500,000 या अधिक पर 20%। 20% से कम डाउन पेमेंट पर CMHC मॉर्गेज बीमा अनिवार्य है और प्रीमियम आपके मॉर्गेज में जुड़ जाता है। <a href='#guide'>मार्गदर्शिका में और जानें</a>",
             zh:"最低首付取决于房价:$500,000 以下为 5%;$500,000 至 $1,499,999 的房屋,首 $500,000 按 5%、超出部分按 10% 计算;$1,500,000 及以上为 20%。首付低于 20% 时必须购买 CMHC 房贷保险,保费将计入贷款。<a href='#guide'>在指南中了解更多</a>"}},
      { id:"ptt", rev:"2026-11-16",
        kw:{en:["property transfer tax","transfer tax","ptt"],
            fa:["مالیات انتقال","مالیات نقل و انتقال"],
            hi:["हस्तांतरण कर","ट्रांसफर टैक्स"],
            zh:["转让税","过户税"]},
        ans:{en:"BC's property transfer tax (PTT) is charged at 1% on the first $200,000 of the price, 2% on the portion between $200,000 and $2,000,000, and 3% on the portion above $2,000,000 — an additional 2% can apply to the residential portion above $3,000,000. It's paid on completion day, on top of your down payment. <a href='#guide'>See the tax section of the guide</a>",
             fa:"مالیات انتقال ملک BC ‏(PTT) این‌طور حساب می‌شود: ۱٪ روی ۲۰۰ هزار دلار اول قیمت، ۲٪ روی بخش بین ۲۰۰ هزار تا ۲ میلیون دلار، و ۳٪ روی بخش بالاتر از ۲ میلیون دلار — و ممکن است ۲٪ اضافی روی بخش مسکونی بالای ۳ میلیون دلار اعمال شود. این مالیات در روز تکمیل، علاوه بر پیش‌پرداخت، پرداخت می‌شود. <a href='#guide'>بخش مالیات راهنما را ببینید</a>",
             hi:"BC का संपत्ति हस्तांतरण कर (PTT) इस प्रकार लगता है: कीमत के पहले $200,000 पर 1%, $200,000 से $2,000,000 के हिस्से पर 2%, और $2,000,000 से ऊपर के हिस्से पर 3% — $3,000,000 से ऊपर के आवासीय हिस्से पर अतिरिक्त 2% लग सकता है। यह समापन दिवस पर, डाउन पेमेंट के अतिरिक्त चुकाया जाता है। <a href='#guide'>मार्गदर्शिका का कर अनुभाग देखें</a>",
             zh:"BC 房产转让税(PTT)的计算方式为:房价首 $200,000 部分按 1%,$200,000 至 $2,000,000 部分按 2%,$2,000,000 以上部分按 3% 征收——$3,000,000 以上的住宅部分可能另加 2%。该税在成交日缴纳,在首付之外另行支付。<a href='#guide'>查看指南中的税费部分</a>"}},
      { id:"closing", rev:"2026-11-16",
        kw:{en:["closing cost","closing fees","extra costs","costs of buying"],
            fa:["هزینه‌های پایانی","هزینه پایانی","هزینه بستن معامله"],
            hi:["समापन लागत","क्लोज़िंग कॉस्ट","अतिरिक्त लागत"],
            zh:["过户费用","过户成本","交易费用","额外费用"]},
        ans:{en:"A common rule of thumb is to budget about 1.5%–4% of the purchase price for closing costs, on top of your down payment. They include the property transfer tax, legal or notary fees, home inspection and appraisal, title insurance and registration fees, GST on newly built homes (resale homes are exempt), and adjustments such as prepaid property tax and strata fees. <a href='#guide'>Full closing-cost list</a>",
             fa:"یک قاعده‌ی سرانگشتی این است که برای هزینه‌های پایانی، علاوه بر پیش‌پرداخت، حدود ۱٫۵ تا ۴٪ قیمت خرید را کنار بگذارید. این هزینه‌ها شامل مالیات انتقال ملک، هزینه‌ی وکیل یا دفتر اسناد رسمی، بازرسی و ارزیابی خانه، بیمه‌ی مالکیت و هزینه‌های ثبت، مالیات GST برای خانه‌های نوساز (خانه‌های دست‌دوم معاف‌اند) و تعدیل‌هایی مثل مالیات ملک و شارژ پیش‌پرداخت‌شده است. <a href='#guide'>فهرست کامل هزینه‌های پایانی</a>",
             hi:"एक सामान्य नियम है कि डाउन पेमेंट के अलावा समापन लागतों के लिए खरीद कीमत का लगभग 1.5%–4% बजट रखें। इनमें संपत्ति हस्तांतरण कर, वकील या नोटरी शुल्क, गृह निरीक्षण और मूल्यांकन, टाइटल बीमा और पंजीकरण शुल्क, नए बने घरों पर GST (पुनर्विक्रय घर छूट प्राप्त हैं), और पूर्व-चुकता संपत्ति कर व स्ट्राटा शुल्क जैसे समायोजन शामिल हैं। <a href='#guide'>समापन लागतों की पूरी सूची</a>",
             zh:"一个常见的经验法则是:除首付外,过户费用约为房价的 1.5%–4%。这些费用包括房产转让税、律师或公证费、验房和评估费、产权保险和登记费、新建房屋的 GST(二手房免征),以及预付地税和管理费等调整项。<a href='#guide'>过户费用完整清单</a>"}},
      { id:"fhsa", rev:"2026-11-16",
        kw:{en:["fhsa","first home savings"],
            fa:["fhsa","حساب پس‌انداز خانه","پس‌انداز خانه اول"],
            hi:["fhsa","प्रथम गृह बचत"],
            zh:["fhsa","首次购房储蓄","首购房储蓄"]},
        ans:{en:"The FHSA (First Home Savings Account) helps first-time buyers save for a home: you gain $8,000 of contribution room per year up to a $40,000 lifetime limit, contributions are tax-deductible, and withdrawals for a qualifying first home are tax-free. The account must be closed within 15 years of opening (or by the end of the year you turn 71, or the end of the year after your first qualifying withdrawal — whichever comes first). Rules can change — verify them with the CRA at canada.ca. <a href='#fhsa'>Try the FHSA tracker on this page</a>",
             fa:"حساب FHSA ‏(پس‌انداز خانه‌ی اول) به خریداران اولی کمک می‌کند: هر سال ۸٬۰۰۰ دلار فضای مشارکت می‌گیرید تا سقف مادام‌العمر ۴۰٬۰۰۰ دلار؛ مشارکت‌ها از مالیات کسر می‌شوند و برداشت برای خرید خانه‌ی اول واجد شرایط بدون مالیات است. حساب باید حداکثر ۱۵ سال پس از بازشدن بسته شود (یا تا پایان سالی که ۷۱ ساله می‌شوید، یا پایان سالِ پس از اولین برداشت واجد شرایط — هرکدام زودتر باشد). قواعد ممکن است تغییر کنند — آن‌ها را از CRA در canada.ca بررسی کنید. <a href='#fhsa'>ردیاب FHSA در همین صفحه</a>",
             hi:"FHSA (First Home Savings Account) पहली बार खरीदारों की मदद करता है: हर वर्ष आपको $8,000 की योगदान सीमा मिलती है, जीवनकाल सीमा $40,000 तक; योगदान कर-कटौती योग्य हैं और पात्र पहले घर के लिए निकासी कर-मुक्त है। खाता खोलने के 15 वर्षों के भीतर बंद करना होगा (या जिस वर्ष आप 71 के होते हैं उसके अंत तक, या आपकी पहली पात्र निकासी के अगले वर्ष के अंत तक — जो भी पहले हो)। नियम बदल सकते हैं — CRA से canada.ca पर जाँचें। <a href='#fhsa'>इस पेज पर FHSA ट्रैकर आज़माएँ</a>",
             zh:"FHSA(首次购房储蓄账户)帮助首次购房者存钱:每年获得 $8,000 供款额度,终身上限 $40,000;供款可抵税,用于购买符合条件的首套住房时取款免税。账户必须在开设后 15 年内关闭(或在您年满 71 岁那年的年底前,或在您首次符合条件取款的次年年底前关闭——以较早者为准)。规则可能变更——请到加拿大税务局网站 canada.ca 核实。<a href='#fhsa'>试试本页的 FHSA 追踪器</a>"}},
      { id:"strata", rev:"2026-11-16",
        kw:{en:["strata"],
            fa:["شارژ ساختمان","شارژ","استراتا"],
            hi:["स्ट्राटा"],
            zh:["物业管理费","物业费","管理费","strata"]},
        ans:{en:"Strata fees are monthly charges that condo and townhouse owners pay to their strata corporation for shared costs — building insurance, common-area maintenance, amenities, and contributions to the contingency reserve fund for future major repairs. Fees vary widely by building and are reviewed in the strata documents before you remove subjects; lenders also count 50% of the fee in your GDS ratio. Older buildings or big upcoming repairs can mean special levies on top of the monthly fee.",
             fa:"شارژ ساختمان (strata fee) مبلغ ماهانه‌ای است که مالکان آپارتمان و تاون‌هاوس به شرکت مدیریت ساختمان می‌پردازند برای هزینه‌های مشترک — بیمه‌ی ساختمان، نگهداری فضاهای مشترک، امکانات، و واریز به صندوق ذخیره‌ی احتیاطی برای تعمیرات اساسی آینده. مبلغ شارژ از ساختمانی به ساختمان دیگر بسیار فرق می‌کند و پیش از برداشتن شروط، در اسناد ساختمان بررسی می‌شود؛ وام‌دهنده‌ها هم ۵۰٪ شارژ را در نسبت GDS حساب می‌کنند. ساختمان‌های قدیمی‌تر یا تعمیرات بزرگ پیش‌رو می‌تواند یعنی هزینه‌های ویژه (levy) علاوه بر شارژ ماهانه.",
             hi:"स्ट्राटा शुल्क वह मासिक राशि है जो कॉन्डो और टाउनहाउस मालिक अपनी स्ट्राटा कॉर्पोरेशन को साझा खर्चों के लिए देते हैं — भवन बीमा, साझा क्षेत्रों का रखरखाव, सुविधाएँ, और भविष्य की बड़ी मरम्मत के लिए आकस्मिक आरक्षित निधि में योगदान। शुल्क हर भवन में बहुत अलग होता है और शर्तें हटाने से पहले स्ट्राटा दस्तावेज़ों में इसकी समीक्षा होती है; ऋणदाता GDS अनुपात में शुल्क का 50% भी गिनते हैं। पुरानी इमारतों या आगामी बड़ी मरम्मत का मतलब मासिक शुल्क के ऊपर विशेष शुल्क (levy) भी हो सकता है।",
             zh:"物业管理费(strata fee)是公寓和联排别墅业主每月向物业公司缴纳的共享费用——包括建筑保险、公共区域维护、配套设施,以及为未来重大维修设立的应急储备金。费用因建筑而异,在移除条件前应通过物业文件仔细核查;贷款机构还会在 GDS 比率中计入 50% 的管理费。较旧的建筑或即将进行的大修可能意味着月费之外还有特别征费。"}},
      { id:"steps", rev:"2026-11-16",
        kw:{en:["steps to buy","buying steps","how to buy","buying process","where do i start"],
            fa:["مراحل خرید","مراحل","چطور بخرم","فرایند خرید","از کجا شروع"],
            hi:["खरीदने के चरण","चरण","कैसे खरीदें","खरीद प्रक्रिया","कहाँ से शुरू"],
            zh:["购房步骤","买房步骤","步骤","怎么买","购房流程"]},
        ans:{en:"Buying a home in BC follows eight steps: (1) get a mortgage pre-approval, (2) save your down payment and closing costs, (3) set your search criteria, (4) view homes and compare — reading strata documents for condos and townhouses, (5) write an offer with subject conditions, (6) remove subjects and pay the deposit, (7) complete the purchase with a lawyer or notary, and (8) possession day, when you get the keys. <a href='#guide'>See the full guide</a>",
             fa:"خرید خانه در BC هشت مرحله دارد: (۱) پیش‌تأیید وام، (۲) پس‌انداز پیش‌پرداخت و هزینه‌های پایانی، (۳) تعیین معیارهای جست‌وجو، (۴) بازدید و مقایسه‌ی خانه‌ها — و برای آپارتمان و تاون‌هاوس خواندن اسناد ساختمان، (۵) نوشتن پیشنهاد همراه با شروط، (۶) برداشتن شروط و پرداخت ودیعه، (۷) تکمیل خرید نزد وکیل یا دفتر اسناد رسمی، و (۸) روز تحویل که کلیدها را می‌گیرید. <a href='#guide'>راهنمای کامل را ببینید</a>",
             hi:"BC में घर खरीदने के आठ चरण हैं: (1) मॉर्गेज पूर्व-अनुमोदन, (2) डाउन पेमेंट और समापन लागत की बचत, (3) अपने खोज मानदंड तय करना, (4) घर देखना और तुलना करना — कॉन्डो और टाउनहाउस के लिए स्ट्राटा दस्तावेज़ पढ़ना, (5) शर्तों के साथ ऑफ़र लिखना, (6) शर्तें हटाना और जमा देना, (7) वकील या नोटरी के साथ खरीद पूरी करना, और (8) कब्ज़े का दिन, जब आपको चाबियाँ मिलती हैं। <a href='#guide'>पूरी मार्गदर्शिका देखें</a>",
             zh:"在 BC 买房共有八个步骤:(1)取得房贷预批,(2)存够首付和过户费用,(3)确定您的搜索标准,(4)看房并比较——公寓和联排别墅要阅读物业文件,(5)提交附带条件的报价,(6)移除条件并支付定金,(7)通过律师或公证人完成交易,(8)交房日拿到钥匙。<a href='#guide'>查看完整指南</a>"}},
      { id:"listings", rev:"2026-11-16",
        kw:{en:["listing","listings","mls","homes for sale","houses for sale","properties"],
            fa:["فایل","آگهی","لیستینگ","خانه برای فروش"],
            hi:["लिस्टिंग","प्रॉपर्टी","बिक्री के लिए घर","mls"],
            zh:["房源","在售","房产","mls"]},
        ans:{en:"The properties I can look up are the sample listings on this page — demonstration data, not live MLS® listings: {list} I can't search beyond this page's listings — but the Match Assistant above can filter the listings by budget, bedrooms, city and type. <a href='#listings'>Browse the listings</a>",
             fa:"تنها ملک‌هایی که می‌شناسم همان فایل‌های نمونه‌ی همین صفحه‌اند — داده‌ی نمایشی، نه فایل زنده‌ی MLS®: {list} نمی‌توانم ملکی فراتر از این صفحه را جست‌وجو کنم — اما دستیار تطبیق در بالا می‌تواند همین فایل‌ها را بر اساس بودجه، تعداد خواب، شهر و نوع ملک پالایه کند. <a href='#listings'>مشاهده‌ی فایل‌ها</a>",
             hi:"मैं केवल इस पेज की नमूना लिस्टिंग जानता हूँ, जो प्रदर्शन डेटा हैं, लाइव MLS® फ़ीड नहीं: {list} मैं इस पेज से बाहर की कोई प्रॉपर्टी नहीं खोज सकता — लेकिन ऊपर का मैच सहायक इन लिस्टिंग को बजट, बेडरूम, शहर और प्रकार से फ़िल्टर कर सकता है। <a href='#listings'>लिस्टिंग देखें</a>",
             zh:"我只了解本页的示例房源,它们是演示数据,并非真实的 MLS® 房源:{list}我无法查询本页之外的房产——不过上方的匹配助手可以按预算、卧室数、城市和类型筛选这些房源。<a href='#listings'>查看房源</a>"}},
      { id:"proptax", rev:"2026-11-16",
        kw:{en:["property tax","municipal tax","mill rate","annual tax","taxes on a home","home owner grant"],
            fa:["مالیات ملک","مالیات سالانه","مالیات شهرداری","مالیات خانه","مالیات املاک"],
            hi:["संपत्ति कर","नगरपालिका कर","वार्षिक कर","प्रॉपर्टी टैक्स"],
            zh:["地税","房产税","物业税","市政税","年度税"]},
        ans:{en:"Annual property tax is the yearly municipal tax on a home you own — different from the one-time property transfer tax you pay when you buy. It's calculated as your home's assessed value (set each year by BC Assessment) multiplied by your city's tax (mill) rate, and the BC Home Owner Grant can reduce it for your principal residence. There is no single Metro Vancouver rate — it differs by city, property class and assessed value — but as a rough orientation, many homes here pay a few thousand dollars a year; this site's own calculators use $4,200/year as a working example. Tax notices usually arrive in late spring and payment is due in early July. Verify your exact amount with your city and BC Assessment (bcassessment.ca). <a href='#buyvsrent'>See property tax inside the buy vs rent calculator</a>",
             fa:"مالیات سالانه‌ی ملک، مالیات شهرداری سالانه‌ای است که برای خانه‌ای که مالکش هستید می‌پردازید — با مالیات انتقال ملک که یک‌بار هنگام خرید پرداخت می‌شود فرق دارد. این مالیات از ضرب ارزش ارزیابی‌شده‌ی خانه‌تان (که هر سال BC Assessment تعیین می‌کند) در نرخ مالیاتی (mill rate) شهرتان به دست می‌آید و کمک‌هزینه‌ی مالک خانه‌ی BC ‏(Home Owner Grant) می‌تواند آن را برای محل سکونت اصلی‌تان کمتر کند. نرخ واحدی برای مترو ونکوور وجود ندارد — بر اساس شهر، نوع ملک و ارزش ارزیابی فرق می‌کند — اما برای یک تصور کلی، بسیاری از خانه‌ها اینجا چند هزار دلار در سال مالیات می‌دهند؛ ماشین‌حساب‌های همین سایت ۴٬۲۰۰ دلار در سال را به‌عنوان مثال کاری استفاده می‌کنند. برگه‌های مالیات معمولاً اواخر بهار می‌رسند و پرداخت اوایل ژوئیه سررسید است. مبلغ دقیق را از شهرداری شهرتان و BC Assessment ‏(bcassessment.ca) بررسی کنید. <a href='#buyvsrent'>مالیات ملک را در ماشین‌حساب خرید یا اجاره ببینید</a>",
             hi:"वार्षिक संपत्ति कर वह सालाना नगरपालिका कर है जो आपके अपने घर पर लगता है — यह खरीदते समय एक बार दिए जाने वाले संपत्ति हस्तांतरण कर से अलग है। इसकी गणना आपके घर के मूल्यांकित मूल्य (जो हर वर्ष BC Assessment तय करता है) को आपके शहर की कर (mill) दर से गुणा करके होती है, और BC Home Owner Grant आपके मुख्य निवास पर इसे घटा सकता है। मेट्रो वैंकूवर के लिए कोई एक दर नहीं है — यह शहर, प्रॉपर्टी वर्ग और मूल्यांकित मूल्य के अनुसार बदलती है — लेकिन मोटे अनुमान के तौर पर, यहाँ कई घर सालाना कुछ हज़ार डॉलर कर देते हैं; इस साइट के कैलकुलेटर कार्य-उदाहरण के रूप में $4,200/वर्ष इस्तेमाल करते हैं। कर नोटिस आमतौर पर वसंत के अंत में आते हैं और भुगतान जुलाई की शुरुआत में देय होता है। अपनी सटीक राशि अपने शहर और BC Assessment (bcassessment.ca) से जाँचें। <a href='#buyvsrent'>खरीद बनाम किराया कैलकुलेटर में संपत्ति कर देखें</a>",
             zh:"年度地税是您对所拥有的房屋每年缴纳的市政税——与购房时一次性缴纳的房产转让税不同。它的计算方式是：房屋的评估价值（由 BC Assessment 每年评定）乘以您所在城市的税率（mill rate）；BC 业主补助金（Home Owner Grant）可为您主要居所减免部分税额。温哥华都会区没有统一税率——因城市、物业类别和评估价值而异——但作为大致参考，这里的许多房屋每年缴纳几千加元；本站的计算器以每年 $4,200 作为示例数字。税单通常在春末寄达，须在 7 月初之前缴纳。请向您所在城市和 BC Assessment（bcassessment.ca）核实确切金额。<a href='#buyvsrent'>在买房 vs 租房计算器中查看地税</a>"}},
      { id:"rent", rev:"2026-11-16",
        kw:{en:["rental","renting","rents"," rent ","rent in ","rent for ","rent is ","lease","typical rent"],
            fa:["اجاره","اجاره‌بها","اجاره بها","کرایه"],
            hi:["किराया","किराए","रेंट"],
            zh:["租金","租房","房租","租房子"]},
        ans:{en:"Rents in Metro Vancouver vary a lot by city, size and building age. As a rough orientation from recent market reporting (2025–2026): a 1-bedroom apartment often rents for about $2,100–$2,800/month in Vancouver, $1,900–$2,400 in Burnaby, and $1,700–$2,200 in Surrey, Coquitlam and Port Coquitlam; a 2-bedroom typically runs about $700–$900/month more. These are general ranges for orientation only — not quotes for any specific home. For current figures, check live rental listings and CMHC's rental market data. This site's buy vs rent calculator uses $2,600/month as its example rent: <a href='#buyvsrent'>compare renting with buying</a>. BC also caps annual rent increases for existing tenancies — the limit is 2.3% for 2026 and 2.2% for 2027; verify the current limit at gov.bc.ca.",
             fa:"اجاره‌ها در مترو ونکوور بر اساس شهر، متراژ و سن ساختمان خیلی فرق می‌کنند. برای یک تصور کلی از گزارش‌های اخیر بازار (۲۰۲۵–۲۰۲۶): آپارتمان یک‌خوابه معمولاً حدود ۲٬۱۰۰ تا ۲٬۸۰۰ دلار در ماه در ونکوور، ۱٬۹۰۰ تا ۲٬۴۰۰ دلار در برنابی، و ۱٬۷۰۰ تا ۲٬۲۰۰ دلار در ساری، کوکیتلام و پورت کوکیتلام اجاره می‌رود؛ دوخوابه‌ها معمولاً حدود ۷۰۰ تا ۹۰۰ دلار در ماه بیشترند. این‌ها فقط بازه‌های کلی برای جهت‌یابی‌اند — قیمت هیچ خانه‌ی مشخصی نیستند. برای ارقام جاری، آگهی‌های زنده‌ی اجاره و داده‌های بازار اجاره‌ی CMHC را ببینید. ماشین‌حساب خرید یا اجاره‌ی این سایت ۲٬۶۰۰ دلار در ماه را به‌عنوان اجاره‌ی مثال استفاده می‌کند: <a href='#buyvsrent'>اجاره را با خرید مقایسه کنید</a>. در BC افزایش سالانه‌ی اجاره برای اجاره‌نشینان فعلی هم سقف دارد — سقف افزایش برای ۲۰۲۶ برابر ۲٫۳٪ و برای ۲۰۲۷ برابر ۲٫۲٪ است؛ سقف جاری را در gov.bc.ca بررسی کنید.",
             hi:"मेट्रो वैंकूवर में किराए शहर, आकार और इमारत की उम्र के अनुसार बहुत बदलते हैं। हालिया बाज़ार रिपोर्टिंग (2025–2026) के मोटे अनुमान के तौर पर: 1-बेडरूम अपार्टमेंट का किराया अक्सर वैंकूवर में लगभग $2,100–$2,800/माह, बर्नाबी में $1,900–$2,400, और सरी, कोक्विटलम व पोर्ट कोक्विटलम में $1,700–$2,200 रहता है; 2-बेडरूम आमतौर पर लगभग $700–$900/माह अधिक होता है। ये केवल दिशा-निर्देश के लिए सामान्य सीमाएँ हैं — किसी विशिष्ट घर के भाव नहीं। वर्तमान आंकड़ों के लिए लाइव रेंटल लिस्टिंग और CMHC के रेंटल बाज़ार डेटा देखें। इस साइट का खरीद बनाम किराया कैलकुलेटर $2,600/माह को उदाहरण किराए के रूप में इस्तेमाल करता है: <a href='#buyvsrent'>किराए की तुलना खरीद से करें</a>। BC मौजूदा किरायेदारियों पर वार्षिक किराया वृद्धि की सीमा भी तय करता है — 2026 की सीमा 2.3% और 2027 की 2.2% है; वर्तमान सीमा gov.bc.ca पर जाँचें।",
             zh:"温哥华都会区的租金因城市、面积和楼龄差异很大。根据近期市场报道（2025–2026）的大致参考：一卧公寓在温哥华的月租通常约为 $2,100–$2,800，在本拿比约为 $1,900–$2,400，在素里、高贵林和高贵林港约为 $1,700–$2,200；两卧通常每月多出约 $700–$900。这些只是供参考的一般范围，并非任何具体房屋的报价。最新数字请查看实时租房房源和 CMHC 的租赁市场数据。本站的买房 vs 租房计算器以每月 $2,600 作为示例租金：<a href='#buyvsrent'>比较租房与买房</a>。BC 还对现有租约的年涨幅设上限——2026 年上限为 2.3%,2027 年为 2.2%；请到 gov.bc.ca 核实当前上限。"}},
      { id:"areas", rev:"2026-11-16",
        kw:{en:["neighbourhood","neighborhood","neighbourhoods","neighborhoods","which area","where to live","best area","areas"],
            fa:["محله","محله‌ها","کدام شهر","کجا زندگی","منطقه","محله ها"],
            hi:["इलाका","इलाके","मोहल्ला","कहाँ रहें","क्षेत्र"],
            zh:["社区","街区","住在哪里","哪个区","哪些区域","小区"]},
        ans:{en:"This site's Knowledge Center has plain-language guides to six Metro Vancouver areas. Burnaby — Metrotown: high-rise, transit-first living around a major shopping centre and SkyTrain hub. Coquitlam — Coquitlam Centre: a family-paced centre with both SkyTrain and the West Coast Express, beside Lafarge Lake. Surrey — Surrey City Centre: a young, fast-growing downtown with two SkyTrain stations and a university campus. Vancouver — Downtown: the urban core. Richmond: a flat, transit-served city south of Vancouver. Port Coquitlam: a smaller-city feel with West Coast Express service. Each guide covers the area's character, getting around, home types and who it suits. <a href='#knowledge'>Read the neighbourhood guides</a>",
             fa:"مرکز دانش این سایت راهنمای ساده‌زبانی برای شش منطقه‌ی مترو ونکوور دارد. برنابی — متروتاون: زندگی بلندمرتبه و حمل‌ونقل‌محور دور یک مرکز خرید بزرگ و ایستگاه اسکای‌ترین. کوکیتلام — مرکز کوکیتلام: مرکزی خانوادگی با هر دو گزینه‌ی اسکای‌ترین و قطار West Coast Express، کنار دریاچه‌ی لافارژ. ساری — مرکز شهر ساری: مرکز شهری جوان و پررشد با دو ایستگاه اسکای‌ترین و یک پردیس دانشگاهی. ونکوور — مرکز شهر: هسته‌ی شهری. ریچموند: شهری مسطح و دارای حمل‌ونقل عمومی در جنوب ونکوور. پورت کوکیتلام: حس‌وحال شهری کوچک‌تر با قطار West Coast Express. هر راهنما شخصیت منطقه، رفت‌وآمد، نوع خانه‌ها و اینکه برای چه کسانی مناسب است را پوشش می‌دهد. <a href='#knowledge'>راهنماهای محله را بخوانید</a>",
             hi:"इस साइट के ज्ञान केंद्र में मेट्रो वैंकूवर के छह इलाकों की सरल-भाषा मार्गदर्शिकाएँ हैं। बर्नाबी — मेट्रोटाउन: एक बड़े शॉपिंग सेंटर और स्काईट्रेन हब के आसपास ऊँची इमारतों वाली, ट्रांज़िट-प्रथम जीवनशैली। कोक्विटलम — कोक्विटलम सेंटर: लाफ़ार्ज झील के पास, स्काईट्रेन और West Coast Express दोनों वाला परिवार-गति वाला केंद्र। सरी — सरी सिटी सेंटर: दो स्काईट्रेन स्टेशनों और विश्वविद्यालय परिसर वाला युवा, तेज़ी से बढ़ता डाउनटाउन। वैंकूवर — डाउनटाउन: शहरी केंद्र। रिचमंड: वैंकूवर के दक्षिण में समतल, ट्रांज़िट-सेवित शहर। पोर्ट कोक्विटलम: West Coast Express सेवा वाला छोटे-शहर जैसा माहौल। हर मार्गदर्शिका इलाके का स्वरूप, आवाजाही, घरों के प्रकार और यह किसके लिए उपयुक्त है, बताती है। <a href='#knowledge'>इलाका मार्गदर्शिकाएँ पढ़ें</a>",
             zh:"本站的知识中心有六个温哥华都会区社区的通俗指南。本拿比——Metrotown：围绕大型购物中心和天车枢纽的高层、公交优先生活。高贵林——Coquitlam Centre：节奏偏家庭的中心，同时有天车和 West Coast Express 通勤火车，毗邻 Lafarge 湖。素里——Surrey City Centre：年轻、快速成长的市中心，有两个天车站和一所大学校园。温哥华——市中心：城市核心区。列治文：位于温哥华以南、地势平坦、公交便利的城市。高贵林港：小城市氛围，有 West Coast Express 服务。每个指南都介绍该社区的特点、交通、房屋类型和适合人群。<a href='#knowledge'>阅读社区指南</a>"}},
      { id:"market", rev:"2026-11-16",
        kw:{en:["housing market","real estate market","home prices","house prices","market conditions","how is the market","property prices"],
            fa:["بازار مسکن","بازار املاک","قیمت خانه‌ها","قیمت مسکن","بازار ملک"],
            hi:["आवास बाज़ार","रियल एस्टेट बाज़ार","घरों की कीमतें","प्रॉपर्टी की कीमतें"],
            zh:["房地产市场","房价","楼市","房产价格"]},
        ans:{en:"Metro Vancouver is one of Canada's most expensive housing markets. As a very rough orientation (2026): condos commonly range from about $450,000 in outlying areas to $800,000 or more closer to downtown Vancouver; townhouses roughly $750,000–$1,300,000; and detached houses from about $1,200,000 in Surrey and Coquitlam to $2,000,000 or more in Vancouver. This page's listings reflect that spread. Prices move with interest rates, supply and the broader economy, and change month to month — treat these ranges as educational orientation only and check current statistics from BCREA or your local real estate board before relying on them. <a href='#listings'>Browse the listings</a>",
             fa:"مترو ونکوور یکی از گران‌ترین بازارهای مسکن کاناداست. برای یک تصور بسیار کلی (۲۰۲۶): آپارتمان‌ها معمولاً از حدود ۴۵۰ هزار دلار در مناطق بیرونی تا ۸۰۰ هزار دلار و بیشتر نزدیک مرکز شهر ونکوور هستند؛ تاون‌هاوس‌ها تقریباً ۷۵۰ هزار تا ۱٫۳ میلیون دلار؛ و خانه‌های مستقل از حدود ۱٫۲ میلیون دلار در ساری و کوکیتلام تا ۲ میلیون دلار و بیشتر در ونکوور. فایل‌های همین صفحه همین گستره را نشان می‌دهند. قیمت‌ها با نرخ بهره، عرضه و وضعیت کلی اقتصاد حرکت می‌کنند و ماه‌به‌ماه تغییر می‌کنند — این بازه‌ها را فقط جهت‌یابی آموزشی بدانید و پیش از اتکا، آمار جاری BCREA یا بورد املاک محلی‌تان را بررسی کنید. <a href='#listings'>مشاهده‌ی فایل‌ها</a>",
             hi:"मेट्रो वैंकूवर कनाडा के सबसे महंगे आवास बाज़ारों में से एक है। बहुत मोटे अनुमान के तौर पर (2026): कॉन्डो आमतौर पर बाहरी इलाकों में लगभग $450,000 से लेकर डाउनटाउन वैंकूवर के पास $800,000 या अधिक तक होते हैं; टाउनहाउस लगभग $750,000–$1,300,000; और अलग मकान सरी व कोक्विटलम में लगभग $1,200,000 से लेकर वैंकूवर में $2,000,000 या अधिक तक। इस पेज की लिस्टिंग इसी फैलाव को दर्शाती हैं। कीमतें ब्याज दरों, आपूर्ति और व्यापक अर्थव्यवस्था के साथ बदलती हैं और महीने-दर-महीने बदलती रहती हैं — इन सीमाओं को केवल शैक्षिक दिशा-निर्देश मानें और भरोसा करने से पहले BCREA या अपने स्थानीय रियल एस्टेट बोर्ड के वर्तमान आंकड़े जाँचें। <a href='#listings'>लिस्टिंग देखें</a>",
             zh:"温哥华都会区是加拿大房价最高的市场之一。作为非常粗略的参考（2026 年）：公寓价格通常从外围地区约 $450,000 到温哥华市中心附近 $800,000 或更高；联排别墅约 $750,000–$1,300,000；独立屋从素里和高贵林约 $1,200,000 到温哥华 $2,000,000 或更高。本页的房源正反映了这一价格跨度。房价随利率、供应和整体经济而波动，逐月变化——请将这些范围仅作教育性参考，依赖之前请查看 BCREA 或当地房地产局的最新统计数据。<a href='#listings'>查看房源</a>"}}
    ]
    var KB_ES = {
     "fthb": {
      "kw": [
       "exención para compradores primerizos",
       "exención comprador por primera vez",
       "exención PTT",
       "exención de impuestos",
       "exención",
       "reembolso",
       "ptt"
      ],
      "ans": "Los compradores primerizos que califican en BC no pagan impuesto de transferencia de propiedad sobre los primeros $500,000 del precio — un ahorro de hasta $8,000 — en viviendas de hasta $835,000, con una exención parcial hasta $860,000 (umbrales a octubre de 2026). Debes ser ciudadano canadiense o residente permanente, residente de BC, y nunca haber sido propietario de una residencia principal en ninguna parte del mundo. La provincia establece las reglas y estas cambian con el tiempo — verifica los umbrales actuales en gov.bc.ca. <a href='#guide'>Consulta la nota sobre la exención en la guía</a>"
     },
     "subjects": {
      "kw": [
       "subjects",
       "condiciones",
       "condiciones de la oferta",
       "oferta condicional"
      ],
      "ans": "“Subjects” son condiciones incluidas en una oferta en BC que deben cumplirse antes de una fecha límite establecida para que el acuerdo sea firme. Las más habituales son sujeto a financiamiento (que tu prestamista apruebe plenamente la hipoteca), sujeto a inspección (una inspección de la vivienda con la que quedes satisfecho) y, para propiedades strata, sujeto a revisar los documentos de la strata — actas, estados financieros, el informe de depreciación y cualquier cargo especial. Si una condición (subject) no puede cumplirse, normalmente puedes retirarte y recuperar tu depósito."
     },
     "completion": {
      "kw": [
       "día de cierre (completion)",
       "día de posesión",
       "completion",
       "possession",
       "día de cierre",
       "recibir las llaves"
      ],
      "ans": "El día de cierre (completion) y el día de posesión son dos fechas diferentes en una compra en BC. El día de cierre (completion), tu abogado o notario registra la transferencia y se paga al vendedor — legalmente ya eres propietario de la vivienda. El día de posesión suele ser uno o dos días después: es cuando recibes las llaves y puedes mudarte, así que planifica la mudanza y los servicios en función de la fecha de posesión, no de la de cierre."
     },
     "stress": {
      "kw": [
       "prueba de estrés",
       "stress test",
       "tasa de calificación",
       "calificar"
      ],
      "ans": "La prueba de estrés hipotecario significa que debes calificar a una tasa más alta de la que realmente pagarás: tu tasa contractual + 2%, o la tasa de referencia federal, la que sea mayor. Tu prestamista verifica que aún podrías pagar las cuotas a esa tasa de calificación, lo que te protege si las tasas suben al momento de la renovación. <a href='#calculator'>Consulta el pago de calificación en la calculadora</a>"
     },
     "cmhc": {
      "kw": [
       "cmhc",
       "seguro hipotecario",
       "seguro por incumplimiento",
       "prima de seguro"
      ],
      "ans": "Cuando tu cuota inicial es inferior al 20%, el seguro por incumplimiento hipotecario (normalmente a través de CMHC) es obligatorio. La prima depende de tu cuota inicial — aproximadamente 4.00% de la hipoteca con 5–10% de cuota inicial, 3.10% con 10–15% de cuota inicial y 2.80% con 15–20% de cuota inicial — y se suma al saldo de tu hipoteca en lugar de pagarse en efectivo. Las viviendas con precio de $1.5M o más no pueden obtener hipotecas aseguradas. <a href='#calculator'>La calculadora estima la prima por ti</a>"
     },
     "gds": {
      "kw": [
       "gds",
       "tds",
       "servicio de la deuda",
       "cuánto puedo pagar",
       "índices",
       "ratios"
      ],
      "ans": "Los prestamistas canadienses usan dos índices para establecer tu presupuesto. GDS (Gross Debt Service) mantiene los costos totales de vivienda — pago de la hipoteca, impuesto predial, calefacción y el 50% de las cuotas de mantenimiento — en o por debajo del 39% de tu ingreso bruto. TDS (Total Debt Service) mantiene todas tus deudas, incluidos los pagos del auto y las tarjetas de crédito, en o por debajo del 44%. El índice que dé la cifra menor establece el precio máximo de vivienda que puedes pagar. <a href='#afford'>Prueba el estimador de capacidad de pago</a>"
     },
     "down": {
      "kw": [
       "cuota inicial",
       "cuota inicial mínima",
       "cuánto de cuota inicial",
       "down payment"
      ],
      "ans": "La cuota inicial mínima depende del precio: 5% en viviendas de menos de $500,000; para viviendas de $500,000 a $1,499,999, es el 5% de los primeros $500,000 más el 10% de la parte que supere esa cantidad; y 20% en viviendas de $1,500,000 o más. Con menos del 20% de cuota inicial, se requiere el seguro hipotecario de CMHC y la prima se suma a tu hipoteca. <a href='#guide'>Más información en la guía del comprador</a>"
     },
     "ptt": {
      "kw": [
       "impuesto de transferencia de propiedad",
       "impuesto de transferencia",
       "ptt"
      ],
      "ans": "El impuesto de transferencia de propiedad (PTT) de BC se cobra al 1% sobre los primeros $200,000 del precio, 2% sobre la parte entre $200,000 y $2,000,000, y 3% sobre la parte que supere los $2,000,000 — puede aplicarse un 2% adicional a la parte residencial que supere los $3,000,000. Se paga el día de cierre (completion), además de tu cuota inicial. <a href='#guide'>Consulta la sección de impuestos de la guía</a>"
     },
     "closing": {
      "kw": [
       "costos de cierre",
       "gastos de cierre",
       "costos adicionales",
       "costos de comprar"
      ],
      "ans": "Una regla práctica común es presupuestar aproximadamente entre 1.5%–4% del precio de compra para los costos de cierre, además de tu cuota inicial. Incluyen el impuesto de transferencia de propiedad, honorarios legales o notariales, inspección y avalúo de la vivienda, seguro de título y tarifas de registro, GST en viviendas de nueva construcción (las viviendas de reventa están exentas) y ajustes como el impuesto predial y las cuotas de mantenimiento pagados por anticipado. <a href='#guide'>Lista completa de costos de cierre</a>"
     },
     "fhsa": {
      "kw": [
       "fhsa",
       "ahorro para primera vivienda",
       "cuenta de ahorro para primera vivienda"
      ],
      "ans": "La FHSA (First Home Savings Account) ayuda a los compradores primerizos a ahorrar para una vivienda: obtienes $8,000 de espacio de contribución por año hasta un límite vitalicio de $40,000, las contribuciones son deducibles de impuestos y los retiros para una primera vivienda que califique están libres de impuestos. La cuenta debe cerrarse dentro de los 15 años posteriores a su apertura (o al final del año en que cumplas 71 años, o al final del año siguiente a tu primer retiro que califique — lo que ocurra primero). Las reglas pueden cambiar — verifícalas con la CRA en canada.ca. <a href='#fhsa'>Prueba el rastreador de la FHSA en esta página</a>"
     },
     "strata": {
      "kw": [
       "strata",
       "cuota de mantenimiento",
       "cuotas de mantenimiento"
      ],
      "ans": "Las cuotas de mantenimiento (strata fees) son cargos mensuales que los propietarios de condominios y casas adosadas pagan a su corporación strata por los costos compartidos — seguro del edificio, mantenimiento de las áreas comunes, amenidades y contribuciones al fondo de reserva para contingencias para futuras reparaciones mayores. Las cuotas varían mucho según el edificio y se revisan en los documentos de la strata antes de retirar los subjects; los prestamistas también cuentan el 50% de la cuota en tu índice GDS. Los edificios más antiguos o las reparaciones importantes próximas pueden implicar cargos especiales además de la cuota mensual."
     },
     "steps": {
      "kw": [
       "pasos para comprar",
       "pasos de compra",
       "cómo comprar",
       "proceso de compra",
       "por dónde empiezo"
      ],
      "ans": "Comprar una vivienda en BC sigue ocho pasos: (1) obtener una preaprobación hipotecaria, (2) ahorrar tu cuota inicial y los costos de cierre, (3) establecer tus criterios de búsqueda, (4) visitar viviendas y comparar — leyendo los documentos de la strata para condominios y casas adosadas, (5) presentar una oferta con condiciones (subjects), (6) retirar los subjects y pagar el depósito, (7) completar la compra con un abogado o notario, y (8) el día de posesión, cuando recibes las llaves. <a href='#guide'>Consulta la guía completa</a>"
     },
     "listings": {
      "kw": [
       "anuncio",
       "anuncios",
       "mls",
       "viviendas en venta",
       "casas en venta",
       "propiedades"
      ],
      "ans": "Las propiedades que puedo consultar son los anuncios de muestra de esta página, que son datos de demostración, no un feed MLS® en vivo: {list} No puedo buscar propiedades más allá de esta página — pero el Asistente de Coincidencias arriba puede filtrar los anuncios por presupuesto, recámaras, ciudad y tipo. <a href='#listings'>Explorar los anuncios</a>"
     },
     "proptax": {
      "kw": [
       "impuesto predial",
       "impuesto municipal",
       "tasa impositiva",
       "impuesto anual",
       "impuestos de una vivienda",
       "home owner grant"
      ],
      "ans": "El impuesto predial anual es el impuesto municipal anual sobre una vivienda de tu propiedad — diferente del impuesto único de transferencia de propiedad que pagas cuando compras. Se calcula como el valor tasado de tu vivienda (establecido cada año por BC Assessment) multiplicado por la tasa impositiva (mill rate) de tu ciudad, y la BC Home Owner Grant puede reducirlo para tu residencia principal. No existe una única tasa para Metro Vancouver — difiere por ciudad, clase de propiedad y valor tasado — pero como orientación aproximada, muchas viviendas aquí pagan unos pocos miles de dólares al año; las calculadoras de este sitio usan $4,200/year como ejemplo práctico. Los avisos de impuestos suelen llegar a finales de la primavera y el pago vence a principios de julio. Verifica tu monto exacto con tu ciudad y BC Assessment (bcassessment.ca). <a href='#buyvsrent'>Consulta el impuesto predial en la calculadora de comprar vs. rentar</a>"
     },
     "rent": {
      "kw": [
       "renta",
       "rentar",
       "rentas",
       " renta ",
       "renta en ",
       "renta por ",
       "la renta es ",
       "arrendamiento",
       "renta típica"
      ],
      "ans": "Las rentas en Metro Vancouver varían mucho según la ciudad, el tamaño y la antigüedad del edificio. Como orientación aproximada a partir de informes recientes del mercado (2025–2026): un apartamento de 1 recámara suele rentarse por unos $2,100–$2,800/month en Vancouver, $1,900–$2,400 en Burnaby y $1,700–$2,200 en Surrey, Coquitlam y Port Coquitlam; uno de 2 recámaras suele costar unos $700–$900/month más. Estos son rangos generales solo como orientación — no cotizaciones para ninguna vivienda específica. Para cifras actuales, consulta anuncios de renta en vivo y los datos del mercado de renta de CMHC. La calculadora de comprar vs. rentar de este sitio usa $2,600/month como renta de ejemplo: <a href='#buyvsrent'>comparar rentar con comprar</a>. BC también limita los aumentos anuales de renta para arrendamientos existentes — el límite es 2.3% para 2026 y 2.2% para 2027; verifica el límite actual en gov.bc.ca."
     },
     "areas": {
      "kw": [
       "vecindario",
       "barrio",
       "vecindarios",
       "barrios",
       "qué zona",
       "dónde vivir",
       "mejor zona",
       "zonas"
      ],
      "ans": "El Centro de Conocimiento de este sitio tiene guías en lenguaje sencillo sobre seis zonas de Metro Vancouver. Burnaby — Metrotown: vida en rascacielos, centrada en el transporte público, alrededor de un importante centro comercial y una estación central de SkyTrain. Coquitlam — Coquitlam Centre: un centro de ritmo familiar con SkyTrain y West Coast Express, junto a Lafarge Lake. Surrey — Surrey City Centre: un centro urbano joven y de rápido crecimiento con dos estaciones de SkyTrain y un campus universitario. Vancouver — Downtown: el núcleo urbano. Richmond: una ciudad plana, con servicio de transporte público, al sur de Vancouver. Port Coquitlam: un ambiente de ciudad más pequeña con servicio de West Coast Express. Cada guía cubre el carácter de la zona, cómo desplazarse, los tipos de vivienda y para quién es adecuada. <a href='#knowledge'>Leer las guías de vecindarios</a>"
     },
     "market": {
      "kw": [
       "mercado de vivienda",
       "mercado inmobiliario",
       "precios de vivienda",
       "precios de casas",
       "condiciones del mercado",
       "cómo está el mercado",
       "precios de propiedades"
      ],
      "ans": "Metro Vancouver es uno de los mercados de vivienda más caros de Canadá. Como orientación muy aproximada (2026): los condominios suelen oscilar entre unos $450,000 en zonas periféricas y $800,000 o más cerca del centro de Vancouver; las casas adosadas, aproximadamente $750,000–$1,300,000; y las casas unifamiliares, desde unos $1,200,000 en Surrey y Coquitlam hasta $2,000,000 o más en Vancouver. Los anuncios de esta página reflejan esa dispersión. Los precios se mueven con las tasas de interés, la oferta y la economía en general, y cambian mes a mes — trata estos rangos solo como orientación educativa y consulta las estadísticas actuales de BCREA o de tu junta inmobiliaria local antes de basarte en ellos. <a href='#listings'>Explorar los anuncios</a>"
     }
    };
    KB.forEach(function(e){ var t = KB_ES[e.id]; if (t) { e.kw.es = t.kw; e.ans.es = t.ans; } });;
Object.assign(I18N.en.cities, {"North Vancouver":"North Vancouver","West Vancouver":"West Vancouver","Langley":"Langley","Abbotsford":"Abbotsford","Delta":"Delta","New Westminster":"New Westminster","Port Moody":"Port Moody","Maple Ridge":"Maple Ridge","Pitt Meadows":"Pitt Meadows","White Rock":"White Rock","Mission":"Mission","Chilliwack":"Chilliwack"});
Object.assign(I18N.fa.cities, {"North Vancouver":"ونکوور شمالی","West Vancouver":"ونکوور غربی","Langley":"لنگلی","Abbotsford":"ابوتسفورد","Delta":"دلتا","New Westminster":"نیو وست‌مینستر","Port Moody":"پورت مودی","Maple Ridge":"میپل ریج","Pitt Meadows":"پیت مدوز","White Rock":"وایت راک","Mission":"میشن","Chilliwack":"چیلیوک"});
Object.assign(I18N.hi.cities, {"North Vancouver":"नॉर्थ वैंकूवर","West Vancouver":"वेस्ट वैंकूवर","Langley":"लैंगली","Abbotsford":"एबॉट्सफ़ोर्ड","Delta":"डेल्टा","New Westminster":"न्यू वेस्टमिंस्टर","Port Moody":"पोर्ट मूडी","Maple Ridge":"मेपल रिज","Pitt Meadows":"पिट मीडोज़","White Rock":"व्हाइट रॉक","Mission":"मिशन","Chilliwack":"चिलिवैक"});
Object.assign(I18N.zh.cities, {"North Vancouver":"北温哥华","West Vancouver":"西温哥华","Langley":"兰里","Abbotsford":"阿伯茨福德","Delta":"三角洲","New Westminster":"新西敏","Port Moody":"满地宝","Maple Ridge":"枫树岭","Pitt Meadows":"匹特草原","White Rock":"白石","Mission":"米逊","Chilliwack":"奇利瓦克"});
Object.assign(I18N.es.cities, {"North Vancouver":"North Vancouver","West Vancouver":"West Vancouver","Langley":"Langley","Abbotsford":"Abbotsford","Delta":"Delta","New Westminster":"New Westminster","Port Moody":"Port Moody","Maple Ridge":"Maple Ridge","Pitt Meadows":"Pitt Meadows","White Rock":"White Rock","Mission":"Mission","Chilliwack":"Chilliwack"});
    var CHIPS = [
      {q:{en:"What are the steps to buy a home in BC?", fa:"مراحل خرید خانه در BC چیست؟", hi:"BC में घर खरीदने के चरण क्या हैं?", zh:"在 BC 买房有哪些步骤？", es:"¿Cuáles son los pasos para comprar una vivienda en BC?"}},
      {q:{en:"How much down payment do I need?", fa:"چقدر پیش‌پرداخت نیاز دارم؟", hi:"मुझे कितना डाउन पेमेंट चाहिए?", zh:"我需要多少首付？", es:"¿Cuánta cuota inicial necesito?"}},
      {q:{en:"How is the property transfer tax calculated?", fa:"مالیات انتقال ملک چگونه محاسبه می‌شود؟", hi:"संपत्ति हस्तांतरण कर कैसे लगाया जाता है?", zh:"房产转让税如何计算？", es:"¿Cómo se calcula el impuesto de transferencia de propiedad?"}},
      {q:{en:"What is the mortgage stress test?", fa:"تست استرس وام چیست؟", hi:"मॉर्गेज स्ट्रेस टेस्ट क्या है?", zh:"什么是房贷压力测试？", es:"¿Qué es la prueba de estrés hipotecario?"}},
      {q:{en:"What do subjects mean in an offer?", fa:"«شروط» در یک پیشنهاد خرید یعنی چه؟", hi:"ऑफ़र में शर्तों (subjects) का क्या मतलब होता है?", zh:"报价中的“附带条件”是什么意思？", es:"¿Qué significan los subjects en una oferta?"}}
    ];
    var welcomeEls = [];
    function postMsg(cls, html){
      var els = [];
      ["chatLog", "aiLog"].forEach(function(id){
        var log = $(id);
        if (!log) return;
        var d = document.createElement("div");
        d.className = "msg " + cls;
        d.setAttribute("dir", "auto");
        d.innerHTML = html;
        log.appendChild(d);
        log.scrollTop = log.scrollHeight;
        els.push(d);
      });
      return els;
    }
    function listingsSummary(){
      return LISTINGS.map(function(l){ return (({en:"Sample ID",fa:"شناسه‌ی نمونه",hi:"नमूना आईडी",zh:"示例编号",es:"ID de muestra"})[(document.documentElement.lang||"en").slice(0,2)]||"Sample ID") + " " + esc(l.mls) + " — " + esc(T()["type_" + l.type] || l.type) + ", " + esc(T().cities[l.city] || l.city) + ", " + fmt(l.price); }).join("; ") + ".";
    }
    function asLinks(html){
      /* F-057 (SB-4): KB and fallback answers carry anchors (#guide,
         #calculator, …) that only exist as sections of the assistant
         page; rewrite them through PAGE_OF — the same per-page,
         per-language map the search results already use — so they
         land on the right page from anywhere on the site. Anchors
         PAGE_OF does not know are left untouched. */
      return String(html).replace(/href=(['"])#([a-z][a-z0-9-]*)\1/g, function(m, q, id){
        var t = PAGE_OF[id];
        return t ? "href=\"" + t + "\"" : m;
      });
    }
    function kbAnswer(entry){
      var a = entry.ans[lang] || entry.ans.en;
      return asLinks(a.split("{list}").join(listingsSummary()));
    }
    /* --- listing search: understand city / type / budget / bedrooms in the question --- */
    function normDigits(s){
      return s.replace(/[۰-۹]/g, function(c){ return "۰۱۲۳۴۵۶۷۸۹".indexOf(c); })
              .replace(/[०-९]/g, function(c){ return "०१२३४५६७८९".indexOf(c); });
    }
    function normText(s){
      return String(s).toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/\u200c/g, " ").replace(/[\u0660-\u0669]/g, function(c){ return String(c.charCodeAt(0) - 0x660); }).replace(/\s+/g, " ");
    }
    function cityVariants(){
      var map = {};
      CITIES.forEach(function(c){
        map[c.toLowerCase()] = c;
        ["en", "fa", "hi", "zh", "es"].forEach(function(L){
          var v = I18N[L].cities && I18N[L].cities[c];
          if (v) map[String(v).toLowerCase()] = c;
        });
      });
      map["metrotown"] = "Burnaby";
      map["downtown vancouver"] = "Vancouver";
      return map;
    }
    var TYPE_KW = [
      {type:"condo", words:["condo", "apartment", "آپارتمان", "कॉन्डो", "अपार्टमेंट", "公寓"]},
      {type:"townhouse", words:["townhouse", "townhome", "town house", "تاون‌هاوس", "تاون هاوس", "टाउनहाउस", "联排"]},
      {type:"house", words:["detached", "single-family", "single family", "خانه‌ی مستقل", "خانه مستقل", "अलग मकान", "独立屋", "独立房"]}
    ];
    var LIST_INTENT = ["listing", "for sale", "buy", "purchase", "فایل", "آگهی", "برای فروش", "खरीद", "बिक्री", "लिस्टिंग", "房源", "在售", "出售"];
    var FA_NUM = {"یک":1, "دو":2, "سه":3, "چهار":4, "پنج":5};
    var ZH_NUM = {"一":1, "二":2, "两":2, "三":3, "四":4, "五":5};
    /* F-074 (SB-4) helpers: budget keywords legitimise a bare figure
       as a cap; savings/income words in the figure's own clause
       disqualify it. Latin words match on word boundaries. */
    var BUDGET_KW_LATIN = ["under", "below", "max", "maximum", "up to", "less than", "budget", "around", "about", "approx", "approximately", "within", "menos de", "hasta", "máximo", "presupuesto", "alrededor"];
    var BUDGET_KW_SUB = ["زیر", "کمتر از", "حداکثر", "بودجه", "حدود", "से कम", "बजट", "अधिकतम", "以内", "以下", "不超过", "预算", "左右"];
    var SAVINGS_KW = ["saved", "saving", "savings", "save up", "deposit", "down payment", "salary", "income", "earn", "earned", "earnings", "پس‌انداز", "پس انداز", "ذخیره", "درآمد", "حقوق", "बचत", "बचाया", "बचाए", "वेतन", "आय", "存款", "存了", "攒", "积蓄", "工资", "收入", "ahorrado", "ahorrados", "ahorros", "ahorro", "sueldo", "ingresos", "ingreso", "tengo"];
    function kwHit(msg, latin, sub){
      for (var i = 0; i < sub.length; i++) if (msg.indexOf(sub[i]) !== -1) return true;
      for (var j = 0; j < latin.length; j++){
        if (new RegExp("(^|[^a-záéíóúñ])" + latin[j].replace(/ /g, "\\s") + "([^a-záéíóúñ]|$)").test(msg)) return true;
      }
      return false;
    }
    function budgetKw(msg){ return kwHit(msg, BUDGET_KW_LATIN, BUDGET_KW_SUB); }
    function savingsCtx(msg, idx, len){
      var pre = msg.slice(0, idx), post = msg.slice(idx + len);
      var pb = Math.max(pre.lastIndexOf(","), pre.lastIndexOf(";"), pre.lastIndexOf("،"), pre.lastIndexOf("؛"), pre.lastIndexOf("."), pre.lastIndexOf("，"), pre.lastIndexOf("。"), pre.lastIndexOf("；"), pre.lastIndexOf("、"), pre.lastIndexOf("！"), pre.lastIndexOf("？"), pre.lastIndexOf("．"));
      var pa = post.search(/[,.;،؛，；。、！？．]/);
      var clause = msg.slice(pb + 1, idx + len + (pa === -1 ? post.length : pa));
      for (var i = 0; i < SAVINGS_KW.length; i++) if (clause.indexOf(SAVINGS_KW[i]) !== -1) return true;
      return false;
    }
    function parseListingQuery(text){
      var msg = normText(normDigits(text));
      var crit = {};
      var cmap = cityVariants();
      var variants = Object.keys(cmap).sort(function(a, b){ return b.length - a.length; });
      for (var vi = 0; vi < variants.length; vi++){ if (msg.indexOf(variants[vi]) !== -1){ crit.city = cmap[variants[vi]]; break; } }
      for (var i = 0; i < TYPE_KW.length; i++){
        for (var j = 0; j < TYPE_KW[i].words.length; j++){
          if (msg.indexOf(TYPE_KW[i].words[j]) !== -1){ crit.type = TYPE_KW[i].type; break; }
        }
        if (crit.type) break;
      }
      var bm = msg.match(/(\d+)\s*[- ]?\s*(bed|bd|bedroom|bedrooms|خواب|बेडरूम|बेड|卧室|卧)/);
      if (bm) crit.beds = parseInt(bm[1], 10);
      if (!crit.beds){
        for (var fw in FA_NUM){ if (msg.indexOf(fw + "خواب") !== -1 || msg.indexOf(fw + " خواب") !== -1){ crit.beds = FA_NUM[fw]; break; } }
      }
      if (!crit.beds){
        for (var zw in ZH_NUM){ if (msg.indexOf(zw + "卧") !== -1){ crit.beds = ZH_NUM[zw]; break; } }
      }
      var pmA = msg.match(/(?:under|below|max|up to|less than|زیر|کمتر از|以内|以下|不超过|से कम)\s*\$?\s*([\d][\d.,]*)\s*(k|m)?/);
      var pm = pmA || msg.match(/\$\s*([\d][\d.,]*)\s*(k|m)?/) || msg.match(/([\d][\d.,]*)\s*(k|m)\b/);
      if (pm){
        var val = parseFloat(pm[1].replace(/,/g, ""));
        var after = msg.slice(pm.index + pm[0].length, pm.index + pm[0].length + 8);
        if (!isNaN(val) && !/^\s*(%|٪|درصد|प्रतिशत)/.test(after)){
          if (pm[2] === "k") val = val * 1000;
          else if (pm[2] === "m") val = val * 1000000;
          else if (/^\s*万/.test(after)) val = val * 10000;
          else if (/^\s*میلیون/.test(after)) val = val * 1000000;
          else if (/^\s*करोड़/.test(after)) val = val * 10000000;
          else if (/^\s*लाख/.test(after)) val = val * 100000;
          else if (/^\s*هزار/.test(after)) val = val * 1000;
          else if (pm[0].indexOf("$") === -1 && val < 10000) val = null; /* a bare small number is not a budget */
          /* F-074 (SB-4): a figure mentioned as savings or income
             ("I have $20000 saved", "saved up to 20000") is not a
             budget cap, and neither is a bare $/k figure with no
             budget keyword anywhere in the message. A cap needs the
             keyword-governed phrase above or a budget keyword. */
          if (val !== null && savingsCtx(msg, pm.index, pm[0].length)) val = null;
          if (val !== null && !pmA && !budgetKw(msg)) val = null;
          if (val !== null) crit.max = val;
        }
      }
      var intent = false;
      for (var n = 0; n < LIST_INTENT.length; n++){
        var w = LIST_INTENT[n];
        if (/^[\x00-\x7F]+$/.test(w)){ if (new RegExp("(^|[^a-z])" + w + "([^a-z]|$)").test(msg)){ intent = true; break; } }
        else if (msg.indexOf(w) !== -1){ intent = true; break; }
      }
      var nCrit = (crit.city ? 1 : 0) + (crit.type ? 1 : 0) + (crit.beds ? 1 : 0) + (crit.max ? 1 : 0);
      if (nCrit >= 2 || (intent && nCrit >= 1)) return crit;
      return null;
    }
    function searchListings(crit){
      var t = T();
      var hits = LISTINGS.filter(function(l){
        if (crit.city && l.city !== crit.city) return false;
        if (crit.type && l.type !== crit.type) return false;
        if (crit.max && l.price > crit.max) return false;
        if (crit.beds && l.beds < crit.beds) return false;
        return true;
      });
      if (!hits.length) return t.sr_none.replace("{matchLink}", "<a href='#match'>" + esc(t.nav_match) + "</a>");
      var lines = hits.map(function(l){
        return "<b>" + fmt(l.price) + "</b> — " + l.beds + " " + esc(t.beds) + " · " + esc(t["type_" + l.type]) + " · " + esc(t.cities[l.city] || l.city)
          + (l.status === "pending" ? " · " + esc(t.pending) : "")
          + " · " + (({en:"Sample ID",fa:"شناسه‌ی نمونه",hi:"नमूना आईडी",zh:"示例编号",es:"ID de muestra"})[(document.documentElement.lang||"en").slice(0,2)]||"Sample ID") + " " + esc(l.mls)
          + " · <a href=\"#listings\" data-open-listing=\"" + esc(l.mls) + "\">" + esc(t.view) + "</a>";
      });
      return fill(t.sr_found, {n: hits.length}) + "<br>" + lines.join("<br>");
    }
    /* --- site search: sections + the live Knowledge Center cards on this page --- */
    var PAGE_OF = window.PAGE_OF || {"listings":"listings","calculator":"mortgage-calculator","buyvsrent":"buy-vs-rent","afford":"affordability","invest":"investor-analysis","match":"ai-assistant#match","assistant":"ai-assistant#assistant","seller-tools":"seller-tools","market-pulse":"market-pulse","guide":"first-time-buyers","fhsa":"first-time-buyers#fhsa","knowledge":"knowledge-centre","newsletter":"/#newsletter","contact":"contact"};
    var SECTIONS_IDX = [
      {id:"listings", key:"search_title", kw:"search listings homes browse mls"},
      {id:"calculator", key:"calc_title", kw:"mortgage calculator payment loan interest"},
      {id:"buyvsrent", key:"bv_title", kw:"rent renting buy versus compare"},
      {id:"afford", key:"af_title", kw:"affordability income qualify ratios budget"},
      {id:"invest", key:"iv_title", kw:"investor rental cash flow cap rate return"},
      {id:"match", key:"match_title", kw:"match assistant find homes criteria"},
      {id:"assistant", key:"as_title", kw:"assistant questions help chat"},
      {id:"seller-tools", key:"st_title", kw:"seller selling checklist description draft staging"},
      {id:"guide", key:"g_title", kw:"guide first-time buyer steps process"},
      {id:"fhsa", key:"fh_title", kw:"fhsa savings account tracker contribution"},
      {id:"knowledge", key:"kc_title", kw:"knowledge neighbourhood neighborhood guides explainers areas"},
      {id:"newsletter", key:"nl_title", kw:"newsletter monthly report subscribe email market"},
      {id:"contact", key:"lead_title", kw:"contact email message form"}
    ];
    var STOPWORDS = ["what", "how", "does", "the", "and", "for", "are", "can", "you", "your", "with", "this", "that", "much", "many", "about", "چیست", "چطور", "چگونه", "برای", "است", "می‌شود", "क्या", "कैसे", "क्या", "है"];
    function siteSearch(text){
      var msg = text.toLowerCase();
      var toks = msg.split(/[^\p{L}\p{M}\p{N}\u200c]+/u).filter(function(w){ return w.length >= 3 && STOPWORDS.indexOf(w) === -1; });
      if (lang === "zh"){
        var ZH_BG_STOP = ["什么", "可以", "怎么", "这个", "那个", "请问", "没有", "有没", "是不", "我想", "我要"];
        for (var i = 0; i + 1 < msg.length; i++){
          var bg = msg.substr(i, 2);
          if (/[\u4e00-\u9fff]{2}/.test(bg) && toks.indexOf(bg) === -1 && ZH_BG_STOP.indexOf(bg) === -1) toks.push(bg);
        }
      }
      if (!toks.length) return null;
      function score(hay){ var s = 0; toks.forEach(function(w){ if (hay.indexOf(w) !== -1) s++; }); return s; }
      var found = [];
      SECTIONS_IDX.forEach(function(s){
        var hay = ((T()[s.key] || "") + " " + (I18N.en[s.key] || "") + " " + s.kw).toLowerCase();
        var sc = score(hay);
        if (sc >= 2 || (toks.length === 1 && sc >= 1)) found.push({sc: sc, html: "<a href=\"" + (PAGE_OF[s.id] || ("#" + s.id)) + "\">" + esc(T()[s.key] || s.key) + "</a>"});
      });
      document.querySelectorAll(".kc-card").forEach(function(card){
        var h = card.querySelector("h4");
        if (!h) return;
        var sc = score(card.textContent.toLowerCase());
        if (sc >= Math.min(2, toks.length)) found.push({sc: sc, html: "<a href=\"" + (PAGE_OF.knowledge || "#knowledge") + "\">" + esc(h.textContent) + "</a>"});
      });
      if (!found.length) return null;
      found.sort(function(a, b){ return b.sc - a.sc; });
      found = found.slice(0, 4);
      return esc(T().sr_intro) + "<br>" + found.map(function(f){ return "• " + f.html; }).join("<br>");
    }
    /* F-072 (SB-4): a rent question carrying a city and a bedroom
       count otherwise parses as a purchase search and returns
       for-sale listings. Route rent intent to the KB rent entry
       BEFORE the listings matcher — unless the message carries an
       AFFIRMATIVE buy intent ("I rent now and want to buy…"), in
       which case the purchase reading wins. A NEGATED buy word is
       not buy intent ("I don't want to buy, I want to rent…",
       "not buying", "no quiero comprar"): a Latin buy word counts
       as affirmative only when no negation stands within the three
       words before it in its clause; a substring-matched buy word
       only when its clause carries no negation marker. Detection
       keywords only, all five languages; Latin words match on word
       boundaries so "parents", "currently" or "please" never trip
       the guard. Persian کرایه means both "rent" and "fare": it
       counts as a rent hit only when no vehicle/fare word scopes
       it to transport (a taxi fare is not a home-rent question). */
    var RENT_KW_LATIN = ["rent", "rental", "rentals", "renting", "rents", "lease", "leasing", "leased", "renta", "rentas", "rentar", "alquiler", "alquilar", "alquilo", "arrendamiento"];
    var RENT_KW_SUB = ["اجاره", "اجاره‌بها", "اجاره بها", "किराया", "किराए", "किराये", "租金", "租房", "房租", "租房子", "出租"];
    var BUY_KW_LATIN = ["buy", "buying", "purchase", "purchasing", "comprar", "compra"];
    var BUY_KW_SUB = ["خرید", "खरीद", "买房", "购买"];
    var NEG_WORDS = ["not", "no", "never", "nor", "cannot", "without", "nunca", "sin", "dont", "doesnt", "didnt", "isnt", "arent", "wasnt", "werent", "cant", "wont", "wouldnt", "shouldnt", "couldnt", "havent", "hasnt", "hadnt"];
    var NEG_SUB = ["نمی", "نیست", "नहीं", "不", "没"];
    var FARE_CTX = ["تاکسی", "اسنپ", "اتومبیل", "دوچرخه", "قایق", "کامیون", "کرایه ماشین", "کرایه خودرو", "کرایه اتوبوس"];
    function clauseStart(msg, pos){
      var pre = msg.slice(0, pos);
      return Math.max(pre.lastIndexOf(","), pre.lastIndexOf(";"), pre.lastIndexOf("،"), pre.lastIndexOf("؛"), pre.lastIndexOf("."), pre.lastIndexOf("，"), pre.lastIndexOf("。"), pre.lastIndexOf("；"), pre.lastIndexOf("、"), pre.lastIndexOf("！"), pre.lastIndexOf("？"), pre.lastIndexOf("．")) + 1;
    }
    function rentKwHit(msg){
      if (kwHit(msg, RENT_KW_LATIN, [])) return true;
      for (var i = 0; i < RENT_KW_SUB.length; i++) if (msg.indexOf(RENT_KW_SUB[i]) !== -1) return true;
      if (msg.indexOf("کرایه") !== -1){
        for (var j = 0; j < FARE_CTX.length; j++) if (msg.indexOf(FARE_CTX[j]) !== -1) return false;
        return true;
      }
      return false;
    }
    function buyAffirmative(msg){
      for (var j = 0; j < BUY_KW_LATIN.length; j++){
        var rx = new RegExp("(^|[^a-záéíóúñ])" + BUY_KW_LATIN[j] + "([^a-záéíóúñ]|$)", "g");
        var m;
        while ((m = rx.exec(msg)) !== null){
          var start = m.index + m[1].length;
          var pre = msg.slice(clauseStart(msg, start), start);
          var words = pre.split(/\s+/).filter(Boolean).slice(-3);
          var neg = false;
          for (var k = 0; k < words.length; k++) if (NEG_WORDS.indexOf(words[k]) !== -1 || /n't$/.test(words[k])) neg = true;
          if (!neg) return true;
        }
      }
      for (var i = 0; i < BUY_KW_SUB.length; i++){
        var idx = msg.indexOf(BUY_KW_SUB[i]);
        if (idx === -1) continue;
        var cs = clauseStart(msg, idx);
        var ce = msg.slice(idx).search(/[,.;،؛，；。、！？．]/);
        var clause = msg.slice(cs, ce === -1 ? msg.length : idx + ce);
        var negd = false;
        for (var n = 0; n < NEG_SUB.length; n++) if (clause.indexOf(NEG_SUB[n]) !== -1) negd = true;
        if (!negd) return true;
      }
      return false;
    }
    function rentIntent(msg){
      return rentKwHit(msg) && !buyAffirmative(msg);
    }
    function findAnswer(text){
      if (rentIntent(normText(normDigits(text)))){
        for (var ri = 0; ri < KB.length; ri++){ if (KB[ri].id === "rent") return kbAnswer(KB[ri]); }
      }
      var crit = parseListingQuery(text);
      if (crit) return searchListings(crit);
      var msg = normText(normDigits(text));
      var best = null, bestLen = 0;
      for (var i = 0; i < KB.length; i++){
        var kws = (KB[i].kw[lang] || []).concat(KB[i].kw.en || []);
        for (var j = 0; j < kws.length; j++){
          var kw = normText(String(kws[j]));
          if (kw && msg.indexOf(kw) !== -1 && kw.length > bestLen){ best = KB[i]; bestLen = kw.length; }
        }
      }
      if (best) return kbAnswer(best);
      var site = siteSearch(text);
      if (site) return site;
      return null;
    }
    /* Preset question chips: shown only until the visitor starts their own
       conversation — hidden while they type, and gone for good once a
       message has been sent, so the assistant's answers stay in focus. */
    var chipsDismissed = false;
    function updateChipsVisibility(){
      [["chatChips", "chatInput"], ["aiChips", "aiInput"]].forEach(function(pair){
        var box = $(pair[0]), input = $(pair[1]);
        if (!box || !input) return;
        var hide = chipsDismissed || input.value.trim() !== "";
        box.style.display = hide ? "none" : "";
      });
    }
    function fillChips(box, input){
      if (!box || !input) return;
      box.innerHTML = "";
      CHIPS.forEach(function(c){
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = c.q[lang] || c.q.en;
        b.addEventListener("click", function(){
          input.value = c.q[lang] || c.q.en;
          input.focus();
          updateChipsVisibility();
        });
        box.appendChild(b);
      });
    }
    function renderChips(){
      fillChips($("chatChips"), $("chatInput"));
      fillChips($("aiChips"), $("aiInput"));
      updateChipsVisibility();
    }
    function renderAssistantLang(){
      renderChips();
      if (!welcomeEls.length) welcomeEls = postMsg("bot", esc(T().as_welcome));
      else welcomeEls.forEach(function(el){ el.innerHTML = esc(T().as_welcome); });
      var t = T();
      if ($("aiFab")) { $("aiFab").setAttribute("aria-label", t.ai_fab || "Ask AI"); var fabLbl = $("aiFab").querySelector("span"); if (fabLbl) fabLbl.textContent = (t.ai_fab || "Ask AI").toUpperCase(); } /* FIX-C1 #8: the pill label is localised (ai_fab) — it stayed English in every language */
      if ($("aiClose")) $("aiClose").setAttribute("aria-label", t.ai_close);
    }
    /* --- live AI brain: the Gemini worker (Google Search grounding) answers
       whatever this site itself doesn't cover — market comparisons, other
       provinces, the latest month's numbers. The API key lives only in the
       worker; this page sends just the question, the language and the last
       few turns of the conversation. --- */
    var AI_CHAT_URL = "https://ai-chat.erfanbillion.workers.dev";
    var chatHistory = [];
    function pushHistory(role, text){
      chatHistory.push({role: role, text: String(text).slice(0, 500)});
      if (chatHistory.length > 12) chatHistory = chatHistory.slice(-12);
    }
    function plainOf(html){
      try {
        var dp = new DOMParser().parseFromString(String(html), "text/html");
        return ((dp.body && dp.body.textContent) || "").replace(/\s+/g, " ").trim();
      } catch (e) {
        var d = document.createElement("div");
        d.innerHTML = html;
        return (d.textContent || "").replace(/\s+/g, " ").trim();
      }
    }
    /* Questions about places/times beyond this site go straight to the web
       brain — e.g. "compare the ON market with BC over the last month". */
    var WEB_PLACES = ["ontario", "toronto", "ottawa", "alberta", "calgary", "edmonton", "quebec", "québec", "montreal", "montréal", "manitoba", "winnipeg", "saskatchewan", "halifax", "nova scotia", "new brunswick", "newfoundland", "انتاریو", "اونتاریو", "تورنتو", "آلبرتا", "کبک", "مونترال", "ओंटारियो", "टोरंटो", "अल्बर्टा", "क्यूबेक", "安大略", "多伦多", "阿尔伯塔", "魁北克", "蒙特利尔"];
    var WEB_TIME = ["last month", "this month", "last week", "recent", "latest", "this year", "ماه گذشته", "ماه اخیر", "اخیرا", "اخیراً", "تازه‌ترین", "تازه ترین", "امسال", "पिछले महीने", "इस महीने", "हाल ही", "最近", "上个月", "本月", "今年"];
    var WEB_MARKET = ["market", "prices", "price", "بازار", "مارکت", "قیمت", "बाज़ार", "कीमत", "市场", "房价", "价格"];
    function webIntent(text){
      var m = text.toLowerCase();
      var i;
      for (i = 0; i < WEB_PLACES.length; i++){ if (m.indexOf(WEB_PLACES[i]) !== -1) return true; }
      var hasTime = false, hasMarket = false;
      for (i = 0; i < WEB_TIME.length; i++){ if (m.indexOf(WEB_TIME[i]) !== -1){ hasTime = true; break; } }
      for (i = 0; i < WEB_MARKET.length; i++){ if (m.indexOf(WEB_MARKET[i]) !== -1){ hasMarket = true; break; } }
      return hasTime && hasMarket;
    }
    /* Pure greetings / thanks get a warm, human reply locally (the old brain
       answered "سلام" with a canned paragraph). A greeting attached to a real
       question is not treated as social — the question itself is answered. */
    var GREET_WORDS = ["hello", "hey", "hi", "salam", "سلام علیکم", "سلام", "درود", "وقت بخیر", "صبح بخیر", "عصر بخیر", "روز بخیر", "नमस्ते", "नमस्कार", "你好", "您好", "早上好", "早安", "hola", "buenas tardes", "buenas noches", "buenos días", "buenas"];
    var THANKS_WORDS = ["thank you", "thanks", "thank", "مرسی", "ممنون", "تشکر", "سپاس", "धन्यवाद", "शुक्रिया", "谢谢", "感谢", "gracias"];
    function socialKind(text){
      var m = " " + text.toLowerCase().replace(/[!?؟¡¿.,،؛:。]/g, " ") + " ";
      function hit(words){ for (var i = 0; i < words.length; i++){ var w = words[i]; if (/^[\x00-\x7F ]+$/.test(w)){ if (m.indexOf(" " + w + " ") !== -1) return true; } else if (m.indexOf(w) !== -1) return true; } return false; }
      var g = hit(GREET_WORDS), th = hit(THANKS_WORDS);
      if (!g && !th) return null;
      var rest = m;
      GREET_WORDS.concat(THANKS_WORDS).forEach(function(w){ rest = rest.split(w).join(" "); });
      if (rest.replace(/\s+/g, "").length > 3) return null;
      return th && !g ? "thanks" : "greet";
    }
    function postTyping(){
      var els = [];
      ["chatLog", "aiLog"].forEach(function(id){
        var log = $(id);
        if (!log) return;
        var d = document.createElement("div");
        d.className = "msg bot typing";
        d.setAttribute("role", "status");
        d.setAttribute("aria-label", T().ai_thinking || "Thinking…");
        d.innerHTML = "<span class=\"tdot\"></span><span class=\"tdot\"></span><span class=\"tdot\"></span>";
        log.appendChild(d);
        log.scrollTop = log.scrollHeight;
        els.push(d);
      });
      return els;
    }
    function removeEls(els){ els.forEach(function(el){ if (el && el.parentNode) el.parentNode.removeChild(el); }); }
    function aiTextToHtml(text, sources){
      var html = esc(text)
        .replace(/\[([^\]]{1,120})\]\((https?:\/\/[^\s)]+)\)/g, function(m0, label, url){
          var u = url.replace(/&amp;/g, "&"), host = "";
          try { host = new URL(u).hostname.replace(/^www\./, ""); } catch (e) {}
          if (host && label.indexOf(host) === -1) label = label + " (" + host + ")";
          return "<a href=\"" + u + "\" target=\"_blank\" rel=\"noopener noreferrer\">" + label + "</a>";
        })
        .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, function(m0, pre, url){
          var trail = (url.match(/[.,;:!?]+$/) || [""])[0];
          var u2 = trail ? url.slice(0, -trail.length) : url;
          return pre + "<a href=\"" + u2.replace(/&amp;/g, "&") + "\" target=\"_blank\" rel=\"noopener noreferrer\">" + u2 + "</a>" + trail;
        })
        .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
      html = html.split(/\n+/).map(function(l){ return l.replace(/^\s*[-*•]\s+/, "• "); }).join("<br>");
      if (sources && sources.length){
        var links = [];
        sources.forEach(function(s){
          if (s && /^https?:\/\//i.test(s.url || "")){
            links.push("<a href=\"" + esc(s.url) + "\" target=\"_blank\" rel=\"noopener noreferrer\">" + esc(s.title || s.url) + "</a>");
          }
        });
        if (links.length) html += "<span class=\"ai-sources\">" + esc(T().ai_sources || "Sources") + ": " + links.join(" · ") + "</span>";
      }
      return html;
    }
    /* Repeat questions are answered from memory, not the live brain, so the
       free daily quota is spent only on questions not seen yet. */
    var aiCache = {};
    var chatBusy = false;
    function askGemini(text, done){
      var prevUser = "";
      for (var ph = chatHistory.length - 2; ph >= 0; ph--){ if (chatHistory[ph].role === "user"){ prevUser = chatHistory[ph].text; break; } }
      var cacheKey = lang + "|" + prevUser.toLowerCase().replace(/\s+/g, " ").trim() + "|" + text.toLowerCase().replace(/\s+/g, " ").trim();
      if (aiCache[cacheKey]){ done(aiCache[cacheKey]); return; }
      var ctrl = ("AbortController" in window) ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function(){ ctrl.abort(); }, 20000) : null;
      function finish(v){ if (timer) clearTimeout(timer); done(v); }
      // Pack DP12 (F-047): attach a Turnstile token from the widget rendered
      // into #aiPanel at init (the site's one existing sitekey). Tokens are
      // single-use, so the widget resets when the request settles. If the
      // Turnstile API is entirely absent (script blocked) the request goes
      // without a token and the worker's verdict applies; if the widget is
      // present but the managed challenge has no token yet, wait briefly.
      function chatTsEl(){ return document.querySelector('.fx-ts[data-ts="chat"]'); }
      function chatTsToken(){ var el = chatTsEl(); if (!el || !window.turnstile || !turnstile.getResponse) return ""; try { return turnstile.getResponse(el._wid) || ""; } catch(e){ return ""; } }
      function chatTsReset(){ var el = chatTsEl(); if (el && window.turnstile && turnstile.reset) { try { turnstile.reset(el._wid); } catch(e){} } }
      function sendChat(tsTok){
        fetch(AI_CHAT_URL, {
          method: "POST",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify({message: text, lang: lang, history: chatHistory.slice(0, -1).slice(-6), turnstileToken: tsTok || undefined}),
          signal: ctrl ? ctrl.signal : undefined
        }).then(function(r){
          return r.json().catch(function(){ return null; }).then(function(d){ return {status: r.status, data: d}; });
        }).then(function(res){
          chatTsReset();
          if (res.status === 200 && res.data && res.data.ok && res.data.reply){
            var out = {html: aiTextToHtml(res.data.reply, res.data.sources), raw: res.data.reply};
            aiCache[cacheKey] = out;
            finish(out);
          } else finish(null);
        }).catch(function(){ chatTsReset(); finish(null); });
      }
      var firstTok = chatTsToken();
      if (!firstTok && (window.turnstile || chatTsEl())) {
        var tsTries2 = 0;
        var tsIv = setInterval(function(){ tsTries2++; var t2 = chatTsToken(); if (t2 || tsTries2 >= 7) { clearInterval(tsIv); sendChat(t2); } }, 150);
      } else sendChat(firstTok);
    }
    /* --- smart cross-promotion: once per visit, right after the assistant
       answers a market question, it invites the visitor to this site's free
       monthly market report — the answer first, the invitation second, and
       the button jumps straight to the signup form. --- */
    var nlNudged = false;
    function gotoNewsletter(){
      if (typeof aiPanel !== "undefined" && aiPanel && aiPanel.classList.contains("open")) setAi(false);
      var sec = document.getElementById("newsletter");
      if (sec) sec.scrollIntoView({behavior: "smooth", block: "start"});
      else window.location.href = "/#newsletter";
      setTimeout(function(){ var f = $("nlFirst"); if (f && window.matchMedia && window.matchMedia("(pointer:fine)").matches) f.focus({preventScroll: true}); }, 650);
    }
    /* FIX-C1 #13 (Campaign 1): the chat's unsolicited newsletter-promotion nudge was removed — the assistant answers the visitor's question and adds nothing else. */
    function askChat(input){
      var text = input.value.trim().slice(0, 1000);
      if (!text) return;
      chipsDismissed = true;
      postMsg("user", esc(text));
      pushHistory("user", text);
      input.value = "";
      updateChipsVisibility();
      input.focus();
      var local = webIntent(text) ? null : findAnswer(text);
      if (local){
        postMsg("bot", local);
        pushHistory("assistant", plainOf(local));
        
        return;
      }
      var social = socialKind(text);
      if (social){
        var sTxt = T()[social === "thanks" ? "ai_thanks" : "ai_greet"];
        if (sTxt){
          postMsg("bot", esc(sTxt));
          pushHistory("assistant", sTxt);
          return;
        }
      }
      if (chatBusy){
        var fb0 = findAnswer(text);
        if (fb0){ postMsg("bot", fb0); pushHistory("assistant", plainOf(fb0)); }
        else { var eh0 = T().ai_err ? esc(T().ai_err) : asLinks(AS_FALLBACK[lang] || AS_FALLBACK.en); postMsg("bot", eh0); pushHistory("assistant", plainOf(eh0)); }
        return;
      }
      chatBusy = true;
      var typing = postTyping();
      askGemini(text, function(res){
        chatBusy = false;
        removeEls(typing);
        if (res){
          postMsg("bot", res.html);
          pushHistory("assistant", res.raw);
          
        } else {
          /* Live brain unreachable or out of free quota: still answer from
             this site's own knowledge base instead of dead-ending. */
          var fb = findAnswer(text);
          if (fb){
            postMsg("bot", fb);
            pushHistory("assistant", plainOf(fb));
          } else {
            var errHtml = T().ai_err ? esc(T().ai_err) : asLinks(AS_FALLBACK[lang] || AS_FALLBACK.en);
            postMsg("bot", errHtml);
            pushHistory("assistant", plainOf(errHtml));
          }
        }
      });
    }
    if ($("chatForm")) $("chatForm").addEventListener("submit", function(e){
      e.preventDefault();
      askChat($("chatInput"));
    });
    // Pack DP12 (F-047): Turnstile for the public chat — inject the widget container into the panel; the fx block's tsRenderAll() renders it with the site's one existing sitekey.
    try { var aipEl = $("aiPanel"), aifEl = $("aiForm"); if (aipEl && aifEl && !aipEl.querySelector('.fx-ts[data-ts="chat"]')) { var tsdEl = document.createElement("div"); tsdEl.className = "fx-ts"; tsdEl.setAttribute("data-ts", "chat"); tsdEl.style.margin = "0 12px 8px"; aipEl.insertBefore(tsdEl, aifEl); } } catch(e){}
    if ($("aiForm")) $("aiForm").addEventListener("submit", function(e){
      e.preventDefault();
      askChat($("aiInput"));
    });
    ["chatInput", "aiInput"].forEach(function(id){
      var chatEl = $(id); if (chatEl) chatEl.addEventListener("input", updateChipsVisibility);
    });
    /* --- floating widget open / close --- */
    var aiPanel = $("aiPanel"), aiFab = $("aiFab");
    function setAi(open){
      aiPanel.classList.toggle("open", open);
      aiFab.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) $("aiInput").focus();
    }
    aiFab.addEventListener("click", function(){ setAi(!aiPanel.classList.contains("open")); });
    $("aiClose").addEventListener("click", function(){ setAi(false); aiFab.focus(); });
    document.addEventListener("keydown", function(e){
      if (e.key === "Escape" && aiPanel.classList.contains("open")) setAi(false);
      if (e.key === "Escape" && $("tourModal") && $("tourModal").style.display === "block") closeTour();
    });
    aiPanel.addEventListener("click", function(e){
      var a = e.target && e.target.closest ? e.target.closest("a[href^='#']") : null;
      if (a) setAi(false);
    });
    /* ---------- market pulse ---------- */
    var MP_API = "https://api.ehrealtybc.com";
    var mpStats = undefined, mpRates = undefined;
    /* Pack J (MP-02 H4): per-part transport-failure state. A failed part
       stores a failure sentinel (MP_STATS_FAILED for stats,
       { ok: false } for rates) so its renderers show the baked tiles /
       unavailable state, and retries after a 30s backoff — per part
       since Pack PJ (PJ-01 L1): mpRetryAtStats / mpRetryAtRates.
       Pack PJ2 (PJ-verify M2): the stats sentinel is a module-private
       object compared BY IDENTITY — a real payload carrying its own
       failed: true field is data now, never the sentinel. */
    var MP_STATS_FAILED = { failed: true };
    var mpStatsFailed = false, mpRatesFailed = false, mpLoading = false, mpRetryAtStats = 0, mpRetryAtRates = 0;
    /* Pack PJ2: charts-only redraw state — whether the stats tiles
       rendered (the chart stage follows the tiles) and the last
       content width each chart mount was drawn at. */
    var mpStatsHasTiles = false, mpChartSeenW = {};
    function mpWidthChanged(mount){ if (!mount || !mount.id) return false; var w = mount.clientWidth || 0; if (mpChartSeenW[mount.id] === w) return false; mpChartSeenW[mount.id] = w; return true; }
    function mpSafe(fn){ try { fn(); } catch (e) {} }
    /* Pack J (MP-02 M5): missing means null/undefined/empty — a real 0 is data.
       Pack PJ (PJ-01 L3): whitespace-only strings and arrays are missing too. */
    function mpMissing(v){ return v === null || v === undefined || typeof v === "boolean" || Array.isArray(v) || (typeof v === "string" && v.trim() === ""); }
    /* Pack PJ (PJ-01 L2): negatives render "-$1,234" (never "$-1,234")
       and a rounded -0 renders "$0" / "0.00%" (never "-0.00%"). */
    function mpMoney(n){ if (mpMissing(n)) return "—"; var v = Number(n); if (!isFinite(v)) return "—"; var r = Math.round(v); return r === 0 ? "$0" : (r < 0 ? "-$" : "$") + Math.abs(r).toLocaleString("en-US"); }
    function mpPct(v, dec){ if (mpMissing(v)) return "—"; var x = Number(v); if (!isFinite(x)) return "—"; var d = dec == null ? 2 : dec; var n = Number(x.toFixed(d)); return (n === 0 ? 0 : n).toFixed(d) + "%"; }
    /* Pack PJ (PJ-02 M3): the one numeric gate for stored/live figures —
       null/undefined/boolean/array/whitespace-string are absent; any
       other value is coerced with Number() and must be finite. Callers
       render the COERCED number, never the raw stored value. */
    function mpNum(v){
      if (v === null || v === undefined || typeof v === "boolean" || Array.isArray(v)) return null;
      if (typeof v === "string" && v.trim() === "") return null;
      var n = Number(v);
      return isFinite(n) ? n : null;
    }
    function mpDeltaHtml(v){
      if (mpMissing(v)) return "";
      var x = Number(v); if (!isFinite(x)) return "";
      var r = Math.round(x * 10) / 10; /* sign is chosen AFTER 1dp rounding: -0.04 renders "0.0%", never "-0.0%" */
      var cls = r < 0 ? "mp-down" : (r > 0 ? "mp-up" : "");
      return '<span class="' + cls + '" dir="ltr" style="unicode-bidi:isolate">' + (r > 0 ? "▲ +" : (r < 0 ? "▼ −" : "")) + Math.abs(r).toFixed(1) + "%</span>";
    }
    function mpDeltaSub(v){ var d = mpDeltaHtml(v); return d ? d + " " + esc(T().mp_yoy || "YoY") : ""; }
    function mpMonthLabel(ym, short){
      var parts = String(ym || "").split("-");
      var names = String(T().mp_months || "").split("|");
      var m = names[parseInt(parts[1], 10) - 1] || parts[1] || "";
      return short ? m : (m + " " + (parts[0] || "")).trim();
    }
    /* Pack J (MP-02 M1/M4): the dataset's month objects, null-safe, newest first.
       Pack PJ (PJ-01 M5 + PJ-02 M5): newest-first is now ENFORCED here —
       invalid month strings are dropped, duplicates by month removed
       (first wins), and the rest sorted DESC; every consumer inherits. */
    function mpMonths(){
      if (!mpStats || !Array.isArray(mpStats.months)) return [];
      var seen = {}, out = [];
      mpStats.months.forEach(function (m) {
        if (!m || typeof m !== "object") return;
        if (typeof m.month !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(m.month)) return;
        if (seen[m.month]) return;
        seen[m.month] = 1;
        out.push(m);
      });
      out.sort(function (a, b) { return a.month < b.month ? 1 : (a.month > b.month ? -1 : 0); });
      return out;
    }
    function mpLatestWith(block){
      var ms = mpMonths();
      for (var i = 0; i < ms.length; i++) { if (ms[i][block]) return ms[i]; }
      return null;
    }
    /* Pack PI (PI-04 M2): the snapshot is a fallback, not a time
       machine — a rates block older than ~2 months is omitted rather
       than shown beside live tiles with no age warning, and snapshot
       values must be real numbers (a stored string or NaN is absent,
       not a tile). Pack PJ (PJ-01 M6): a FUTURE month is rejected
       too — the client twin of the worker-side future bound. */
    function mpSnapRates(){
      var m = mpLatestWith("rates");
      if (!m) return null;
      var now = new Date();
      var cur = now.getFullYear() * 12 + now.getMonth();
      var parts = String(m.month || "").split("-");
      var sm = (+parts[0]) * 12 + ((+parts[1] || 1) - 1);
      if (!isFinite(sm) || sm > cur || cur - sm > 2) return null;
      return m.rates || null;
    }
    function mpSnapNum(v){ return (typeof v === "number" && isFinite(v)) ? v : null; }
    /* Pack PJ (PJ-03 leftover): plain text by contract — its only
       consumer is mpRateTile, which escapes its srcText. Do NOT escape
       here; that would double-escape. */
    function mpSnapSrc(dateVal){
      var s = T().mp_snapshot || "Snapshot";
      return dateVal ? s + " · " + dateVal : s;
    }
    /* Pack J (MP-02 H1/L1): retrieval dates are shown in Pacific time. */
    function mpVanDate(iso){
      /* Pack PJ2 (PJ-verify M1): a date-only string is a calendar
         date, not an instant — validate it with a Date.UTC round
         trip and return it AS-IS. (Pack PJ parsed it as the viewer's
         local noon and re-rendered it in Pacific time, which shifted
         it a day EARLY for viewers east of about UTC+4 — the HI/ZH
         audiences that fix was for.) An invalid calendar date is no
         date at all (""). Full timestamps still render in Pacific. */
      var s = String(iso || "").trim(); /* Pack PJ2b: trim before the date-only test, so a padded " 2026-10-30 " still takes the calendar path */
      var dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
      if (dm) {
        var uy = +dm[1], umo = +dm[2], ud = +dm[3];
        var u = new Date(Date.UTC(uy, umo - 1, ud));
        return (u.getUTCFullYear() === uy && u.getUTCMonth() === umo - 1 && u.getUTCDate() === ud) ? s : "";
      }
      var d = new Date(s);
      if (isNaN(d.getTime())) return s.slice(0, 10);
      try { return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Vancouver", year: "numeric", month: "2-digit", day: "2-digit" }).format(d); }
      catch (e) { return d.toISOString().slice(0, 10); }
    }
    /* Pack J (MP-02 M3): charts size to their container (300-640), so SVG
       text renders at true size on phones instead of being scaled down. */
    function mpChartWidth(mount){
      var w = mount && mount.clientWidth ? mount.clientWidth : 0;
      /* Pack PJ (PJ-02 L1): clientWidth includes horizontal padding —
         the SVG draws in the CONTENT box, so subtract it when the
         computed style is available. (PJ-01 M3: a chart first rendered
         while hidden keeps the 640 fallback until a resize or a
         tab-return re-render — see mpRenderCharts.) */
      if (w && typeof getComputedStyle === "function") {
        try {
          var cs = getComputedStyle(mount);
          var pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0;
          if (pl + pr > 0 && w - pl - pr > 0) w = w - pl - pr;
        } catch (e) {}
      }
      if (!w) w = 640;
      return Math.max(300, Math.min(640, w));
    }
    /* Pack J (MP-02 H4): every MP fetch goes through here — 10s timeout,
       any transport/parse failure resolves null (never rejects, never hangs). */
    function mpGet(path){
      return new Promise(function (resolve) {
        var settled = false;
        function fin(j){ if (!settled) { settled = true; resolve(j); } }
        /* Pack PJ (PJ-01 M1): the executor body is guarded — a
           synchronous throw (a missing fetch, a hostile stub) resolves
           null like any other transport failure, so the caller's
           completion callback always runs and mpLoading never sticks. */
        try {
          var ac = (typeof AbortController !== "undefined") ? new AbortController() : null;
          var tm = setTimeout(function () { if (ac) { try { ac.abort(); } catch (e) {} } fin(null); }, 10000);
          fetch(MP_API + path, ac ? { signal: ac.signal } : undefined)
            .then(function (r) { return r.json(); })
            .then(function (j) { clearTimeout(tm); fin(j || null); })
            .catch(function () { clearTimeout(tm); fin(null); });
        } catch (e) { fin(null); }
      });
    }
    /* Pack PJ2 (PJ-verify L5): a source-less block yields just the
       month label — no leading " · " separator. */
    function mpSrcLine(block, ym){ if (!block) return ""; var lbl = esc(mpMonthLabel(ym)); var src = block.source ? esc(block.source) : ""; var tm = '<time datetime="' + esc(ym) + '">' + lbl + "</time>"; return src ? src + " · " + tm : tm; }
    function mpTile(labelKey, value, subHtml, srcHtml){
      /* SB-5 F-084: stat tiles take h2 where they directly follow the page
         h1 (Market Pulse page) and stay h3 under the homepage band's own
         h2 section title — the level follows the document outline. */
      var tag = (typeof document !== "undefined" && document.getElementById && document.getElementById("market-pulse-band")) ? "h3" : "h2";
      return '<article class="mp-kpi"><' + tag + '>' + esc(T()[labelKey] || labelKey) + '</' + tag + '>' +
        '<p class="mp-val" dir="ltr" style="unicode-bidi:isolate">' + esc(value) + "</p>" +
        (subHtml ? '<p class="mp-sub">' + subHtml + "</p>" : "") +
        (srcHtml ? '<p class="mp-src">' + srcHtml + "</p>" : "") + "</article>";
    }
    function mpDrawBars(mount, figList, monthsDesc, board){
      if (!mount) return;
      if (mount.id) mpChartSeenW[mount.id] = mount.clientWidth || 0; /* Pack PJ2: the charts-only redraw keys off this */
      var t = T();
      /* Pack J (MP-02 M1/M2): only months carrying this board's type data
         count; the series is capped to the last 6 of them per board, and
         the figure list below reads the newest of those months. */
      var withBoard = (monthsDesc || []).filter(function (m) { return m && typeof m === "object" && m[board] && m[board].types; });
      var months = withBoard.slice(0, 6).reverse(); // oldest first; bars read as a series when more months arrive
      /* Pack PJ (PI close L5a): the boards' stored type sets are
         detached / townhouse / apartment. A condo type is validated
         and stored server-side but intentionally not charted here. */
      var typeKeys = ["detached", "townhouse", "apartment"];
      var rawRows = [], max = 0;
      /* Pack PJ (PJ-02 M1 + L4): chart rows pass the mpNum gate — the
         coerced number drives the max, the bar width and the label; a
         non-numeric or non-positive price is skipped, never compared
         as a string (numeric strings used to overflow lexically). */
      typeKeys.forEach(function (tk) {
        months.forEach(function (m) {
          var blk = m[board], tb = blk && blk.types && blk.types[tk];
          var price = tb ? mpNum(tb.price) : null;
          if (price !== null && price > 0) { rawRows.push({ tk: tk, month: m.month, price: price }); if (price > max) max = price; }
        });
      });
      /* Pack PJ (PJ-02 L12): no rows leaves a short per-board empty
         note in the mount instead of a silent clear. */
      if (!rawRows.length) { mount.innerHTML = '<p class="mp-src">' + esc(t.mp_no_data) + "</p>"; if (figList) figList.innerHTML = ""; return; }
      /* Pack PJ2 (PJ-verify L6): "latest" is the newest month with at
         least one VALID row — a newest month whose prices are all junk
         used to highlight nothing and leave the figure list carrying
         only its month line. */
      var latestMonth = null;
      for (var li = months.length - 1; li >= 0; li--) { if (rawRows.some(function (r) { return r.month === months[li].month; })) { latestMonth = months[li]; break; } }
      var rows = rawRows.map(function (r) { return { tk: r.tk, month: r.month, price: r.price, latest: !!latestMonth && r.month === latestMonth.month }; });
      /* Pack J (MP-02 M2/M3): container-sized viewBox; wider label column
         (short month suffix + smaller label font on narrow containers) so
         "Type · Month Year" labels no longer clip at the left edge. */
      var W = mpChartWidth(mount), small = W < 520;
      /* Pack PJ (PJ-02 H1 + M6): in the WIDE layout the latest
         month's bars always carry the FULL month label (it used to
         drop entirely when only one month was charted); a full label
         longer than 18 chars falls back to the short month suffix so
         it cannot clip at the left edge. Pack PJ2: the labels are
         computed BEFORE the geometry so labelW can be sized from the
         longest of them (PJ-verify H1). Pack PJ2c: in the SMALL
         layout the bar labels are the TYPE NAME ONLY — no month
         suffix on any group (see the PJ2c note at the shorten pass
         below); the month is named by the heading note above the
         charts, the per-board figure source lines and the chart's
         aria-label. */
      rows.forEach(function (r) {
        var typeName = t["mp_" + r.tk] || r.tk;
        var suffix = "";
        if (!small) {
          if (r.latest) suffix = mpMonthLabel(r.month, false);
          else if (months.length > 1) suffix = ((typeName + " · " + mpMonthLabel(r.month, false)).length > 18) ? mpMonthLabel(r.month, true) : mpMonthLabel(r.month, false);
        }
        r.lbl = typeName + (suffix ? " · " + suffix : "");
      });
      /* Pack PJ2b (PJ close H1): shorten instead of clamp. The cap
         is computed FIRST; when the latest group's full-month label
         (est. chars x 6.4) cannot fit the text space the cap leaves
         (capW - 8), the latest labels fall back to the SHORT month
         like the other groups — the full month stays in the figure
         source line below and in the chart's aria-label. labelW is
         then sized from the labels actually drawn, so it never has
         to choose between clipping a label and starving the bars.
         Pack PJ2c: a real-browser measurement (headless Chromium,
         production payloads) showed the ES short-month labels STILL
         clipped at 320/360/390px — real glyph widths exceed the
         chars x 6.4 estimate — so the small layout no longer puts
         any month on the bars at all (type name only, above), and
         this shorten pass now only guards the wide layout. */
      var capW = Math.floor(W * 0.46), baseW = small ? 132 : 168;
      var latestEst = 0;
      rows.forEach(function (r) { if (r.latest && r.lbl.length * 6.4 > latestEst) latestEst = r.lbl.length * 6.4; });
      if (latestEst > capW - 8) {
        rows.forEach(function (r) {
          if (!r.latest) return;
          var typeName = t["mp_" + r.tk] || r.tk;
          var sfx = mpMonthLabel(r.month, true);
          r.lbl = typeName + (sfx ? " · " + sfx : "");
        });
      }
      var longestLbl = 0;
      rows.forEach(function (r) { if (r.lbl.length > longestLbl) longestLbl = r.lbl.length; });
      /* Pack PJ2 (PJ-verify H1): labelW is sized from the LONGEST
         rendered label (est. 6.4px per char + padding), floored at
         the old fixed widths and capped at 46% of the chart so the
         bars keep room — the latest bar's full-month label is the
         longest and used to clip at the left edge on phones (the
         PJ-02 M6 problem returning through the PJ-02 H1 fix).
         Pack PJ2b: the longest is measured after the shorten pass
         above, on the labels actually drawn. */
      var labelW = Math.round(Math.min(Math.max(baseW, longestLbl * 6.4 + 16), capW)), valW = small ? 92 : 118, barH = 20, gap = 8, groupGap = 16;
      var height = 8, y = 8, parts = [];
      rows.forEach(function (r, i) { if (i && rows[i - 1].tk !== r.tk) height += groupGap; height += barH + gap; });
      var x0 = labelW, x1 = W - valW;
      rows.forEach(function (r, i) {
        if (i && rows[i - 1].tk !== r.tk) y += groupGap;
        var w = Math.max(2, (x1 - x0) * r.price / max);
        parts.push('<text x="' + (labelW - 8) + '" y="' + (y + barH - 6) + '" text-anchor="end" font-size="' + (small ? "11.5" : "12.5") + '" fill="var(--muted)">' + esc(r.lbl) + "</text>");
        parts.push('<rect x="' + x0 + '" y="' + y + '" width="' + w.toFixed(1) + '" height="' + barH + '" rx="4" fill="' + (r.latest ? "var(--spruce)" : "var(--brass)") + '"></rect>');
        parts.push('<text x="' + (x0 + w + 8) + '" y="' + (y + barH - 6) + '" font-size="13" font-weight="700" fill="var(--ink)">' + esc(mpMoney(r.price)) + "</text>");
        y += barH + gap;
      });
      mount.innerHTML = '<svg viewBox="0 0 ' + W + " " + height + '" role="img" style="direction:ltr" aria-label="' + esc((board === "gvr" ? t.mp_chart_gvr : t.mp_chart_fvreb) + (latestMonth ? " · " + mpMonthLabel(latestMonth.month, false) : "")) + '">' /* Pack PJ2b: the aria-label always names the full latest month, even when the drawn latest labels were shortened */ + parts.join("") + "</svg>";
      if (figList) {
        var latest = (latestMonth && latestMonth[board]) || {};
        figList.innerHTML = typeKeys.map(function (tk) {
          var tb = latest.types && latest.types[tk]; if (!tb) return "";
          var price = mpNum(tb.price); if (price === null || price <= 0) return "";
          return "<li><span>" + esc(t["mp_" + tk] || tk) + "</span><b>" + esc(mpMoney(price)) + (tb.yoyPct != null ? " " + mpDeltaHtml(tb.yoyPct) : "") + "</b></li>";
        }).join("");
        /* Pack PJ (PJ-02 H1): the figure list names its own month —
           the newest month carrying this board's types — so the
           figures never silently predate the heading note. */
        if (latestMonth && latestMonth[board]) figList.innerHTML += '<li class="mp-figsrc">' + mpSrcLine(latestMonth[board], latestMonth.month) + "</li>";
      }
    }
    function mpDrawPolicy(series){
      var mount = $("mpChartPolicy"); if (!mount) return;
      if (mount.id) mpChartSeenW[mount.id] = mount.clientWidth || 0; /* Pack PJ2: the charts-only redraw keys off this */
      var t = T();
      /* Pack PJ (PJ-03 L1): a non-array series is invalid input —
         clear the mount rather than throw and leave a stale chart. */
      if (!Array.isArray(series) || series.length < 2) { mount.innerHTML = ""; return; }
      /* Pack J (MP-02 M4): drop malformed points instead of poisoning the scale.
         Pack PJ (PJ-03 M5): a point needs a real date, and the series
         is plotted in ascending date order — a descending series used
         to highlight the OLDEST point as current. */
      var ptsIn = series.filter(function (p) { return p && typeof p[0] === "string" && /^\d{4}-\d{2}-\d{2}/.test(p[0]) && !mpMissing(p[1]) && isFinite(Number(p[1])); });
      ptsIn.sort(function (a, b) { return a[0] < b[0] ? -1 : (a[0] > b[0] ? 1 : 0); });
      if (ptsIn.length < 2) { mount.innerHTML = ""; return; }
      /* Pack J (MP-02 L4/M3): container-sized viewBox, padT 26 so the
         endpoint value never clips, and the axis labels/gridlines show the
         REAL data extremes (the scale may still pad a flat series). */
      var W = mpChartWidth(mount), H = 190, padL = 44, padR = 14, padT = 26, padB = 26;
      var vals = ptsIn.map(function (p) { return Number(p[1]); });
      var rawMn = Math.min.apply(null, vals), rawMx = Math.max.apply(null, vals);
      var mn = rawMn, mx = rawMx;
      if (mx - mn < 0.5) { var mid = (mx + mn) / 2; mn = mid - 0.25; mx = mid + 0.25; }
      var iw = W - padL - padR, ih = H - padT - padB;
      function X(i) { return padL + iw * i / (ptsIn.length - 1); }
      function Y(v) { return padT + ih * (1 - (v - mn) / (mx - mn)); }
      /* Pack PJ2 (PJ-verify ruling 2): the policy rate is a step
         function — the line steps AFTER each change point instead of
         ramping diagonally between them (a ramp implies a gradual
         move that never happened). X stays INDEX-spaced: the worker
         sends rate-change dates only, and true date spacing would
         compress long flat stretches illegibly — a conscious,
         recorded deviation; the series IS date-sorted above. */
      var step = "M " + X(0).toFixed(1) + "," + Y(Number(ptsIn[0][1])).toFixed(1);
      for (var si = 1; si < ptsIn.length; si++) step += " H " + X(si).toFixed(1) + " V " + Y(Number(ptsIn[si][1])).toFixed(1);
      var last = ptsIn[ptsIn.length - 1], first = ptsIn[0];
      var s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" style="direction:ltr" aria-label="' + esc(t.mp_policy_caption) + '">';
      s += '<line x1="' + padL + '" y1="' + Y(rawMx) + '" x2="' + (W - padR) + '" y2="' + Y(rawMx) + '" stroke="var(--line)"></line>';
      s += '<line x1="' + padL + '" y1="' + Y(rawMn) + '" x2="' + (W - padR) + '" y2="' + Y(rawMn) + '" stroke="var(--line)"></line>';
      s += '<text x="' + (padL - 6) + '" y="' + (Y(rawMx) + 4) + '" text-anchor="end" font-size="11.5" fill="var(--muted)">' + rawMx.toFixed(2) + "%</text>";
      s += '<text x="' + (padL - 6) + '" y="' + (Y(rawMn) + 4) + '" text-anchor="end" font-size="11.5" fill="var(--muted)">' + rawMn.toFixed(2) + "%</text>";
      s += '<path d="' + step + '" fill="none" stroke="var(--brass)" stroke-width="2.5"></path>';
      s += '<circle cx="' + X(ptsIn.length - 1) + '" cy="' + Y(Number(last[1])) + '" r="4" fill="var(--spruce)"></circle>';
      s += '<text x="' + X(ptsIn.length - 1) + '" y="' + (Y(Number(last[1])) - 10) + '" text-anchor="end" font-size="13" font-weight="700" fill="var(--ink)">' + Number(last[1]).toFixed(2) + "%</text>";
      s += '<text x="' + padL + '" y="' + (H - 6) + '" font-size="11.5" fill="var(--muted)">' + esc(first[0]) + "</text>";
      s += '<text x="' + (W - padR) + '" y="' + (H - 6) + '" text-anchor="end" font-size="11.5" fill="var(--muted)">' + esc(last[0]) + "</text>";
      mount.innerHTML = s + "</svg>" + '<p class="mp-src" style="margin-top:6px">' + esc(t.mp_policy_caption) + "</p>";
    }
    /* Pack PJ2 (PJ-verify M2): the chart stage of mpRenderStats, split
       out so the resize / tab-return / ResizeObserver path can redraw
       ONLY the charts — it never rebuilds tiles, the note or the
       sources (Pack PJ's mpRenderCharts claimed that but called the
       full mpRenderStats). */
    function mpDrawStatsCharts(months){
      mpDrawBars($("mpChartGvr"), $("mpFigGvr"), months, "gvr");
      mpDrawBars($("mpChartFvreb"), $("mpFigFvreb"), months, "fvreb");
    }
    function mpClearStatsCharts(){
      ["mpChartGvr", "mpChartFvreb", "mpFigGvr", "mpFigFvreb"].forEach(function (id) { var el = $(id); if (el) el.innerHTML = ""; });
    }
    function mpRedrawStatsCharts(){
      if (!mpStats || mpStats === MP_STATS_FAILED) return;
      var months = mpMonths();
      if (!months.length || !mpStatsHasTiles) { mpClearStatsCharts(); return; }
      mpSafe(function () { mpDrawStatsCharts(months); });
    }
    function mpRenderStats(){
      var box = $("mpKpis"); if (!box) return;
      var t = T();
      if (mpStats === undefined) return; /* Pack J (MP-02 H4): still loading — the baked tiles stay */
      if (mpStats === MP_STATS_FAILED) {
        /* Pack J (MP-02 H4): transport failure — the baked tiles stay and
           the note says the figures could not be refreshed (never the
           "no data" state, which is reserved for a loaded-but-empty set). */
        var fn = $("mpMonthNote"); if (fn) fn.textContent = t.mp_stats_unavailable;
        return;
      }
      var months = mpMonths();
      if (!months.length) {
        box.innerHTML = '<p class="note mp-nodata">' + esc(t.mp_no_data) + "</p>";
        var sc0 = $("mpSources"); if (sc0) sc0.innerHTML = "";
        mpClearStatsCharts();
        var nn = $("mpMonthNote"); if (nn) nn.textContent = t.mp_no_data;
        return;
      }
      /* Pack J (MP-02 M1): every tile reads the newest month that carries
         its own block; each tile's source line names that month, and the
         heading note claims a single month only when all tiles share it.
         Pack PJ (PJ-02 M4): block-level selection is DELIBERATE — a tile
         never falls back field-by-field, so a figure is never shown from
         an older month than the newest month carrying its block. */
      var bcM = mpLatestWith("bc"), gvM = mpLatestWith("gvr"), fvM = mpLatestWith("fvreb"), caM = mpLatestWith("canada");
      var usedMonths = {}, usedBlocks = [];
      /* Pack PJ (PJ-02 L5): use() ignores a month object without a
         valid month string (mpMonths already guarantees one). */
      function use(mo, blk){
        if (mo && typeof mo.month === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(mo.month)) usedMonths[mo.month] = 1;
        if (blk) usedBlocks.push(blk);
      }
      var tiles = "";
      /* Pack PJ (PJ-02 L2): the three render stages (tiles+note /
         charts / sources) run in separate mpSafe calls — a failure in
         one never takes the others down. */
      mpSafe(function () {
        /* Pack PJ (PJ-02 M3 + L7): one mpNum gate for all five tiles —
           the coerced number renders (sales rounded, months-of-
           inventory at 1dp), and a gated-out tile does NOT call use():
           it claims no month and lists no source. */
        var bcSales = bcM ? mpNum(bcM.bc.sales) : null;
        if (bcM && bcSales !== null) { use(bcM, bcM.bc); tiles += mpTile("mp_kpi_bc_sales", Math.round(bcSales).toLocaleString("en-US"), mpDeltaSub(bcM.bc.salesYoyPct), mpSrcLine(bcM.bc, bcM.month)); }
        var gvBench = gvM ? mpNum(gvM.gvr.benchmark) : null;
        if (gvM && gvBench !== null) { use(gvM, gvM.gvr); tiles += mpTile("mp_kpi_gvr_bench", mpMoney(gvBench), mpDeltaSub(gvM.gvr.benchmarkYoyPct), mpSrcLine(gvM.gvr, gvM.month)); }
        var fvBench = fvM ? mpNum(fvM.fvreb.benchmark) : null;
        if (fvM && fvBench !== null) { use(fvM, fvM.fvreb); tiles += mpTile("mp_kpi_fvreb_bench", mpMoney(fvBench), mpDeltaSub(fvM.fvreb.benchmarkYoyPct), mpSrcLine(fvM.fvreb, fvM.month)); }
        var gvSalr = gvM ? mpNum(gvM.gvr.salesToActivePct) : null;
        if (gvM && gvSalr !== null) { use(gvM, gvM.gvr); tiles += mpTile("mp_kpi_salr", mpPct(gvSalr, 1), esc(t.mp_salr_sub), mpSrcLine(gvM.gvr, gvM.month)); }
        var caInv = caM ? mpNum(caM.canada.monthsInventory) : null;
        if (caM && caInv !== null) { use(caM, caM.canada); tiles += mpTile("mp_kpi_moi", caInv.toFixed(1), esc(t.mp_moi_sub), mpSrcLine(caM.canada, caM.month)); }
        box.innerHTML = tiles || '<p class="note mp-nodata">' + esc(t.mp_no_data) + "</p>";
        /* Pack PJ (PJ-02 L3): no tiles -> the note says no data (never
           the "latest data" claim) and the charts stage is skipped. */
        var mKeys = Object.keys(usedMonths);
        var note = $("mpMonthNote");
        if (note) note.textContent = !tiles ? t.mp_no_data : (mKeys.length === 1 ? fill(t.mp_data_for, { month: mpMonthLabel(mKeys[0]) }) : t.mp_data_latest);
      });
      /* Pack PJ2 (PJ-verify M2 + L7): the tiles flag is recorded for
         the charts-only redraw path, and an empty tiles state CLEARS
         the charts — previously rendered charts used to persist over
         the "no data" tiles. */
      mpStatsHasTiles = !!tiles;
      if (!tiles) mpClearStatsCharts();
      if (tiles) mpSafe(function () {
        mpDrawStatsCharts(months);
        /* The charts/figures read the newest month carrying each
           board's types — those blocks join the sources list below. */
        ["gvr", "fvreb"].forEach(function (board) {
          for (var i = 0; i < months.length; i++) { if (months[i][board] && months[i][board].types) { usedBlocks.push(months[i][board]); break; } }
        });
      });
      mpSafe(function () {
        var sc = $("mpSources");
        if (!sc) return;
        /* Pack PJ (PJ-02 M2): the sources list is built from what
           actually rendered — the blocks behind the visible tiles and
           the chart/figure board months, plus the rates block behind
           whichever rates tiles are on the page (the dataset snapshot
           when snapshot tiles show, else the live payload's own
           source). Dedup key = source + sourceDate. */
        var blocks = usedBlocks.slice();
        var snapB = mpSnapRates();
        var snapShown = false;
        if (snapB) {
          if (!(mpRates && mpRates.ok)) snapShown = mpSnapNum(snapB.policyRate) !== null || mpSnapNum(snapB.prime) !== null;
          if (!snapShown) {
            var bd = typeof snapB.bestRatesDate === "string" ? snapB.bestRatesDate : "";
            snapShown = typeof snapB.bestSource === "string" && snapB.bestSource !== "" && bd !== "" && (mpSnapNum(snapB.bestFixed5) !== null || mpSnapNum(snapB.bestVariable5) !== null);
          }
          /* Pack PJ2 (PJ-verify L8): a snapshot FALLBACK tile beside
             live tiles (the live policy/prime value unusable) also
             puts the snapshot's source on the list. */
          if (!snapShown && mpRates && mpRates.ok) {
            var polBad = !mpRates.policy || mpNum(mpRates.policy.value) === null;
            var priBad = !mpRates.prime || mpNum(mpRates.prime.value) === null;
            if ((polBad && mpSnapNum(snapB.policyRate) !== null) || (priBad && mpSnapNum(snapB.prime) !== null)) snapShown = true;
          }
        }
        if (snapShown) blocks.push(snapB);
        else if (mpRates && mpRates.ok && mpRates.source) blocks.push({ source: mpRates.source, sourceDate: (mpRates.policy && mpRates.policy.date) || "" });
        var seen = {}, items = [];
        blocks.forEach(function (b) {
          if (!b || !b.source) return;
          var key = b.source + "|" + (b.sourceDate || "");
          if (seen[key]) return;
          seen[key] = 1;
          items.push("<li>" + esc(b.source) + " — " + mpTimeEl(b.sourceDate || "") + "</li>");
        });
        sc.innerHTML = items.length ? "<ul>" + items.join("") + "</ul>" : "";
      });
    }
    /* SB-5 F-084: machine-readable dates in rendered source lines. */
    function mpTimeEl(d){
      return /^\d{4}-\d{2}(-\d{2})?$/.test(d || "") ? '<time datetime="' + esc(d) + '">' + esc(d) + "</time>" : esc(d || "");
    }
    function mpTimeWrap(s){
      return esc(s).replace(/\d{4}-\d{2}-\d{2}/g, function (d) { return '<time datetime="' + d + '">' + d + "</time>"; });
    }
    function mpRateTile(labelKey, value, srcText){
      return '<article class="mp-kpi"><h3>' + esc(T()[labelKey] || labelKey) + '</h3>' +
        '<p class="mp-val" dir="ltr" style="unicode-bidi:isolate">' + esc(value) + "</p>" +
        '<p class="mp-src">' + mpTimeWrap(srcText) + "</p></article>";
    }
    function mpRenderRates(){
      var box = $("mpRatesTiles"); if (!box) return;
      if (mpRates === undefined) return; /* Pack J (MP-02 H4): still loading — leave the section as-is */
      var t = T();
      /* Pack J (MP-02 M1) + Pack PI (PI-04 M2): the snapshot is the
         newest month WITH a rates block, inside the age window. */
      var snap = mpSnapRates();
      var tiles = "", msg = "", warn = false;
      /* Pack J (MP-02 H1): live tiles carry a per-tile stale marker when
         the worker is serving cached rates. */
      var staleTag = (mpRates && mpRates.stale) ? " · " + t.mp_stale_short : "";
      if (mpRates && mpRates.ok) {
        /* Pack PJ (PJ-03 M1/M2): live values pass the mpNum gate, and
           the policy tile takes the same snapshot fallback prime has
           always had — hub and band no longer disagree when the live
           policy value is unusable. */
        var polN = mpRates.policy ? mpNum(mpRates.policy.value) : null;
        if (polN !== null) tiles += mpRateTile("mp_policy", mpPct(polN), "Bank of Canada · " + (mpRates.policy.date || "") + staleTag);
        else if (snap && mpSnapNum(snap.policyRate) !== null) tiles += mpRateTile("mp_policy", mpPct(snap.policyRate), mpSnapSrc(snap.policyDate || snap.sourceDate || ""));
        /* Pack I (MP-01 M3): prime / bond5 may arrive null (their Valet
           series missing or older than its freshness cap — the worker
           reports them in mpRates.missing). Degrade per tile: prime
           falls back to the dated dataset snapshot (labelled as such,
           like the no-live-data path below); the bond has no snapshot
           counterpart, so its tile is omitted rather than faked. */
        var priN = mpRates.prime ? mpNum(mpRates.prime.value) : null;
        if (priN !== null) tiles += mpRateTile("mp_prime", mpPct(priN), "Bank of Canada · " + (mpRates.prime.date || "") + staleTag);
        else if (snap && mpSnapNum(snap.prime) !== null) tiles += mpRateTile("mp_prime", mpPct(snap.prime), mpSnapSrc(snap.primeDate || snap.sourceDate || ""));
        var bonN = mpRates.bond5 ? mpNum(mpRates.bond5.value) : null;
        if (bonN !== null) tiles += mpRateTile("mp_bond5", mpPct(bonN), "Bank of Canada · " + (mpRates.bond5.date || "") + staleTag);
        /* Pack PI (PI-04 M4): a malformed chart payload must not
           take the tiles down with it. */
        try { mpDrawPolicy(mpRates.policySeries); } catch (e) {}
        /* Pack J (MP-02 L1): the retrieval date is Pacific, not UTC. */
        /* Pack PJ (PJ-03 L4): an empty retrieval date omits the date
           clause entirely — the stale case falls back to the plain
           unavailable note, the live case shows no note. */
        var fetchedD = mpVanDate(mpRates.fetchedAt);
        if (mpRates.stale) { msg = fetchedD ? fill(t.mp_stale_note, { date: fetchedD }) : t.mp_unavailable_note; warn = true; }
        else if (fetchedD) msg = fill(t.mp_live_note, { date: fetchedD });
        /* Pack PI (PI-04 M3): a series the worker reported missing
           and no snapshot filled is named, not silently absent. */
        if (Array.isArray(mpRates.missing) && mpRates.missing.length) {
          var missNames = [];
          if (mpRates.missing.indexOf("prime") !== -1 && !(snap && mpSnapNum(snap.prime) !== null)) missNames.push(t.mp_prime || "Prime rate");
          if (mpRates.missing.indexOf("bond5") !== -1) missNames.push(t.mp_bond5 || "5-year bond");
          if (missNames.length) { msg = (msg ? msg + " " : "") + fill(t.mp_rates_missing || "Not currently available: {names}.", { names: missNames.join(", ") }); warn = true; }
        }
      } else {
        if (snap && mpSnapNum(snap.policyRate) !== null) tiles += mpRateTile("mp_policy", mpPct(snap.policyRate), mpSnapSrc(snap.policyDate || snap.sourceDate || ""));
        if (snap && mpSnapNum(snap.prime) !== null) tiles += mpRateTile("mp_prime", mpPct(snap.prime), mpSnapSrc(snap.primeDate || snap.sourceDate || ""));
        try { mpDrawPolicy(null); } catch (e) {}
        msg = t.mp_unavailable_note; warn = true;
      }
      /* Pack J (MP-02 M6): advertised-rate tiles render ONLY when the
         snapshot names both a source and a date — no fallback attribution,
         no dangling separators. */
      /* Pack PJ (PI close L2 + PJ-03 L3): the advertised-rate date is
         the rates-specific bestRatesDate only (no sourceDate fallback),
         and both the source and the date must be real strings. */
      var bestDate = snap && typeof snap.bestRatesDate === "string" ? snap.bestRatesDate : "";
      var bestOk = !!snap && typeof snap.bestSource === "string" && snap.bestSource !== "" && bestDate !== "";
      if (snap && mpSnapNum(snap.bestFixed5) !== null && bestOk) tiles += mpRateTile("mp_fixed5", mpPct(snap.bestFixed5), snap.bestSource + " · " + bestDate + " · " + t.mp_snapshot);
      if (snap && mpSnapNum(snap.bestVariable5) !== null && bestOk) tiles += mpRateTile("mp_variable5", mpPct(snap.bestVariable5), snap.bestSource + " · " + bestDate + " · " + t.mp_snapshot);
      /* Pack PJ (PJ-03 M3): overwrite only when something rendered —
         a failure with no snapshot keeps the baked tiles (the note
         below still updates). */
      if (tiles) box.innerHTML = tiles;
      var msgEl = $("mpRatesMsg");
      if (msgEl) { msgEl.textContent = msg || ""; msgEl.className = "mp-msg" + (warn ? " warn" : ""); }
    }
    function mpRenderBandRate(){
      var tile = $("mpBandPolicy"); if (!tile) return; /* homepage band only; no-op on the hub page */
      var t = T();
      var val = null, src = "", liveStale = false;
      var bandPol = (mpRates && mpRates.ok && mpRates.policy) ? mpNum(mpRates.policy.value) : null;
      if (bandPol !== null) {
        val = bandPol;
        src = "Bank of Canada · " + esc(mpRates.policy.date || "") + (mpRates.stale ? " · " + esc(t.mp_stale_short) : "");
        liveStale = !!mpRates.stale;
      } else {
        var snap = mpSnapRates();
        if (snap && mpSnapNum(snap.policyRate) !== null) { val = snap.policyRate; var sd = snap.policyDate || snap.sourceDate || ""; src = esc(t.mp_snapshot || "") + (sd ? " · " + esc(sd) : ""); }
      }
      if (val == null) return; /* no data: keep the baked tile */
      /* Pack J (MP-02 H1): the band carries the same stale warning as the
         hub, with the retrieval date in Pacific time. */
      /* Pack PJ2 (PJ-verify L1/L2): an unusable retrieval date makes
         the band dateless too (the plain unavailable note), like the
         hub — never "as of " with an empty date. */
      var bandDate = liveStale ? mpVanDate(mpRates.fetchedAt) : "";
      var staleHtml = liveStale ? '<p class="mp-msg warn">' + esc(bandDate ? fill(t.mp_stale_note, { date: bandDate }) : t.mp_unavailable_note) + "</p>" : "";
      tile.innerHTML = "<h3>" + esc(t.mp_policy || "mp_policy") + '</h3><p class="mp-val" dir="ltr" style="unicode-bidi:isolate">' + esc(mpPct(val)) + '</p><p class="mp-src">' + src + "</p>" + staleHtml;
    }
    function mpRenderAll(){ mpSafe(mpRenderStats); mpSafe(mpRenderRates); mpSafe(mpRenderBandRate); }
    /* Pack J (MP-02 H4): the two endpoints load and render INDEPENDENTLY —
       a hung or failed rates request never blocks the statistics, and a
       failed part retries (after a 30s backoff) on the next entry: a
       language switch (applyLang calls renderMarketPulse) or tab focus. */
    function renderMarketPulse(){
      if (!$("mpKpis")) return;
      if (mpStats !== undefined && mpRates !== undefined && !mpStatsFailed && !mpRatesFailed) { mpRenderAll(); return; }
      if (mpLoading) { mpRenderAll(); return; }
      /* Pack PJ (PJ-01 L1): the retry backoff is per part — one part's
         backoff never blocks the other part's retry. */
      var statsDue = mpStats === undefined || (mpStatsFailed && Date.now() >= mpRetryAtStats);
      var ratesDue = mpRates === undefined || (mpRatesFailed && Date.now() >= mpRetryAtRates);
      if (!statsDue && !ratesDue) { mpRenderAll(); return; }
      mpLoading = true;
      var note = $("mpMonthNote");
      if (note && mpStats === undefined) note.textContent = T().mp_loading;
      var pending = 0;
      function done(){ pending--; if (pending <= 0) mpLoading = false; }
      if (statsDue) {
        pending++;
        mpGet("/api/market/stats").then(function (j) {
          /* Pack PJ (PJ-01 M2): one success rule — a payload counts as
             data only when ok is set AND months is an array; anything
             else (including a 5xx JSON body) takes the failure path. */
          if (j && j.ok && Array.isArray(j.months)) { mpStats = j; mpStatsFailed = false; }
          else { mpStatsFailed = true; mpRetryAtStats = Date.now() + 30000; if (mpStats === undefined) mpStats = MP_STATS_FAILED; }
          /* Pack PJ (PJ-03 H1): BOTH completion callbacks render
             everything (the renderers are idempotent) — the snapshot
             tiles need the stats payload, which may land after rates. */
          mpRenderAll(); done();
        });
      }
      if (ratesDue) {
        pending++;
        mpGet("/api/market/rates").then(function (j) {
          /* Pack PJ (PJ-01 M2 + PJ-03 L13): rates success means
             ok === true exactly. A worker 503 { ok: false } body is
             still stored for rendering (the unavailable state plus
             any snapshot) AND marked failed, so it retries after the
             backoff instead of sticking as a permanent "success". */
          if (j && j.ok === true) { mpRates = j; mpRatesFailed = false; }
          else { mpRatesFailed = true; mpRetryAtRates = Date.now() + 30000; if (j) mpRates = j; else if (mpRates === undefined) mpRates = { ok: false }; }
          mpRenderAll(); done();
        });
      }
    }
    /* Pack PJ2 (PJ-verify L4): retries fire only when their backoff
       has actually expired — a focus during the backoff used to run a
       full no-op re-render. */
    window.addEventListener("focus", function () { if ((mpStatsFailed && Date.now() >= mpRetryAtStats) || (mpRatesFailed && Date.now() >= mpRetryAtRates)) renderMarketPulse(); });
    /* Pack PJ2 (PJ-verify M2): chart-only redraw, shared by resize,
       tab-return and the ResizeObserver below. The stats side redraws
       ONLY the charts (mpRedrawStatsCharts — tiles, note and sources
       are never rebuilt here); the sentinel is identity-compared, so
       a payload's own failed field can no longer gate it; the rates
       side redraws ONLY the policy chart and only when its mount and
       series exist. Each chart redraws only when its mount's content
       width actually changed since it was last drawn. */
    function mpRenderCharts(){
      var cg = $("mpChartGvr"), cf = $("mpChartFvreb");
      if ((cg && mpWidthChanged(cg)) || (cf && mpWidthChanged(cf))) mpRedrawStatsCharts();
      var pm = $("mpChartPolicy");
      if (mpRates !== undefined && pm && mpRates.policySeries && mpWidthChanged(pm)) { try { mpDrawPolicy(mpRates.policySeries); } catch (e) {} }
    }
    /* Pack J (MP-02 M3): charts re-render at the new container width
       on resize (debounced). Pack PJ2: the mpLastInnerW guard is gone
       — mpRenderCharts itself ignores mounts whose content width did
       not change, so a height-only resize (mobile URL-bar scroll)
       costs nothing and needs no window-width bookkeeping. */
    var mpResizeTm = null;
    window.addEventListener("resize", function () {
      clearTimeout(mpResizeTm);
      mpResizeTm = setTimeout(mpRenderCharts, 200);
    });
    /* Pack PJ2 (PJ-verify ruling 3): a ResizeObserver on the chart
       mounts — a chart first drawn inside a hidden container
       (clientWidth 0, fallback width) redraws when the container is
       revealed, which neither the window resize nor visibilitychange
       reliably signals. Feature-detected; the resize listener above
       stays as the fallback. */
    if (typeof ResizeObserver === "function") {
      try {
        var mpRO = new ResizeObserver(function () { clearTimeout(mpResizeTm); mpResizeTm = setTimeout(mpRenderCharts, 120); });
        ["mpChartGvr", "mpChartFvreb", "mpChartPolicy"].forEach(function (id) { var el = $(id); if (el) mpRO.observe(el); });
      } catch (e) {}
    }
    /* Pack PJ (PJ-01 L4): a mobile tab-return does not fire focus —
       visibilitychange runs the same retry path as focus AND
       re-renders the charts once (a chart first rendered while the
       tab was hidden used the fallback width). Pack PJ2 (PJ-verify
       L4): when a retry is due, renderMarketPulse already re-renders
       everything, so the charts path runs only otherwise — no more
       double render on tab-return. */
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) return;
      var due = (mpStatsFailed && Date.now() >= mpRetryAtStats) || (mpRatesFailed && Date.now() >= mpRetryAtRates);
      if (due) renderMarketPulse();
      else mpRenderCharts();
    });
    window.openListing = function(){ window.location.href = "listings.html"; };
    function renderFeatured(){
      $("featuredGrid").innerHTML = LISTINGS.map(function(l){ return cardHTML(l, null); }).join("");
      /* FIX-C1 #11 (Campaign 1): the hero counts are derived from the
         listings data itself at runtime \u2014 never a hardcode that can
         drift from the data. */
      try {
        var nCities = {}; LISTINGS.forEach(function(l){ nCities[l.city] = 1; });
        var sL = document.querySelector('[data-i18n="stat_listings"]'), sC = document.querySelector('[data-i18n="stat_cities"]');
        if (sL && sL.parentElement) { var bL = sL.parentElement.querySelector("b"); if (bL) bL.textContent = String(LISTINGS.length); }
        if (sC && sC.parentElement) { var bC = sC.parentElement.querySelector("b"); if (bC) bC.textContent = String(Object.keys(nCities).length); }
      } catch(e){}
    }
    /* ---------- language ---------- */
    function applyLang(next, save){
      lang = next; var t = T();
      document.documentElement.lang = lang === "zh" ? "zh-CN" : lang;
      document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
      $("langSel").value = lang;
      if (save) { try { localStorage.setItem("erfan-re-lang", lang); } catch(e){} }
      document.querySelectorAll("[data-i18n]").forEach(function(el){ var k = el.getAttribute("data-i18n"); if (t[k]) el.textContent = t[k]; });
      document.querySelectorAll("[data-i18n-ph]").forEach(function(el){ var k = el.getAttribute("data-i18n-ph"); if (t[k]) el.setAttribute("placeholder", t[k]); });
      /* RANKIFY-FIXPACK-3 (round-2 verdict M3): elements carrying
         data-i18n-href get their href rewritten from the same
         dictionary, so an in-page language switch moves the FAQ
         links to the newly selected language's pages as well as
         translating their text. The home-summary FAQ anchors carry
         data-i18n-href="hs_a2_href" / "hs_a3_href"; the per-language
         href values live in overlay-15.js next to the link texts.
         No other element carries data-i18n-href today, so this loop
         is a no-op everywhere else on the page. */
      document.querySelectorAll("[data-i18n-href]").forEach(function(el){ var k = el.getAttribute("data-i18n-href"); if (t[k]) el.setAttribute("href", t[k]); });
      $("nlLang").value = lang;
      if (window.__applyPortalTexts) window.__applyPortalTexts();
      renderAssistantLang(); renderFeatured(); renderMarketPulse();
      if (window.__applyPortalTexts) window.__applyPortalTexts();
    }
    $("langSel").addEventListener("change", function(){ applyLang(this.value, true); });
    /* ---- portal-managed data: merge + settings application ---- */
    function mergePortalListings(){
      var d = window.__portalListings;
      if (!d || !d.ok) return;
      (Array.isArray(d.deleted) ? d.deleted : []).forEach(function(mls){
        for (var i = LISTINGS.length - 1; i >= 0; i--) if (LISTINGS[i].mls === mls) LISTINGS.splice(i, 1);
      });
      (Array.isArray(d.listings) ? d.listings : []).forEach(function(rec){
        if (!rec || typeof rec !== "object" || typeof rec.mls !== "string" || !/^[A-Za-z0-9_-]{1,32}$/.test(rec.mls)) return;
        if (!rec.photo || typeof rec.photo !== "string" || /["'\s<>]/.test(rec.photo) || (/:/.test(rec.photo) && !/^https:\/\//i.test(rec.photo))) rec.photo = "photos/hero.webp";
        if (typeof rec.desc === "string") rec.desc = { en: rec.desc };
        if (!rec.desc || typeof rec.desc !== "object") rec.desc = { en: "" };
        ["en","fa","hi","zh","es"].forEach(function(L){ if (typeof rec.desc[L] !== "string") rec.desc[L] = (L === "en" ? "" : rec.desc.en || ""); });
        var num = function(v, d){ var n = Number(v); return isFinite(n) ? n : d; };
        rec.price = num(rec.price, 0);
        if (!(rec.price > 0)) return; /* a portal record without a usable price is dropped, never rendered */
        rec.beds = num(rec.beds, 0); rec.baths = num(rec.baths, 0); rec.sqft = num(rec.sqft, 0);
        rec.lot = (rec.lot == null ? null : num(rec.lot, null)); rec.year = num(rec.year, 0) || null;
        rec.strata = (rec.strata == null ? null : num(rec.strata, null)); rec.tax = num(rec.tax, 0);
        rec.dom = num(rec.dom, 0); rec.stalls = num(rec.stalls, 0);
        if (rec.originalPrice != null) rec.originalPrice = num(rec.originalPrice, 0);
        if (!Array.isArray(rec.features)) rec.features = [];
        rec.features = rec.features.filter(function(f){ return typeof f === "string"; });
        if (typeof rec.listed !== "string") rec.listed = "";
        if (typeof rec.street !== "string") rec.street = "";
        if (typeof rec.city !== "string") rec.city = "";
        if (typeof rec.postal !== "string") rec.postal = "";
        if (["condo", "townhouse", "house"].indexOf(rec.type) === -1) rec.type = "condo";
        if (["underground", "garage", "carport", "street", "none"].indexOf(rec.parking) === -1) rec.parking = "none";
        if (rec.status == null || rec.status === "") rec.status = "active"; else if (rec.status !== "active" && rec.status !== "pending" && rec.status !== "sold") { if (window.console && console.warn) console.warn("portal listing dropped: unknown status " + JSON.stringify(rec.status) + " for " + rec.mls); return; }
        if (rec.pt !== "presale") rec.pt = "resale";
        rec.sample = true; /* RANKIFY-FIXPACK-10 DELTA M1 (A1 verdict): pre-licence, EVERY portal record is sample data — force the flag at merge time so a portal record can never render with an "Active" status or without the sample label. The m_mls / ask_subject sample-ID wording in bundle-shared (apply-bundle-labels) is therefore correct for portal records too. The licence-day flip pack revisits this line. */
        var ix = -1;
        for (var i = 0; i < LISTINGS.length; i++) if (LISTINGS[i].mls === rec.mls) ix = i;
        if (ix >= 0) LISTINGS[ix] = rec; else LISTINGS.push(rec);
      });
    }
    function applyPortalVars(){
      var s = window.__portalSettings;
      if (!s) return;
      var rateN = Number(s.rate);
      if (isFinite(rateN) && rateN > 0 && rateN < 30) window.__portalRate = rateN;
      if (s.slots && s.slots.start && s.slots.end) {
        var toMin = function(x){ var p = String(x).split(":"); return (+p[0]) * 60 + (+p[1]); };
        var a = toMin(s.slots.start), b = toMin(s.slots.end);
        var step = Number(s.slots.step) || 30;
        step = Math.min(240, Math.max(5, step));
        var out = [];
        if (isFinite(a) && isFinite(b) && b > a) {
          for (var t = a; t <= b && out.length < 200; t += step) out.push(String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"));
        }
        if (out.length) window.__portalSlots = out;
      }
    }
    function replaceSiteText(oldStr, newStr){
      if (!oldStr || !newStr || oldStr === newStr || !document.body) return;
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      var nodes = [];
      while (walker.nextNode()) {
        var n = walker.currentNode;
        if (n.parentNode && /SCRIPT|STYLE|TEXTAREA/.test(n.parentNode.nodeName)) continue;
        if (n.nodeValue.indexOf(oldStr) !== -1) nodes.push(n);
      }
      nodes.forEach(function(n){ n.nodeValue = n.nodeValue.split(oldStr).join(newStr); });
      if (document.title.indexOf(oldStr) !== -1) document.title = document.title.split(oldStr).join(newStr);
    }
    function replaceRateText(newStr){
      if (!newStr || !document.body) return;
      var apS = window.__appliedSite || (window.__appliedSite = {});
      var from = apS.rate || "4.79";
      if (from === newStr) { apS.rate = newStr; return; }
      var re;
      try { re = new RegExp("(?<![0-9.,])" + from.replace(/\./g, "\\.") + "(?![0-9])", "g"); } catch (e) { return; }
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      var nodes = [];
      while (walker.nextNode()) {
        var n = walker.currentNode;
        if (n.parentNode && /SCRIPT|STYLE|TEXTAREA/.test(n.parentNode.nodeName)) continue;
        if (n.nodeValue.indexOf(from) !== -1) nodes.push(n);
      }
      nodes.forEach(function(n){ n.nodeValue = n.nodeValue.replace(re, function(){ return newStr; }); });
      apS.rate = newStr;
    }
    window.__applyPortalTexts = function(){
      var s = window.__portalSettings;
      if (!s) return;
      var lg = lang === "zh" ? "zh" : lang;
      var apS = window.__appliedSite || (window.__appliedSite = {});
      if (s.email){ if (!apS.email) replaceSiteText("info@ehrealtybc.com", s.email); else if (apS.email !== s.email) replaceSiteText(apS.email, s.email); apS.email = s.email; }
      if (s.brand){ apS.brandPrev = apS.brand || ""; if (!apS.brand) replaceSiteText("EH REALTY", s.brand); else if (apS.brand !== s.brand) replaceSiteText(apS.brand, s.brand); apS.brand = s.brand; }
      if (s.rate) replaceRateText(String(s.rate));
      if (s.email) document.querySelectorAll('a[href^="mailto:"]').forEach(function(a){ a.setAttribute("href", "mailto:" + s.email); });
      if (s.brand) { var og = document.querySelector('meta[property="og:title"]'); if (og) og.setAttribute("content", (og.getAttribute("content") || "").split(apS.brandPrev || "EH REALTY").join(s.brand)); }
      var hero = s.hero || {}, title = (hero.title || {})[lg], sub = (hero.sub || {})[lg];
      var h1 = document.querySelector(".hero h1"), hp = document.querySelector(".hero .inner p");
      if (h1 && title) h1.textContent = title;
      if (hp && sub) hp.textContent = sub;
      var bg = document.querySelector(".hero img.bg");
      var hpStr = String(s.heroPhoto || "");
      if (bg && hpStr && (/^https:\/\//.test(hpStr) || /^data:image\//.test(hpStr) || hpStr.indexOf(":") === -1)) bg.src = hpStr;
      var ann = (s.announcement || {})[lg] || (s.announcement || {}).en || "";
      var annKey = (s.announcement || {}).en || ann;
      var bar = document.getElementById("annBar");
      var closed = "";
      try { closed = sessionStorage.getItem("annClosed") || ""; } catch (e) {}
      if (ann && closed !== annKey) {
        if (!bar) {
          bar = document.createElement("div");
          bar.id = "annBar";
          bar.setAttribute("style", "background:#C9A24B;color:#0B0B0B;text-align:center;padding:9px 44px 9px 14px;font-size:14.5px;font-weight:600;position:relative");
          bar.innerHTML = '<span id="annTxt"></span><button type="button" aria-label="Close" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);background:none;border:0;font-size:17px;cursor:pointer;color:#0B0B0B">✕</button>';
          bar.querySelector("button").addEventListener("click", function(){ try { sessionStorage.setItem("annClosed", bar.dataset.annKey || ""); } catch (e) {} bar.remove(); });
          var hdr = document.querySelector("header");
          if (hdr && hdr.parentNode) hdr.parentNode.insertBefore(bar, hdr);
          else if (document.body) document.body.insertBefore(bar, document.body.firstChild);
        }
        bar.dataset.annKey = annKey;
        document.getElementById("annTxt").textContent = ann;
      } else if (bar && !ann) { bar.remove(); }
      if (s.rate && !window.__rateTouched) {
        ["cRate", "bvRate", "ivRate", "afRate"].forEach(function(id){
          var el = document.getElementById(id);
          if (el) {
            el.value = s.rate;
            if (!el.__rateBound) { el.__rateBound = true; el.addEventListener("input", function(){ window.__rateTouched = true; }); }
          }
        });
        calc(); bvrCalc(); affordCalc(); investCalc();
      }
      if (s.phone) {
        var mail = document.querySelector("a.mail");
        if (mail && mail.parentNode && !document.getElementById("pubPhone")) {
          var p = document.createElement("p");
          p.id = "pubPhone";
          p.innerHTML = '📞 <a class="mail" href="tel:" style="color:inherit"></a>';
          var a = p.querySelector("a");
          a.href = "tel:" + String(s.phone).replace(/[^+0-9]/g, "");
          a.textContent = String(s.phone);
          mail.parentNode.parentNode.insertBefore(p, mail.parentNode.nextSibling);
        }
      }
    };
    function portalBoot(){
      try { mergePortalListings(); } catch (e) {}
      try { applyPortalVars(); } catch (e) {}
      applyLang(lang, false);
    }
    window.__portalReapply = portalBoot;
    if (window.__portalReady) {
      window.__portalReady.then(portalBoot, portalBoot);
    } else {
      applyLang(lang, false);
    }
    /* Lightweight first-party traffic stats for the private admin portal.
       Sends aggregate counts only (page, event, language, referrer host) — no cookies, no personal data. */
    (function(){
      try {
        var TRACK = "https://api.ehrealtybc.com/api/track";
        function curLang(){ try { return localStorage.getItem("erfan-re-lang") || document.documentElement.lang || "en"; } catch(e){ return document.documentElement.lang || "en"; } }
        function pageName(){ var p = (location.pathname || "").split("/").pop(); return p || "index.html"; }
        function send(o){
          try {
            o.page = pageName();
            if (!o.lang) o.lang = curLang();
            var b = JSON.stringify(o);
            if (navigator.sendBeacon) { navigator.sendBeacon(TRACK, new Blob([b], { type: "text/plain" })); }
            else { fetch(TRACK, { method: "POST", body: b, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(function(){}); }
          } catch(e){}
        }
        var refHost = "";
        try { if (document.referrer) refHost = new URL(document.referrer).hostname; } catch(e){}
        if (refHost && refHost !== location.hostname) send({ type: "pageview", ref: refHost });
        else send({ type: "pageview" });
        if (typeof window.openListing === "function") {
          var _ol = window.openListing;
          window.openListing = function(mls){ if (!window.__langSwitch) send({ type: "event", event: "listing_view", listingId: mls }); return _ol.apply(this, arguments); };
        }
        if (typeof window.openTour === "function") {
          var _ot = window.openTour;
          window.openTour = function(mls){ send({ type: "event", event: "tour_view", listingId: mls }); return _ot.apply(this, arguments); };
        }
        var fab = document.getElementById("aiFab"), panel = document.getElementById("aiPanel");
        if (fab && panel) {
          fab.addEventListener("click", function(){
            setTimeout(function(){ if (panel.classList.contains("open")) send({ type: "event", event: "chat_open" }); }, 60);
          });
        }
        var lastLang = curLang();
        new MutationObserver(function(){
          var l = curLang();
          if (l !== lastLang) { lastLang = l; send({ type: "event", event: "lang_set", lang: l }); }
        }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
      } catch(e){}
    })();
    /* ---------- visitor accounts · saved homes & searches · viewing booking ---------- */
    (function(){
      try {
        var API = "https://api.ehrealtybc.com";
        var VIEWINGS_ON = false; /* BCFSA compliance fix (2026-12-17): viewing booking stays disabled until licence day — no public surface may offer to arrange viewings. */
        var STR = {
          en: { account: "Account", signIn: "Sign in", register: "Create account", name: "Full name", email: "Email", password: "Password", signOut: "Sign out", savedHomes: "Saved homes", savedSearches: "Saved searches", saveSearch: "Save this search", searchName: "Name this search", notify: "Email me new matches", bookViewing: "Book a viewing", date: "Date", time: "Time", phone: "Phone", confirm: "Confirm request", close: "Close", remove: "Remove", noSaved: "No saved homes yet — tap the heart on a listing.", noSearches: "No saved searches yet.", viewingDone: "Viewing requested — we'll confirm your time shortly.", errGeneric: "Something went wrong — please try again.", captchaErr: "Please complete the security check.", errCreds: "Email or password is incorrect.", errExists: "An account with this email already exists — sign in instead.", needAuth: "Sign in first to save homes and searches.", alertsOn: "Alerts on", alertsOff: "Alerts off", savedOk: "Saved.", passHint: "At least 8 characters", profile: "Profile", budget: "Budget", interest: "I'm interested in", optBuy: "Buying", optSell: "Selling", optRent: "Renting", optInvest: "Investing", areas: "Areas you like (comma separated)", reachMe: "Best way to reach you", optEmail: "Email", optPhone: "Phone", optEither: "Either works", optional: "Optional — fill only what you like", saveBtn: "Save", profSaved: "Profile saved.", myViewings: "My viewings", noViewings: "No viewings booked yet.", vwPending: "Awaiting confirmation", vwConfirmed: "Confirmed", vwCancelled: "Cancelled", vwDone: "Completed", recent: "Recently viewed", priceDrop: "Price drop", cancelBooking: "Cancel booking", reschedule: "Reschedule", bannedErr: "This account has been suspended. Please contact us.", cancelledOk: "Booking cancelled.", movedOk: "Viewing moved.", or: "or", googleBtn: "Continue with Google", ownerTimes: "Viewing times set by the owner:", slotGone: "That time is no longer available — please pick another.", signedIn: "Signed in.", verifyEmail: "Verify your email to receive alerts", alertsFromNow: "You'll be notified about listings added from now on.",alertsConsent:"Turning on alerts means we email you when new homes match this search. You can turn alerts off at any time.", searchGone: "That search no longer exists.", errBusy: "Please try again in a moment.", sessionExpired: "Your session has expired — please sign in again." },
          fa: { account: "حساب کاربری", signIn: "ورود", register: "ساخت حساب", name: "نام کامل", email: "ایمیل", password: "رمز عبور", signOut: "خروج", savedHomes: "خانه‌های ذخیره‌شده", savedSearches: "جستجوهای ذخیره‌شده", saveSearch: "ذخیره این جستجو", searchName: "اسم این جستجو", notify: "مچ‌های جدید رو برام ایمیل کن", bookViewing: "رزرو بازدید", date: "تاریخ", time: "ساعت", phone: "تلفن", confirm: "ثبت درخواست", close: "بستن", remove: "حذف", noSaved: "هنوز خونه‌ای ذخیره نکردی — روی قلب هر لیستینگ بزن.", noSearches: "هنوز جستجویی ذخیره نکردی.", viewingDone: "درخواست بازدید ثبت شد — به‌زودی زمان بازدیدت رو تأیید می‌کنیم.", errGeneric: "یه خطا پیش اومد — دوباره تلاش کن.", captchaErr: "لطفاً بررسی امنیتی رو کامل کن.", errCreds: "ایمیل یا رمز عبور اشتباهه.", errExists: "با این ایمیل قبلاً حساب ساخته شده — وارد شو.", needAuth: "برای ذخیره خونه و جستجو اول وارد شو.", alertsOn: "هشدار فعال", alertsOff: "هشدار خاموش", savedOk: "ذخیره شد.", passHint: "حداقل ۸ حرف", profile: "پروفایل", budget: "بودجه", interest: "علاقه‌مندم به", optBuy: "خرید", optSell: "فروش", optRent: "اجاره", optInvest: "سرمایه‌گذاری", areas: "محله‌های مورد علاقه (با کاما جدا کن)", reachMe: "بهترین راه تماس با تو", optEmail: "ایمیل", optPhone: "تلفن", optEither: "هرکدوم راحته", optional: "اختیاریه — فقط هرچی دوست داری پر کن", saveBtn: "ذخیره", profSaved: "پروفایل ذخیره شد.", myViewings: "بازدیدهای من", noViewings: "هنوز بازدیدی رزرو نکردی.", vwPending: "در انتظار تأیید", vwConfirmed: "تأیید شده", vwCancelled: "لغو شده", vwDone: "انجام شده", recent: "اخیراً دیده‌شده‌ها", priceDrop: "افت قیمت", cancelBooking: "لغو رزرو", reschedule: "تغییر زمان", bannedErr: "این حساب تعلیق شده. لطفاً با ما تماس بگیر.", cancelledOk: "رزرو لغو شد.", movedOk: "زمان بازدید جابه‌جا شد.", or: "یا", googleBtn: "ادامه با گوگل", ownerTimes: "زمان‌های بازدید رو صاحب‌خانه تعیین کرده:", slotGone: "این زمان دیگه در دسترس نیست — یه زمان دیگه انتخاب کن.", signedIn: "وارد شدی.", verifyEmail: "برای دریافت هشدارها ایمیلت رو تایید کن", alertsFromNow: "از این به بعد، خانه‌های تازه‌ای که اضافه بشن رو بهت اطلاع میدم.",alertsConsent:"فعال کردن هشدار یعنی وقتی خانه‌های تازه‌ای با این جستجو همخوان شدند، برایتان ایمیل می‌فرستیم. هر زمان می‌توانید هشدار را خاموش کنید.", searchGone: "این جستجو دیگه وجود نداره.", errBusy: "لطفاً چند لحظه دیگه دوباره تلاش کن.", sessionExpired: "نشستت منقضی شده — لطفاً دوباره وارد شو." },
          hi: { account: "खाता", signIn: "साइन इन", register: "खाता बनाएं", name: "पूरा नाम", email: "ईमेल", password: "पासवर्ड", signOut: "साइन आउट", savedHomes: "सहेजे गए घर", savedSearches: "सहेजी गई खोजें", saveSearch: "यह खोज सहेजें", searchName: "खोज का नाम", notify: "नए मैच मुझे ईमेल करें", bookViewing: "व्यूइंग बुक करें", date: "तारीख़", time: "समय", phone: "फ़ोन", confirm: "अनुरोध की पुष्टि करें", close: "बंद करें", remove: "हटाएं", noSaved: "अभी कोई घर सहेजा नहीं गया — किसी लिस्टिंग पर दिल दबाएं।", noSearches: "अभी कोई खोज सहेजी नहीं गई।", viewingDone: "व्यूइंग का अनुरोध हो गया। हम जल्द ही आपके समय की पुष्टि करेंगे।", errGeneric: "कुछ गड़बड़ हुई — फिर कोशिश करें।", captchaErr: "कृपया सुरक्षा जांच पूरी करें।", errCreds: "ईमेल या पासवर्ड ग़लत है।", errExists: "इस ईमेल से खाता पहले से है — साइन इन करें।", needAuth: "घर और खोजें सहेजने के लिए पहले साइन इन करें।", alertsOn: "अलर्ट चालू", alertsOff: "अलर्ट बंद", savedOk: "सहेजा गया।", passHint: "कम से कम 8 अक्षर", profile: "प्रोफ़ाइल", budget: "बजट", interest: "मेरी रुचि है", optBuy: "खरीदना", optSell: "बेचना", optRent: "किराया", optInvest: "निवेश", areas: "पसंदीदा इलाके (कॉमा से अलग करें)", reachMe: "संपर्क का सबसे अच्छा तरीका", optEmail: "ईमेल", optPhone: "फ़ोन", optEither: "कोई भी ठीक है", optional: "वैकल्पिक — सिर्फ़ वही भरें जो चाहें", saveBtn: "सहेजें", profSaved: "प्रोफ़ाइल सहेजी गई।", myViewings: "मेरी व्यूइंग", noViewings: "अभी कोई व्यूइंग बुक नहीं है।", vwPending: "पुष्टि की प्रतीक्षा में", vwConfirmed: "पुष्टि हो गई", vwCancelled: "रद्द", vwDone: "पूर्ण", recent: "हाल ही में देखे गए", priceDrop: "कीमत में गिरावट", cancelBooking: "बुकिंग रद्द करें", reschedule: "समय बदलें", bannedErr: "यह खाता निलंबित कर दिया गया है। कृपया हमसे संपर्क करें।", cancelledOk: "बुकिंग रद्द हो गई।", movedOk: "व्यूइंग का समय बदल गया।", or: "या", googleBtn: "Google के साथ जारी रखें", ownerTimes: "मालिक द्वारा तय किए गए व्यूइंग समय:", slotGone: "यह समय अब उपलब्ध नहीं है — कृपया दूसरा चुनें।", signedIn: "साइन इन हो गया।", verifyEmail: "अलर्ट पाने के लिए अपना ईमेल सत्यापित करें", alertsFromNow: "अब से जो नई लिस्टिंग जुड़ेंगी, उनकी सूचना आपको मिलेगी।",alertsConsent:"अलर्ट चालू करने का मतलब है कि जब नए घर इस खोज से मेल खाएँगे, हम आपको ईमेल करेंगे। आप कभी भी अलर्ट बंद कर सकते हैं।", searchGone: "वह खोज अब मौजूद नहीं है।", errBusy: "कृपया कुछ देर बाद फिर कोशिश करें।", sessionExpired: "आपका सत्र समाप्त हो गया है — कृपया फिर से साइन इन करें।" },
          zh: { account: "账户", signIn: "登录", register: "创建账户", name: "全名", email: "电子邮箱", password: "密码", signOut: "退出登录", savedHomes: "已保存房源", savedSearches: "已保存搜索", saveSearch: "保存此搜索", searchName: "搜索名称", notify: "有新匹配时发邮件通知我", bookViewing: "预约看房", date: "日期", time: "时间", phone: "电话", confirm: "确认预约", close: "关闭", remove: "删除", noSaved: "尚未保存房源 — 点击房源上的爱心即可。", noSearches: "尚未保存搜索。", viewingDone: "看房请求已提交，我们会尽快确认您的时间。", errGeneric: "出错了 — 请重试。", captchaErr: "请完成安全验证。", errCreds: "电子邮箱或密码不正确。", errExists: "该电子邮箱已注册 — 请直接登录。", needAuth: "登录后即可保存房源和搜索。", alertsOn: "提醒已开启", alertsOff: "提醒已关闭", savedOk: "已保存。", passHint: "至少 8 个字符", profile: "个人资料", budget: "预算", interest: "我感兴趣", optBuy: "买房", optSell: "卖房", optRent: "租房", optInvest: "投资", areas: "喜欢的社区（用逗号分隔）", reachMe: "最佳联系方式", optEmail: "电子邮件", optPhone: "电话", optEither: "都可以", optional: "可选 — 只填您想填的", saveBtn: "保存", profSaved: "个人资料已保存。", myViewings: "我的看房", noViewings: "尚未预约看房。", vwPending: "等待确认", vwConfirmed: "已确认", vwCancelled: "已取消", vwDone: "已完成", recent: "最近浏览", priceDrop: "价格下降", cancelBooking: "取消预约", reschedule: "改期", bannedErr: "该账户已被停用，请联系我们。", cancelledOk: "预约已取消。", movedOk: "看房时间已更改。", or: "或", googleBtn: "使用 Google 继续", ownerTimes: "业主设定的看房时间：", slotGone: "该时间已不可用 — 请选择其他时间。", signedIn: "已登录。", verifyEmail: "验证您的电子邮箱以接收提醒", alertsFromNow: "从现在起，有新房源加入时我们会通知您。",alertsConsent:"开启提醒表示：当有新房源符合此搜索时，我们会通过电子邮件通知您。您可以随时关闭提醒。", searchGone: "该搜索已不存在。", errBusy: "请稍后再试。", sessionExpired: "您的登录已过期——请重新登录。" },
    es:{
     "account": "Cuenta",
     "signIn": "Iniciar sesión",
     "register": "Crear cuenta",
     "name": "Nombre completo",
     "email": "Correo electrónico",
     "password": "Contraseña",
     "signOut": "Cerrar sesión",
     "savedHomes": "Propiedades guardadas",
     "savedSearches": "Búsquedas guardadas",
     "saveSearch": "Guardar esta búsqueda",
     "searchName": "Nombra esta búsqueda",
     "notify": "Enviarme por correo las nuevas coincidencias",
     "bookViewing": "Reservar una visita",
     "date": "Fecha",
     "time": "Hora",
     "phone": "Teléfono",
     "confirm": "Confirmar solicitud",
     "close": "Cerrar",
     "remove": "Eliminar",
     "noSaved": "Aún no tienes propiedades guardadas — toca el corazón en un anuncio.",
     "noSearches": "Aún no tienes búsquedas guardadas.",
     "viewingDone": "Visita solicitada — confirmaremos tu hora en breve.",
     "errGeneric": "Algo salió mal — inténtalo de nuevo.",
     "captchaErr": "Completa la verificación de seguridad.",
     "errCreds": "El correo electrónico o la contraseña son incorrectos.",
     "errExists": "Ya existe una cuenta con este correo electrónico — inicia sesión en su lugar.",
     "needAuth": "Inicia sesión primero para guardar propiedades y búsquedas.",
     "alertsOn": "Alertas activadas",
     "alertsOff": "Alertas desactivadas",
     "savedOk": "Guardado.",
     "passHint": "Al menos 8 caracteres",
     "profile": "Perfil",
     "budget": "Presupuesto",
     "interest": "Me interesa",
     "optBuy": "Comprar",
     "optSell": "Vender",
     "optRent": "Rentar",
     "optInvest": "Invertir",
     "areas": "Zonas que te gustan (separadas por comas)",
     "reachMe": "Mejor forma de contactarte",
     "optEmail": "Correo electrónico",
     "optPhone": "Teléfono",
     "optEither": "Cualquiera funciona",
     "optional": "Opcional — completa solo lo que quieras",
     "saveBtn": "Guardar",
     "profSaved": "Perfil guardado.",
     "myViewings": "Mis visitas",
     "noViewings": "Aún no tienes visitas reservadas.",
     "vwPending": "En espera de confirmación",
     "vwConfirmed": "Confirmada",
     "vwCancelled": "Cancelada",
     "vwDone": "Completada",
     "recent": "Vistos recientemente",
     "priceDrop": "Bajada de precio",
     "cancelBooking": "Cancelar reserva",
     "reschedule": "Reprogramar",
     "bannedErr": "Esta cuenta ha sido suspendida. Contáctanos.",
     "cancelledOk": "Reserva cancelada.",
     "movedOk": "Visita reprogramada.",
     "or": "o",
     "googleBtn": "Continuar con Google",
     "ownerTimes": "Horarios de visita establecidos por el propietario:",
     "slotGone": "Ese horario ya no está disponible — elige otro.",
     "signedIn": "Sesión iniciada.",
     "verifyEmail": "Verifica tu correo electrónico para recibir alertas",
     "alertsFromNow": "Se te notificará sobre los anuncios agregados a partir de ahora.", "alertsConsent": "Activar las alertas significa que le enviaremos un correo cuando nuevas viviendas coincidan con esta búsqueda. Puede desactivarlas en cualquier momento.",
     "searchGone": "Esa búsqueda ya no existe.",
     "errBusy": "Inténtalo de nuevo en un momento.",
     "sessionExpired": "Tu sesión ha expirado — inicia sesión de nuevo."
    }
        };
        function miniOf(m){ for (var i = 0; i < LISTINGS.length; i++){ if (LISTINGS[i].mls === m) return [LISTINGS[i].street, LISTINGS[i].city, LISTINGS[i].price]; } return [m, "", 0]; }
        function lang(){ var L = "en"; try { L = localStorage.getItem("erfan-re-lang") || document.documentElement.lang || "en"; } catch(e){} L = String(L).slice(0, 2); return STR[L] ? L : "en"; }
        function tt(k){ var d = STR[lang()] || STR.en; return d[k] || STR.en[k] || k; }
        var TS_KEY = "0x4AAAAAAFbCjECJ3G_8xgJE", tsTries = 0;
        function tsRenderAll(){
          var els = document.querySelectorAll(".fx-ts");
          if (!els.length) return;
          if (!window.turnstile || !turnstile.render) { if (tsTries++ < 12) setTimeout(tsRenderAll, 400); return; }
          els.forEach(function(el){ if (el.getAttribute("data-done")) return; el.setAttribute("data-done", "1");
            try { el._wid = turnstile.render(el, { sitekey: TS_KEY, size: "flexible" }); } catch(e){} });
        }
        function tsToken(name){
          var el = document.querySelector('.fx-ts[data-ts="' + name + '"]');
          if (!el || !window.turnstile || !turnstile.getResponse) return "";
          try { return turnstile.getResponse(el._wid) || ""; } catch(e){ return ""; }
        }
        function tsReset(name){
          var el = document.querySelector('.fx-ts[data-ts="' + name + '"]');
          if (el && window.turnstile && turnstile.reset) { try { turnstile.reset(el._wid); } catch(e){} }
        }
        function esc2(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
        function money(n){ return "$" + Number(n).toLocaleString(numLoc()); }
        var token = ""; // Pack DP12 (F-048): on the web the session token lives ONLY in this memory variable — the worker owns the durable copy in an httpOnly cookie. A legacy localStorage token is read once here, used for the one-time session-exchange at boot, then removed and never written again. APP_ORIGIN (Capacitor / localhost) keeps the legacy persistence: a WebView's cross-site cookies cannot be relied on there.
        var APP_ORIGIN = (location.protocol === "capacitor:" || location.hostname === "localhost");
        try { token = sessionStorage.getItem("re_user_token") || ""; if (token && !/^u_[0-9a-f]{32}$/.test(token)) { token = ""; sessionStorage.removeItem("re_user_token"); } } catch(e){}
        var csrfMem = ""; // Pack DP12-P2 (03-H1 client): the csrf value the worker returns in session response bodies (login / register / google-exchange / session-exchange / /api/user/me), held in memory next to the token and captured by csrfTake(). The ehcsrf cookie lives on the API host, so document.cookie on this origin can never read it — csrfVal() tries memory first and keeps the cookie read only as a fallback (it starts working if the API ever becomes first-party).
        function csrfVal(){ if (csrfMem) return csrfMem; var m = /(?:^|; )ehcsrf=([0-9a-f]{32})/.exec(document.cookie || ""); return m ? m[1] : ""; }
        function csrfTake(d){ if (d && typeof d.csrf === "string" && /^[0-9a-f]{32}$/.test(d.csrf)) csrfMem = d.csrf; }
        function persistToken(){ if (APP_ORIGIN && token) { try { sessionStorage.setItem("re_user_token", token); } catch(e){} } }
        function dropToken(){ token = ""; csrfMem = ""; try { sessionStorage.removeItem("re_user_token"); } catch(e){} }
        function signedIn(){ return !!me || !!token; } // Pack DP12-FIX-P0 (H1): signed-in state = a resolved /me session OR a memory token — a cookie-only web session has NO memory token, so user features gate on this, never on token alone
        var meReadyPromise = null; // Pack DP12-FIX-P0 (H1): the in-flight (or last) loadMe() promise — feature gates await it instead of prompting while /me is still resolving
        // Google sign-in return: pick up the session token (or error) from the URL hash
        try {
          var gh = String(location.hash || "");
          if (gh.indexOf("#gcode=") === 0) { var gc = gh.slice(7); history.replaceState(null, "", location.pathname + location.search); var gv = ""; try { gv = sessionStorage.getItem("re_gv") || ""; sessionStorage.removeItem("re_gv"); } catch(e){}
            if (/^[0-9a-f]{48}$/.test(gc) && /^[0-9a-f]{64}$/.test(gv)) {
              var exTry = function(n){
                fetch(API + "/api/user/google/exchange", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ code: gc, verifier: gv }) })
                .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(d){ return { s: r.status, d: d }; }); })
                .then(function(res){
                  if (res.s === 401 && n < 1) { setTimeout(function(){ exTry(n + 1); }, 1500); return; }
                  var d = res.d;
                  if (d && d.ok && /^u_[0-9a-f]{32}$/.test(d.token || "")) { token = d.token; csrfTake(d); persistToken(); me = null; savedSet = {}; mySearches = []; myProfile = {}; myRecent = []; myDrops = {}; paintAcctBtn(); loadMe().then(function(){ if (me) toast(tt("signedIn")); else toast(tt("errGeneric")); }); }
                  else { toast(tt("errGeneric")); }
                }).catch(function(){ toast(tt("errGeneric")); });
              };
              exTry(0);
            } else { setTimeout(function(){ toast(tt("errGeneric")); }, 600); } }
          else if (gh.indexOf("#gtoken=") === 0) { history.replaceState(null, "", location.pathname + location.search); }
          else if (gh.indexOf("#gerror=") === 0) { var ge = gh.slice(8); history.replaceState(null, "", location.pathname + location.search); setTimeout(function(){ toast(ge === "banned" ? tt("bannedErr") : tt("errGeneric")); }, 600); }
        } catch(e){}
        var me = null, savedSet = {}, mySearches = [], myProfile = {}, myRecent = [], myDrops = {};
        var css = ".save-btn{position:absolute;top:10px;inset-inline-end:10px;width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.94);color:#9c2b2e;font-size:19px;line-height:1;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.2);display:flex;align-items:center;justify-content:center;z-index:2}" +
          ".save-btn.on{background:#9c2b2e;color:#fff}" +
          ".fx-ov{position:fixed;inset:0;background:rgba(5,5,5,.55);z-index:500;display:none;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 12px}" +
          ".fx-ov.open{display:flex}" +
          ".fx-box{background:#fff;color:#15130e;border-radius:16px;max-width:440px;width:100%;padding:22px;box-shadow:0 18px 50px rgba(0,0,0,.35);font-size:15px}" +
          ".fx-box h3{margin:0 0 12px;font-size:20px}" +
          ".fx-box label{display:block;font-weight:600;margin:12px 0 5px}" +
          ".fx-box input[type=text],.fx-box input[type=email],.fx-box input[type=password],.fx-box input[type=tel],.fx-box select{width:100%;padding:11px 12px;border:1.5px solid #d9d4c7;border-radius:10px;font:inherit;background:#fff;color:#15130e}" +
          ".fx-tabs{display:flex;gap:8px;margin-bottom:6px}" +
          ".fx-err{color:#b3261e;min-height:20px;font-size:14px;margin-top:8px}" +
          ".fx-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid #efece4}" +
          ".fx-toast{position:fixed;bottom:22px;left:50%;transform:translateX(-50%);background:#0b0b0b;color:#f0e9d6;padding:11px 18px;border-radius:999px;z-index:600;font-size:14.5px;box-shadow:0 8px 24px rgba(0,0,0,.3);display:none;max-width:92vw;text-align:center}";
        var stEl = document.createElement("style"); stEl.textContent = css; document.head.appendChild(stEl);
        var ov = document.createElement("div"); ov.className = "fx-ov"; ov.innerHTML = '<div class="fx-box" role="dialog" aria-modal="true"></div>';
        document.body.appendChild(ov);
        var box = ov.firstChild;
        ov.addEventListener("click", function(e){ if (e.target === ov) closeFx(); });
        document.addEventListener("keydown", function(e){ if (e.key === "Escape" && ov.classList.contains("open")) closeFx(); });
        function closeFx(){ ov.classList.remove("open"); }
        function openFx(html){
          box.querySelectorAll(".fx-ts").forEach(function(el){ if (el._wid != null && window.turnstile && turnstile.remove) { try { turnstile.remove(el._wid); } catch(e){} } });
          box.innerHTML = html; ov.classList.add("open"); tsTries = 0;
          var f = box.querySelector("input, select, textarea"); if (f) { try { f.focus(); } catch(e){} }
        }
        var toastEl = document.createElement("div"); toastEl.className = "fx-toast"; toastEl.setAttribute("aria-live", "polite"); document.body.appendChild(toastEl);
        var toastTimer = null;
        function toast(msg){ toastEl.textContent = msg; toastEl.style.display = "block"; if (toastTimer) clearTimeout(toastTimer); toastTimer = setTimeout(function(){ toastEl.style.display = "none"; }, 3200); }
        function api(path, method, body){
          var h = { "Content-Type": "application/json" };
          if (token) h["Authorization"] = "Bearer " + token;
          var mth = method || "GET";
          if (mth !== "GET") { var cv = csrfVal(); if (cv) h["X-CSRF-Token"] = cv; } // Pack DP12: double-submit header for cookie-authed mutations (the worker enforces it only for cookie sessions)
          return fetch(API + path, { method: mth, headers: h, credentials: "include", body: body ? JSON.stringify(body) : undefined })
            .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(d){ if (!r.ok) throw new Error(d.error || "request"); csrfTake(d); return d; }); });
        }
        var acctBtn = document.createElement("button");
        acctBtn.type = "button"; acctBtn.className = "navbtn"; acctBtn.id = "acctBtn";
        function paintAcctBtn(){ acctBtn.textContent = me ? ("👤 " + String(me.name || "").split(" ")[0]) : ("👤 " + tt("signIn")); }
        var langbox = document.querySelector(".langbox");
        if (langbox && langbox.parentNode) langbox.parentNode.insertBefore(acctBtn, langbox);
        else { var nv = document.querySelector("header nav"); if (nv) nv.appendChild(acctBtn); }
        acctBtn.addEventListener("click", function(){ if (me) showAccount(); else showAuth("in"); });
        paintAcctBtn();
        function showAuth(mode){
          var reg = mode === "reg";
          var html = '<div class="fx-tabs">' +
            '<button type="button" class="btn ' + (reg ? "btn-line" : "btn-spruce") + '" id="fxTabIn">' + tt("signIn") + '</button>' +
            '<button type="button" class="btn ' + (reg ? "btn-spruce" : "btn-line") + '" id="fxTabReg">' + tt("register") + '</button></div>' +
            '<form id="fxAuthForm">' +
            (reg ? '<label for="fxName">' + tt("name") + '</label><input type="text" id="fxName" autocomplete="name" />' : "") +
            '<label for="fxEmail">' + tt("email") + '</label><input type="email" id="fxEmail" autocomplete="email" required />' +
            '<label for="fxPass">' + tt("password") + '</label><input type="password" id="fxPass" autocomplete="' + (reg ? "new-password" : "current-password") + '" required />' +
            (reg ? '<div style="font-size:13px;color:#6e685b;margin-top:5px">' + tt("passHint") + '</div>' : "") +
            (reg ? '<div class="fx-ts" data-ts="auth" style="margin-top:12px"></div>' : "") +
            '<div class="fx-err" id="fxErr"></div>' +
            '<div style="display:flex;gap:10px;margin-top:10px"><button type="submit" class="btn btn-spruce" style="flex:1">' + (reg ? tt("register") : tt("signIn")) + '</button>' +
            '<button type="button" class="btn btn-line" id="fxCancel">' + tt("close") + '</button></div></form>' +
            '<div style="display:flex;align-items:center;gap:10px;margin:14px 0 10px;color:#6e685b;font-size:13px"><span style="flex:1;border-top:1px solid #e4dfd3"></span>' + tt("or") + '<span style="flex:1;border-top:1px solid #e4dfd3"></span></div>' +
            '<a class="btn btn-line" id="fxGoogle" style="display:block;text-align:center;text-decoration:none" href="#">🔵 ' + tt("googleBtn") + '</a>';
          openFx(html);
          document.getElementById("fxTabIn").addEventListener("click", function(){ showAuth("in"); });
          document.getElementById("fxTabReg").addEventListener("click", function(){ showAuth("reg"); });
          document.getElementById("fxCancel").addEventListener("click", closeFx);
          var fxG = document.getElementById("fxGoogle");
          if (fxG) fxG.addEventListener("click", function(e){
            e.preventDefault();
            if (fxG._busy) return; fxG._busy = true;
            try {
              var rb = new Uint8Array(32); crypto.getRandomValues(rb);
              var ver = ""; rb.forEach(function(b){ ver += ("0" + b.toString(16)).slice(-2); });
              crypto.subtle.digest("SHA-256", new TextEncoder().encode(ver)).then(function(hb){
                var ch = ""; new Uint8Array(hb).forEach(function(b){ ch += ("0" + b.toString(16)).slice(-2); });
                try { sessionStorage.setItem("re_gv", ver); if (sessionStorage.getItem("re_gv") !== ver) throw 0; }
                catch(e3){ fxG._busy = false; toast(tt("errGeneric")); return; }
                location.href = API + "/api/user/google/start?c=" + ch;
              }).catch(function(){ fxG._busy = false; toast(tt("errGeneric")); });
            } catch(e2){ fxG._busy = false; toast(tt("errGeneric")); }
          });
          document.getElementById("fxAuthForm").addEventListener("submit", function(e){
            e.preventDefault();
            var sBtn = e.target.querySelector('button[type="submit"]'); if (sBtn) sBtn.disabled = true;
            var email = document.getElementById("fxEmail").value, pass = document.getElementById("fxPass").value;
            var err = document.getElementById("fxErr");
            var tsTok = tsToken("auth");
            if (reg && window.turnstile && !tsTok) { if (sBtn) sBtn.disabled = false; err.textContent = tt("captchaErr"); tsRenderAll(); return; } // Pack DP12-FIX-P0 (M5): re-enable the submit button in this branch — without it a registration submitted before Turnstile finished could never be retried without reopening the dialog (mirrors the viewing form's captcha branch)
            var payload = reg ? { name: document.getElementById("fxName").value, email: email, password: pass, lang: lang(), turnstileToken: tsTok } : { email: email, password: pass };
            api(reg ? "/api/user/register" : "/api/user/login", "POST", payload).then(function(d){
              if (sBtn) sBtn.disabled = false;
              if (!/^u_[0-9a-f]{32}$/.test(d.token || "")) throw new Error("generic"); token = d.token; persistToken();
              me = d.user; loadMe().then(function(){ showAccount(); });
            }).catch(function(er){
              if (sBtn) sBtn.disabled = false;
              err.textContent = er.message === "credentials" ? tt("errCreds") : (er.message === "exists" ? tt("errExists") : (er.message === "banned" ? tt("bannedErr") : (er.message === "captcha" ? tt("captchaErr") : tt("errGeneric"))));
              if (er.message === "captcha") tsReset("auth");
            });
          });
          tsRenderAll();
        }
        function loadMe(){
          var t = token; // Pack DP12: no token early-return — the httpOnly cookie may hold the session with no memory token at all; /api/user/me decides. The t !== token guards still supersede stale responses.
          meReadyPromise = api("/api/user/me").then(function(d){
            if (t !== token) return; // superseded by a newer sign-in while in flight
            me = d.user; mySearches = d.searches || []; myProfile = d.profile || {}; myRecent = d.recent || [];
            myDrops = {}; (d.priceDrops || []).forEach(function(x){ myDrops[x.mls] = x; });
            savedSet = {}; (d.saved || []).forEach(function(m){ savedSet[m] = 1; });
            paintAcctBtn(); paintSaves();
          }).catch(function(e){ if (t !== token) return; if (e && e.message === "auth") { dropToken(); } me = null; paintAcctBtn(); }); return meReadyPromise;
        }
        function showAccount(){
          if (!me) return;
          var homes = Object.keys(savedSet).map(function(m){
            var p = miniOf(m);
            var drop = myDrops[m] ? ' · <b style="color:#9c2b2e">🔻 ' + tt("priceDrop") + ': ' + money(myDrops[m].was) + ' → ' + money(myDrops[m].now) + '</b>' : "";
            return '<div class="fx-row"><span><b>' + money(p[2]) + '</b> · ' + esc2(p[0]) + ', ' + esc2(p[1]) + drop + '</span><button type="button" class="linkbtn" data-unsave="' + m + '">' + tt("remove") + '</button></div>';
          }).join("");
          var searches = mySearches.map(function(s){
            var c = s.criteria || {};
            var mpN = Number(c.maxPrice);
            var bits = [c.city, c.type, (isFinite(mpN) && mpN > 0) ? ("≤ " + money(mpN)) : "", (c.minBeds && String(c.minBeds) !== "0") ? (c.minBeds + "+ bd") : "", c.q ? ('"' + c.q + '"') : ""].filter(Boolean).join(" · ");
            return '<div class="fx-row"><span><b>' + esc2(s.name) + '</b><br><span style="color:#6e685b;font-size:13.5px">' + esc2(bits) + '<span data-alert-state>' + (s.notify ? " · 🔔 " + tt("alertsOn") : "") + "</span>" + '</span></span><span style="display:flex;gap:10px;flex:none"><button type="button" class="linkbtn" data-unnotify="' + esc2(s.id) + '">' + (s.notify ? "🔔 " + tt("alertsOn") : "🔕 " + tt("alertsOff")) + '</button><button type="button" class="linkbtn" data-unsearch="' + esc2(s.id) + '">' + tt("remove") + '</button></span></div>';
          }).join("");
          var recent = myRecent.map(function(m){
            var p = miniOf(m);
            return '<div class="fx-row"><span><b>' + money(p[2]) + '</b> · ' + esc2(p[0]) + ', ' + esc2(p[1]) + '</span><button type="button" class="linkbtn" data-open-listing="' + m + '">View</button></div>';
          }).join("");
          var pf = myProfile || {};
          var intOpts = [["", "—"], ["buy", tt("optBuy")], ["sell", tt("optSell")], ["rent", tt("optRent")], ["invest", tt("optInvest")]].map(function(o){ return '<option value="' + o[0] + '"' + (pf.intent === o[0] ? " selected" : "") + '>' + o[1] + '</option>'; }).join("");
          var cpOpts = [["", "—"], ["email", tt("optEmail")], ["phone", tt("optPhone")], ["either", tt("optEither")]].map(function(o){ return '<option value="' + o[0] + '"' + (pf.contactPref === o[0] ? " selected" : "") + '>' + o[1] + '</option>'; }).join("");
          var langOpts = [["en", "English"], ["fa", "فارسی"], ["hi", "हिन्दी"], ["zh", "中文"], ["es", "Español"]].map(function(o){ return '<option value="' + o[0] + '"' + ((me.lang || "en") === o[0] ? " selected" : "") + '>' + o[1] + '</option>'; }).join("");
          openFx('<h3>👤 ' + esc2(me.name) + '</h3><div style="color:#6e685b;margin-bottom:8px">' + esc2(me.email) + '</div>' +
            '<h3 style="font-size:16.5px;margin-top:16px">♥ ' + tt("savedHomes") + '</h3>' + (homes || '<p style="color:#6e685b">' + tt("noSaved") + '</p>') +
            '<h3 style="font-size:16.5px;margin-top:16px">🔎 ' + tt("savedSearches") + '</h3>' + ((me && me.verified === false) ? '<p style="color:#96762f;font-size:13.5px;margin:2px 0 6px">' + tt("verifyEmail") + '</p>' : "") + (searches || '<p style="color:#6e685b">' + tt("noSearches") + '</p>') +
            (VIEWINGS_ON ? '<h3 style="font-size:16.5px;margin-top:16px">📅 ' + tt("myViewings") + '</h3><div id="fxMyVw"><p style="color:#6e685b">…</p></div>'  : '') +
            (recent ? '<h3 style="font-size:16.5px;margin-top:16px">🕘 ' + tt("recent") + '</h3>' + recent : "") +
            '<h3 style="font-size:16.5px;margin-top:16px">⚙️ ' + tt("profile") + '</h3><p style="color:#6e685b;font-size:13.5px;margin:2px 0 4px">' + tt("optional") + '</p>' +
            '<form id="fxProfForm">' +
            '<label for="pfName">' + tt("name") + '</label><input type="text" id="pfName" value="' + esc2(me.name) + '" />' +
            '<label for="pfPhone">' + tt("phone") + '</label><input type="tel" id="pfPhone" value="' + esc2(pf.phone || "") + '" />' +
            '<label for="pfBudget">' + tt("budget") + '</label><input type="text" id="pfBudget" value="' + esc2(pf.budget || "") + '" placeholder="$800,000" />' +
            '<label for="pfIntent">' + tt("interest") + '</label><select id="pfIntent">' + intOpts + '</select>' +
            '<label for="pfAreas">' + tt("areas") + '</label><input type="text" id="pfAreas" value="' + esc2(Array.isArray(pf.areas) ? pf.areas.join(", ") : (pf.areas || "")) + '" placeholder="Burnaby, Coquitlam" />' +
            '<label for="pfContact">' + tt("reachMe") + '</label><select id="pfContact">' + cpOpts + '</select>' +
            '<label for="pfLang">Email language</label><select id="pfLang">' + langOpts + '</select>' +
            '<div style="display:flex;gap:10px;margin-top:14px"><button type="submit" class="btn btn-spruce" style="flex:1">' + tt("saveBtn") + '</button></div></form>' +
            '<div style="display:flex;gap:10px;margin-top:18px"><button type="button" class="btn btn-line" id="fxOut" style="flex:1">' + tt("signOut") + '</button>' +
            '<button type="button" class="btn btn-spruce" id="fxDone" style="flex:1">' + tt("close") + '</button></div>');
          document.getElementById("fxDone").addEventListener("click", closeFx);
          document.getElementById("fxOut").addEventListener("click", function(){
            try { api("/api/user/logout", "POST", {}).catch(function(){}); } catch(e){} // Pack DP12: kill the server session and clear its cookies (fire-and-forget; the local clear below is immediate either way)
            csrfMem = ""; token = ""; me = null; savedSet = {}; mySearches = []; myProfile = {}; myRecent = []; myDrops = {};
            try { sessionStorage.removeItem("re_user_token"); } catch(e){}
            paintAcctBtn(); paintSaves(); closeFx();
          });
          box.querySelectorAll("[data-unsave]").forEach(function(b){ b.addEventListener("click", function(){ toggleSave(b.getAttribute("data-unsave")).then(function(){ loadMe().then(function(){ showAccount(); }); }); }); });
          box.querySelectorAll("[data-unsearch]").forEach(function(b){ b.addEventListener("click", function(){
            var sid = b.getAttribute("data-unsearch");
            api("/api/user/searches/" + encodeURIComponent(sid), "DELETE").then(function(){ mySearches = mySearches.filter(function(s){ return String(s.id) !== String(sid); }); showAccount(); }).catch(function(){ toast(tt("errGeneric")); });
          }); });
          box.querySelectorAll("[data-unnotify]").forEach(function(b){ b.addEventListener("click", function(){
            var sid = b.getAttribute("data-unnotify");
            var cur = mySearches.filter(function(s){ return String(s.id) === String(sid); })[0];
            if (!cur || b.disabled) return;
            b.disabled = true;
            /* row-only update on success (F-05): the returned projection is the
               truth — the consent shown must equal what the worker stored */
            api("/api/user/searches/" + encodeURIComponent(sid), "PATCH", { notify: !cur.notify }).then(function(d){
              b.disabled = false;
              if (d && d.search && typeof d.search.notify === "boolean") {
                cur.notify = d.search.notify;
                b.textContent = cur.notify ? ("🔔 " + tt("alertsOn")) : ("🔕 " + tt("alertsOff"));
                var row = b.closest ? b.closest(".fx-row") : null;
                var st = row ? row.querySelector("[data-alert-state]") : null;
                if (st) st.textContent = cur.notify ? (" · 🔔 " + tt("alertsOn")) : "";
                if (cur.notify) toast(tt("alertsFromNow"));
              } else toast(tt("errGeneric"));
            }).catch(function(er){
              b.disabled = false;
              var code = er && er.message;
              if (code === "auth") { dropToken(); me = null; paintAcctBtn(); closeFx(); toast(tt("sessionExpired")); }
              else if (code === "not_found") { mySearches = mySearches.filter(function(s){ return String(s.id) !== String(sid); }); toast(tt("searchGone")); showAccount(); }
              else if (code === "unavailable") toast(tt("errBusy"));
              else toast(tt("errGeneric"));
            });
          }); });
          document.getElementById("fxProfForm").addEventListener("submit", function(e){
            e.preventDefault();
            var pBtn = e.target.querySelector('button[type="submit"]'); if (pBtn) pBtn.disabled = true;
            var areas = document.getElementById("pfAreas").value.split(",").map(function(a){ return a.trim(); }).filter(Boolean);
            api("/api/user/profile", "POST", { name: document.getElementById("pfName").value, phone: document.getElementById("pfPhone").value, budget: document.getElementById("pfBudget").value, intent: document.getElementById("pfIntent").value, areas: areas, contactPref: document.getElementById("pfContact").value, lang: document.getElementById("pfLang").value })
              .then(function(d){ if (pBtn) pBtn.disabled = false; me = d.user; myProfile = d.profile || {}; paintAcctBtn(); toast(tt("profSaved")); })
              .catch(function(){ if (pBtn) pBtn.disabled = false; toast(tt("errGeneric")); });
          });
          function vwStatusLabel(s){ var m = { new: tt("vwPending"), confirmed: tt("vwConfirmed"), cancelled: tt("vwCancelled"), done: tt("vwDone") }; return m[s] || s; }
          if (VIEWINGS_ON) api("/api/user/viewings").then(function(d){
            var vw = (d.viewings || []).filter(function(v){ return v.status !== "done"; });
            var el = document.getElementById("fxMyVw");
            if (!el) return;
            if (!vw.length) { el.innerHTML = '<p style="color:#6e685b">' + tt("noViewings") + '</p>'; return; }
            var nd = new Date(); var todayV = nd.getFullYear() + "-" + String(nd.getMonth() + 1).padStart(2, "0") + "-" + String(nd.getDate()).padStart(2, "0");
            el.innerHTML = vw.map(function(v){
              var L = v.listing || {};
              var can = (typeof v.canChange === "boolean") ? v.canChange : ((v.status === "new" || v.status === "confirmed") && v.date >= todayV);
              var acts = can ? '<div style="display:flex;gap:8px;margin-top:6px;flex-wrap:wrap"><button type="button" class="linkbtn" data-vwcancel="' + v.id + '">' + tt("cancelBooking") + '</button><button type="button" class="linkbtn" data-vwmove="' + v.id + '">' + tt("reschedule") + '</button></div><div id="mv-' + v.id + '"></div>' : "";
              return '<div class="fx-row" style="display:block"><span><b>' + esc2(v.date) + ' · ' + esc2(v.time) + '</b> — ' + esc2(L.street || v.listingId || "") + (L.city ? ', ' + esc2(L.city) : "") + ' <span style="color:#6e685b">(' + esc2(vwStatusLabel(v.status)) + ')</span></span>' + acts + '</div>';
            }).join("");
            el.querySelectorAll("[data-vwcancel]").forEach(function(b){ b.addEventListener("click", function(){
              if (!window.confirm(tt("cancelBooking") + "?")) return;
              api("/api/user/viewings/" + encodeURIComponent(b.getAttribute("data-vwcancel")) + "/cancel", "POST", {}).then(function(){ toast(tt("cancelledOk")); showAccount(); }).catch(function(){ toast(tt("errGeneric")); });
            }); });
            el.querySelectorAll("[data-vwmove]").forEach(function(b){ b.addEventListener("click", function(){
              var vid = b.getAttribute("data-vwmove");
              var slot = document.getElementById("mv-" + vid);
              var times = (window.__portalSlots || ["08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00"]).map(function(x){ return '<option>' + x + '</option>'; }).join("");
              slot.innerHTML = '<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap"><select id="mvD-' + vid + '">' + dateOptions() + '</select><select id="mvT-' + vid + '">' + times + '</select><button type="button" class="btn btn-spruce" id="mvGo-' + vid + '">' + tt("saveBtn") + '</button></div>';
              document.getElementById("mvGo-" + vid).addEventListener("click", function(){
                api("/api/user/viewings/" + encodeURIComponent(vid) + "/reschedule", "POST", { date: document.getElementById("mvD-" + vid).value, time: document.getElementById("mvT-" + vid).value })
                  .then(function(){ toast(tt("movedOk")); showAccount(); }).catch(function(er){ toast(er && er.message === "slot_unavailable" ? tt("slotGone") : tt("errGeneric")); });
              });
            }); });
          }).catch(function(){ var el = document.getElementById("fxMyVw"); if (el) el.innerHTML = '<p style="color:#6e685b">' + tt("noViewings") + '</p>'; });
        }
        function paintSaves(){
          document.querySelectorAll("[data-save]").forEach(function(b){
            var on = !!savedSet[b.getAttribute("data-save")];
            b.classList.toggle("on", on);
            b.setAttribute("aria-pressed", on ? "true" : "false");
            b.textContent = on ? "♥" : "♡";
          });
        }
        var saveBusy = {};
        function toggleSave(mls){
          if (!signedIn()) { return (meReadyPromise || Promise.resolve()).then(function(){ if (signedIn()) return toggleSave(mls); showAuth("in"); toast(tt("needAuth")); }); } // Pack DP12-FIX-P0 (H1): was gated on the memory token alone — a signed-in cookie-only web session was asked to sign in again
          if (saveBusy[mls]) return Promise.resolve();
          saveBusy[mls] = true;
          return api("/api/user/save", "POST", { mls: mls }).then(function(d){
            saveBusy[mls] = false;
            savedSet = {}; (d.saved || []).forEach(function(m){ savedSet[m] = 1; });
            paintSaves();
          }).catch(function(){ saveBusy[mls] = false; toast(tt("errGeneric")); });
        }
        document.addEventListener("click", function(e){
          var b = e.target && e.target.closest ? e.target.closest("[data-save]") : null;
          if (b) { e.preventDefault(); toggleSave(b.getAttribute("data-save")); return; }
          var ol = e.target && e.target.closest ? e.target.closest("[data-open-listing]") : null;
          if (ol) { e.preventDefault(); if (typeof openListing === "function") openListing(ol.getAttribute("data-open-listing")); return; }
          var kt = e.target && e.target.closest ? e.target.closest("[data-kc-toggle]") : null;
          if (kt && typeof kcToggle === "function") kcToggle(kt);
        });
        document.addEventListener("submit", function(e){
          if (e.target && e.target.id === "searchForm") e.preventDefault();
        });
        var grid = document.getElementById("grid");
        if (grid && window.MutationObserver) new MutationObserver(function(){ paintSaves(); }).observe(grid, { childList: true });
        var curMls = "";
        if (typeof window.openListing === "function") {
          var prevOpen = window.openListing;
          window.openListing = function(mls){
            curMls = mls;
            if (!window.__langSwitch) { var postRecent = function(){ api("/api/user/recent", "POST", { mls: mls }).then(function(d){ myRecent = d.recent || myRecent; }).catch(function(){}); }; if (signedIn()) postRecent(); else if (meReadyPromise) meReadyPromise.then(function(){ if (signedIn()) postRecent(); }); } // Pack DP12-FIX-P0 (H1): was gated on the memory token alone — a cookie-only web session's recent views were silently dropped
            return prevOpen.apply(this, arguments);
          };
        }
        var askA = document.getElementById("dAsk");
        if (VIEWINGS_ON && askA && askA.parentNode) {
          var vb = document.createElement("button");
          vb.type = "button"; vb.className = "btn btn-spruce"; vb.id = "fxBookBtn"; vb.style.cssText = "padding:12px 22px;font-size:15px";
          vb.textContent = "📅 " + tt("bookViewing");
          askA.parentNode.appendChild(vb);
          vb.addEventListener("click", function(){ showViewing(curMls); });
        }
        function dateOptions(){
          var out = [], now = new Date();
          var loc = { en: "en-CA", fa: "fa-IR-u-ca-gregory", hi: "hi-IN", zh: "zh-CN" }[lang()] || "en-CA";
          for (var i = 1; i <= 14 && out.length < 12; i++) {
            var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
            if (d.getDay() === 0) continue;
            var v = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
            out.push('<option value="' + v + '">' + d.toLocaleDateString(loc, { weekday: "short", month: "short", day: "numeric" }) + '</option>');
          }
          return out.join("");
        }
        function fmtDay(v){
          var loc = { en: "en-CA", fa: "fa-IR-u-ca-gregory", hi: "hi-IN", zh: "zh-CN" }[lang()] || "en-CA";
          var d = new Date(v + "T12:00:00");
          return d.toLocaleDateString(loc, { weekday: "short", month: "short", day: "numeric" });
        }
        function showViewing(mls){
          if (!VIEWINGS_ON) return; /* BCFSA fix 2026-12-17: booking flow disabled until licence day */
          var dEl2 = document.getElementById("dlg");
          if (dEl2 && dEl2.open) { try { dEl2.close(); } catch(e){} }
          var p = miniOf(mls); // Pack PortalAddLeadViewingFix (2026-11-12): was MINI[mls] — MINI is defined nowhere, so showViewing threw a ReferenceError right after closing the detail dialog and the booking form never opened; miniOf() is this IIFE's own [street, city, price] lookup
          var times = (window.__portalSlots || ["08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00"]).map(function(x){ return '<option>' + x + '</option>'; }).join("");
          openFx('<h3>📅 ' + tt("bookViewing") + '</h3>' +
            (p ? '<p style="color:#6e685b;margin:0 0 6px">' + esc2(p[0]) + ', ' + esc2(p[1]) + ' · ' + money(p[2]) + '</p>' : "") +
            '<div id="fxVNote" style="font-size:13.5px;color:var(--brass);margin:0 0 4px"></div>' +
            '<form id="fxViewForm">' +
            '<label for="fxVDate">' + tt("date") + '</label><select id="fxVDate">' + dateOptions() + '</select>' +
            '<label for="fxVTime">' + tt("time") + '</label><select id="fxVTime">' + times + '</select>' +
            '<label for="fxVName">' + tt("name") + '</label><input type="text" id="fxVName" value="' + (me ? esc2(me.name) : "") + '" required />' +
            '<label for="fxVEmail">' + tt("email") + '</label><input type="email" id="fxVEmail" value="' + (me ? esc2(me.email) : "") + '" required />' +
            '<label for="fxVPhone">' + tt("phone") + '</label><input type="tel" id="fxVPhone" />' +
            '<div class="fx-ts" data-ts="view" style="margin-top:12px"></div>' +
            '<div class="fx-err" id="fxVErr"></div>' +
            '<div style="display:flex;gap:10px;margin-top:10px"><button type="submit" class="btn btn-spruce" style="flex:1">' + tt("confirm") + '</button>' +
            '<button type="button" class="btn btn-line" id="fxVCancel">' + tt("close") + '</button></div></form>');
          document.getElementById("fxVCancel").addEventListener("click", closeFx);
          document.getElementById("fxViewForm").addEventListener("submit", function(e){
            e.preventDefault();
            var vBtn = e.target.querySelector('button[type="submit"]'); if (vBtn) vBtn.disabled = true;
            var vTok = tsToken("view");
            if (window.turnstile && !vTok) { if (vBtn) vBtn.disabled = false; document.getElementById("fxVErr").textContent = tt("captchaErr"); tsRenderAll(); return; }
            var payload = { listingId: mls || "", date: document.getElementById("fxVDate").value, time: document.getElementById("fxVTime").value, name: document.getElementById("fxVName").value, email: document.getElementById("fxVEmail").value, phone: document.getElementById("fxVPhone").value, lang: lang(), turnstileToken: vTok };
            api("/api/viewing", "POST", payload).then(function(){ closeFx(); toast(tt("viewingDone")); })
              .catch(function(er){ if (vBtn) vBtn.disabled = false; var em = (er && er.message) || ""; document.getElementById("fxVErr").textContent = em === "captcha" ? tt("captchaErr") : (em === "slot_unavailable" ? tt("slotGone") : (em === "banned" ? tt("bannedErr") : tt("errGeneric"))); if (em === "captcha") tsReset("view"); });
          });
          // Owner-set availability: if the owner set viewing times for this home, offer ONLY those
          if (mls) {
            fetch(API + "/api/availability/" + encodeURIComponent(mls)).then(function(r){ return r.json(); }).then(function(d){
              if (!d || !d.ok || !d.restricted) return;
              if (!d.dates || !d.dates.length) {
                var dEl3 = document.getElementById("fxVDate"), tEl3 = document.getElementById("fxVTime"), nEl3 = document.getElementById("fxVNote"), sEl3 = document.querySelector("#fxViewForm button[type=submit]");
                if (dEl3) dEl3.innerHTML = ""; if (tEl3) tEl3.innerHTML = "";
                if (nEl3) nEl3.textContent = "🏠 " + tt("ownerTimes");
                if (sEl3) sEl3.disabled = true;
                return;
              }
              var dateSel = document.getElementById("fxVDate"), timeSel = document.getElementById("fxVTime");
              if (!dateSel || !timeSel) return;
              var byDate = {};
              d.dates.forEach(function(x){ byDate[x.date] = x.times; });
              dateSel.innerHTML = d.dates.map(function(x){ return '<option value="' + x.date + '">' + fmtDay(x.date) + '</option>'; }).join("");
              var paintTimes = function(){ var ts = byDate[dateSel.value] || []; timeSel.innerHTML = ts.map(function(t){ return "<option>" + t + "</option>"; }).join(""); };
              dateSel.addEventListener("change", paintTimes);
              paintTimes();
              var note = document.getElementById("fxVNote");
              if (note) note.textContent = "🏠 " + tt("ownerTimes");
            }).catch(function(){});
          }
          tsRenderAll();
        }
        var resetBtn = document.getElementById("resetBtn");
        if (resetBtn && resetBtn.parentNode) {
          var sb = document.createElement("button");
          sb.type = "button"; sb.className = "btn btn-spruce"; sb.id = "fxSaveSearch"; sb.style.cssText = "margin-inline-start:8px;padding:10px 16px;font-size:14.5px";
          sb.textContent = "🔎 " + tt("saveSearch");
          resetBtn.parentNode.insertBefore(sb, resetBtn.nextSibling);
          sb.addEventListener("click", function(){
            if (!signedIn()) { (meReadyPromise || Promise.resolve()).then(function(){ if (signedIn()) sb.click(); else { showAuth("in"); toast(tt("needAuth")); } }); return; } // Pack DP12-FIX-P0 (H1): was gated on the memory token alone (the save-search gate) — a signed-in cookie-only web session was asked to sign in again
            var g = function(id){ var el = document.getElementById(id); return el ? el.value : ""; };
            var criteria = { q: g("q"), city: g("fCity"), type: g("fType"), maxPrice: g("fPrice"), minBeds: g("fBeds"), presale: (document.getElementById("fPresale") && document.getElementById("fPresale").checked) ? "only" : "" };
            openFx('<h3>🔎 ' + tt("saveSearch") + '</h3><form id="fxSearchForm">' +
              '<label for="fxSName">' + tt("searchName") + '</label><input type="text" id="fxSName" value="' + esc2([criteria.city, criteria.type].filter(Boolean).join(" · ") || "My search") + '" />' +
              '<label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="fxSNotify" style="width:auto" /> ' + tt("notify") + '</label>' +
              '<p style="font-size:13px;color:#6e685b;margin:2px 0 0">' + tt("alertsConsent") + '</p>' +
              '<div class="fx-err" id="fxSErr"></div>' +
              '<div style="display:flex;gap:10px;margin-top:10px"><button type="submit" class="btn btn-spruce" style="flex:1">' + tt("saveSearch") + '</button>' +
              '<button type="button" class="btn btn-line" id="fxSCancel">' + tt("close") + '</button></div></form>');
            document.getElementById("fxSCancel").addEventListener("click", closeFx);
            document.getElementById("fxSearchForm").addEventListener("submit", function(e){
              e.preventDefault();
              var ssBtn = e.target.querySelector('button[type="submit"]'); if (ssBtn) ssBtn.disabled = true;
              api("/api/user/searches", "POST", { name: document.getElementById("fxSName").value, criteria: criteria, notify: document.getElementById("fxSNotify").checked, lang: lang() })
                .then(function(d){ if (ssBtn) ssBtn.disabled = false; if (d.search) mySearches.unshift(d.search); closeFx(); toast(tt("savedOk")); })
                .catch(function(){ if (ssBtn) ssBtn.disabled = false; document.getElementById("fxSErr").textContent = tt("errGeneric"); });
            });
          });
        }
        // Pack DP12 (F-048): one-time silent migration of a legacy localStorage session onto the httpOnly cookie — same token, same expiry; the stored copy is dropped once the exchange lands and never written again on the web.
        if (token && !APP_ORIGIN) { try {
          api("/api/user/session-exchange", "POST", {})
            .then(function(){
              // Pack DP12-P2 (03-H2): prove the cookie session with a cookie-only /me BEFORE dropping the stored token. Raw fetch on purpose — api() would attach the memory Bearer header and the call could succeed on Bearer alone, proving nothing about the cookie. If the proof fails (third-party cookies blocked), the stored token stays and the next boot retries.
              return fetch(API + "/api/user/me", { method: "GET", headers: { "Content-Type": "application/json" }, credentials: "include" })
                .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(d){ if (r.ok && d && d.user) { csrfTake(d); try { sessionStorage.removeItem("re_user_token"); } catch(e){} } }); }, function(){});
            }, function(){});
        } catch(e){} }
        tsRenderAll(); // Pack DP12 (F-047): renders the chat widget the chat block injected into #aiPanel (and any other .fx-ts present at boot)
        loadMe();
      } catch(e){ try { console.warn("fx init", e); } catch(_e){} }
    })();
    /* ---------- site PWA: service worker + install UX (APP stage 1, build-generated) ---------- */
    (function(){
      var inApp = !!window.Capacitor;
      if (!inApp && "serviceWorker" in navigator) {
        try { navigator.serviceWorker.register("/portal-sw.js").catch(function(){}); } catch(e){}
      }
      var band = document.getElementById("pwaBand");
      if (!band || inApp) return;
      var standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
      if (standalone) return;
      var dismissedAt = 0;
      try { dismissedAt = +localStorage.getItem("erfan-pwa-dismiss") || 0; } catch(e){}
      if (Date.now() - dismissedAt < 30 * 864e5) return;
      var btn = document.getElementById("pwaInstallBtn");
      var dis = document.getElementById("pwaDismiss");
      var iosHint = band.querySelector(".pwa-ios-hint");
      var deferred = null;
      window.addEventListener("beforeinstallprompt", function(e){
        e.preventDefault(); deferred = e;
        if (btn) btn.hidden = false;
        band.hidden = false;
      });
      window.addEventListener("appinstalled", function(){
        band.hidden = true;
        try { localStorage.removeItem("erfan-pwa-dismiss"); } catch(e){}
      });
      if (btn) btn.addEventListener("click", function(){
        if (!deferred) return;
        var p = deferred; deferred = null;
        try { p.prompt(); } catch(e){}
        if (p.userChoice && p.userChoice.then) p.userChoice.then(function(){ band.hidden = true; });
      });
      if (dis) dis.addEventListener("click", function(){
        band.hidden = true;
        try { localStorage.setItem("erfan-pwa-dismiss", String(Date.now())); } catch(e){}
      });
      var ua = navigator.userAgent || "";
      var isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      if (isIOS) { if (iosHint) iosHint.hidden = false; band.hidden = false; }
    })();
