import React, { useState } from 'react';
import { runMonteCarlo } from '../../utils/monteCarlo';
import MonteCarloChart from '../../components/MonteCarloChart';
import Card from '../../components/ui/Card'; // Assuming Card component is available
import Button from '../../components/ui/Button'; // Assuming Button component is available
import { Play, Download, Trash2, TrendingUp, Info } from 'lucide-react';

export default function ProjectMonteCarlo() {
  const [simulations, setSimulations] = useState(2000);
  const [costMean, setCostMean] = useState(100000);
  const [costStd, setCostStd] = useState(20000);
  const [revenueMean, setRevenueMean] = useState(150000);
  const [revenueStd, setRevenueStd] = useState(30000);
  const [fixedCost, setFixedCost] = useState(20000);
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);

  function onRun(e) {
    e && e.preventDefault();
    setRunning(true);
    setResult(null); // Clear previous results immediately

    // Validate inputs
    if (simulations <= 0 || costStd < 0 || revenueStd < 0) {
        alert("Please ensure the number of simulations is positive and standard deviations are non-negative.");
        setRunning(false);
        return;
    }

    // Run in a microtask to keep UI responsive
    setTimeout(() => {
      try {
        const r = runMonteCarlo({
          simulations: Number(simulations),
          costMean: Number(costMean),
          costStd: Number(costStd),
          revenueMean: Number(revenueMean),
          revenueStd: Number(revenueStd),
          fixedCost: Number(fixedCost),
        });
        setResult(r);
      } catch (error) {
        console.error("Monte Carlo simulation failed:", error);
        alert("Simulation failed. Check console for details.");
      } finally {
        setRunning(false);
      }
    }, 10);
  }

  function exportCSV() {
    if (!result) return;
    const rows = result.samples.map((s) => `${s.toFixed(2)}`).join('\n');
    const header = "Profit\n";
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `montecarlo-profits-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Helper for input styling
  const inputClass = "w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-gray-100 mt-1 transition duration-150";
  const labelClass = "text-sm font-medium text-gray-700 dark:text-gray-300";

  return (
    <div className="container mx-auto p-4 sm:p-6 min-h-screen bg-gray-50 dark:bg-gray-900">
      
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">
          💰 Project Profit Simulation
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Model potential project profitability using probability distributions.
        </p>
      </div>

      {/* Input Card */}
      <Card className="shadow-xl dark:shadow-2xl p-6 mb-8 dark:bg-gray-800">
        <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">Simulation Parameters</h2>
        <form onSubmit={onRun} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Row 1 */}
          <div className="lg:col-span-2">
            <label className={labelClass} htmlFor="simulations">
              Number of Simulations
            </label>
            <input 
              id="simulations"
              type="number" 
              value={simulations} 
              onChange={(e) => setSimulations(e.target.value)}
              className={inputClass}
              min="1"
            />
          </div>
          <div className="lg:col-span-2">
            <label className={labelClass} htmlFor="fixedCost">
              Fixed Cost ($\$)
            </label>
            <input 
              id="fixedCost"
              type="number" 
              value={fixedCost} 
              onChange={(e) => setFixedCost(e.target.value)}
              className={inputClass}
              min="0"
            />
          </div>

          <div className="col-span-full">
            <h3 className="text-lg font-medium mt-4 mb-2 text-indigo-600 dark:text-indigo-400 border-b border-indigo-200 dark:border-indigo-700 pb-1">Cost Distribution (Normal)</h3>
          </div>

          {/* Row 2: Cost */}
          <div>
            <label className={labelClass} htmlFor="costMean">
              Cost Mean ($\mu_C$)
            </label>
            <input 
              id="costMean"
              type="number" 
              value={costMean} 
              onChange={(e) => setCostMean(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="costStd">
              Cost Std Dev ($\sigma_C$)
            </label>
            <input 
              id="costStd"
              type="number" 
              value={costStd} 
              onChange={(e) => setCostStd(e.target.value)}
              className={inputClass}
              min="0"
            />
          </div>

          <div className="col-span-full">
            <h3 className="text-lg font-medium mt-4 mb-2 text-indigo-600 dark:text-indigo-400 border-b border-indigo-200 dark:border-indigo-700 pb-1">Revenue Distribution (Normal)</h3>
          </div>

          {/* Row 3: Revenue */}
          <div>
            <label className={labelClass} htmlFor="revenueMean">
              Revenue Mean ($\mu_R$)
            </label>
            <input 
              id="revenueMean"
              type="number" 
              value={revenueMean} 
              onChange={(e) => setRevenueMean(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="revenueStd">
              Revenue Std Dev ($\sigma_R$)
            </label>
            <input 
              id="revenueStd"
              type="number" 
              value={revenueStd} 
              onChange={(e) => setRevenueStd(e.target.value)}
              className={inputClass}
              min="0"
            />
          </div>

          {/* Actions */}
          <div className="col-span-full flex flex-wrap gap-3 mt-4">
            <Button 
              type="submit" 
              disabled={running} 
              className="bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 transition"
            >
              <Play className="w-5 h-5 mr-2" />
              {running ? 'Running…' : 'Run Simulation'}
            </Button>
            <Button 
              type="button" 
              onClick={exportCSV} 
              disabled={!result}
              variant="secondary"
              className="border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50"
            >
              <Download className="w-5 h-5 mr-2" />
              Export CSV
            </Button>
            <Button 
              type="button" 
              onClick={() => { setResult(null); }}
              variant="secondary"
              className="text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-gray-700"
            >
              <Trash2 className="w-5 h-5 mr-2" />
              Clear Results
            </Button>
          </div>
        </form>
      </Card>

      {/* Results Section */}
      {result && (
        <Card className="shadow-xl dark:shadow-2xl p-6 dark:bg-gray-800">
          <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100 flex items-center">
            <TrendingUp className="w-6 h-6 mr-2 text-indigo-600 dark:text-indigo-400" />
            Simulation Summary
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 border-b border-gray-200 dark:border-gray-700 pb-4 mb-4">
            
            <div className="p-3 bg-indigo-50 dark:bg-indigo-900/40 rounded-lg">
              <div className="text-sm font-medium text-gray-500 dark:text-gray-400">Mean Profit</div>
              <div className="text-lg font-bold text-indigo-700 dark:text-indigo-300">${result.mean.toFixed(2)}</div>
            </div>
            
            <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <div className="text-sm font-medium text-gray-500 dark:text-gray-400">Std Deviation</div>
              <div className="text-lg font-semibold text-gray-800 dark:text-gray-200">${result.std.toFixed(2)}</div>
            </div>

            <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <div className="text-sm font-medium text-gray-500 dark:text-gray-400">Median (P50)</div>
              <div className="text-lg font-semibold text-gray-800 dark:text-gray-200">${result.median.toFixed(2)}</div>
            </div>

            <div className="p-3 bg-green-50 dark:bg-green-900/40 rounded-lg">
              <div className="text-sm font-medium text-gray-500 dark:text-gray-400">P90 (Optimistic)</div>
              <div className="text-lg font-semibold text-green-700 dark:text-green-300">${result.p90.toFixed(2)}</div>
            </div>

            <div className="p-3 bg-red-50 dark:bg-red-900/40 rounded-lg">
              <div className="text-sm font-medium text-gray-500 dark:text-gray-400">P10 (Pessimistic)</div>
              <div className="text-lg font-semibold text-red-700 dark:text-red-300">${result.p10.toFixed(2)}</div>
            </div>
            
            <div className="p-3 bg-yellow-50 dark:bg-yellow-900/40 rounded-lg">
              <div className="text-sm font-medium text-gray-500 dark:text-gray-400">Success Probability</div>
              <div className="text-lg font-bold text-yellow-700 dark:text-yellow-300">{(result.probProfit * 100).toFixed(1)}%</div>
            </div>
          </div>
          
          <div className="mt-6">
            <h4 className="text-lg font-medium mb-3 text-gray-800 dark:text-gray-100 flex items-center">
                <Info className="w-5 h-5 mr-2 text-indigo-500" />
                Profit Distribution (Histogram)
            </h4>
            {/* The chart component is assumed to handle responsive scaling. 
                Using w-full ensures it fits the Card, and h-64 gives a decent height. */}
            <div className="w-full h-64 overflow-hidden rounded-lg bg-white dark:bg-gray-950 p-2 shadow-inner">
              <MonteCarloChart samples={result.samples} bins={40} width={800} height={240} />
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}