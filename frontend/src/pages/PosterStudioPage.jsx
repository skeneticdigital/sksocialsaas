import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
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

export default function PosterStudioPage() {
  const canvasRef = useRef(null);
  const [businesses, setBusinesses] = useState([]);
  const [form, setForm] = useState({
    brandName: 'Skenetic Brew & Bistro',
    category: 'Discount Offer',
    headline: 'WEEKEND 20% OFF',
    subtext: 'Handcrafted Iced Lattes & Fresh Pastries',
    cta: 'ORDER NOW · CHENNAI',
    bgColor: '#092143',
    accentColor: '#FFD700',
    includeText: true,
    aspectRatio: '1:1',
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

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, form.bgColor);
    grad.addColorStop(1, '#05142b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Decorative accent circles
    ctx.fillStyle = `${form.accentColor}22`;
    ctx.beginPath();
    ctx.arc(w - 140, 140, 260, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(140, h - 140, 220, 0, Math.PI * 2);
    ctx.fill();

    // Border frame
    ctx.strokeStyle = `${form.accentColor}55`;
    ctx.lineWidth = 6;
    ctx.strokeRect(48, 48, w - 96, h - 96);

    if (form.includeText) {
      // Category pill
      ctx.fillStyle = form.accentColor;
      ctx.fillRect(96, 120, 340, 56);
      ctx.fillStyle = '#05142b';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(form.category.toUpperCase(), 116, 156);

      // Headline
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 84px sans-serif';
      ctx.fillText(form.headline.slice(0, 22), 96, h / 2 - 40);

      // Subtext
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '500 38px sans-serif';
      ctx.fillText(form.subtext.slice(0, 44), 96, h / 2 + 40);

      // CTA button
      ctx.fillStyle = form.accentColor;
      ctx.fillRect(96, h - 240, 460, 86);
      ctx.fillStyle = '#05142b';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText(form.cta.slice(0, 28), 126, h - 186);

      // Brand footer
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 28px sans-serif';
      ctx.fillText(form.brandName, 96, h - 92);
    }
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
      subtitle="Design promotional, festival, and product posters with your brand colors and download PNG/JPG."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card-premium p-6 space-y-4 lg:col-span-5">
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

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Poster Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="input-field"
            >
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Headline</label>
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

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Background</label>
              <input
                type="color"
                value={form.bgColor}
                onChange={(e) => setForm({ ...form, bgColor: e.target.value })}
                className="h-10 w-full rounded-xl border border-slate-200 p-1"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Accent</label>
              <input
                type="color"
                value={form.accentColor}
                onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                className="h-10 w-full rounded-xl border border-slate-200 p-1"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Ratio</label>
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
            className="max-h-[540px] w-auto rounded-2xl border border-slate-200 shadow-lg"
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
