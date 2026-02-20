
import React, { useState, useEffect } from 'react';
import { getTraceRoute } from './services/traceabilityService';
import { TraceRoute, Lot } from './types';
import Timeline from './components/Timeline';
import TraceabilityMap from './components/TraceabilityMap';
import { GoogleGenAI } from "@google/genai";

// Standard UI Components
const Navbar = ({ onScanClick }: { onScanClick: () => void }) => (
  <nav className="bg-green-700 shadow-lg text-white sticky top-0 z-50">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between h-16 items-center">
        <div className="flex items-center space-x-2">
          <svg className="h-8 w-8 text-green-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
          </svg>
          <span className="font-extrabold text-xl tracking-tight">AgroChain</span>
        </div>
        <div className="flex space-x-4">
          <button className="bg-green-800 hover:bg-green-900 px-4 py-2 rounded-lg text-sm transition font-medium">Operator Login</button>
          <button onClick={onScanClick} className="bg-white text-green-700 px-4 py-2 rounded-lg text-sm font-bold shadow-md hover:bg-green-50 transition">Scan QR</button>
        </div>
      </div>
    </div>
  </nav>
);

const App: React.FC = () => {
  const [lotId, setLotId] = useState('LOT-APP-001');
  const [trace, setTrace] = useState<TraceRoute | null>(null);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

  useEffect(() => {
    handleSearch(lotId);
  }, []);

  const handleSearch = async (id: string) => {
    setIsLoading(true);
    const result = getTraceRoute(id);
    setTrace(result);
    setLotId(id);
    
    if (result) {
      // Fetch AI Sustainability Insight
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
        const prompt = `Analyze this farm-to-fork supply chain trace for ${result.product.name} (Lot: ${result.lot.id}). 
        Activities: ${result.activities.map(a => `${a.type} at ${result.organizations[a.organizationId].name}`).join(' -> ')}.
        Measurements: ${JSON.stringify(result.measurements)}.
        Provide a concise 3-sentence summary of the sustainability and quality performance. Focus on carbon footprint and cold chain integrity if data is available.`;
        
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-lite-latest',
          contents: prompt,
        });
        setAiInsight(response.text || 'No AI insights available at this time.');
      } catch (err) {
        console.error("AI Insight failed", err);
        setAiInsight("Unable to generate sustainability insights.");
      }
    } else {
      setAiInsight(null);
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Navbar onScanClick={() => setShowScanner(true)} />
      
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Search Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Track Your Produce</h1>
          <p className="text-gray-600">Enter a lot ID to view its immutable journey from farm to your plate.</p>
          <div className="mt-4 flex max-w-md gap-2">
            <input 
              type="text" 
              value={lotId}
              onChange={(e) => setLotId(e.target.value)}
              className="flex-grow rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 p-3 bg-white"
              placeholder="e.g. LOT-APP-001"
            />
            <button 
              onClick={() => handleSearch(lotId)}
              className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-green-700 shadow transition"
            >
              Trace
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700 mb-4"></div>
            <p className="text-green-800 font-medium">Verifying Blockchain Integrity...</p>
          </div>
        ) : trace ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Traceability Visualization */}
            <div className="lg:col-span-2 space-y-8">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                  <h3 className="font-bold text-gray-800">Journey Map</h3>
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full font-bold">Immutable Ledger</span>
                </div>
                <TraceabilityMap activities={trace.activities} organizations={trace.organizations} />
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h3 className="font-bold text-gray-800 mb-6">Activity Timeline</h3>
                <Timeline 
                  activities={trace.activities} 
                  organizations={trace.organizations} 
                  measurements={trace.measurements} 
                />
              </div>
            </div>

            {/* Right Column: Insights & Stats */}
            <div className="space-y-6">
              <div className="bg-green-50 rounded-xl p-6 border border-green-100">
                <div className="flex items-center gap-2 mb-4">
                  <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <h3 className="font-bold text-green-900">AI Sustainability Rating</h3>
                </div>
                {aiInsight ? (
                  <p className="text-green-800 text-sm leading-relaxed italic">"{aiInsight}"</p>
                ) : (
                  <div className="h-20 bg-green-100/50 rounded animate-pulse"></div>
                )}
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h3 className="font-bold text-gray-800 mb-4">Product Details</h3>
                <div className="space-y-3">
                  <div className="flex justify-between border-b border-gray-50 pb-2">
                    <span className="text-gray-500 text-sm">Product Name</span>
                    <span className="font-medium">{trace.product.name}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-50 pb-2">
                    <span className="text-gray-500 text-sm">Batch/Lot ID</span>
                    <span className="font-mono text-xs font-bold">{trace.lot.id}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-50 pb-2">
                    <span className="text-gray-500 text-sm">Total Steps</span>
                    <span className="font-medium">{trace.activities.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 text-sm">Status</span>
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-bold">Verified</span>
                  </div>
                </div>
              </div>

              <div className="bg-indigo-900 text-white rounded-xl p-6 shadow-xl">
                <h3 className="font-bold mb-3">Blockchain Status</h3>
                <div className="flex items-center gap-3 text-sm text-indigo-100 mb-4">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                  <span>Connected to Hyperledger Fabric</span>
                </div>
                <div className="space-y-2 text-xs opacity-80">
                  <p>Consensus: Raft</p>
                  <p>Channel: food-traceability-v1</p>
                  <p>Nodes: 3 Endorsing Peers</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-red-50 text-red-800 p-6 rounded-xl border border-red-100 text-center">
            <p className="font-bold">Lot ID not found.</p>
            <p className="text-sm">Please check the ID and try again, or scan a valid QR code.</p>
          </div>
        )}
      </main>

      {/* QR Scanner Mock */}
      {showScanner && (
        <div className="fixed inset-0 z-[100] bg-black bg-opacity-90 flex flex-col items-center justify-center p-4">
          <div className="relative w-full max-w-md aspect-square border-4 border-green-500 rounded-2xl flex items-center justify-center overflow-hidden">
             {/* Simulating camera view */}
             <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
                <svg className="h-20 w-20 text-gray-700 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                </svg>
             </div>
             <div className="z-10 bg-white/20 p-8 rounded-lg backdrop-blur-sm text-center">
                <p className="text-white font-bold mb-4">Simulating Camera...</p>
                <button 
                  onClick={() => { handleSearch('LOT-APP-001'); setShowScanner(false); }}
                  className="bg-green-500 text-white px-6 py-2 rounded-full font-bold"
                >
                  "Scan" LOT-APP-001
                </button>
             </div>
          </div>
          <button 
            onClick={() => setShowScanner(false)}
            className="mt-8 text-white underline"
          >
            Cancel
          </button>
        </div>
      )}

      <footer className="bg-gray-900 text-gray-400 py-8 text-center text-xs">
        <p>&copy; 2024 AgroChain Systems. All supply chain records are stored on a permissioned Hyperledger Fabric network.</p>
        <div className="mt-2 flex justify-center gap-4">
          <a href="#" className="hover:text-white transition">Network Status</a>
          <a href="#" className="hover:text-white transition">Governance</a>
          <a href="#" className="hover:text-white transition">Privacy Policy</a>
        </div>
      </footer>
    </div>
  );
};

export default App;
