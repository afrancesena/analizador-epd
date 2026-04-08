import React, { useState, useMemo, useCallback } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';
import {
  LayoutDashboard, Building2, Database, Layers, BarChart2, Award,
  FileText, Plus, Trash2, Pencil, X, ChevronRight, Sparkles, Cpu,
  CheckCircle, AlertTriangle, Info, Leaf, Zap, Droplets, Globe,
  TrendingDown, Search, Filter, Download, FlaskConical,
} from 'lucide-react';
import {
  MATERIALS, IMPACT_CATEGORIES, LIFECYCLE_MODULES, BUILDING_TYPES,
  ELEMENT_CATEGORIES, BREEAM_THRESHOLDS, LEED_MR_CREDITS, SAMPLE_PROJECT,
} from './data/materials';

// ─── Gemini API ──────────────────────────────────────────────────────────────
const callGeminiAPI = async (prompt, retries = 3, delay = 1000) => {
  const apiKey = '';
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;
  const payload = { contents: [{ role: 'user', parts: [{ text: prompt }] }] };
  try {
    const res = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      if (res.status === 429 && retries > 0) {
        await new Promise(r => setTimeout(r, delay));
        return callGeminiAPI(prompt, retries - 1, delay * 2);
      }
      throw new Error(`API ${res.status}: ${res.statusText}`);
    }
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return text || 'Error: respuesta vacía de la IA.';
  } catch (err) {
    if (retries > 0) {
      await new Promise(r => setTimeout(r, delay));
      return callGeminiAPI(prompt, retries - 1, delay * 2);
    }
    return `Error al contactar la IA: ${err.message}`;
  }
};

// ─── Constants ───────────────────────────────────────────────────────────────
const MODULE_IDS = ['A1A3', 'A4', 'A5', 'B2B5', 'C3C4', 'D'];
const MODULE_COLORS = { A1A3: '#3b82f6', A4: '#60a5fa', A5: '#93c5fd', B2B5: '#f59e0b', C3C4: '#ef4444', D: '#10b981' };
const MODULE_NAMES = { A1A3: 'A1-A3 Fabricación', A4: 'A4 Transporte', A5: 'A5 Instalación', B2B5: 'B Mantenimiento', C3C4: 'C Fin de vida', D: 'D Más allá' };

const MAT_COLORS = ['#3b82f6','#ef4444','#10b981','#f59e0b','#8b5cf6','#06b6d4','#ec4899','#84cc16','#f97316','#14b8a6','#a855f7','#eab308','#6366f1'];

const formatNum = (v, decimals = 1) => {
  if (v === null || v === undefined) return '—';
  if (Math.abs(v) < 0.0001 && v !== 0) return v.toExponential(2);
  if (Math.abs(v) >= 1000000) return (v / 1000000).toFixed(1) + ' M';
  if (Math.abs(v) >= 10000) return (v / 1000).toFixed(1) + ' k';
  return v.toLocaleString('es-ES', { maximumFractionDigits: decimals, minimumFractionDigits: 0 });
};

const renderMarkdown = (text) => {
  if (!text) return '';
  return text
    .replace(/^### (.+)$/gm, '<h3 class="text-base font-bold text-gray-800 mt-4 mb-1">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="text-lg font-bold text-gray-900 mt-5 mb-2 border-b pb-1">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="text-xl font-bold text-gray-900 mt-6 mb-2">$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/^- (.+)$/gm, '<li class="ml-4 list-disc text-gray-700">$1</li>')
    .replace(/^(\d+)\. (.+)$/gm, '<li class="ml-4 list-decimal text-gray-700"><span>$2</span></li>')
    .replace(/\n\n/g, '<br/><br/>');
};

// ─── UI Primitives ────────────────────────────────────────────────────────────
const Card = ({ children, className = '' }) => (
  <div className={`bg-white rounded-xl border border-gray-200 shadow-sm ${className}`}>{children}</div>
);

const Badge = ({ children, color = 'gray' }) => {
  const colors = {
    green: 'bg-emerald-100 text-emerald-700',
    amber: 'bg-amber-100 text-amber-700',
    red: 'bg-red-100 text-red-700',
    blue: 'bg-blue-100 text-blue-700',
    gray: 'bg-gray-100 text-gray-600',
    purple: 'bg-purple-100 text-purple-700',
  };
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${colors[color] || colors.gray}`}>{children}</span>;
};

const KpiCard = ({ icon: Icon, label, value, unit, sub, color = 'blue' }) => {
  const bg = { blue: 'bg-blue-50 text-blue-600', green: 'bg-emerald-50 text-emerald-600', amber: 'bg-amber-50 text-amber-600', red: 'bg-red-50 text-red-600' };
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {unit && <p className="text-xs text-gray-400 mt-0.5">{unit}</p>}
          {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
        </div>
        <div className={`p-2.5 rounded-lg ${bg[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </Card>
  );
};

const SectionHeader = ({ title, subtitle, action }) => (
  <div className="flex items-start justify-between mb-5">
    <div>
      <h2 className="text-xl font-bold text-gray-900">{title}</h2>
      {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
    </div>
    {action}
  </div>
);

const EmptyState = ({ icon: Icon, title, subtitle, action }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center mb-4">
      <Icon className="w-7 h-7 text-gray-400" />
    </div>
    <h3 className="text-base font-semibold text-gray-700">{title}</h3>
    {subtitle && <p className="text-sm text-gray-500 mt-1 max-w-sm">{subtitle}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

const Spinner = () => <Cpu className="animate-spin w-4 h-4" />;

// ─── Navigation ───────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { id: 'dashboard',       label: 'Dashboard',       icon: LayoutDashboard },
  { id: 'proyecto',        label: 'Proyecto',        icon: Building2 },
  { id: 'biblioteca',      label: 'Materiales',      icon: Database },
  { id: 'modelo',          label: 'Modelo de edificio', icon: Layers },
  { id: 'resultados',      label: 'Resultados LCA',  icon: BarChart2 },
  { id: 'certificaciones', label: 'Certificaciones', icon: Award },
  { id: 'informe',         label: 'Informe IA',      icon: Sparkles },
];

// ─── View: Dashboard ─────────────────────────────────────────────────────────
const DashboardView = ({ project, kpis, lcaResults, elements, setActiveView }) => {
  const { gwpTotal, gwpPerM2, adpfTotal, elementCount, benchmark } = kpis;

  const buildingType = BUILDING_TYPES.find(t => t.id === project.type) || BUILDING_TYPES[0];
  const maxScale = benchmark.baseline * 1.5;

  const moduleChartData = MODULE_IDS.map(mod => ({
    name: mod,
    label: MODULE_NAMES[mod],
    value: IMPACT_CATEGORIES.reduce((sum, cat) => {
      return cat.id === 'gwp' ? sum + elements.reduce((s, _el) => {
        const mat = MATERIALS.find(m => m.id === _el.materialId);
        return s + (mat?.impacts?.gwp?.[mod] ?? 0) * _el.quantity;
      }, 0) : sum;
    }, 0),
    fill: MODULE_COLORS[mod],
  })).filter(d => Math.abs(d.value) > 0.01);

  const pieData = elements.map((el, i) => {
    const mat = MATERIALS.find(m => m.id === el.materialId);
    const total = MODULE_IDS.reduce((s, mod) => s + (mat?.impacts?.gwp?.[mod] ?? 0) * el.quantity, 0);
    return { name: el.name.length > 22 ? el.name.slice(0, 22) + '…' : el.name, value: Math.max(0, total), fill: MAT_COLORS[i % MAT_COLORS.length] };
  }).filter(d => d.value > 0);

  const getRibaStatus = () => {
    if (gwpPerM2 <= benchmark.outstanding) return { label: 'Outstanding', color: 'green' };
    if (gwpPerM2 <= benchmark.target2030) return { label: 'Objetivo 2030', color: 'green' };
    if (gwpPerM2 <= benchmark.target2025) return { label: 'Objetivo 2025', color: 'amber' };
    if (gwpPerM2 <= benchmark.baseline) return { label: 'Por encima del objetivo', color: 'amber' };
    return { label: 'Por encima de referencia', color: 'red' };
  };
  const ribaStatus = getRibaStatus();

  const zones = [
    { label: 'Outstanding',  up: benchmark.outstanding,  color: '#059669' },
    { label: 'RIBA 2030',    up: benchmark.target2030,   color: '#10b981' },
    { label: 'RIBA 2025',    up: benchmark.target2025,   color: '#f59e0b' },
    { label: 'Línea base',   up: benchmark.baseline,     color: '#ef4444' },
    { label: '',             up: maxScale,                color: '#fca5a5' },
  ];

  return (
    <div>
      <SectionHeader
        title="Dashboard de Sostenibilidad"
        subtitle={`${project.name} · ${buildingType.name} · ${project.area.toLocaleString()} m² · ${project.lifespan} años`}
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard icon={Globe} label="GWP Total" value={formatNum(gwpTotal)} unit="kg CO₂-eq" color="red"
          sub={`${elements.length} elementos`} />
        <KpiCard icon={Leaf} label="GWP por m²" value={formatNum(gwpPerM2)} unit="kg CO₂-eq/m² GFA" color="green"
          sub={<span className={ribaStatus.color === 'green' ? 'text-emerald-600' : ribaStatus.color === 'amber' ? 'text-amber-600' : 'text-red-600'}>{ribaStatus.label}</span>} />
        <KpiCard icon={Zap} label="Energía no renovable" value={formatNum(adpfTotal)} unit="MJ (ADPf)" color="amber"
          sub={project.area > 0 ? `${formatNum(adpfTotal / project.area)} MJ/m²` : ''} />
        <KpiCard icon={FlaskConical} label="Materiales analizados" value={elementCount} unit="elementos activos" color="blue"
          sub={`${new Set(elements.map(e => e.materialId)).size} tipos de material`} />
      </div>

      {/* RIBA 2030 Gauge */}
      <Card className="p-5 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-800">Huella de Carbono Incorporado vs. RIBA 2030</h3>
          <Badge color={ribaStatus.color}>{ribaStatus.label}</Badge>
        </div>
        <div className="relative h-8 rounded-full overflow-hidden flex mb-2">
          {zones.map((z, i) => {
            const prev = i === 0 ? 0 : zones[i - 1].up;
            const width = ((z.up - prev) / maxScale) * 100;
            return (
              <div key={i} style={{ width: `${width}%`, backgroundColor: z.color, opacity: 0.25 }} />
            );
          })}
          {/* Needle */}
          {gwpTotal > 0 && (
            <div
              className="absolute top-0 bottom-0 w-1 bg-gray-900 rounded"
              style={{ left: `${Math.min(98, (gwpPerM2 / maxScale) * 100)}%` }}
            />
          )}
        </div>
        <div className="relative flex mb-1" style={{ height: 16 }}>
          {zones.slice(0, -1).map((z, i) => (
            <div key={i} className="absolute text-xs text-gray-500" style={{ left: `${(z.up / maxScale) * 100}%`, transform: 'translateX(-50%)' }}>
              <span className="font-medium">{z.up}</span>
            </div>
          ))}
        </div>
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>0 kg CO₂-eq/m²</span>
          <span className="font-medium text-gray-600">Actual: {formatNum(gwpPerM2)} kg CO₂-eq/m²</span>
          <span>{formatNum(maxScale)} kg CO₂-eq/m²</span>
        </div>
        <div className="flex gap-4 mt-3 flex-wrap">
          {zones.slice(0, -1).map((z, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: z.color }} />
              <span className="text-xs text-gray-600">{z.label}: ≤{z.up}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <h3 className="font-semibold text-gray-800 mb-4">GWP por Módulo de Ciclo de Vida</h3>
          {moduleChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={moduleChartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={v => formatNum(v)} />
                <YAxis type="category" dataKey="label" width={130} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => [`${formatNum(v, 0)} kg CO₂-eq`, 'GWP']} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {moduleChartData.map((d, i) => <Cell key={i} fill={d.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState icon={BarChart2} title="Sin datos" subtitle="Añade elementos en el Modelo de Edificio" />
          )}
        </Card>

        <Card className="p-5">
          <h3 className="font-semibold text-gray-800 mb-4">GWP por Elemento Constructivo</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} cx="45%" cy="50%" outerRadius={95} dataKey="value" label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {pieData.map((d, i) => <Cell key={i} fill={d.fill} />)}
                </Pie>
                <Tooltip formatter={(v) => [`${formatNum(v, 0)} kg CO₂-eq`]} />
                <Legend iconSize={10} formatter={(v) => <span className="text-xs">{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState icon={Layers} title="Sin elementos" subtitle="Añade materiales al modelo para ver el desglose"
              action={<button onClick={() => setActiveView('modelo')} className="text-sm text-blue-600 font-medium flex items-center gap-1 hover:underline">Ir al Modelo <ChevronRight className="w-4 h-4" /></button>} />
          )}
        </Card>
      </div>
    </div>
  );
};

// ─── View: Proyecto ───────────────────────────────────────────────────────────
const ProyectoView = ({ project, setProject, onLoadSample }) => {
  const update = (k, v) => setProject(p => ({ ...p, [k]: v }));
  const bt = BUILDING_TYPES.find(t => t.id === project.type) || BUILDING_TYPES[0];

  return (
    <div>
      <SectionHeader title="Configuración del Proyecto" subtitle="Define los parámetros del edificio analizado" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Card className="p-6">
            <h3 className="font-semibold text-gray-800 mb-4">Información del Edificio</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del proyecto</label>
                <input type="text" value={project.name} onChange={e => update('name', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de edificio</label>
                <select value={project.type} onChange={e => update('type', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                  {BUILDING_TYPES.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ubicación</label>
                <input type="text" value={project.location} onChange={e => update('location', e.target.value)}
                  placeholder="Ciudad, País"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Superficie construida (m² GFA)</label>
                <input type="number" min="1" value={project.area} onChange={e => update('area', Number(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Vida útil de referencia (años)</label>
                <input type="number" min="1" max="200" value={project.lifespan} onChange={e => update('lifespan', Number(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Número de plantas</label>
                <input type="number" min="1" value={project.stories} onChange={e => update('stories', Number(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold text-gray-800 mb-2">Normativa de referencia</h3>
            <p className="text-sm text-gray-500 mb-4">Estándar aplicado al análisis y certificaciones objetivo</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {['EN 15804+A2', 'ISO 21930', 'EN 15978'].map(s => (
                <button key={s} onClick={() => update('standard', s)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium border transition-all ${project.standard === s ? 'bg-emerald-600 text-white border-emerald-600' : 'border-gray-300 text-gray-600 hover:border-emerald-400'}`}>
                  {s}
                </button>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-5 border-2 border-dashed border-emerald-200 bg-emerald-50">
            <Sparkles className="w-6 h-6 text-emerald-600 mb-2" />
            <h3 className="font-semibold text-gray-800 mb-1">Cargar proyecto de ejemplo</h3>
            <p className="text-sm text-gray-600 mb-4">Carga un edificio residencial tipo para explorar todas las funcionalidades del software.</p>
            <button onClick={onLoadSample} className="w-full py-2 px-4 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors">
              Cargar ejemplo
            </button>
          </Card>

          <Card className="p-5">
            <h3 className="font-semibold text-gray-700 mb-3">Benchmarks aplicables</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Outstanding</span><span className="font-medium">≤ {bt.benchmarks.outstanding} kg CO₂/m²</span></div>
              <div className="flex justify-between"><span className="text-gray-500">RIBA 2030</span><span className="font-medium">≤ {bt.benchmarks.target2030} kg CO₂/m²</span></div>
              <div className="flex justify-between"><span className="text-gray-500">RIBA 2025</span><span className="font-medium">≤ {bt.benchmarks.target2025} kg CO₂/m²</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Línea base</span><span className="font-medium">≤ {bt.benchmarks.baseline} kg CO₂/m²</span></div>
            </div>
          </Card>

          <Card className="p-5 bg-blue-50 border-blue-200">
            <Info className="w-5 h-5 text-blue-600 mb-2" />
            <p className="text-xs text-blue-700">Los benchmarks siguen la metodología RIBA 2030 Climate Challenge y LETI Embodied Carbon Primer para edificios nuevos (kg CO₂-eq/m² GFA, A1–C4).</p>
          </Card>
        </div>
      </div>
    </div>
  );
};

// ─── View: Biblioteca de Materiales ──────────────────────────────────────────
const BibliotecaView = () => {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('Todos');
  const [selected, setSelected] = useState(null);

  const categories = ['Todos', ...new Set(MATERIALS.map(m => m.category))];
  const filtered = MATERIALS.filter(m =>
    (catFilter === 'Todos' || m.category === catFilter) &&
    (search === '' || m.name.toLowerCase().includes(search.toLowerCase()) || m.description.toLowerCase().includes(search.toLowerCase()))
  );

  const radarData = selected
    ? IMPACT_CATEGORIES.map(cat => {
        const a1a3 = selected.impacts[cat.id]?.A1A3 ?? 0;
        return { label: cat.label, value: a1a3, unit: cat.unit };
      })
    : [];

  // Normalize radar to 0-100 scale
  const radarMax = Math.max(...radarData.map(d => Math.abs(d.value)), 1);
  const normalizedRadar = radarData.map(d => ({ ...d, norm: Math.max(0, (d.value / radarMax) * 100) }));

  const moduleBarData = selected
    ? MODULE_IDS.map(mod => ({
        name: mod,
        GWP: selected.impacts.gwp?.[mod] ?? 0,
        fill: MODULE_COLORS[mod],
      }))
    : [];

  return (
    <div>
      <SectionHeader title="Biblioteca de Materiales" subtitle="Base de datos con datos EPD según EN 15804+A2. Haz clic en un material para ver su perfil completo." />

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="Buscar material…" value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map(c => (
            <button key={c} onClick={() => setCatFilter(c)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${catFilter === c ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Material grid */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 max-h-[70vh] overflow-y-auto pr-1">
          {filtered.map((m, i) => (
            <button key={m.id} onClick={() => setSelected(m)}
              className={`text-left p-4 rounded-xl border transition-all ${selected?.id === m.id ? 'border-emerald-500 bg-emerald-50 shadow-md' : 'border-gray-200 bg-white hover:border-emerald-300 hover:shadow-sm'}`}>
              <div className="flex items-start gap-3">
                <div className="w-3 h-3 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: MAT_COLORS[i % MAT_COLORS.length] }} />
                <div className="min-w-0">
                  <p className="font-semibold text-gray-800 text-sm leading-tight">{m.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge color="gray">{m.category}</Badge>
                    <span className="text-xs text-gray-400">/{m.unit}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1.5 line-clamp-2">{m.description}</p>
                  <div className="mt-2 flex items-center gap-1">
                    <span className="text-xs text-gray-400">GWP A1-A3:</span>
                    <span className={`text-sm font-bold ${(m.impacts.gwp.A1A3) < 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {formatNum(m.impacts.gwp.A1A3)} kg CO₂-eq/{m.unit}
                    </span>
                  </div>
                </div>
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-2 text-center py-10 text-gray-400 text-sm">No se encontraron materiales</div>
          )}
        </div>

        {/* Detail panel */}
        <div className="lg:col-span-3">
          {selected ? (
            <div className="space-y-4">
              <Card className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{selected.name}</h3>
                    <p className="text-sm text-gray-500">Unidad declarada: {selected.declaredUnit}</p>
                    <p className="text-xs text-gray-400 mt-0.5">Referencia EPD: {selected.epdRef}</p>
                  </div>
                  <Badge color="blue">{selected.category}</Badge>
                </div>
                <p className="text-sm text-gray-600">{selected.description}</p>
              </Card>

              {/* Impact table */}
              <Card className="p-5">
                <h4 className="font-semibold text-gray-800 mb-3 text-sm">Indicadores de impacto ambiental — EN 15804+A2</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-1.5 pr-3 font-semibold text-gray-600 w-16">Categ.</th>
                        {MODULE_IDS.map(m => <th key={m} className="text-right py-1.5 px-2 font-semibold text-gray-600">{m}</th>)}
                        <th className="text-right py-1.5 pl-2 font-semibold text-gray-800">Total</th>
                        <th className="text-right py-1.5 pl-2 font-medium text-gray-400">Unidad</th>
                      </tr>
                    </thead>
                    <tbody>
                      {IMPACT_CATEGORIES.map(cat => {
                        const impacts = selected.impacts[cat.id] || {};
                        const total = MODULE_IDS.reduce((s, m) => s + (impacts[m] || 0), 0);
                        return (
                          <tr key={cat.id} className="border-b border-gray-50 hover:bg-gray-50">
                            <td className="py-1.5 pr-3 font-bold" style={{ color: cat.color }}>{cat.label}</td>
                            {MODULE_IDS.map(mod => (
                              <td key={mod} className={`text-right px-2 py-1.5 ${(impacts[mod] || 0) < 0 ? 'text-emerald-600' : 'text-gray-700'}`}>
                                {formatNum(impacts[mod] || 0, 3)}
                              </td>
                            ))}
                            <td className={`text-right pl-2 py-1.5 font-semibold ${total < 0 ? 'text-emerald-600' : 'text-gray-900'}`}>
                              {formatNum(total, 3)}
                            </td>
                            <td className="text-right pl-2 py-1.5 text-gray-400">{cat.unit}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>

              {/* GWP by module chart */}
              <Card className="p-5">
                <h4 className="font-semibold text-gray-800 mb-3 text-sm">GWP por módulo de ciclo de vida (kg CO₂-eq/{selected.unit})</h4>
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={moduleBarData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 10 }} tickFormatter={v => formatNum(v)} />
                    <Tooltip formatter={v => [`${formatNum(v, 3)} kg CO₂-eq`, 'GWP']} />
                    <Bar dataKey="GWP" radius={[4, 4, 0, 0]}>
                      {moduleBarData.map((d, i) => <Cell key={i} fill={d.fill} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </div>
          ) : (
            <Card className="h-full flex items-center justify-center py-24">
              <EmptyState icon={Database} title="Selecciona un material" subtitle="Haz clic en cualquier material de la lista para ver su perfil de impacto ambiental completo" />
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── View: Modelo de Edificio ─────────────────────────────────────────────────
const AddElementModal = ({ open, element, onSave, onClose }) => {
  const [form, setForm] = useState(element || { name: '', category: ELEMENT_CATEGORIES[0], materialId: MATERIALS[0].id, quantity: 1 });
  const selectedMat = MATERIALS.find(m => m.id === form.materialId);

  if (!open) return null;
  const up = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const handleSave = () => {
    if (!form.name.trim() || !form.materialId || form.quantity <= 0) return;
    onSave({ ...form, id: form.id || (Date.now().toString(36) + Math.random().toString(36).slice(2)), unit: selectedMat?.unit || 'ud' });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <Card className="w-full max-w-lg p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-gray-900">{element ? 'Editar Elemento' : 'Añadir Elemento Constructivo'}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del elemento</label>
            <input type="text" value={form.name} onChange={e => up('name', e.target.value)} placeholder="Ej: Losa de cimentación HA-30"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
              <select value={form.category} onChange={e => up('category', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                {ELEMENT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Material (EPD)</label>
              <select value={form.materialId} onChange={e => up('materialId', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                {['Estructura', 'Cerramientos', 'Acabados', 'Cubiertas'].map(cat => (
                  <optgroup key={cat} label={cat}>
                    {MATERIALS.filter(m => m.category === cat).map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cantidad</label>
              <input type="number" min="0.001" step="0.01" value={form.quantity} onChange={e => up('quantity', Number(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unidad</label>
              <input type="text" value={selectedMat?.unit || ''} readOnly
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-50 text-gray-500 cursor-not-allowed" />
            </div>
          </div>
          {selectedMat && (
            <div className="bg-emerald-50 rounded-lg p-3 text-sm">
              <p className="text-gray-600 text-xs">{selectedMat.description}</p>
              <p className="mt-1 font-medium text-emerald-700">
                GWP A1-A3: {formatNum(selectedMat.impacts.gwp.A1A3, 2)} kg CO₂-eq/{selectedMat.unit} →
                Total estimado: <span className="font-bold">{formatNum(selectedMat.impacts.gwp.A1A3 * form.quantity, 0)} kg CO₂-eq</span>
              </p>
            </div>
          )}
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={handleSave} className="flex-1 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors">
            {element ? 'Guardar cambios' : 'Añadir elemento'}
          </button>
          <button onClick={onClose} className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
            Cancelar
          </button>
        </div>
      </Card>
    </div>
  );
};

const ModeloView = ({ elements, onAdd, onEdit, onDelete }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEl, setEditingEl] = useState(null);

  const handleSave = (el) => {
    if (editingEl) { onEdit(el); } else { onAdd(el); }
    setModalOpen(false);
    setEditingEl(null);
  };
  const openAdd = () => { setEditingEl(null); setModalOpen(true); };
  const openEdit = (el) => { setEditingEl(el); setModalOpen(true); };

  const getGwpA1A3 = (el) => {
    const mat = MATERIALS.find(m => m.id === el.materialId);
    return (mat?.impacts?.gwp?.A1A3 ?? 0) * el.quantity;
  };

  const totalGwp = elements.reduce((s, el) => {
    const mat = MATERIALS.find(m => m.id === el.materialId);
    return s + MODULE_IDS.reduce((ss, mod) => ss + (mat?.impacts?.gwp?.[mod] ?? 0) * el.quantity, 0);
  }, 0);

  const categoryCounts = ELEMENT_CATEGORIES.reduce((acc, cat) => {
    acc[cat] = elements.filter(e => e.category === cat).length;
    return acc;
  }, {});

  return (
    <div>
      <SectionHeader
        title="Modelo de Edificio"
        subtitle="Define los elementos constructivos con sus cantidades para calcular el ACV completo"
        action={
          <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors">
            <Plus className="w-4 h-4" /> Añadir elemento
          </button>
        }
      />

      {elements.length === 0 ? (
        <Card className="py-20">
          <EmptyState icon={Layers} title="El modelo está vacío" subtitle="Añade los elementos constructivos del edificio con sus respectivos materiales y cantidades."
            action={<button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700"><Plus className="w-4 h-4" /> Añadir primer elemento</button>} />
        </Card>
      ) : (
        <div className="space-y-4">
          {/* Summary bar */}
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            <Card className="p-3 text-center"><p className="text-2xl font-bold text-gray-900">{elements.length}</p><p className="text-xs text-gray-500">Elementos</p></Card>
            <Card className="p-3 text-center"><p className="text-2xl font-bold text-gray-900">{new Set(elements.map(e => e.materialId)).size}</p><p className="text-xs text-gray-500">Materiales</p></Card>
            <Card className="p-3 text-center"><p className="text-lg font-bold text-red-600">{formatNum(totalGwp, 0)}</p><p className="text-xs text-gray-500">kg CO₂-eq total</p></Card>
            <Card className="p-3 text-center hidden sm:block"><p className="text-2xl font-bold text-gray-900">{new Set(elements.map(e => e.category)).size}</p><p className="text-xs text-gray-500">Categorías</p></Card>
          </div>

          {/* Table */}
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 w-8">#</th>
                    <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500">Elemento</th>
                    <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500">Material EPD</th>
                    <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500">Categoría</th>
                    <th className="text-right py-3 px-2 text-xs font-semibold text-gray-500">Cantidad</th>
                    <th className="text-right py-3 px-2 text-xs font-semibold text-gray-500">GWP A1-A3</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-gray-500">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {elements.map((el, i) => {
                    const mat = MATERIALS.find(m => m.id === el.materialId);
                    const gwp = getGwpA1A3(el);
                    return (
                      <tr key={el.id} className="hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-4 text-gray-400 text-xs">{i + 1}</td>
                        <td className="py-3 px-2 font-medium text-gray-800">{el.name}</td>
                        <td className="py-3 px-2 text-gray-600">{mat?.name || '—'}</td>
                        <td className="py-3 px-2"><Badge color="gray">{el.category}</Badge></td>
                        <td className="py-3 px-2 text-right text-gray-700">{el.quantity.toLocaleString()} {el.unit}</td>
                        <td className={`py-3 px-2 text-right font-medium ${gwp < 0 ? 'text-emerald-600' : 'text-gray-800'}`}>
                          {formatNum(gwp, 0)} kg CO₂-eq
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex justify-end gap-1">
                            <button onClick={() => openEdit(el)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"><Pencil className="w-3.5 h-3.5" /></button>
                            <button onClick={() => onDelete(el.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className="bg-gray-50 border-t-2">
                  <tr>
                    <td colSpan={5} className="py-3 px-4 text-xs font-semibold text-gray-600">TOTAL A1-A3</td>
                    <td className="py-3 px-2 text-right font-bold text-red-700">{formatNum(elements.reduce((s, el) => s + getGwpA1A3(el), 0), 0)} kg CO₂-eq</td>
                    <td />
                  </tr>
                </tfoot>
              </table>
            </div>
          </Card>
        </div>
      )}

      <AddElementModal open={modalOpen} element={editingEl} onSave={handleSave} onClose={() => { setModalOpen(false); setEditingEl(null); }} />
    </div>
  );
};

// ─── View: Resultados LCA ─────────────────────────────────────────────────────
const ResultadosView = ({ lcaResults, project, elements }) => {
  const [activeTab, setActiveTab] = useState('gwp');
  const catMeta = IMPACT_CATEGORIES.find(c => c.id === activeTab) || IMPACT_CATEGORIES[0];

  const { byCategory, byElement } = lcaResults;
  const catData = byCategory[activeTab] || { total: 0, byModule: {} };

  // Stacked bar: one bar per element, stacked by module
  const stackedData = byElement.map(el => {
    const row = { name: el.name.length > 16 ? el.name.slice(0, 16) + '…' : el.name };
    MODULE_IDS.forEach(mod => { row[mod] = el.impacts?.[activeTab]?.[mod] ?? 0; });
    return row;
  });

  // Pie: by element, positive total only
  const pieData = byElement.map((el, i) => {
    const total = MODULE_IDS.reduce((s, mod) => s + (el.impacts?.[activeTab]?.[mod] ?? 0), 0);
    return { name: el.name.length > 20 ? el.name.slice(0, 20) + '…' : el.name, value: Math.abs(total), fill: MAT_COLORS[i % MAT_COLORS.length] };
  }).filter(d => d.value > 0);

  // Radar: all categories, normalized to A1A3 total
  const radarData = IMPACT_CATEGORIES.map(cat => {
    const a1a3Total = byCategory[cat.id]?.byModule?.A1A3 ?? 0;
    return { label: cat.label, value: Math.abs(a1a3Total), unit: cat.unit };
  });
  const radarMax = Math.max(...radarData.map(d => d.value), 1);
  const normalizedRadar = radarData.map(d => ({ ...d, pct: (d.value / radarMax) * 100 }));

  // Module totals for all categories table
  const moduleTable = MODULE_IDS.map(mod => {
    const row = { mod, label: MODULE_NAMES[mod] };
    IMPACT_CATEGORIES.forEach(cat => { row[cat.id] = byCategory[cat.id]?.byModule?.[mod] ?? 0; });
    return row;
  });
  const totalRow = { mod: 'TOTAL', label: 'Total ciclo de vida' };
  IMPACT_CATEGORIES.forEach(cat => { totalRow[cat.id] = byCategory[cat.id]?.total ?? 0; });

  return (
    <div>
      <SectionHeader title="Resultados LCA" subtitle="Impactos ambientales por categoría EN 15804+A2 — Todos los módulos declarados (A1–D)" />

      {/* Category tabs */}
      <div className="flex overflow-x-auto gap-2 mb-5 pb-1">
        {IMPACT_CATEGORIES.map(cat => (
          <button key={cat.id} onClick={() => setActiveTab(cat.id)}
            className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all border ${activeTab === cat.id ? 'text-white border-transparent' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}
            style={activeTab === cat.id ? { backgroundColor: cat.color, borderColor: cat.color } : {}}>
            {cat.label}
          </button>
        ))}
      </div>

      {byElement.length === 0 ? (
        <Card className="py-20">
          <EmptyState icon={BarChart2} title="Sin datos" subtitle="Añade elementos en el Modelo de Edificio para ver los resultados." />
        </Card>
      ) : (
        <div className="space-y-5">
          {/* Summary cards for active category */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-4">
              <p className="text-xs text-gray-500">{catMeta.fullName}</p>
              <p className="text-2xl font-bold mt-1" style={{ color: catMeta.color }}>{formatNum(catData.total)}</p>
              <p className="text-xs text-gray-400">{catMeta.unit}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-gray-500">Por m² GFA</p>
              <p className="text-xl font-bold text-gray-800 mt-1">{project.area > 0 ? formatNum(catData.total / project.area) : '—'}</p>
              <p className="text-xs text-gray-400">{catMeta.unit}/m²</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-gray-500">A1-A3 (fabricación)</p>
              <p className="text-xl font-bold text-gray-800 mt-1">{formatNum(catData.byModule?.A1A3 ?? 0)}</p>
              <p className="text-xs text-gray-400">{catData.total !== 0 ? `${Math.round(((catData.byModule?.A1A3 ?? 0) / catData.total) * 100)}%` : '—'}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-gray-500">D (más allá del sistema)</p>
              <p className="text-xl font-bold text-emerald-600 mt-1">{formatNum(catData.byModule?.D ?? 0)}</p>
              <p className="text-xs text-gray-400">{catMeta.unit} (potencial)</p>
            </Card>
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card className="p-5">
              <h4 className="font-semibold text-gray-800 mb-3 text-sm">{catMeta.label} por elemento y módulo</h4>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={stackedData} layout="vertical" margin={{ left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={v => formatNum(v)} />
                  <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v, name) => [`${formatNum(v, 2)} ${catMeta.unit}`, MODULE_NAMES[name] || name]} />
                  <Legend iconSize={8} formatter={(v) => <span className="text-xs">{MODULE_NAMES[v] || v}</span>} />
                  {MODULE_IDS.map(mod => (
                    <Bar key={mod} dataKey={mod} stackId="a" fill={MODULE_COLORS[mod]} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </Card>

            <Card className="p-5">
              <h4 className="font-semibold text-gray-800 mb-3 text-sm">Contribución por elemento (valor absoluto)</h4>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={pieData} cx="45%" cy="50%" outerRadius={75} dataKey="value"
                    label={({ percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {pieData.map((d, i) => <Cell key={i} fill={d.fill} />)}
                  </Pie>
                  <Tooltip formatter={(v) => [`${formatNum(v, 2)} ${catMeta.unit}`]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-3">
                <h4 className="font-semibold text-gray-800 mb-2 text-sm">Perfil ambiental A1-A3 (normalizado)</h4>
                <ResponsiveContainer width="100%" height={160}>
                  <RadarChart data={normalizedRadar}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="label" tick={{ fontSize: 10 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9 }} />
                    <Radar dataKey="pct" stroke="#059669" fill="#059669" fillOpacity={0.2} />
                    <Tooltip formatter={(v, name) => [`${v.toFixed(0)}%`, 'Relativo al máximo']} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {/* Full impact table: modules × categories */}
          <Card className="p-5">
            <h4 className="font-semibold text-gray-800 mb-3 text-sm">Tabla completa de impactos por módulo</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 pr-4 font-semibold text-gray-600">Módulo</th>
                    {IMPACT_CATEGORIES.map(cat => (
                      <th key={cat.id} className="text-right py-2 px-2 font-semibold" style={{ color: cat.color }}>{cat.label}</th>
                    ))}
                  </tr>
                  <tr className="border-b border-gray-50">
                    <th></th>
                    {IMPACT_CATEGORIES.map(cat => (
                      <th key={cat.id} className="text-right py-0.5 px-2 font-normal text-gray-400 text-xs">{cat.unit}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {moduleTable.map(row => (
                    <tr key={row.mod} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-2 pr-4">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: MODULE_COLORS[row.mod] }} />
                          <span className="font-medium text-gray-700">{row.label}</span>
                        </div>
                      </td>
                      {IMPACT_CATEGORIES.map(cat => (
                        <td key={cat.id} className={`text-right px-2 py-2 ${row[cat.id] < 0 ? 'text-emerald-600 font-medium' : 'text-gray-700'}`}>
                          {formatNum(row[cat.id], 3)}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr className="border-t-2 bg-gray-50 font-semibold">
                    <td className="py-2 pr-4 text-gray-900">Total ciclo de vida</td>
                    {IMPACT_CATEGORIES.map(cat => (
                      <td key={cat.id} className={`text-right px-2 py-2 font-bold ${totalRow[cat.id] < 0 ? 'text-emerald-700' : 'text-gray-900'}`}>
                        {formatNum(totalRow[cat.id], 3)}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

// ─── View: Certificaciones ────────────────────────────────────────────────────
const CertificacionesView = ({ kpis, project, elements, lcaResults }) => {
  const [tab, setTab] = useState('riba');
  const { gwpPerM2, benchmark } = kpis;
  const hasData = elements.length > 0;

  // RIBA 2030
  const ribaReduction = benchmark.baseline > 0 ? Math.max(0, ((benchmark.baseline - gwpPerM2) / benchmark.baseline) * 100) : 0;
  const ribaStatus = gwpPerM2 <= benchmark.outstanding ? 'Outstanding'
    : gwpPerM2 <= benchmark.target2030 ? 'Objetivo 2030 ✓'
    : gwpPerM2 <= benchmark.target2025 ? 'Objetivo 2025 ✓'
    : gwpPerM2 <= benchmark.baseline ? 'Por encima del objetivo'
    : 'Supera línea de referencia';

  // BREEAM score (Mat 01 simplified proxy)
  const breeamScore = Math.min(10, Math.max(0, (ribaReduction / 100) * 10 * 1.8));
  const breeamRating = BREEAM_THRESHOLDS.find(t => (breeamScore / 10) * 100 >= t.minScore) || BREEAM_THRESHOLDS[BREEAM_THRESHOLDS.length - 1];

  // LEED MRc1 points
  const leedReduction = ribaReduction;
  const leedPoints = leedReduction >= 35 ? 5 : leedReduction >= 25 ? 4 : leedReduction >= 20 ? 3 : leedReduction >= 15 ? 2 : leedReduction >= 10 ? 1 : 0;

  const epdsCount = new Set(elements.map(e => e.materialId)).size;
  const leedEpdPoints = epdsCount >= 20 ? 2 : epdsCount >= 10 ? 1 : 0;

  const ribaChecklist = [
    { label: 'ACV realizado (EN 15804+A2)', pass: hasData, info: 'Análisis completado con datos EPD' },
    { label: `GWP/m² ≤ ${benchmark.target2030} (Objetivo 2030)`, pass: gwpPerM2 <= benchmark.target2030 && hasData, info: `Actual: ${formatNum(gwpPerM2)} kg CO₂-eq/m²` },
    { label: `GWP/m² ≤ ${benchmark.target2025} (Objetivo 2025)`, pass: gwpPerM2 <= benchmark.target2025 && hasData, info: `Objetivo intermedio` },
    { label: `Reducción vs. referencia ≥ 20%`, pass: ribaReduction >= 20 && hasData, info: `Actual: ${ribaReduction.toFixed(1)}%` },
    { label: 'EPDs con datos de módulo D', pass: hasData && lcaResults.byCategory.gwp?.byModule?.D < 0, info: 'Potencial de reciclado declarado' },
  ];

  return (
    <div>
      <SectionHeader title="Certificaciones y Benchmarks" subtitle="Evaluación de cumplimiento frente a estándares internacionales de construcción sostenible" />

      {/* Tab selector */}
      <div className="flex gap-2 mb-5">
        {[['riba', 'RIBA 2030'], ['breeam', 'BREEAM'], ['leed', 'LEED v4.1']].map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${tab === id ? 'bg-slate-900 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'riba' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-4">
            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900">RIBA 2030 Climate Challenge</h3>
                <Badge color={gwpPerM2 <= benchmark.target2030 ? 'green' : gwpPerM2 <= benchmark.target2025 ? 'amber' : 'red'}>
                  {ribaStatus}
                </Badge>
              </div>
              <div className="space-y-3">
                {[
                  { label: 'Outstanding', value: benchmark.outstanding, color: '#059669' },
                  { label: 'Objetivo 2030', value: benchmark.target2030, color: '#10b981' },
                  { label: 'Objetivo 2025', value: benchmark.target2025, color: '#f59e0b' },
                  { label: 'Línea de referencia', value: benchmark.baseline, color: '#ef4444' },
                ].map(item => {
                  const pct = Math.min(100, (item.value / benchmark.baseline) * 100);
                  const currentPct = Math.min(100, (gwpPerM2 / benchmark.baseline) * 100);
                  return (
                    <div key={item.label}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">{item.label}</span>
                        <span className="font-medium">{item.value} kg CO₂-eq/m²</span>
                      </div>
                      <div className="relative h-3 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full opacity-30" style={{ width: `${pct}%`, backgroundColor: item.color }} />
                        {hasData && (
                          <div className="absolute top-0 bottom-0 w-1 rounded" style={{ left: `${currentPct}%`, backgroundColor: '#1e293b' }} />
                        )}
                      </div>
                    </div>
                  );
                })}
                {hasData && (
                  <div className="mt-3 pt-3 border-t text-sm font-medium text-gray-700 flex justify-between">
                    <span>Valor actual del proyecto</span>
                    <span className={`font-bold ${gwpPerM2 <= benchmark.target2030 ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {formatNum(gwpPerM2)} kg CO₂-eq/m²
                    </span>
                  </div>
                )}
              </div>
            </Card>
            <Card className="p-5">
              <h4 className="font-semibold text-gray-800 mb-3">Lista de comprobación RIBA 2030</h4>
              <div className="space-y-2">
                {ribaChecklist.map((item, i) => (
                  <div key={i} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                    {item.pass ? <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" /> : <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />}
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-700">{item.label}</p>
                      <p className="text-xs text-gray-400">{item.info}</p>
                    </div>
                    <Badge color={item.pass ? 'green' : 'amber'}>{item.pass ? 'Cumple' : 'Revisar'}</Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>
          <div className="space-y-4">
            <Card className="p-5 bg-slate-900 text-white">
              <p className="text-slate-400 text-xs mb-1">Reducción vs. línea base</p>
              <p className="text-5xl font-bold text-emerald-400">{ribaReduction.toFixed(0)}<span className="text-2xl">%</span></p>
              <p className="text-slate-300 text-sm mt-2">{ribaStatus}</p>
              <p className="text-slate-400 text-xs mt-3">Reducción necesaria para objetivo 2030: {Math.max(0, gwpPerM2 - benchmark.target2030).toFixed(0)} kg CO₂-eq/m²</p>
            </Card>
            <Card className="p-5">
              <p className="text-xs text-gray-500 mb-1">Edificio de referencia</p>
              <p className="text-lg font-bold">{BUILDING_TYPES.find(t => t.id === project.type)?.name}</p>
              <p className="text-sm text-gray-500">{project.area.toLocaleString()} m² GFA · {project.stories} plantas</p>
            </Card>
          </div>
        </div>
      )}

      {tab === 'breeam' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card className="p-6">
            <h3 className="font-bold text-gray-900 mb-4">BREEAM NC 2018 — Crédito Mat 01</h3>
            <div className="flex items-center gap-6 mb-5">
              <div className="relative w-28 h-28">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" strokeWidth="12" />
                  <circle cx="50" cy="50" r="40" fill="none" stroke={breeamRating.color} strokeWidth="12"
                    strokeDasharray={`${(breeamScore / 10) * 251.3} 251.3`} strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold" style={{ color: breeamRating.color }}>{breeamScore.toFixed(1)}</span>
                  <span className="text-xs text-gray-400">/ 10</span>
                </div>
              </div>
              <div>
                <p className="text-gray-500 text-sm">Clasificación estimada</p>
                <p className="text-2xl font-bold mt-1" style={{ color: breeamRating.color }}>{breeamRating.level}</p>
                <p className="text-sm text-gray-500 mt-1">Mat 01 Environmental Impact</p>
              </div>
            </div>
            <div className="space-y-2">
              {BREEAM_THRESHOLDS.map(t => (
                <div key={t.level} className={`flex justify-between items-center px-3 py-2 rounded-lg text-sm ${breeamRating.level === t.level ? 'font-bold ring-2' : ''}`}
                  style={breeamRating.level === t.level ? { backgroundColor: t.bg, ringColor: t.color, color: t.color } : {}}>
                  <span className={breeamRating.level === t.level ? '' : 'text-gray-600'}>{t.level}</span>
                  <span className="text-gray-400">≥ {t.minScore}%</span>
                </div>
              ))}
            </div>
          </Card>
          <Card className="p-6">
            <h3 className="font-bold text-gray-900 mb-4">Criterios evaluados</h3>
            <div className="space-y-3">
              {[
                { label: 'ACV del edificio realizado', pass: hasData, pts: 3, note: 'LCA completo con EN 15804' },
                { label: 'EPDs para ≥80% de materiales (por valor)', pass: epdsCount >= 5 && hasData, pts: 2, note: `${epdsCount} EPDs disponibles` },
                { label: 'GWP dentro de objetivo de referencia', pass: gwpPerM2 <= benchmark.target2025 && hasData, pts: 2, note: `${formatNum(gwpPerM2)} kg CO₂-eq/m²` },
                { label: 'Aprovisionamiento responsable', pass: false, pts: 2, note: 'Requiere certificación FSC/PEFC' },
                { label: 'Potencial fin de vida declarado (módulo D)', pass: hasData && lcaResults.byCategory.gwp?.byModule?.D < 0, pts: 1, note: 'Datos de reciclado disponibles' },
              ].map((c, i) => (
                <div key={i} className="flex gap-3 items-start py-2 border-b border-gray-50 last:border-0">
                  {c.pass ? <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" /> : <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />}
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <p className="text-sm font-medium text-gray-700">{c.label}</p>
                      <Badge color={c.pass ? 'green' : 'gray'}>{c.pass ? c.pts : 0}/{c.pts} pts</Badge>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{c.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === 'leed' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-4">
            <Card className="p-6">
              <h3 className="font-bold text-gray-900 mb-1">LEED v4.1 BD+C — Créditos de Materiales y Recursos</h3>
              <p className="text-sm text-gray-500 mb-4">Evaluación basada en los datos de ACV y EPDs disponibles</p>
              <div className="space-y-4">
                {[
                  {
                    id: 'MRc1', name: 'Building Life-Cycle Impact Reduction', max: 5, earned: leedPoints,
                    note: `Reducción de GWP: ${ribaReduction.toFixed(0)}%. Escala: 1pt≥10%, 2pt≥15%, 3pt≥20%, 4pt≥25%, 5pt≥35%`,
                  },
                  {
                    id: 'MRc2', name: 'Building Product Disclosure – EPDs', max: 2, earned: leedEpdPoints,
                    note: `${epdsCount} materiales con EPD. Escala: 1pt≥10 EPDs, 2pt≥20 EPDs`,
                  },
                  {
                    id: 'MRc4', name: 'Material Ingredients', max: 2, earned: epdsCount >= 5 && hasData ? 1 : 0,
                    note: 'Requiere documentación de ingredientes. Estimación basada en EPDs disponibles.',
                  },
                  {
                    id: 'INc1', name: 'Innovación — ACV detallado', max: 1, earned: gwpPerM2 <= benchmark.target2030 && hasData ? 1 : 0,
                    note: 'Crédito de innovación por ACV completo que supera los objetivos 2030',
                  },
                ].map(credit => (
                  <div key={credit.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-xs font-bold text-gray-400 uppercase">{credit.id}</span>
                        <p className="font-semibold text-gray-800 text-sm">{credit.name}</p>
                      </div>
                      <div className="text-right">
                        <span className={`text-2xl font-bold ${credit.earned > 0 ? 'text-emerald-600' : 'text-gray-300'}`}>{credit.earned}</span>
                        <span className="text-sm text-gray-400">/{credit.max}</span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2 mb-2">
                      <div className="h-2 rounded-full bg-emerald-500 transition-all" style={{ width: `${(credit.earned / credit.max) * 100}%` }} />
                    </div>
                    <p className="text-xs text-gray-400">{credit.note}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
          <div>
            <Card className="p-6 bg-slate-900 text-white sticky top-6">
              <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Puntos LEED estimados</p>
              <p className="text-6xl font-bold text-emerald-400">{leedPoints + leedEpdPoints + (epdsCount >= 5 && hasData ? 1 : 0) + (gwpPerM2 <= benchmark.target2030 && hasData ? 1 : 0)}</p>
              <p className="text-slate-300 mt-1">de 10 posibles (créditos MR + IN)</p>
              <div className="mt-5 space-y-2 text-sm">
                <div className="flex justify-between border-b border-slate-700 pb-2">
                  <span className="text-slate-400">MRc1 (ACV)</span><span className="font-semibold">{leedPoints} pts</span>
                </div>
                <div className="flex justify-between border-b border-slate-700 pb-2">
                  <span className="text-slate-400">MRc2 (EPDs)</span><span className="font-semibold">{leedEpdPoints} pts</span>
                </div>
                <div className="flex justify-between border-b border-slate-700 pb-2">
                  <span className="text-slate-400">MRc4 (Ingredientes)</span><span className="font-semibold">{epdsCount >= 5 && hasData ? 1 : 0} pts</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">INc1 (Innovación)</span><span className="font-semibold">{gwpPerM2 <= benchmark.target2030 && hasData ? 1 : 0} pts</span>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-700 text-xs text-slate-400">
                <Info className="w-3 h-3 inline mr-1" />
                Estimación orientativa. La certificación oficial requiere verificación por tercero acreditado.
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── View: Informe IA ─────────────────────────────────────────────────────────
const InformeView = ({ project, kpis, lcaResults, elements, certScores }) => {
  const [report, setReport] = useState('');
  const [loading, setLoading] = useState(false);
  const [includeModules, setIncludeModules] = useState(true);
  const [includeRecs, setIncludeRecs] = useState(true);

  const { gwpTotal, gwpPerM2, benchmark, adpfTotal } = kpis;
  const buildingType = BUILDING_TYPES.find(t => t.id === project.type)?.name || project.type;

  const topMaterials = [...elements]
    .map(el => {
      const mat = MATERIALS.find(m => m.id === el.materialId);
      const gwp = MODULE_IDS.reduce((s, mod) => s + (mat?.impacts?.gwp?.[mod] ?? 0) * el.quantity, 0);
      return { name: el.name, material: mat?.name, gwp };
    })
    .sort((a, b) => Math.abs(b.gwp) - Math.abs(a.gwp))
    .slice(0, 5);

  const moduleShare = MODULE_IDS.map(mod => {
    const val = lcaResults.byCategory.gwp?.byModule?.[mod] ?? 0;
    return { mod: MODULE_NAMES[mod], pct: gwpTotal !== 0 ? ((val / gwpTotal) * 100).toFixed(1) : '0' };
  });

  const generateReport = async () => {
    setLoading(true);
    setReport('');

    const prompt = `Eres un consultor senior de sostenibilidad y ACV especialista en edificación, con dominio de la norma EN 15804+A2 y los estándares RIBA 2030, BREEAM y LEED.

Redacta un INFORME PROFESIONAL de Análisis de Ciclo de Vida (ACV) completo para el siguiente proyecto:

## DATOS DEL PROYECTO
- Nombre: ${project.name}
- Tipo: ${buildingType}
- Superficie GFA: ${project.area.toLocaleString()} m²
- Vida útil: ${project.lifespan} años
- Ubicación: ${project.location || 'No especificada'}
- Plantas: ${project.stories}
- Norma: ${project.standard || 'EN 15804+A2'}

## RESULTADOS PRINCIPALES
- GWP Total (A1-D): ${formatNum(gwpTotal, 0)} kg CO₂-eq
- GWP por m² GFA: ${formatNum(gwpPerM2, 1)} kg CO₂-eq/m²
- ADPf Total: ${formatNum(adpfTotal, 0)} MJ
- Nº de elementos: ${elements.length} (${new Set(elements.map(e => e.materialId)).size} tipos de material)

## COMPARATIVA RIBA 2030 (${buildingType})
- Outstanding: ≤${benchmark.outstanding} kg CO₂-eq/m² → ${gwpPerM2 <= benchmark.outstanding ? '✅ CUMPLE' : '❌ No cumple'}
- Objetivo 2030: ≤${benchmark.target2030} kg CO₂-eq/m² → ${gwpPerM2 <= benchmark.target2030 ? '✅ CUMPLE' : '❌ No cumple'}
- Objetivo 2025: ≤${benchmark.target2025} kg CO₂-eq/m² → ${gwpPerM2 <= benchmark.target2025 ? '✅ CUMPLE' : '❌ No cumple'}
- Línea base: ≤${benchmark.baseline} kg CO₂-eq/m² → ${gwpPerM2 <= benchmark.baseline ? '✅ Por debajo de referencia' : '❌ Supera referencia'}

${includeModules ? `## DESGLOSE POR MÓDULO (GWP)
${moduleShare.map(m => `- ${m.mod}: ${m.pct}%`).join('\n')}` : ''}

## TOP 5 ELEMENTOS POR GWP
${topMaterials.map((m, i) => `${i + 1}. ${m.name} (${m.material}): ${formatNum(m.gwp, 0)} kg CO₂-eq`).join('\n')}

## CERTIFICACIONES ESTIMADAS
- LEED: ${certScores.leedPoints + certScores.leedEpdPoints} puntos en créditos MR
- BREEAM Mat 01: ${certScores.breeamScore.toFixed(1)}/10 (${certScores.breeamRating.level})
- Reducción vs. referencia: ${certScores.ribaReduction.toFixed(0)}%

---

Estructura el informe EXACTAMENTE así:

# Informe de Análisis de Ciclo de Vida — ${project.name}

## 1. Resumen Ejecutivo
(3 párrafos concisos sobre los hallazgos principales)

## 2. Metodología y Alcance
(Normas aplicadas, módulos, limitaciones)

## 3. Resultados por Categoría de Impacto
(GWP, energía, agua y otros indicadores clave)

${includeModules ? '## 4. Análisis por Módulo de Ciclo de Vida\n(A1-A3 es lo más relevante, análisis de fin de vida)\n' : ''}

## 5. Comparativa con Benchmarks de Mercado
(RIBA 2030, LETI, contexto europeo)

## 6. Evaluación de Certificaciones
(LEED, BREEAM — análisis de brechas)

${includeRecs ? '## 7. Recomendaciones de Mejora\n(5 recomendaciones específicas y cuantificadas para reducir el impacto)\n' : ''}

## 8. Conclusiones

Usa Markdown con **negritas** para datos clave. Tono profesional, preciso y orientado a la toma de decisiones. En español.`;

    const result = await callGeminiAPI(prompt);
    setReport(result);
    setLoading(false);
  };

  const downloadReport = () => {
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ACV-${project.name.replace(/\s+/g, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <SectionHeader title="Informe ACV con IA" subtitle="Genera un informe profesional completo con análisis, benchmarks y recomendaciones usando inteligencia artificial" />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Config panel */}
        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="font-semibold text-gray-800 mb-3">Configuración</h3>
            <div className="space-y-3">
              <label className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" checked={includeModules} onChange={e => setIncludeModules(e.target.checked)} className="mt-0.5 accent-emerald-600" />
                <div>
                  <p className="text-sm font-medium text-gray-700">Desglose por módulo</p>
                  <p className="text-xs text-gray-400">Incluir análisis A1-A3, C, D</p>
                </div>
              </label>
              <label className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" checked={includeRecs} onChange={e => setIncludeRecs(e.target.checked)} className="mt-0.5 accent-emerald-600" />
                <div>
                  <p className="text-sm font-medium text-gray-700">Recomendaciones de mejora</p>
                  <p className="text-xs text-gray-400">5 acciones con reducción estimada</p>
                </div>
              </label>
            </div>
            <button
              onClick={generateReport}
              disabled={loading || elements.length === 0}
              className="w-full mt-4 py-2.5 flex items-center justify-center gap-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              {loading ? <><Spinner /> Generando…</> : <><Sparkles className="w-4 h-4" /> Generar Informe</>}
            </button>
            {elements.length === 0 && <p className="text-xs text-amber-600 mt-2 text-center">Añade elementos al modelo primero</p>}
          </Card>

          {/* Data summary */}
          <Card className="p-5 bg-slate-50">
            <h4 className="font-semibold text-gray-700 mb-3 text-sm">Datos para el informe</h4>
            <div className="space-y-2 text-xs text-gray-600">
              <div className="flex justify-between"><span>Proyecto</span><span className="font-medium">{project.name}</span></div>
              <div className="flex justify-between"><span>GWP/m²</span><span className="font-medium">{formatNum(gwpPerM2)} kg CO₂-eq</span></div>
              <div className="flex justify-between"><span>Elementos</span><span className="font-medium">{elements.length}</span></div>
              <div className="flex justify-between"><span>Materiales</span><span className="font-medium">{new Set(elements.map(e => e.materialId)).size}</span></div>
            </div>
          </Card>

          {report && (
            <button onClick={downloadReport} className="w-full py-2 flex items-center justify-center gap-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors">
              <Download className="w-4 h-4" /> Descargar .md
            </button>
          )}
        </div>

        {/* Report area */}
        <div className="lg:col-span-3">
          <Card className="p-6 min-h-96">
            {loading && (
              <div className="flex flex-col items-center justify-center py-20">
                <Cpu className="w-10 h-10 text-emerald-500 animate-spin mb-4" />
                <p className="text-gray-600 font-medium">Generando informe con IA…</p>
                <p className="text-sm text-gray-400 mt-1">Esto puede tardar 15-30 segundos</p>
              </div>
            )}
            {!loading && report && (
              <div
                className="prose prose-sm max-w-none text-gray-700 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(report) }}
              />
            )}
            {!loading && !report && (
              <EmptyState icon={FileText} title="El informe aparecerá aquí" subtitle="Configura las opciones y haz clic en 'Generar Informe' para que la IA analice todos los datos del proyecto y redacte un informe profesional completo." />
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

// ─── Main App ─────────────────────────────────────────────────────────────────
const App = () => {
  const [activeView, setActiveView] = useState('dashboard');
  const [project, setProject] = useState({
    name: 'Nuevo Proyecto LCA',
    type: 'residential',
    area: 1000,
    lifespan: 60,
    location: '',
    stories: 4,
    standard: 'EN 15804+A2',
  });
  const [elements, setElements] = useState([]);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg, type = 'info') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const handleLoadSample = useCallback(() => {
    setProject(SAMPLE_PROJECT.project);
    setElements(SAMPLE_PROJECT.elements);
    setActiveView('dashboard');
    showToast('Proyecto de ejemplo cargado', 'success');
  }, [showToast]);

  const handleAdd    = useCallback(el => { setElements(p => [...p, el]); showToast('Elemento añadido', 'success'); }, [showToast]);
  const handleEdit   = useCallback(el => { setElements(p => p.map(e => e.id === el.id ? el : e)); showToast('Elemento actualizado', 'info'); }, [showToast]);
  const handleDelete = useCallback(id => { setElements(p => p.filter(e => e.id !== id)); showToast('Elemento eliminado', 'info'); }, [showToast]);

  // ── Core LCA calculation ──
  const lcaResults = useMemo(() => {
    const byCategory = {};
    IMPACT_CATEGORIES.forEach(cat => {
      byCategory[cat.id] = { total: 0, byModule: Object.fromEntries(MODULE_IDS.map(m => [m, 0])) };
    });

    const byElement = elements.map(el => {
      const mat = MATERIALS.find(m => m.id === el.materialId);
      const impacts = {};
      IMPACT_CATEGORIES.forEach(cat => {
        impacts[cat.id] = {};
        MODULE_IDS.forEach(mod => {
          const v = (mat?.impacts?.[cat.id]?.[mod] ?? 0) * el.quantity;
          impacts[cat.id][mod] = v;
          byCategory[cat.id].total += v;
          byCategory[cat.id].byModule[mod] += v;
        });
      });
      return { ...el, impacts };
    });

    const perM2 = {};
    IMPACT_CATEGORIES.forEach(cat => {
      perM2[cat.id] = project.area > 0 ? byCategory[cat.id].total / project.area : 0;
    });

    return { byCategory, byElement, perM2 };
  }, [elements, project.area]);

  const kpis = useMemo(() => {
    const bt = BUILDING_TYPES.find(t => t.id === project.type) || BUILDING_TYPES[0];
    const gwpTotal  = lcaResults.byCategory.gwp?.total ?? 0;
    const gwpPerM2  = lcaResults.perM2.gwp ?? 0;
    const adpfTotal = lcaResults.byCategory.adpf?.total ?? 0;
    return { gwpTotal, gwpPerM2, adpfTotal, benchmark: bt.benchmarks, elementCount: elements.length };
  }, [lcaResults, project.type, elements.length]);

  const certScores = useMemo(() => {
    const { gwpPerM2, benchmark } = kpis;
    const ribaReduction = benchmark.baseline > 0 ? Math.max(0, ((benchmark.baseline - gwpPerM2) / benchmark.baseline) * 100) : 0;
    const breeamScore = Math.min(10, Math.max(0, (ribaReduction / 100) * 10 * 1.8));
    const breeamRating = BREEAM_THRESHOLDS.find(t => (breeamScore / 10) * 100 >= t.minScore) || BREEAM_THRESHOLDS[BREEAM_THRESHOLDS.length - 1];
    const leedPoints = ribaReduction >= 35 ? 5 : ribaReduction >= 25 ? 4 : ribaReduction >= 20 ? 3 : ribaReduction >= 15 ? 2 : ribaReduction >= 10 ? 1 : 0;
    const leedEpdPoints = new Set(elements.map(e => e.materialId)).size >= 20 ? 2 : new Set(elements.map(e => e.materialId)).size >= 10 ? 1 : 0;
    return { ribaReduction, breeamScore, breeamRating, leedPoints, leedEpdPoints };
  }, [kpis, elements]);

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':       return <DashboardView project={project} kpis={kpis} lcaResults={lcaResults} elements={elements} setActiveView={setActiveView} />;
      case 'proyecto':        return <ProyectoView project={project} setProject={setProject} onLoadSample={handleLoadSample} />;
      case 'biblioteca':      return <BibliotecaView />;
      case 'modelo':          return <ModeloView elements={elements} onAdd={handleAdd} onEdit={handleEdit} onDelete={handleDelete} />;
      case 'resultados':      return <ResultadosView lcaResults={lcaResults} project={project} elements={elements} />;
      case 'certificaciones': return <CertificacionesView kpis={kpis} project={project} elements={elements} lcaResults={lcaResults} certScores={certScores} />;
      case 'informe':         return <InformeView project={project} kpis={kpis} lcaResults={lcaResults} elements={elements} certScores={certScores} />;
      default:                return null;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-56 bg-slate-900 flex flex-col flex-shrink-0 shadow-xl">
        <div className="px-5 py-5 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-emerald-500 rounded-lg flex items-center justify-center">
              <Leaf className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-tight">LCA Studio</p>
              <p className="text-slate-400 text-xs">Análisis de ciclo de vida</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveView(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeView === id
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}>
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-700">
          <div className="px-2 py-2">
            <p className="text-slate-300 text-xs font-semibold truncate">{project.name}</p>
            <p className="text-slate-500 text-xs mt-0.5">{project.area.toLocaleString()} m² · {elements.length} elementos</p>
            {kpis.gwpTotal > 0 && (
              <p className="text-emerald-400 text-xs mt-0.5 font-medium">
                {formatNum(kpis.gwpPerM2)} kg CO₂/m²
              </p>
            )}
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          {renderView()}
        </div>
      </main>

      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white transition-all ${
          toast.type === 'success' ? 'bg-emerald-600' : toast.type === 'error' ? 'bg-red-600' : 'bg-slate-700'
        }`}>
          {toast.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <Info className="w-4 h-4" />}
          {toast.msg}
        </div>
      )}
    </div>
  );
};

export default App;
