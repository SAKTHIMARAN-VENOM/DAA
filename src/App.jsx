import React from 'react';
import { Dashboard } from './components/Dashboard';
import './index.css';

function App() {
  return (
    <div className="min-h-screen text-slate-100 font-sans selection:bg-indigo-500/30 flex flex-col items-center py-12 px-6 relative">
      {/* Background Decorative Blob */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-indigo-600/10 rounded-full blur-[150px] -z-10 pointer-events-none"></div>

      <div className="max-w-7xl w-full">
        {/* Title Section */}
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-3">Live Graph Coloring Simulator</h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Configure parameters to generate graphs and compare algorithm performance.
          </p>
          <div className="mt-4 inline-block bg-pink-500/10 border border-pink-500/30 text-pink-400 px-4 py-2 rounded-lg text-sm">
            <strong>Note:</strong> Backtracking may be slow for graphs with &gt; 12 nodes due to exponential complexity O(k^V).
          </div>
        </div>

        {/* Dashboard */}
        <Dashboard />
      </div>
      
      {/* Footer */}
      <footer className="mt-16 text-center text-slate-500 text-sm">
        <p>&copy; {new Date().getFullYear()} Graph Coloring Analysis. Academic Visualization Tool.</p>
      </footer>
    </div>
  );
}

export default App;
