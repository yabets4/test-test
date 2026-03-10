import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PieChart, TrendingUp, RotateCcw, GitPullRequest, Layers,
  Package, Clock, CheckCircle, XCircle, FileText, Download,
  Target, Sparkles, Activity, ShieldCheck, Database,
  ChevronRight, ArrowRight, Info, Presentation, LayoutGrid
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

// --- INLINE MOCK DATA ---
const mockDesignProjects = [
  {
    id: 'DP-001',
    name: 'Next-Gen IoT Device Enclosure',
    status: 'In Progress',
    startDate: '2025-01-15',
    endDate: null,
    leadDesigner: 'Sarah Connor',
    estimatedCostImpact: 'Low',
    revisions: 5,
    componentReuse: 'High',
    impactDetails: {
      cost: '+$500 per unit (new material)',
      manufacturingComplexity: 'Increased (new assembly steps)',
      timeline: '+2 weeks (tooling development)',
      risk: 'Medium (new supplier)',
    }
  },
  {
    id: 'DP-002',
    name: 'Ergonomic Office Chair Redesign',
    status: 'Completed',
    startDate: '2024-08-01',
    endDate: '2025-02-28',
    leadDesigner: 'John Doe',
    estimatedCostImpact: 'Medium',
    revisions: 8,
    componentReuse: 'Medium',
    impactDetails: {
      cost: '-$20 per unit (optimized material usage)',
      manufacturingComplexity: 'Reduced (simplified assembly)',
      timeline: '-1 week (faster production)',
      risk: 'Low (proven components)',
    }
  },
  {
    id: 'DP-003',
    name: 'Industrial Robot Arm Joint',
    status: 'In Progress',
    startDate: '2025-03-10',
    endDate: null,
    leadDesigner: 'Alice Wonderland',
    estimatedCostImpact: 'High',
    revisions: 2,
    componentReuse: 'Low',
    impactDetails: {
      cost: '+$1500 per unit (custom machining)',
      manufacturingComplexity: 'High (tight tolerances)',
      timeline: '+4 weeks (complex testing)',
      risk: 'High (novel mechanism)',
    }
  },
  {
    id: 'DP-004',
    name: 'Smart Home Hub v2.0',
    status: 'On Hold',
    startDate: '2025-04-01',
    endDate: null,
    leadDesigner: 'Bob The Builder',
    estimatedCostImpact: 'Low',
    revisions: 3,
    componentReuse: 'High',
    impactDetails: {
      cost: 'No significant change',
      manufacturingComplexity: 'No significant change',
      timeline: 'Dependent on feature freeze',
      risk: 'Low (iterative design)',
    }
  },
  {
    id: 'DP-005',
    name: 'Modular Storage System',
    status: 'Completed',
    startDate: '2024-11-01',
    endDate: '2025-05-15',
    leadDesigner: 'Charlie Chaplin',
    estimatedCostImpact: 'Medium',
    revisions: 6,
    componentReuse: 'High',
    impactDetails: {
      cost: '-$5 per unit (standardized parts)',
      manufacturingComplexity: 'Reduced (modular assembly)',
      timeline: 'On schedule',
      risk: 'Very Low',
    }
  },
];

const mockDesignChangeRequests = [
  {
    id: 'DCR-001',
    projectId: 'DP-001',
    title: 'Adjust sensor mounting holes',
    status: 'Open',
    requestDate: '2025-05-20',
    closureDate: null,
    type: 'Minor',
    impactDetails: {
      cost: 'Minimal (retooling for 1 part)',
      manufacturingComplexity: 'Low (minor jig adjustment)',
      timeline: '+1 day (production line downtime)',
      risk: 'Low',
    }
  },
  {
    id: 'DCR-002',
    projectId: 'DP-002',
    title: 'Change seat foam density',
    status: 'Implemented',
    requestDate: '2025-01-10',
    closureDate: '2025-02-15',
    type: 'Major',
    impactDetails: {
      cost: '+$2 per unit (new foam supplier)',
      manufacturingComplexity: 'None (drop-in replacement)',
      timeline: 'No impact',
      risk: 'Medium (new material testing)',
    }
  },
  {
    id: 'DCR-003',
    projectId: 'DP-001',
    title: 'Integrate new antenna design',
    status: 'In Review',
    requestDate: '2025-06-01',
    closureDate: null,
    type: 'Critical',
    impactDetails: {
      cost: '+$10 per unit (new component cost)',
      manufacturingComplexity: 'High (requires new PCB layout)',
      timeline: '+3 weeks (re-certification)',
      risk: 'High (performance validation)',
    }
  },
  {
    id: 'DCR-004',
    projectId: 'DP-003',
    title: 'Reinforce primary pivot point',
    status: 'Open',
    requestDate: '2025-07-01',
    closureDate: null,
    type: 'Major',
    impactDetails: {
      cost: '+$50 per unit (additional machining)',
      manufacturingComplexity: 'Medium (new machining operations)',
      timeline: '+1 week (production delay)',
      risk: 'Low (improves reliability)',
    }
  },
  {
    id: 'DCR-005',
    projectId: 'DP-005',
    title: 'Add alternative mounting option',
    status: 'Approved',
    requestDate: '2025-04-20',
    closureDate: '2025-05-01',
    type: 'Minor',
    impactDetails: {
      cost: 'Minimal (minor design change)',
      manufacturingComplexity: 'Low (flexible assembly)',
      timeline: 'No impact',
      risk: 'Low',
    }
  },
];

const ProductDesignReportsPage = () => {
  const [loading, setLoading] = useState(true);
  const [designProjects, setDesignProjects] = useState([]);
  const [designChangeRequests, setDesignChangeRequests] = useState([]);
  const [selectedDesigner, setSelectedDesigner] = useState('');
  const [selectedProjectStatus, setSelectedProjectStatus] = useState('');
  const [selectedDCRStatus, setSelectedDCRStatus] = useState('');
  const [selectedImpactAnalysisItem, setSelectedImpactAnalysisItem] = useState('');
  const [impactAnalysisType, setImpactAnalysisType] = useState('project');

  const fetchReportData = useCallback(async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      setDesignProjects([...mockDesignProjects]);
      setDesignChangeRequests([...mockDesignChangeRequests]);
    } catch (error) {
      console.error('Failed to fetch report data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReportData();
  }, [fetchReportData]);

  const allDesigners = useMemo(() => {
    const designers = [...new Set(mockDesignProjects.map(p => p.leadDesigner))];
    return [{ value: '', label: 'All Designers' }, ...designers.map(d => ({ value: d, label: d }))];
  }, []);

  const projectStatusOptions = useMemo(() => {
    const statuses = [...new Set(mockDesignProjects.map(p => p.status))];
    return [{ value: '', label: 'All Statuses' }, ...statuses.map(s => ({ value: s, label: s }))];
  }, []);

  const dcrStatusOptions = useMemo(() => {
    const statuses = [...new Set(mockDesignChangeRequests.map(dcr => dcr.status))];
    return [{ value: '', label: 'All DCR Statuses' }, ...statuses.map(s => ({ value: s, label: s }))];
  }, []);

  const filteredDesignProjects = useMemo(() => {
    let projects = designProjects;
    if (selectedDesigner) projects = projects.filter(p => p.leadDesigner === selectedDesigner);
    if (selectedProjectStatus) projects = projects.filter(p => p.status === selectedProjectStatus);
    return projects;
  }, [designProjects, selectedDesigner, selectedProjectStatus]);

  const filteredDCRs = useMemo(() => {
    let dcrs = designChangeRequests;
    if (selectedDCRStatus) dcrs = dcrs.filter(dcr => dcr.status === selectedDCRStatus);
    if (selectedDesigner) {
      dcrs = dcrs.filter(dcr => {
        const project = designProjects.find(p => p.id === dcr.projectId);
        return project && project.leadDesigner === selectedDesigner;
      });
    }
    return dcrs;
  }, [designChangeRequests, selectedDCRStatus, selectedDesigner, designProjects]);

  const projectStatusMetrics = useMemo(() => {
    const metrics = {};
    designProjects.forEach(project => {
      metrics[project.status] = (metrics[project.status] || 0) + 1;
    });
    return metrics;
  }, [designProjects]);

  const dcrStatusMetrics = useMemo(() => {
    const metrics = {};
    designChangeRequests.forEach(dcr => {
      metrics[dcr.status] = (metrics[dcr.status] || 0) + 1;
    });
    return metrics;
  }, [designChangeRequests]);

  const averageRevisionsPerProject = useMemo(() => {
    if (designProjects.length === 0) return '0.00';
    const totalRevisions = designProjects.reduce((sum, p) => sum + p.revisions, 0);
    return (totalRevisions / designProjects.length).toFixed(2);
  }, [designProjects]);

  const averageDesignCycleTime = useMemo(() => {
    const completedProjects = designProjects.filter(p => p.status === 'Completed' && p.startDate && p.endDate);
    if (completedProjects.length === 0) return 'NA';

    let totalDays = 0;
    completedProjects.forEach(p => {
      const start = new Date(p.startDate);
      const end = new Date(p.endDate);
      totalDays += (end - start) / (1000 * 60 * 60 * 24);
    });
    return `${(totalDays / completedProjects.length).toFixed(1)} Days`;
  }, [designProjects]);

  const componentReuseMetrics = useMemo(() => {
    const metrics = { High: 0, Medium: 0, Low: 0 };
    designProjects.forEach(p => {
      if (metrics[p.componentReuse] !== undefined) metrics[p.componentReuse]++;
    });
    return metrics;
  }, [designProjects]);

  const costImpactMetrics = useMemo(() => {
    const metrics = { High: 0, Medium: 0, Low: 0 };
    designProjects.forEach(p => {
      if (metrics[p.estimatedCostImpact] !== undefined) metrics[p.estimatedCostImpact]++;
    });
    return metrics;
  }, [designProjects]);

  const impactAnalysisOptions = useMemo(() => {
    const projectOptions = designProjects.map(p => ({ value: p.id, label: `PRJ: ${p.name}` }));
    const dcrOptions = designChangeRequests.map(dcr => ({ value: dcr.id, label: `DCR: ${dcr.title}` }));
    return [
      { value: '', label: 'TARGET SELECTION FOR ANALYSIS' },
      { label: 'DESIGN PROJECTS', options: projectOptions },
      { label: 'CHANGE REQUESTS', options: dcrOptions },
    ];
  }, [designProjects, designChangeRequests]);

  const selectedImpactItemDetails = useMemo(() => {
    if (!selectedImpactAnalysisItem) return null;
    if (impactAnalysisType === 'project') return designProjects.find(p => p.id === selectedImpactAnalysisItem);
    if (impactAnalysisType === 'dcr') return designChangeRequests.find(dcr => dcr.id === selectedImpactAnalysisItem);
    return null;
  }, [selectedImpactAnalysisItem, impactAnalysisType, designProjects, designChangeRequests]);

  const handleImpactAnalysisSelection = (e) => {
    const value = e.target.value;
    setSelectedImpactAnalysisItem(value);
    if (value.startsWith('DP-')) setImpactAnalysisType('project');
    else if (value.startsWith('DCR-')) setImpactAnalysisType('dcr');
    else setImpactAnalysisType('');
  };

  const handleExportCsv = (data, filename) => {
    let headers = [];
    if (filename.includes('Projects')) headers = ['id', 'name', 'status', 'startDate', 'endDate', 'leadDesigner', 'estimatedCostImpact', 'revisions', 'componentReuse'];
    else headers = ['id', 'projectId', 'title', 'status', 'requestDate', 'type'];

    const csvRows = [headers.join(',')];
    data.forEach(row => {
      const values = headers.map(header => {
        let value = row[header] !== undefined ? row[header] : '';
        return `"${String(value).replace(/"/g, '""')}"`;
      });
      csvRows.push(values.join(','));
    });

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 gap-6">
        <div className="relative">
          <div className="w-24 h-24 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
          <PieChart className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-500 animate-pulse" size={32} />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 animate-pulse italic">Compiling Intelligence Reports...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8 lg:p-12 relative overflow-hidden transition-colors duration-500">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-500/5 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 max-w-[1600px] mx-auto">
        <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-16 gap-8">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border border-white dark:border-slate-700 shadow-xl">
                <Presentation className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
                Design <span className="text-indigo-600 dark:text-indigo-400">Intelligence</span>
              </h1>
            </div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em] italic flex items-center gap-2 pl-1">
              <Sparkles size={14} className="text-indigo-500" /> Tactical Performance Analytics 09
            </p>
          </motion.div>
        </header>

        {/* Overview Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {[
            { label: 'Active Projects', val: designProjects.length, icon: Layers, color: 'blue' },
            { label: 'DCR Signatures', val: designChangeRequests.length, icon: GitPullRequest, color: 'emerald' },
            { label: 'Revision Pulse', val: averageRevisionsPerProject, icon: RotateCcw, color: 'purple' },
            { label: 'Cycle Velocity', val: averageDesignCycleTime, icon: Clock, color: 'amber' }
          ].map((metric, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="group relative"
            >
              <Card className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700 shadow-xl h-full flex flex-col justify-between overflow-hidden">
                <div className="flex justify-between items-start relative z-10">
                  <div className={`p-4 rounded-2xl bg-${metric.color}-500/10 text-${metric.color}-500 border border-${metric.color}-500/20 group-hover:scale-110 transition-transform`}>
                    <metric.icon size={24} />
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">{metric.label}</p>
                    <p className="text-3xl font-black text-slate-900 dark:text-white italic tracking-tighter">{metric.val}</p>
                  </div>
                </div>
                <div className={`absolute bottom-0 left-0 h-1 w-full bg-${metric.color}-500 opacity-20 group-hover:opacity-100 transition-opacity`} />
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          {/* Status Breakdowns */}
          <div className="lg:col-span-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 shadow-2xl rounded-[3rem]">
                <div className="flex items-center gap-3 mb-8">
                  <Activity size={20} className="text-indigo-500" />
                  <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Project Status Matrix</h3>
                </div>
                <div className="space-y-4">
                  {Object.entries(projectStatusMetrics).map(([status, count], idx) => (
                    <div key={idx} className="flex justify-between items-center p-4 rounded-2xl bg-slate-950/5 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800/50 group hover:border-indigo-500/30 transition-colors">
                      <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase italic tracking-widest">{status}</span>
                      <span className="text-lg font-black text-indigo-500 italic tabular-nums">{count}</span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 shadow-2xl rounded-[3rem]">
                <div className="flex items-center gap-3 mb-8">
                  <GitPullRequest size={20} className="text-purple-500" />
                  <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">DCR Signature Pulse</h3>
                </div>
                <div className="space-y-4">
                  {Object.entries(dcrStatusMetrics).map(([status, count], idx) => (
                    <div key={idx} className="flex justify-between items-center p-4 rounded-2xl bg-slate-950/5 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800/50 group hover:border-purple-500/30 transition-colors">
                      <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase italic tracking-widest">{status}</span>
                      <span className="text-lg font-black text-purple-500 italic tabular-nums">{count}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Impact Analysis */}
            <Card className="p-8 bg-slate-900 dark:bg-slate-900 border border-slate-800 shadow-2xl rounded-[3rem] relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-8">
                  <Target size={24} className="text-emerald-500" />
                  <h3 className="text-lg font-black text-white uppercase italic tracking-tighter">Tactical Impact Analysis</h3>
                </div>

                <div className="mb-8">
                  <Select
                    value={selectedImpactAnalysisItem}
                    onChange={handleImpactAnalysisSelection}
                    options={impactAnalysisOptions}
                    className="w-full h-16 bg-white/5 border-white/10 rounded-2xl text-[10px] font-black text-white uppercase italic tracking-[0.2em]"
                  />
                </div>

                <AnimatePresence mode="wait">
                  {selectedImpactItemDetails ? (
                    <motion.div
                      key={selectedImpactAnalysisItem}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="grid grid-cols-1 md:grid-cols-2 gap-6"
                    >
                      {[
                        { lbl: 'Cost Flux', val: selectedImpactItemDetails.impactDetails?.cost, icon: TrendingUp },
                        { lbl: 'Mfg Complexity', val: selectedImpactItemDetails.impactDetails?.manufacturingComplexity, icon: Cpu },
                        { lbl: 'Timeline Shift', val: selectedImpactItemDetails.impactDetails?.timeline, icon: Clock },
                        { lbl: 'Integrity Risk', val: selectedImpactItemDetails.impactDetails?.risk, icon: ShieldCheck }
                      ].map((impact, i) => (
                        <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-4">
                          <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl">
                            <impact.icon size={18} />
                          </div>
                          <div>
                            <p className="text-[8px] font-black text-emerald-500/60 uppercase tracking-widest mb-1">{impact.lbl}</p>
                            <p className="text-xs font-bold text-slate-300 italic">{impact.val || 'STABLE'}</p>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  ) : (
                    <div className="py-12 text-center">
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic animate-pulse">Awaiting Selection Signal...</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500 rounded-full blur-[120px] opacity-10 pointer-events-none" />
            </Card>
          </div>

          {/* Filtering & Trends */}
          <div className="lg:col-span-4 space-y-8">
            <Card className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 shadow-xl rounded-[3rem]">
              <div className="flex items-center gap-3 mb-8">
                <Database size={20} className="text-indigo-500" />
                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Report Filters</h3>
              </div>
              <div className="space-y-6">
                <Select label="LEAD ARCHITECT" value={selectedDesigner} onChange={(e) => setSelectedDesigner(e.target.value)} options={allDesigners} className="h-14 rounded-2xl bg-slate-950/5 dark:bg-slate-950/50 border-none font-black italic tracking-widest text-[10px] uppercase" />
                <Select label="PROJECT SIGNAL" value={selectedProjectStatus} onChange={(e) => setSelectedProjectStatus(e.target.value)} options={projectStatusOptions} className="h-14 rounded-2xl bg-slate-950/5 dark:bg-slate-950/50 border-none font-black italic tracking-widest text-[10px] uppercase" />
                <Select label="DCR SIGNAL" value={selectedDCRStatus} onChange={(e) => setSelectedDCRStatus(e.target.value)} options={dcrStatusOptions} className="h-14 rounded-2xl bg-slate-950/5 dark:bg-slate-950/50 border-none font-black italic tracking-widest text-[10px] uppercase" />
              </div>
            </Card>

            <Card className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 shadow-xl rounded-[3rem]">
              <div className="flex items-center gap-3 mb-8">
                <Package size={20} className="text-amber-500" />
                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Component Cycles</h3>
              </div>
              <div className="space-y-6">
                <div>
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-3 italic">Reuse Intelligence</p>
                  <div className="flex items-center gap-4">
                    {Object.entries(componentReuseMetrics).map(([level, count], i) => (
                      <div key={i} className="flex-1 text-center font-black italic">
                        <p className="text-[7px] text-slate-400 uppercase tracking-tighter mb-1">{level}</p>
                        <p className="text-sm text-slate-700 dark:text-slate-200">{count}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="h-px bg-slate-100 dark:bg-slate-700/50" />
                <div>
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-3 italic">Valuation Drift</p>
                  <div className="flex items-center gap-4">
                    {Object.entries(costImpactMetrics).map(([level, count], i) => (
                      <div key={i} className="flex-1 text-center font-black italic text-rose-500">
                        <p className="text-[7px] text-slate-400 uppercase tracking-tighter mb-1">{level}</p>
                        <p className="text-sm">{count}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Detailed Lists */}
        <section className="space-y-12">
          <Card className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700 shadow-2xl rounded-[3rem] overflow-hidden">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-2xl">
                  <FileText size={20} />
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Synchronized Project Stream</h2>
              </div>
              <button
                onClick={() => handleExportCsv(filteredDesignProjects, 'Design_Projects_Report.csv')}
                disabled={filteredDesignProjects.length === 0}
                className="px-6 py-3 bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-[9px] tracking-widest italic rounded-xl shadow-lg flex items-center gap-2 hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
              >
                <Download size={14} /> Export CSV
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900 text-[9px] font-black uppercase text-slate-400 tracking-[0.2em] border-b border-slate-100 dark:border-slate-800">
                    <th className="py-6 px-8">Descriptor</th>
                    <th className="py-6 px-4">Status</th>
                    <th className="py-6 px-4">Architect</th>
                    <th className="py-6 px-4">Revisions</th>
                    <th className="py-6 px-8 text-right">Cost Pulse</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100/50 dark:divide-slate-700/50 text-xs font-bold italic">
                  {filteredDesignProjects.map((p, idx) => (
                    <tr key={idx} className="hover:bg-indigo-500/5 transition-colors group">
                      <td className="py-6 px-8 text-slate-900 dark:text-white group-hover:text-indigo-500 transition-colors uppercase italic">{p.name} <span className="text-[8px] text-slate-400 block tracking-widest not-italic">SIG: {p.id}</span></td>
                      <td className="py-6 px-4">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${p.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20'
                          }`}>{p.status}</span>
                      </td>
                      <td className="py-6 px-4 text-slate-500">{p.leadDesigner}</td>
                      <td className="py-6 px-4 font-mono text-indigo-500">{p.revisions}</td>
                      <td className="py-6 px-8 text-right text-rose-500 uppercase tracking-widest text-[9px]">{p.estimatedCostImpact}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700 shadow-2xl rounded-[3rem] overflow-hidden">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-purple-500/10 text-purple-500 rounded-2xl">
                  <RotateCcw size={20} />
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Change Requisition Signal</h2>
              </div>
              <button
                onClick={() => handleExportCsv(filteredDCRs, 'Design_Change_Requests_Report.csv')}
                disabled={filteredDCRs.length === 0}
                className="px-6 py-3 bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-[9px] tracking-widest italic rounded-xl shadow-lg flex items-center gap-2 hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
              >
                <Download size={14} /> Export CSV
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900 text-[9px] font-black uppercase text-slate-400 tracking-[0.2em] border-b border-slate-100 dark:border-slate-800">
                    <th className="py-6 px-8">Signal Title</th>
                    <th className="py-6 px-4">Subject PRJ</th>
                    <th className="py-6 px-4">Signal Pulse</th>
                    <th className="py-6 px-4">Weight</th>
                    <th className="py-6 px-8 text-right">Uplink Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100/50 dark:divide-slate-700/50 text-xs font-bold italic">
                  {filteredDCRs.map((dcr, idx) => (
                    <tr key={idx} className="hover:bg-purple-500/5 transition-colors group">
                      <td className="py-6 px-8 text-slate-900 dark:text-white group-hover:text-purple-500 transition-colors uppercase italic">{dcr.title} <span className="text-[8px] text-slate-400 block tracking-widest not-italic">SIG: {dcr.id}</span></td>
                      <td className="py-6 px-4 text-slate-500">{dcr.projectId}</td>
                      <td className="py-6 px-4">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${dcr.status === 'Implemented' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                          }`}>{dcr.status}</span>
                      </td>
                      <td className="py-6 px-4 uppercase text-[9px] tracking-widest text-indigo-500">{dcr.type}</td>
                      <td className="py-6 px-8 text-right font-mono text-slate-400">{dcr.requestDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
};

export default ProductDesignReportsPage;