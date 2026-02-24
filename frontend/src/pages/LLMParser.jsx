import { useState } from 'react';
import Alert from '../components/common/Alert';
import { parseText } from '../api/llm';
import { getProducts } from '../api/products';
import { recordSale } from '../api/sales';

const exampleTexts = [
  'We sold 50 units of laptop bags at our Mumbai warehouse on January 15, 2025.',
  'Received 200 pieces of "Samsung Galaxy S23" smartphones at Delhi store yesterday.',
  'Sale of 30 cotton shirts (clothing category) from Bangalore outlet on 2025-01-10.',
  '75 boxes of A4 paper sold at Head Office on Feb 5 2025.',
];

const LLMParser = () => {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState(null);

  const handleParse = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    setResult(null);
    setAlert(null);
    try {
      const res = await parseText(text);
      setResult(res.data.data);
      if (res.data.data.warnings?.length) {
        setAlert({ type: 'warning', msg: res.data.data.warnings[0] });
      }
    } catch (err) {
      setAlert({ type: 'error', msg: err.response?.data?.message || 'Parse failed.' });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAsSale = async () => {
    const parsed = result?.parsed;
    if (!parsed?.quantity) {
      setAlert({ type: 'error', msg: 'Cannot save: quantity was not detected in the text.' });
      return;
    }

    setSaving(true);
    setAlert(null);
    try {
      const productsRes = await getProducts();
      const products = productsRes.data.data;

      const pName = (parsed.product_name || '').toLowerCase();
      const matched = products.find(
        (p) =>
          p.name.toLowerCase().includes(pName) ||
          pName.includes(p.name.toLowerCase())
      );

      if (!matched) {
        setAlert({
          type: 'error',
          msg: `No product matching "${parsed.product_name}" found. Create it in the Products page first.`,
        });
        return;
      }

      await recordSale({
        product_id: matched.id,
        quantity: parsed.quantity,
        sale_date: parsed.sale_date || new Date().toISOString().split('T')[0],
      });

      setAlert({
        type: 'success',
        msg: `Sale saved — ${parsed.quantity} units of "${matched.name}" recorded successfully.`,
      });
      setResult(null);
      setText('');
    } catch (err) {
      setAlert({ type: 'error', msg: err.response?.data?.message || 'Failed to save sale.' });
    } finally {
      setSaving(false);
    }
  };

  const confColor = (conf) => {
    if (conf >= 80) return 'text-green-600';
    if (conf >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {alert && <Alert type={alert.type} message={alert.msg} onClose={() => setAlert(null)} />}

      <div className="card">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-gray-900">Text Parser</h3>
            <p className="text-sm text-gray-500 mt-0.5">
              Paste unstructured text about a sale — the parser will extract structured data and save it.
            </p>
          </div>
          <span className="flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold rounded-full ml-4">
            🤖 DeepSeek + Fallback
          </span>
        </div>

        <form onSubmit={handleParse} className="space-y-4">
          <div>
            <label className="label">Input Text</label>
            <textarea
              className="input h-32 resize-none"
              placeholder="e.g. We sold 50 laptops at our Delhi store on January 15, 2025..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              required
            />
          </div>

          <div>
            <p className="text-xs text-gray-400 mb-2">Try an example:</p>
            <div className="flex flex-wrap gap-2">
              {exampleTexts.map((ex, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setText(ex)}
                  className="btn btn-secondary btn-sm text-left"
                >
                  Example {i + 1}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Parsing...
              </span>
            ) : '🔍 Parse Text'}
          </button>
        </form>
      </div>

      {result && (
        <div className="card animate-fade-in">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <h3 className="text-base font-semibold text-gray-900">Parsed Result</h3>
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-gray-400">Confidence</span>
              <span className={`font-bold text-sm ${confColor(result.parsed.confidence)}`}>
                {result.parsed.confidence}%
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
            {[
              { label: 'Product Name', value: result.parsed.product_name, icon: '📦' },
              { label: 'Category',     value: result.parsed.category,     icon: '🏷️' },
              { label: 'Quantity',     value: result.parsed.quantity,      icon: '🔢' },
              { label: 'Sale Date',    value: result.parsed.sale_date,     icon: '📅' },
              { label: 'Location',     value: result.parsed.location,      icon: '📍' },
            ].map((field) => (
              <div key={field.label} className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-400 mb-1">
                  <span className="mr-1">{field.icon}</span>{field.label}
                </p>
                <p className={`text-sm font-semibold ${field.value ? 'text-gray-900' : 'text-gray-400'}`}>
                  {field.value ?? 'Not detected'}
                </p>
              </div>
            ))}
          </div>

          <div className="p-3 bg-gray-900 rounded-lg mb-4">
            <p className="text-xs text-gray-400 mb-2 font-mono">JSON Output</p>
            <pre className="text-xs text-green-400 font-mono overflow-x-auto">
              {JSON.stringify(result.parsed, null, 2)}
            </pre>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSaveAsSale}
              disabled={saving || !result.parsed.quantity}
              className="btn-primary"
            >
              {saving ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Saving...
                </span>
              ) : '💾 Save as Sale'}
            </button>
            {!result.parsed.quantity && (
              <p className="text-xs text-gray-400">Quantity not detected — cannot save.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LLMParser;
