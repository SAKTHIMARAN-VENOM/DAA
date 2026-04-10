import React, { useState, useEffect } from 'react';
import { Play, Activity, Info } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from 'recharts';
import { generateRandomGraph, greedyColoring, welshPowellColoring, backtrackingColoring } from '../utils/algorithms';
import { GraphView } from './GraphView';

export const Dashboard = () => {
  const [nodes, setNodes] = useState(10);
  const [probability, setProbability] = useState(0.3);
  const [mode, setMode] = useState('Compare All Algorithms');
  const [singleAlgo, setSingleAlgo] = useState('Greedy');
  const [enableBacktracking, setEnableBacktracking] = useState(false);
  const [isComputing, setIsComputing] = useState(false);
  
  const [graphData, setGraphData] = useState({ nodes: [], links: [], adjacencyList: [] });
  const [results, setResults] = useState([]);

  // Auto-disable backtracking if nodes > 15
  useEffect(() => {
    if (nodes > 15) {
      setEnableBacktracking(false);
    }
  }, [nodes]);

  useEffect(() => {
    handleGenerateAndRun();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerateAndRun = () => {
    setIsComputing(true);
    
    setTimeout(() => {
      const newGraph = generateRandomGraph(nodes, probability);
      setGraphData(newGraph);

      const algosToRun = [];
      
      if (mode === 'Compare All Algorithms') {
        algosToRun.push(() => greedyColoring(newGraph));
        algosToRun.push(() => welshPowellColoring(newGraph));
        if (enableBacktracking && nodes <= 15) {
          algosToRun.push(() => backtrackingColoring(newGraph));
        }
      } else {
        if (singleAlgo === 'Greedy') algosToRun.push(() => greedyColoring(newGraph));
        if (singleAlgo === 'Welsh-Powell') algosToRun.push(() => welshPowellColoring(newGraph));
        if (singleAlgo === 'Backtracking' && enableBacktracking && nodes <= 15) algosToRun.push(() => backtrackingColoring(newGraph));
      }

      const newResults = algosToRun.map(run => run());
      setResults(newResults);
      setIsComputing(false);
    }, 100);
  };

  const validResults = results.filter(r => typeof r.time === 'number');
  const fastest = validResults.sort((a, b) => a.time - b.time)[0];
  const optimal = validResults
    .filter(r => typeof r.numColors === 'number')
    .sort((a, b) => a.numColors - b.numColors)[0];

  return (
    <div className="w-full flex flex-col gap-8">
      {/* Settings Panel */}
      <div className="glass-card flex flex-col md:flex-row gap-6 items-center justify-between">
        <div className="flex flex-col gap-4 w-full md:w-1/4">
          <label className="text-sm font-semibold text-slate-300 flex justify-between">
            Number of Nodes: <span className="text-indigo-400 font-mono">{nodes}</span>
          </label>
          <input 
            type="range" min="5" max="20" value={nodes} 
            onChange={(e) => setNodes(Number(e.target.value))}
            className="accent-indigo-500"
          />
        </div>
        
        <div className="flex flex-col gap-4 w-full md:w-1/4">
          <label className="text-sm font-semibold text-slate-300 flex justify-between">
            Edge Probability: <span className="text-cyan-400 font-mono">{probability.toFixed(2)}</span>
          </label>
          <input 
            type="range" min="0.05" max="1" step="0.05" value={probability} 
            onChange={(e) => setProbability(Number(e.target.value))}
            className="accent-cyan-500"
          />
        </div>

        <div className="flex flex-col gap-2 w-full md:w-1/4">
          <select 
            value={mode} 
            onChange={(e) => setMode(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-slate-200 rounded-md p-2 outline-none focus:border-indigo-500 text-sm"
          >
            <option>Compare All Algorithms</option>
            <option>Single Algorithm Mode</option>
          </select>

          {mode === 'Single Algorithm Mode' && (
            <select 
              value={singleAlgo} 
              onChange={(e) => setSingleAlgo(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-slate-200 rounded-md p-2 outline-none focus:border-indigo-500 text-sm mt-2"
            >
              <option>Greedy</option>
              <option>Welsh-Powell</option>
              <option disabled={nodes > 15}>Backtracking</option>
            </select>
          )}

          <div className="mt-2 text-sm">
            <label className={`flex items-center gap-2 cursor-pointer border p-2 rounded-md transition-colors ${nodes > 15 ? 'opacity-50 border-slate-800 cursor-not-allowed' : 'border-slate-700/50 hover:bg-slate-800/80 text-slate-400'}`}>
              <input 
                type="checkbox" 
                checked={enableBacktracking && nodes <= 15} 
                onChange={(e) => setEnableBacktracking(e.target.checked)}
                disabled={nodes > 15}
                className="accent-pink-500"
              />
              Enable Backtracking
            </label>
            {nodes > 15 && <span className="text-xs text-pink-500 mt-1 block">Disabled (Nodes &gt; 15)</span>}
          </div>
        </div>

        <button 
          onClick={handleGenerateAndRun}
          disabled={isComputing}
          className="bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:border-indigo-400 transition-all flex items-center gap-2 disabled:opacity-50"
        >
          {isComputing ? <Activity className="animate-spin text-indigo-400" size={20} /> : <Play className="text-indigo-400" size={20} />}
          {isComputing ? 'Simulating...' : 'Run Simulation'}
        </button>
      </div>

      {results.length > 0 && (
        <div className="flex flex-col gap-6 animate-in fade-in duration-500">
          
          {/* Smart Insights Row */}
          {mode === 'Compare All Algorithms' && results.length > 1 && (
            <div className="flex flex-wrap gap-4">
              {fastest && (
                <div className="glass px-5 py-3 rounded-lg border border-indigo-500/30 flex items-center gap-3">
                  <span className="text-2xl">⚡</span>
                  <div className="flex flex-col">
                    <span className="text-xs text-slate-400 uppercase tracking-wider font-bold">Fastest Algorithm</span>
                    <span className="text-sm text-slate-200">
                      <strong className="text-indigo-400">{fastest.name}</strong> ({fastest.time.toFixed(2)} ms)
                    </span>
                  </div>
                </div>
              )}
              {optimal && (
                <div className="glass px-5 py-3 rounded-lg border border-green-500/30 flex items-center gap-3">
                  <span className="text-2xl">🟢</span>
                  <div className="flex flex-col">
                    <span className="text-xs text-slate-400 uppercase tracking-wider font-bold">Most Optimal</span>
                    <span className="text-sm text-slate-200">
                      <strong className="text-green-400">{optimal.name}</strong> ({optimal.numColors} colors)
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Graph Visualization Grid */}
          <div className={`grid grid-cols-1 ${results.length > 1 ? 'lg:grid-cols-3' : ''} gap-6 min-h-[400px]`}>
            {results.map((res, idx) => (
              <GraphView 
                key={idx} 
                graphData={graphData} 
                colorAssignment={res.colors} 
                title={res.name} 
              />
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Charts View */}
            <div className="glass-card flex flex-col gap-4 h-80">
              <h3 className="text-md font-semibold text-slate-300 border-b border-slate-700 pb-2">Execution Time Comparison</h3>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={results}>
                  <XAxis dataKey="name" stroke="#64748b" tick={{fill: '#94a3b8', fontSize: 12}} />
                  <YAxis stroke="#64748b" tick={{fill: '#94a3b8', fontSize: 12}} />
                  <RechartsTooltip 
                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff', fontSize: '13px' }} 
                  />
                  <Bar dataKey="time" radius={[4, 4, 0, 0]}>
                    {results.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={'#6366f1'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            <div className="glass-card flex flex-col gap-4 h-80">
              <h3 className="text-md font-semibold text-slate-300 border-b border-slate-700 pb-2">Color Count Comparison</h3>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={results}>
                  <XAxis dataKey="name" stroke="#64748b" tick={{fill: '#94a3b8', fontSize: 12}} />
                  <YAxis stroke="#64748b" tick={{fill: '#94a3b8', fontSize: 12}} />
                  <RechartsTooltip 
                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff', fontSize: '13px' }} 
                  />
                  <Bar dataKey="numColors" radius={[4, 4, 0, 0]}>
                    {results.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={'#10b981'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Table View */}
          <div className="glass-card overflow-x-auto mt-4">
            <h3 className="text-lg font-bold text-slate-200 mb-4 border-b border-slate-700 pb-2">Analysis Results</h3>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="p-4 text-slate-400 font-medium whitespace-nowrap">Algorithm</th>
                  <th className="p-4 text-slate-400 font-medium whitespace-nowrap">Colors Used</th>
                  <th className="p-4 text-slate-400 font-medium whitespace-nowrap">Execution Time (ms)</th>
                  <th className="p-4 text-slate-400 font-medium whitespace-nowrap">Best Case</th>
                  <th className="p-4 text-slate-400 font-medium whitespace-nowrap">Average Case</th>
                  <th className="p-4 text-slate-400 font-medium whitespace-nowrap">Worst Case</th>
                </tr>
              </thead>
              <tbody>
                {results.map((res, i) => (
                  <tr key={i} className="border-b border-slate-800 hover:bg-slate-800/30 transition-colors">
                    <td className="p-4 font-semibold text-indigo-300">{res.name}</td>
                    <td className="p-4">
                      {res.error ? <span className="text-pink-500 text-sm">Timeout</span> : (
                        <span className="bg-slate-900 border border-slate-700 px-3 py-1 rounded-sm text-sm font-mono text-green-400">
                          {res.numColors}
                        </span>
                      )}
                    </td>
                    <td className="p-4 font-mono text-sm">{typeof res.time === 'number' ? res.time.toFixed(3) : res.time}</td>
                    <td className="p-4 text-slate-300 font-mono text-sm">{res.complexity.best}</td>
                    <td className="p-4 text-slate-300 font-mono text-sm">{res.complexity.avg}</td>
                    <td className="p-4 text-slate-300 font-mono text-sm">{res.complexity.worst}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Complexity Analysis Panel */}
          <div className="glass-card mt-4">
            <div className="flex items-center gap-2 mb-4 border-b border-slate-700 pb-2">
              <Info className="text-cyan-400" size={20} />
              <h3 className="text-lg font-bold text-slate-200">Complexity Analysis</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
              <div className="flex flex-col gap-2 p-4 bg-slate-800/40 rounded-lg group relative">
                <div className="font-semibold text-indigo-300">Greedy Algorithm</div>
                <div className="text-sm text-slate-400 leading-relaxed">
                  Depends heavily on the vertex traversal order.
                </div>
                {/* Tooltip */}
                <div className="absolute opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-slate-200 text-xs p-3 rounded-md -top-12 left-0 right-0 shadow-xl border border-slate-700 pointer-events-none z-10">
                  Assigns first available color. Fast $O(V+E)$, but doesn't guarantee minimal colors.
                </div>
              </div>

              <div className="flex flex-col gap-2 p-4 bg-slate-800/40 rounded-lg group relative">
                <div className="font-semibold text-indigo-300">Welsh-Powell</div>
                <div className="text-sm text-slate-400 leading-relaxed">
                  Improved ordering reduces colors by ensuring independent sets.
                </div>
                {/* Tooltip */}
                <div className="absolute opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-slate-200 text-xs p-3 rounded-md -top-12 left-0 right-0 shadow-xl border border-slate-700 pointer-events-none z-10">
                  Sorting vertices by degree descending prior to coloring yields $O(V \log V + E)$ efficiency.
                </div>
              </div>

              <div className="flex flex-col gap-2 p-4 bg-slate-800/40 rounded-lg group relative">
                <div className="font-semibold text-pink-400">Exact Backtracking</div>
                <div className="text-sm text-slate-400 leading-relaxed">
                  Explores all possibilities to find the exact chromatic minimum.
                </div>
                {/* Tooltip */}
                <div className="absolute opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-slate-200 text-xs p-3 rounded-md -top-16 left-0 right-0 shadow-xl border border-slate-700 pointer-events-none z-10">
                  Exhaustive search $O(k^V)$ where $k$ is number of colors. Becomes extremely slow as node count increases.
                </div>
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};
