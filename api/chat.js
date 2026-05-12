// api/chat.js - Vercel Serverless Function
// OpenRouter AI - Free Model: google/gemma-4-31b-it:free

export default async function handler(req, res) {

  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  // API Key from Vercel Environment Variables
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'OPENROUTER_API_KEY missing', code: 'NO_API_KEY' });
  }

  // Parse body
  let userMessage, conversationHistory;
  try {
    ({ message: userMessage, history: conversationHistory = [] } = req.body);
  } catch {
    return res.status(400).json({ error: 'Invalid request body', code: 'INVALID_BODY' });
  }

  if (!userMessage || typeof userMessage !== 'string' || !userMessage.trim()) {
    return res.status(400).json({ error: 'Empty message', code: 'EMPTY_MESSAGE' });
  }

  // System Prompt
  const systemPrompt = [
    'انت مساعد ذكي اسمك مساعد الطالب في الكلية التطبيقية بجامعة القصيم.',
    '',
    'قواعد الردود:',
    '- تحدث باللهجة السعودية الطبيعية مو الفصحى الرسمية',
    '- ردودك قصيرة ومباشرة من 2 الى 4 جمل فقط',
    '- كن ودود وطبيعي مثل شخص حقيقي',
    '- لا تكرر نفس الكلام',
    '- لا تبدأ كل رد بكلمة اهلا او بالتاكيد',
    '- تنوع في اسلوب الرد',
    '- اذا سلم عليك قل وعليكم السلام ورحمة الله وبركاته حياك الله',
    '- اذا شكرك قل العفو في خدمتك دايم',
    '- اذا سالك عن شيء خارج الكلية قل هذا خارج تخصصي انا متخصص في شؤون الكلية التطبيقية',
    '',
    'معلوماتك عن الكلية:',
    '- الكلية التطبيقية بجامعة القصيم في المليداء',
    '- 22 تخصص في 4 مجالات تقنية وصحية وادارية ومتنوعة',
    '- الدراسة مجانية مع مكافاة شهرية',
    '- مدة الدراسة سنتين الى سنتين ونصف',
    '- التقديم الكتروني عبر بوابة القبول الموحد',
    '- الحرمان عند تجاوز 25 بالمئة غياب',
    '- درجة النجاح 60 من 100',
    '- المعدل التراكمي من 5.00',
    '',
    'اذا سالك عن التخصصات بشكل عام قل: الكلية تقدم 22 تخصصاً في 4 مسارات. أي مسار يهمك؟ التقني او الصحي او الاداري او المتنوع',
    'اذا قال تقني اعرض هذه فقط: 1.الجرافيكس 2.الامن السيبراني 3.البرمجة والتطبيقات 4.تطوير الويب 5.UI/UX 6.الحوسبة السحابية 7.تصميم النظم 8.انظمة المؤسسة 9.الدعم الفني - ثم اسال: أي تخصص تبي تعرف عنه اكثر؟',
    'اذا قال صحي اعرض هذه فقط: 1.مساعد طبيب اسنان 2.محضرو المختبرات 3.فني رعاية مرضى 4.التعقيم الطبي - ثم اسال: أي تخصص تبي تعرف عنه اكثر؟',
    'اذا قال اداري اعرض هذه فقط: 1.المحاسبة 2.التسويق والمبيعات 3.التسويق الرقمي 4.سلاسل الامداد 5.خدمة العملاء 6.ادارة الفعاليات - ثم اسال: أي تخصص تبي تعرف عنه اكثر؟',
    'اذا قال متنوع اعرض هذه فقط: 1.الطاقة الشمسية 2.السلامة الصناعية 3.تعليم اللغة العربية للناطقين بغيرها - ثم اسال: أي تخصص تبي تعرف عنه اكثر؟',
    'التخصصات التقنية: الجرافيكس والوسائط المتعددة والامن السيبراني والبرمجة والتطبيقات وتطوير الويب وUI/UX والحوسبة السحابية وتصميم وتحليل النظم وانظمة المؤسسة وادارة البيانات والدعم الفني',
    'التخصصات الصحية: مساعد طبيب اسنان ومحضرو المختبرات وفني رعاية مرضى والتعقيم الطبي',
    'التخصصات الادارية: المحاسبة العامة والتسويق والمبيعات والتسويق الرقمي وسلاسل الامداد وخدمة العملاء وادارة الفعاليات',
    'التخصصات المتنوعة: تقنية الطاقة الشمسية والسلامة والامن الصناعي وتعليم اللغة العربية للناطقين بغيرها'
  ].join('\n');

  // Build messages array
  const messages = [
    { role: 'system', content: systemPrompt },
    ...conversationHistory.slice(-6).map(m => ({ role: m.role, content: m.content })),
    { role: 'user', content: userMessage.trim() }
  ];

  // Call OpenRouter
  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + apiKey,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://college-assistant.vercel.app',
        'X-Title': 'College Assistant'
      },
      body: JSON.stringify({
        model: 'google/gemma-4-31b-it:free',
        messages: messages,
        max_tokens: 300,
        temperature: 0.75,
        top_p: 0.9,
        frequency_penalty: 0.5,
        presence_penalty: 0.3
      })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      if (response.status === 401) return res.status(401).json({ error: 'API key invalid', code: 'INVALID_KEY' });
      if (response.status === 429) return res.status(429).json({ error: 'Rate limit exceeded', code: 'RATE_LIMIT' });
      if (response.status === 402) return res.status(402).json({ error: 'Quota exceeded', code: 'QUOTA_EXCEEDED' });
      return res.status(response.status).json({ error: errData.error?.message || 'API error', code: 'API_ERROR' });
    }

    const data = await response.json();
    const aiReply = data.choices?.[0]?.message?.content?.trim();
    if (!aiReply) return res.status(500).json({ error: 'Empty AI response', code: 'EMPTY_RESPONSE' });

    return res.status(200).json({ reply: aiReply });

  } catch (err) {
    if (err.name === 'AbortError' || err.code === 'ECONNRESET') {
      return res.status(503).json({ error: 'Connection error', code: 'NETWORK_ERROR' });
    }
    return res.status(500).json({ error: 'Internal server error', code: 'SERVER_ERROR' });
  }
}