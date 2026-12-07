import { useEffect, useRef, useState } from 'react';
import { Download, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { businessService } from '../services/businessService';

const CATEGORIES = [
  'Promotional Poster',
  'Festival Poster',
  'Product Advertisement',
  'Discount Offer',
  'Event Poster',
  'Food Advertisement',
  'Educational Advertisement',
];

const TEMPLATES = [
  { id: 'executive', name: 'Executive Frame' },
  { id: 'spotlight', name: 'Centered Spotlight' },
  { id: 'split', name: 'Split Header Band' },
  { id: 'festival', name: 'Festival Glow' },
  { id: 'minimal', name: 'Minimalist Card' },
];

const FONTS = [
  { label: 'Plus Jakarta Sans', value: '"Plus Jakarta Sans", sans-serif' },
  { label: 'Georgia (Serif)', value: 'Georgia, serif' },
  { label: 'Trebuchet MS', value: '"Trebuchet MS", sans-serif' },
  { label: 'Impact (Display)', value: 'Impact, sans-serif' },
  { label: 'Courier New (Mono)', value: '"Courier New", monospace' },
];

function wrapLines(ctx, text, maxWidth) {
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines = [];
  let current = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const testLine = `${current} ${words[i]}`;
    if (ctx.measureText(testLine).width <= maxWidth) {
      current = testLine;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

export default function PosterStudioPage() {
  const canvasRef = useRef(null);
  const [businesses, setBusinesses] = useState([]);
  const [form, setForm] = useState({
    template: 'executive',
    brandName: 'Skenetic Brew & Bistro',
    category: 'Promotional Poster',
    headline: 'The Best Real Estate in Chennai',
    subtext: 'Schedule your private viewing today with transparent pricing.',
    cta: 'BOOK A VISIT NOW',
    bgColor: '#092143',
    accentColor: '#FFD700',
    includeText: true,
    aspectRatio: '1:1',
    align: 'left',
    padding: 96,
    fontFamily: '"Plus Jakarta Sans", sans-serif',
    headlineSize: 72,
    subtextSize: 34,
  });

  useEffect(() => {
    businessService
      .list()
      .then((res) => {
        const list = res.data.businesses || [];
        setBusinesses(list);
        if (list[0]) {
          setForm((f) => ({
            ...f,
            brandName: list[0].business_name,
            bgColor: list[0].primary_color || '#092143',
            accentColor: list[0].secondary_color || '#FFD700',
          }));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = 1080;
    const h = form.aspectRatio === '4:5' ? 1350 : 1080;
    canvas.width = w;
    canvas.height = h;

    const pad = Number(form.padding) || 96;
    const maxTextWidth = w - pad * 2;
    const alignX = form.align === 'center' ? w / 2 : form.align === 'right' ? w - pad : pad;

    // 1. Template Backgrounds
    if (form.template === 'minimal') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = form.bgColor;
      ctx.fillRect(0, 0, w, 24);
      ctx.fillRect(0, h - 24, w, 24);
    } else if (form.template === 'split') {
      ctx.fillStyle = form.bgColor;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = form.accentColor;
      ctx.fillRect(0, 0, w, 210);
    } else if (form.template === 'festival') {
      const grad = ctx.createRadialGradient(w / 2, h / 2, 80, w / 2, h / 2, w * 0.8);
      grad.addColorStop(0, form.bgColor);
      grad.addColorStop(1, '#050d1c');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = form.accentColor;
      ctx.lineWidth = 10;
      ctx.strokeRect(36, 36, w - 72, h - 72);
      ctx.lineWidth = 3;
      ctx.strokeRect(56, 56, w - 112, h - 112);
    } else if (form.template === 'spotlight') {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#05142b');
      grad.addColorStop(0.5, form.bgColor);
      grad.addColorStop(1, '#05142b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = `${form.accentColor}1f`;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 390, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // executive
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, form.bgColor);
      grad.addColorStop(1, '#05142b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = `${form.accentColor}22`;
      ctx.beginPath();
      ctx.arc(w - 120, 120, 240, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `${form.accentColor}66`;
      ctx.lineWidth = 6;
      ctx.strokeRect(48, 48, w - 96, h - 96);
    }

    if (!form.includeText) return;

    const isLight = form.template === 'minimal';
    const primaryText = isLight ? '#092143' : '#ffffff';
    const secondaryText = isLight ? '#475569' : '#e2e8f0';

    ctx.textAlign = form.align;
    ctx.textBaseline = 'top';

    // Category badge
    ctx.font = `700 24px ${form.fontFamily}`;
    const catLabel = form.category.toUpperCase();
    const catWidth = Math.min(maxTextWidth, ctx.measureText(catLabel).width + 44);
    const catX =
      form.align === 'center'
        ? (w - catWidth) / 2
        : form.align === 'right'
          ? w - pad - catWidth
          : pad;
    const catY = form.template === 'split' ? 76 : pad + 20;

    ctx.fillStyle = form.template === 'split' ? form.bgColor : form.accentColor;
    ctx.fillRect(catX, catY, catWidth, 54);
    ctx.fillStyle = form.template === 'split' ? '#ffffff' : '#05142b';
    ctx.textAlign = 'center';
    ctx.fillText(catLabel, catX + catWidth / 2, catY + 14);

    // Headline (wrapped safely inside maxTextWidth)
    ctx.textAlign = form.align;
    ctx.fillStyle = primaryText;
    ctx.font = `800 ${form.headlineSize}px ${form.fontFamily}`;
    const headlineLines = wrapLines(ctx, form.headline, maxTextWidth);
    const headlineLineHeight = form.headlineSize * 1.18;
    let cursorY = form.template === 'split' ? 280 : Math.max(catY + 120, h * 0.34);

    for (const line of headlineLines.slice(0, 4)) {
      ctx.fillText(line, alignX, cursorY);
      cursorY += headlineLineHeight;
    }

    // Subtitle (wrapped safely)
    cursorY += 22;
    ctx.fillStyle = secondaryText;
    ctx.font = `500 ${form.subtextSize}px ${form.fontFamily}`;
    const subLines = wrapLines(ctx, form.subtext, maxTextWidth);
    const subLineHeight = form.subtextSize * 1.38;

    for (const line of subLines.slice(0, 4)) {
      ctx.fillText(line, alignX, cursorY);
      cursorY += subLineHeight;
    }

    // CTA Button (auto-sized to text, never overflows)
    ctx.font = `700 28px ${form.fontFamily}`;
    const ctaText = form.cta.toUpperCase();
    const ctaW = Math.min(maxTextWidth, Math.max(280, ctx.measureText(ctaText).width + 72));
    const ctaX =
      form.align === 'center' ? (w - ctaW) / 2 : form.align === 'right' ? w - pad - ctaW : pad;
    const ctaY = h - pad - 150;

    ctx.fillStyle = form.accentColor;
    ctx.fillRect(ctaX, ctaY, ctaW, 78);
    ctx.fillStyle = '#05142b';
    ctx.textAlign = 'center';
    ctx.fillText(ctaText, ctaX + ctaW / 2, ctaY + 24);

    // Brand footer
    ctx.textAlign = form.align;
    ctx.fillStyle = secondaryText;
    ctx.font = `700 26px ${form.fontFamily}`;
    ctx.fillText(form.brandName, alignX, h - pad - 44);
  }, [form]);

  const downloadPoster = (format) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `${form.brandName.toLowerCase().replace(/\s+/g, '-')}-poster.${format}`;
    link.href = canvas.toDataURL(format === 'jpg' ? 'image/jpeg' : 'image/png', 0.95);
    link.click();
  };

  return (
    <DashboardLayout
      title="AI Poster Studio"
      subtitle="Choose templates, customize typography, alignment & margins, and download crisp PNG/JPG posters."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card-premium p-6 space-y-4 lg:col-span-5">
          {/* Template Picker */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">Poster Template</label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setForm({ ...form, template: t.id })}
                  className={`rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                    form.template === t.id
                      ? 'border-navy-900 bg-navy-900 text-gold-400'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          {businesses.length > 0 && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Load Brand Kit</label>
              <select
                onChange={(e) => {
                  const b = businesses.find((x) => String(x.id) === e.target.value);
                  if (b) {
                    setForm((f) => ({
                      ...f,
                      brandName: b.business_name,
                      bgColor: b.primary_color || '#092143',
                      accentColor: b.secondary_color || '#FFD700',
                    }));
                  }
                }}
                className="input-field"
              >
                {businesses.map((b) => (
                  <option key={b.id} value={b.id}>{b.business_name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field"
              >
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Aspect Ratio</label>
              <select
                value={form.aspectRatio}
                onChange={(e) => setForm({ ...form, aspectRatio: e.target.value })}
                className="input-field"
              >
                <option value="1:1">1:1 Square</option>
                <option value="4:5">4:5 Portrait</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Headline (Auto-Wraps)</label>
            <input
              type="text"
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Subtitle</label>
            <input
              type="text"
              value={form.subtext}
              onChange={(e) => setForm({ ...form, subtext: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Call to Action</label>
            <input
              type="text"
              value={form.cta}
              onChange={(e) => setForm({ ...form, cta: e.target.value })}
              className="input-field"
            />
          </div>

          {/* Typography & Alignment */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Font Family</label>
              <select
                value={form.fontFamily}
                onChange={(e) => setForm({ ...form, fontFamily: e.target.value })}
                className="input-field"
              >
                {FONTS.map((f) => (
                  <option key={f.label} value={f.value}>{f.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Text Alignment</label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'left', icon: AlignLeft },
                  { id: 'center', icon: AlignCenter },
                  { id: 'right', icon: AlignRight },
                ].map((a) => {
                  const Icon = a.icon;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setForm({ ...form, align: a.id })}
                      className={`flex items-center justify-center rounded-xl border py-2.5 ${
                        form.align === a.id
                          ? 'border-navy-900 bg-navy-900 text-gold-400'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Font Sizes & Margin/Padding */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                Headline ({form.headlineSize}px)
              </label>
              <input
                type="range"
                min="44"
                max="96"
                value={form.headlineSize}
                onChange={(e) => setForm({ ...form, headlineSize: Number(e.target.value) })}
                className="w-full accent-navy-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                Subtitle ({form.subtextSize}px)
              </label>
              <input
                type="range"
                min="22"
                max="48"
                value={form.subtextSize}
                onChange={(e) => setForm({ ...form, subtextSize: Number(e.target.value) })}
                className="w-full accent-navy-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                Margin ({form.padding}px)
              </label>
              <input
                type="range"
                min="64"
                max="150"
                value={form.padding}
                onChange={(e) => setForm({ ...form, padding: Number(e.target.value) })}
                className="w-full accent-navy-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Primary Color</label>
              <input
                type="color"
                value={form.bgColor}
                onChange={(e) => setForm({ ...form, bgColor: e.target.value })}
                className="h-10 w-full rounded-xl border border-slate-200 p-1"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Accent Color</label>
              <input
                type="color"
                value={form.accentColor}
                onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                className="h-10 w-full rounded-xl border border-slate-200 p-1"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => downloadPoster('png')} className="btn-gold flex-1">
              <Download className="h-4 w-4" /> Download PNG
            </button>
            <button type="button" onClick={() => downloadPoster('jpg')} className="btn-primary flex-1">
              <Download className="h-4 w-4" /> Download JPG
            </button>
          </div>
        </div>

        <div className="card-premium flex items-center justify-center p-6 lg:col-span-7">
          <canvas
            ref={canvasRef}
            className="max-h-[580px] w-auto rounded-2xl border border-slate-200 shadow-lg"
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
