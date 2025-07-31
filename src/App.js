import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { UploadCloud, FileText, Cpu, Scale, TestTube2, ChevronsRight, Sparkles, ArrowRightLeft, GitCompareArrows } from 'lucide-react';

// --- Mock Data & Config ---
const genericInventories = {
  steel: { name: 'Acero', unit: 'tonelada', data: { rawMaterial_kg: 1200, energy_mj: 20000, transport_tkm: 500, waste_kg: 150 } },
  aluminum: { name: 'Aluminio', unit: 'tonelada', data: { rawMaterial_kg: 5000, energy_mj: 150000, transport_tkm: 1000, waste_kg: 500 } },
  wood: { name: 'Madera', unit: 'm³', data: { rawMaterial_kg: 700, energy_mj: 2500, transport_tkm: 300, waste_kg: 100 } },
  concrete: { name: 'Hormigón', unit: 'm³', data: { rawMaterial_kg: 2300, energy_mj: 1000, transport_tkm: 100, waste_kg: 50 } },
};

const impactCategories = {
  gwp: { name: 'GWP', unit: 'kg CO₂-eq', label: 'Potencial de Calentamiento Global (GWP)' },
  ap: { name: 'AP', unit: 'kg SO₂-eq', label: 'Potencial de Acidificación (AP)' }
};

// --- Gemini API Integration ---
const callGeminiAPI = async (prompt, expectJson = false, retries = 3, delay = 1000) => {
    const apiKey = ""; // Provided by the environment
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

    const payload = {
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        ...(expectJson && {
            generationConfig: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: "OBJECT",
                    properties: {
                        rawMaterial_kg: { type: "NUMBER" },
                        energy_mj: { type: "NUMBER" },
                        transport_tkm: { type: "NUMBER" },
                        waste_kg: { type: "NUMBER" }
                    },
                }
            }
        })
    };

    try {
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            if (response.status === 429 && retries > 0) {
                await new Promise(resolve => setTimeout(resolve, delay));
                return callGeminiAPI(prompt, expectJson, retries - 1, delay * 2);
            }
            throw new Error(`API Error: ${response.status} ${response.statusText}`);
        }

        const result = await response.json();
        const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (!text) {
          console.error("Unexpected API response structure:", result);
          return "Error: No se pudo obtener una respuesta válida de la IA.";
        }
        
        return text;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        if (retries > 0) {
            await new Promise(resolve => setTimeout(resolve, delay));
            return callGeminiAPI(prompt, expectJson, retries - 1, delay * 2);
        }
        return `Error al contactar el servicio de IA: ${error.message}.`;
    }
};

// --- UI Components ---
const Card = ({ children, className = '' }) => (
  <div className={`bg-white border border-gray-200 rounded-lg shadow-sm p-6 ${className}`}>
    {children}
  </div>
);

const SectionTitle = ({ icon, title, subtitle }) => {
  const Icon = icon;
  return (
    <div className="flex items-start mb-4">
      <div className="bg-blue-100 text-blue-600 rounded-lg p-2 mr-4">
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <h2 className="text-xl font-bold text-gray-800">{title}</h2>
        <p className="text-sm text-gray-500">{subtitle}</p>
      </div>
    </div>
  );
};

const App = () => {
  const [appMode, setAppMode] = useState('reverse'); // 'reverse' or 'generic'
  const [selectedMaterial, setSelectedMaterial] = useState('steel');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [epdData, setEpdData] = useState({ gwp: '', ap: '' });
  const [estimatedInventory, setEstimatedInventory] = useState(null);
  const [comparativeReport, setComparativeReport] = useState('');
  const [isLoading, setIsLoading] = useState({ estimation: false, report: false });

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setUploadedFile(e.target.files[0]);
      setEstimatedInventory(null);
      setComparativeReport('');
    }
  };
  
  const handleEpdDataChange = (e) => {
    const { name, value } = e.target;
    setEpdData(prev => ({ ...prev, [name]: value }));
  };

  const handleEstimateInventory = async () => {
    if (!epdData.gwp || !epdData.ap) {
      alert("Por favor, introduzca los valores de GWP y AP de su EPD.");
      return;
    }
    setIsLoading(prev => ({ ...prev, estimation: true }));
    setEstimatedInventory(null);
    setComparativeReport('');

    const materialInfo = genericInventories[selectedMaterial];
    
    const prompt = "Actúa como un experto en Análisis de Ciclo de Vida (ACV). Tu tarea es realizar una ingeniería inversa para estimar un inventario de ciclo de vida (LCI) para las etapas A1-A3. " +
      "Datos de la EPD analizada: " +
      "- Material: " + materialInfo.name + " " +
      "- Unidad declarada: 1 " + materialInfo.unit + " " +
      "- GWP (A1-A3): " + epdData.gwp + " kg CO2-eq " +
      "- AP (A1-A3): " + epdData.ap + " kg SO2-eq. " +
      "Basándote en estos resultados de impacto, estima un inventario plausible que los podría haber causado. Proporciona tu estimación únicamente como un objeto JSON con las siguientes claves y tipos numéricos: \"rawMaterial_kg\", \"energy_mj\", \"transport_tkm\", \"waste_kg\". No incluyas texto adicional ni explicaciones, solo el objeto JSON.";

    const response = await callGeminiAPI(prompt, true);
    try {
        const inventoryObject = JSON.parse(response);
        setEstimatedInventory(inventoryObject);
    } catch (e) {
        console.error("Failed to parse JSON from AI response", e);
        setEstimatedInventory({ error: "La IA devolvió un formato inesperado. Por favor, intente de nuevo." });
    }
    setIsLoading(prev => ({ ...prev, estimation: false }));
  };

  const handleGenerateReport = async () => {
    setIsLoading(prev => ({ ...prev, report: true }));
    setComparativeReport('');

    const materialInfo = genericInventories[selectedMaterial];
    const genericLCI = materialInfo.data;
    const gwpDiff = ((epdData.gwp - (genericLCI.rawMaterial_kg * 0.1 + genericLCI.energy_mj * 0.05)) / (genericLCI.rawMaterial_kg * 0.1 + genericLCI.energy_mj * 0.05) * 100).toFixed(0);

    const prompt = "Eres un consultor de sostenibilidad redactando un informe para un cliente que ha proporcionado su EPD de " + materialInfo.name + ". " +
      "Contexto: " +
      "- Se ha realizado una ingeniería inversa de la EPD del cliente para estimar su inventario (LCI). " +
      "- Este LCI estimado se ha comparado con un LCI genérico de la industria. " +
      "- El GWP de la EPD del cliente es aproximadamente un " + gwpDiff + "% " + (gwpDiff > 0 ? 'mayor' : 'menor') + " que el de la línea base genérica. " +
      "Datos de Inventarios (Etapas A1-A3): " +
      "- LCI Estimado (EPD Cliente): " + JSON.stringify(estimatedInventory) + " " +
      "- LCI Genérico (Industria): " + JSON.stringify(genericLCI) + ". " +
      "Tarea: " +
      "Redacta un \"Informe Comparativo de Inventario\". " +
      "1. **Resumen Ejecutivo:** Comienza resumiendo la principal diferencia encontrada (ej. \"El inventario estimado de su EPD sugiere un consumo de energía un X% superior al promedio de la industria.\"). " +
      "2. **Análisis Detallado por Parámetro:** Compara cada parámetro del inventario (materia prima, energía, transporte, residuos) y explica las posibles razones técnicas de las diferencias. Por ejemplo, si la energía es mayor, mencione posibles causas (tecnología, mix eléctrico). Si el transporte es mayor, mencione la distancia a las materias primas. " +
      "3. **Conclusiones y Recomendaciones:** Concluye con 2-3 recomendaciones accionables para el cliente sobre cómo podría optimizar su proceso para reducir su impacto ambiental, basándote en los hallazgos. " +
      "El tono debe ser profesional, claro y constructivo. Utiliza Markdown para formatear el informe con títulos y listas.";

    const report = await callGeminiAPI(prompt);
    setComparativeReport(report);
    setIsLoading(prev => ({ ...prev, report: false }));
  };
  
  const comparisonChartData = useMemo(() => {
      if (!estimatedInventory || estimatedInventory.error) return [];
      const genericLCI = genericInventories[selectedMaterial].data;
      
      return Object.keys(genericLCI).map(key => ({
          name: key.replace('_', ' ').replace('kg', ' (kg)').replace('mj', ' (MJ)').replace('tkm', ' (tkm)'),
          'EPD Estimado': estimatedInventory[key],
          'Línea Base Genérica': genericLCI[key]
      }));
  }, [estimatedInventory, selectedMaterial]);


  return (
    <div className="bg-gray-50 min-h-screen font-sans text-gray-700 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900">Plataforma de Ingeniería Inversa de EPDs</h1>
          <p className="text-lg text-gray-600 mt-2">Analice sus EPDs, estime inventarios y obtenga informes comparativos con IA.</p>
        </header>

        {/* --- TABS --- */}
        <div className="flex justify-center mb-8 border-b">
            <button onClick={() => setAppMode('reverse')} className={`px-6 py-3 text-lg font-semibold transition-colors ${appMode === 'reverse' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
                Ingeniería Inversa desde EPD
            </button>
            <button onClick={() => alert('Funcionalidad no implementada en esta demo.')} className={`px-6 py-3 text-lg font-semibold transition-colors text-gray-400 cursor-not-allowed`}>
                Análisis Comparativo Genérico
            </button>
        </div>

        {/* --- REVERSE ENGINEERING MODE --- */}
        {appMode === 'reverse' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* --- INPUT COLUMN --- */}
                <div className="flex flex-col gap-8">
                    <Card>
                        <SectionTitle icon={UploadCloud} title="Paso 1: Cargar EPD y Seleccionar Material" subtitle="Suba su archivo PDF y elija el material correspondiente." />
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-2 mb-4">
                               {Object.keys(genericInventories).map(key => (
                                 <button key={key} onClick={() => setSelectedMaterial(key)} className={`p-3 rounded-md text-sm font-semibold transition-all duration-200 ${selectedMaterial === key ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 hover:bg-gray-200'}`}>
                                   {genericInventories[key].name}
                                 </button>
                               ))}
                            </div>
                            <div className="h-32 border-2 border-dashed border-gray-300 rounded-lg flex flex-col justify-center items-center text-center p-4">
                                <input type="file" id="file-upload" className="hidden" onChange={handleFileChange} accept=".pdf"/>
                                <label htmlFor="file-upload" className="cursor-pointer text-blue-600 font-semibold">
                                    {uploadedFile ? `Archivo cargado: ${uploadedFile.name}` : "Haga clic para cargar su EPD/DAP"}
                                </label>
                                <p className="text-xs text-gray-500 mt-1">{uploadedFile ? "Puede reemplazarlo seleccionando otro." : "Soportado: PDF (máx 10MB)"}</p>
                            </div>
                        </div>
                    </Card>
                    <Card>
                        <SectionTitle icon={FileText} title="Paso 2: Extraer Datos de Impacto (A1-A3)" subtitle="Introduzca los valores de su EPD para la unidad declarada." />
                         <div className="space-y-4">
                            {Object.values(impactCategories).map(cat => (
                                <div key={cat.name}>
                                    <label htmlFor={cat.name} className="block text-sm font-medium text-gray-700">{cat.label}</label>
                                    <div className="mt-1 relative rounded-md shadow-sm">
                                        <input type="number" name={cat.name.toLowerCase()} id={cat.name.toLowerCase()} value={epdData[cat.name.toLowerCase()]} onChange={handleEpdDataChange} className="block w-full pr-12 sm:text-sm border-gray-300 rounded-md p-2" placeholder="0.00" />
                                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                            <span className="text-gray-500 sm:text-sm">{cat.unit}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                     <button onClick={handleEstimateInventory} disabled={!uploadedFile || isLoading.estimation} className="w-full flex items-center justify-center p-4 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700 transition-all duration-200 disabled:bg-gray-400">
                        {isLoading.estimation ? <Cpu className="animate-spin w-5 h-5 mr-2" /> : <Sparkles className="w-5 h-5 mr-2" />}
                        {isLoading.estimation ? "Estimando..." : "Paso 3: Estimar Inventario con IA"}
                    </button>
                </div>

                {/* --- OUTPUT COLUMN --- */}
                <div className="flex flex-col gap-8">
                    {estimatedInventory ? (
                        <>
                           <Card>
                                <SectionTitle icon={GitCompareArrows} title="Comparación de Inventarios (LCI)" subtitle="EPD Estimado vs. Línea Base Genérica de la Industria" />
                                <div style={{ width: '100%', height: 300 }}>
                                    <ResponsiveContainer>
                                        <BarChart data={comparisonChartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis type="number" />
                                            <YAxis type="category" dataKey="name" width={120} tick={{fontSize: 12}} />
                                            <Tooltip />
                                            <Legend />
                                            <Bar dataKey="EPD Estimado" fill="#3b82f6" />
                                            <Bar dataKey="Línea Base Genérica" fill="#9ca3af" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                           </Card>
                           <Card>
                               <SectionTitle icon={Cpu} title="Informe Comparativo Generado por IA" subtitle="Análisis de las diferencias y recomendaciones." />
                                <button onClick={handleGenerateReport} disabled={isLoading.report} className="w-full flex items-center justify-center p-3 mb-4 bg-green-600 text-white font-bold rounded-lg shadow-lg hover:bg-green-700 transition-all duration-200 disabled:bg-gray-400">
                                   {isLoading.report ? <Cpu className="animate-spin w-5 h-5 mr-2" /> : <Sparkles className="w-5 h-5 mr-2" />}
                                   {isLoading.report ? "Generando Informe..." : "Generar Informe con IA"}
                               </button>
                               {comparativeReport && <pre className="text-sm bg-gray-50 p-4 rounded-md whitespace-pre-wrap font-mono">{comparativeReport}</pre>}
                           </Card>
                        </>
                    ) : (
                        <Card className="flex flex-col items-center justify-center text-center h-full">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                <ArrowRightLeft className="w-8 h-8 text-gray-400"/>
                            </div>
                            <h3 className="text-xl font-semibold text-gray-700">Esperando Datos de Entrada</h3>
                            <p className="text-gray-500 mt-2 max-w-sm">Complete los pasos en el panel de la izquierda para realizar la ingeniería inversa y ver los resultados aquí.</p>
                        </Card>
                    )}
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default App;
