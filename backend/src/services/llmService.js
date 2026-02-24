const axios = require('axios');

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || 'deepseek/deepseek-chat';

const buildMessages = (text) => [
  {
    role: 'system',
    content:
      'You are a data extraction assistant. Extract inventory sale information ' +
      'from the user text and return ONLY a valid JSON object with no extra text or explanation. ' +
      'Fields: product_name (string), ' +
      'category (one of: Electronics, Clothing, Food, Furniture, Tools, Stationery, General), ' +
      'quantity (integer), sale_date (YYYY-MM-DD string), location (string). ' +
      'Use null for any field that cannot be found.',
  },
  {
    role: 'user',
    content: text,
  },
];

const callOpenRouter = async (text) => {
  const response = await axios.post(
    'https://openrouter.ai/api/v1/chat/completions',
    {
      model: OPENROUTER_MODEL,
      messages: buildMessages(text),
      max_tokens: 200,
    },
    {
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    }
  );

  const content = response.data?.choices?.[0]?.message?.content;
  if (!content) throw new Error('Empty response from model.');
  console.log(`[LLM] Raw output: "${content.slice(0, 300)}"`);
  return content.trim();
};

const extractJSON = (raw) => {
  const fenced = raw.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
  if (fenced) return JSON.parse(fenced[1]);

  const start = raw.indexOf('{');
  if (start === -1) throw new Error('No JSON in output.');

  let depth = 0, end = -1;
  for (let i = start; i < raw.length; i++) {
    if (raw[i] === '{') depth++;
    else if (raw[i] === '}') { depth--; if (depth === 0) { end = i; break; } }
  }

  if (end === -1) throw new Error('Unbalanced JSON.');
  return JSON.parse(raw.slice(start, end + 1));
};

const normalizeDate = (dateStr) => {
  if (!dateStr || typeof dateStr !== 'string') return null;
  try {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) return d.toISOString().split('T')[0];
    const ddmm = dateStr.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
    if (ddmm) return `${ddmm[3]}-${ddmm[2].padStart(2, '0')}-${ddmm[1].padStart(2, '0')}`;
    return null;
  } catch {
    return null;
  }
};

const openRouterParse = async (text) => {
  const raw = await callOpenRouter(text);
  const parsed = extractJSON(raw);

  const result = {
    product_name: typeof parsed.product_name === 'string' ? parsed.product_name.trim() || null : null,
    category:     typeof parsed.category     === 'string' ? parsed.category.trim() : 'General',
    quantity:     typeof parsed.quantity     === 'number' ? Math.abs(Math.round(parsed.quantity)) : null,
    sale_date:    normalizeDate(parsed.sale_date),
    location:     typeof parsed.location     === 'string' ? parsed.location.trim() || null : null,
  };

  const filled = Object.values(result).filter((v) => v !== null && v !== 'General').length;
  result.confidence = Math.round((filled / 5) * 100);
  result.source = `openrouter:${OPENROUTER_MODEL.split('/')[1]}`;
  return result;
};

const fallbackParse = (text) => {
  const lower = text.toLowerCase();

  const productMatch =
    text.match(/["']([^"']+)["']/) ||
    text.match(/product[:\s]+([A-Za-z0-9\s\-]+?)(?:\s*,|\s+in|\s+qty|\s+\d|$)/i) ||
    text.match(/(?:sold|purchased|received|added)[:\s]+([A-Za-z0-9\s\-]+?)(?:\s*,|\s+\d|$)/i);

  const product_name = productMatch ? productMatch[1].trim() : (() => {
    const stop = new Set(['sold','received','purchased','added','the','a','an','we','i','they','at','in','on','for','from']);
    return text.trim().split(/\s+/).filter((w) => !stop.has(w.toLowerCase()) && !/^\d+$/.test(w)).slice(0, 3).join(' ') || null;
  })();

  const categoryMap = {
    Electronics: ['laptop','phone','tablet','computer','monitor','keyboard','mouse','headphone','charger','webcam','cable','usb'],
    Clothing:    ['shirt','pants','jeans','dress','jacket','shoes','socks','hat','cloth'],
    Food:        ['rice','wheat','bread','sugar','salt','oil','flour','milk','food','grain'],
    Furniture:   ['chair','table','desk','sofa','bed','shelf','cabinet','furniture'],
    Tools:       ['hammer','drill','wrench','screwdriver','saw','tool'],
    Stationery:  ['pen','pencil','notebook','paper','stapler','marker','stationery'],
  };
  let category = 'General';
  for (const [cat, kws] of Object.entries(categoryMap)) {
    if (kws.some((kw) => lower.includes(kw))) { category = cat; break; }
  }
  const catExplicit = text.match(/categor(?:y|ized as)[:\s]+([A-Za-z]+)/i);
  if (catExplicit) category = catExplicit[1].trim();

  const qtyMatch =
    text.match(/(\d+)\s*(?:units?|pieces?|items?|pcs?|qty|quantity)/i) ||
    text.match(/(?:qty|quantity|count|amount)[:\s]+(\d+)/i) ||
    text.match(/(?:sold|purchased|received)\s+(\d+)/i);
  const quantity = qtyMatch ? parseInt(qtyMatch[1], 10) : null;

  let sale_date = null;
  const datePatterns = [
    /(\d{4}[-/]\d{2}[-/]\d{2})/,
    /(\d{2}[-/]\d{2}[-/]\d{4})/,
    /(\d{1,2}\s+(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{4})/i,
    /((?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2},?\s+\d{4})/i,
  ];
  for (const p of datePatterns) {
    const m = text.match(p);
    if (m) { sale_date = normalizeDate(m[1]); break; }
  }
  if (!sale_date) {
    if (lower.includes('today')) sale_date = new Date().toISOString().split('T')[0];
    else if (lower.includes('yesterday')) {
      const d = new Date(); d.setDate(d.getDate() - 1);
      sale_date = d.toISOString().split('T')[0];
    }
  }

  const locMatch =
    text.match(/(?:at|from|in|location|store|warehouse|outlet|branch)[:\s]+([A-Za-z\s,]+?)(?:\.|,|\s+on|\s+for|$)/i) ||
    text.match(/([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\s+(?:store|warehouse|branch|location|outlet)/i);
  const location = locMatch ? locMatch[1].trim() : null;

  const filled = [product_name, category !== 'General', quantity, sale_date, location].filter(Boolean).length;
  return {
    product_name: product_name || 'Unknown',
    category,
    quantity,
    sale_date,
    location,
    confidence: Math.round((filled / 5) * 100),
    source: 'fallback_parser',
  };
};

const parseText = async (text) => {
  if (!text || text.trim().length < 3) {
    throw new Error('Input text is too short or empty.');
  }

  if (OPENROUTER_API_KEY && OPENROUTER_API_KEY.length > 8) {
    try {
      console.log(`[LLM] Calling OpenRouter — model: ${OPENROUTER_MODEL}`);
      return await openRouterParse(text);
    } catch (err) {
      const httpStatus = err.response?.status;
      const detail = httpStatus
        ? `HTTP ${httpStatus}: ${JSON.stringify(err.response?.data)?.slice(0, 200)}`
        : (err.message || `code=${err.code}`);
      console.warn(`[LLM] OpenRouter failed (${detail}), using fallback parser.`);
    }
  }

  return fallbackParse(text);
};

module.exports = { parseText };
