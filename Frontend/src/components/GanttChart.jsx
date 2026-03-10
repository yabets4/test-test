import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion'; // animations

// Lucide React Icons
import {
  CheckCircle,
  XCircle,
  Clock,
  Link as LinkIcon,
  AlertCircle,
  ClipboardList,
  Info,
  Calendar,
  User,
  Star
} from 'lucide-react';

/**
 * Helper: format date label
 */
function formatDate(date) {
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/**
 * Helper: compute critical path (expects tasks shaped like { id, start (day offset), duration, dependsOn: [] })
 * simplified CPM implementation returning set of critical task ids
 */
function computeCriticalPath(tasks) {
  const taskMap = new Map(tasks.map(t => [t.id, t]));
  const adj = new Map();
  const revAdj = new Map();

  tasks.forEach(task => {
    adj.set(task.id, []);
    revAdj.set(task.id, []);
  });

  tasks.forEach(task => {
    (task.dependsOn || []).forEach(depId => {
      adj.get(depId)?.push(task.id);
      revAdj.get(task.id)?.push(depId);
    });
  });

  const earliestStart = new Map();
  const inDegree = new Map();
  const queue = [];

  tasks.forEach(task => {
    inDegree.set(task.id, (task.dependsOn || []).length);
    earliestStart.set(task.id, 0);
    if (inDegree.get(task.id) === 0) queue.push(task.id);
  });

  while (queue.length > 0) {
    const id = queue.shift();
    const task = taskMap.get(id);
    const finish = earliestStart.get(id) + task.duration;
    (adj.get(id) || []).forEach(nextId => {
      earliestStart.set(nextId, Math.max(earliestStart.get(nextId), finish));
      inDegree.set(nextId, inDegree.get(nextId) - 1);
      if (inDegree.get(nextId) === 0) queue.push(nextId);
    });
  }

  // project finish time
  let projectFinish = 0;
  tasks.forEach(t => {
    projectFinish = Math.max(projectFinish, earliestStart.get(t.id) + t.duration);
  });

  const latestFinish = new Map();
  const outDegree = new Map();
  const revQ = [];

  tasks.forEach(t => {
    latestFinish.set(t.id, projectFinish);
    outDegree.set(t.id, (adj.get(t.id) || []).length);
    if (outDegree.get(t.id) === 0) revQ.push(t.id);
  });

  while (revQ.length > 0) {
    const id = revQ.shift();
    const start = latestFinish.get(id) - taskMap.get(id).duration;
    (revAdj.get(id) || []).forEach(prevId => {
      latestFinish.set(prevId, Math.min(latestFinish.get(prevId), start));
      outDegree.set(prevId, outDegree.get(prevId) - 1);
      if (outDegree.get(prevId) === 0) revQ.push(prevId);
    });
  }

  const critical = new Set();
  tasks.forEach(t => {
    const tf = latestFinish.get(t.id) - (earliestStart.get(t.id) + t.duration);
    if (tf <= 0.001) critical.add(t.id);
  });

  return critical;
}

/**
 * Stateless, reusable GanttChart component.
 * Props:
 * - tasks: [{ id, name, startDate: 'YYYY-MM-DD', endDate: 'YYYY-MM-DD', progress: number, status: string, assignedTo, milestone: boolean, dependsOn: [] }]
 * - dependencies: optional, not required (component derives from tasks.dependsOn)
 * - projectStartDate: optional 'YYYY-MM-DD' (if absent, derived from tasks)
 * - projectEndDate: optional 'YYYY-MM-DD' (if absent, derived from tasks)
 */
const GanttChart = ({
  tasks = [],
  dependencies = [],
  projectStartDate,
  projectEndDate,
  // visual config (optional)
  cellWidth = 60,
  rowHeight = 45
}) => {
  // derive timeline bounds
  const parseDate = (s) => (s ? new Date(s) : null);

  const inferredStart = useMemo(() => {
    if (projectStartDate) return new Date(projectStartDate);
    let min = null;
    tasks.forEach(t => {
      const d = parseDate(t.startDate);
      if (d && (!min || d < min)) min = d;
    });
    if (min) return min;
    const d = new Date();
    d.setDate(d.getDate() - 15);
    return d;
  }, [projectStartDate, tasks]);

  const inferredEnd = useMemo(() => {
    if (projectEndDate) return new Date(projectEndDate);
    let max = null;
    tasks.forEach(t => {
      const d = parseDate(t.endDate);
      if (d && (!max || d > max)) max = d;
    });
    if (max) return max;
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return d;
  }, [projectEndDate, tasks]);

  const chartTimelineStart = useMemo(() => {
    const d = new Date(inferredStart);
    d.setHours(0, 0, 0, 0);
    return d;
  }, [inferredStart]);

  const chartTimelineEnd = useMemo(() => {
    const d = new Date(inferredEnd);
    d.setHours(0, 0, 0, 0);
    return d;
  }, [inferredEnd]);

  const totalChartDays = useMemo(() => {
    return Math.ceil((chartTimelineEnd.getTime() - chartTimelineStart.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  }, [chartTimelineStart, chartTimelineEnd]);

  const TIMELINE_WIDTH_PX = totalChartDays * cellWidth;

  // prepare positioned tasks
  const positionedTasks = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return tasks.map(task => {
      const s = parseDate(task.startDate) || new Date(chartTimelineStart);
      const e = parseDate(task.endDate) || new Date(s);
      const offsetDays = (s.getTime() - chartTimelineStart.getTime()) / (1000 * 60 * 60 * 24);
      const durationDays = Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;

      const leftPx = offsetDays * cellWidth;
      const widthPx = Math.max(durationDays * cellWidth, 8); // minimum width

      const isOverdue = task.status !== 'completed' && e < today;

      // status styling
      let statusClasses = 'bg-gradient-to-r from-gray-500 to-gray-600';
      let statusIcon = <Info size={14} className="text-white" />;
      let statusText = task.status || 'unknown';

      switch ((task.status || '').toLowerCase()) {
        case 'completed':
          statusClasses = 'bg-gradient-to-r from-green-500 to-green-600';
          statusIcon = <CheckCircle size={14} className="text-white" />;
          break;
        case 'active':
          statusClasses = 'bg-gradient-to-r from-blue-500 to-blue-600';
          statusIcon = <Clock size={14} className="text-white" />;
          break;
        case 'pending':
          statusClasses = 'bg-gradient-to-r from-gray-400 to-gray-500';
          statusIcon = <Clock size={14} className="text-white" />;
          break;
        case 'on_hold':
          statusClasses = 'bg-gradient-to-r from-yellow-500 to-yellow-600';
          statusIcon = <AlertCircle size={14} className="text-white" />;
          break;
        case 'canceled':
          statusClasses = 'bg-gradient-to-r from-red-500 to-red-600';
          statusIcon = <XCircle size={14} className="text-white" />;
          break;
        case 'overdue':
          statusClasses = 'bg-gradient-to-r from-red-600 to-red-700 animate-pulse';
          statusIcon = <AlertCircle size={14} className="text-white" />;
          statusText = 'Overdue!';
          break;
        case 'blocked':
          statusClasses = 'bg-gradient-to-r from-orange-600 to-orange-700';
          statusIcon = <XCircle size={14} className="text-white" />;
          statusText = 'Blocked!';
          break;
        default:
          break;
      }

      if (isOverdue && (task.status || '').toLowerCase() !== 'completed') {
        statusClasses = 'bg-gradient-to-r from-red-600 to-red-700 animate-pulse';
        statusIcon = <AlertCircle size={14} className="text-white" />;
        statusText = 'Overdue!';
      }

      return {
        ...task,
        leftPx,
        widthPx,
        statusClasses,
        statusIcon,
        statusText,
        startDay: Math.floor(offsetDays),
        endDay: Math.floor(offsetDays + durationDays - 1)
      };
    }).sort((a, b) => a.startDay - b.startDay);
  }, [tasks, chartTimelineStart, cellWidth]);

  // compute critical path from positionedTasks
  const criticalTasks = useMemo(() => {
    const cInput = positionedTasks.map(t => ({
      id: t.id,
      name: t.name,
      start: t.startDay,
      duration: Math.max(t.endDay - t.startDay + 1, 1),
      dependsOn: t.dependsOn || []
    }));
    return computeCriticalPath(cInput);
  }, [positionedTasks]);

  // day headers
  const dayHeaders = useMemo(() => {
    const headers = [];
    for (let i = 0; i < totalChartDays; i++) {
      const date = new Date(chartTimelineStart);
      date.setDate(chartTimelineStart.getDate() + i);
      headers.push({
        date,
        label: formatDate(date),
        isWeekend: date.getDay() === 0 || date.getDay() === 6,
        isToday: date.toDateString() === new Date().toDateString()
      });
    }
    return headers;
  }, [chartTimelineStart, totalChartDays]);

  // dependency lines derived from tasks' dependsOn
  const dependencyLines = useMemo(() => {
    const lines = [];
    const taskMap = new Map(positionedTasks.map(t => [t.id, t]));
    const taskCenterY = rowHeight / 2;

    positionedTasks.forEach((toTask, toIndex) => {
      (toTask.dependsOn || []).forEach(depId => {
        const fromTask = taskMap.get(depId);
        if (!fromTask) return;
        const fromIndex = positionedTasks.findIndex(t => t.id === fromTask.id);
        const x1 = fromTask.leftPx + fromTask.widthPx;
        const y1 = fromIndex * rowHeight + taskCenterY;
        const x2 = toTask.leftPx;
        const y2 = toIndex * rowHeight + taskCenterY;

        if (fromIndex !== toIndex) {
          lines.push({ x1, y1, x2: x1 + cellWidth / 2, y2: y1 });
          lines.push({ x1: x1 + cellWidth / 2, y1: y1, x2: x1 + cellWidth / 2, y2: y2 });
          lines.push({ x1: x1 + cellWidth / 2, y1: y2, x2: x2, y2: y2 });
        } else {
          lines.push({ x1, y1, x2, y2 });
        }
      });
    });

    return lines;
  }, [positionedTasks, cellWidth, rowHeight]);

  // tooltip hover state
  const [hoveredTask, setHoveredTask] = useState(null);

  return (
    <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 font-inter text-gray-900 dark:text-gray-100">
      <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
        <ClipboardList size={24} className="text-blue-600 dark:text-blue-400" /> Project Timeline
      </h2>

      {positionedTasks.length === 0 ? (
        <div className="text-center py-10 text-gray-500 dark:text-gray-400 text-lg">
          No tasks to display.
        </div>
      ) : (
        <div className="relative overflow-x-auto pb-4 custom-scrollbar">
          <div className="min-w-[1200px] relative" style={{ width: `${TIMELINE_WIDTH_PX + 200}px` }}>
            {/* Left task names column */}
            <div className="absolute left-0 top-0 w-[200px] h-full pr-2 pt-[40px] z-30 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700">
              {positionedTasks.map((task) => (
                <div
                  key={task.id}
                  className={`h-[${rowHeight}px] flex items-center justify-end text-sm font-medium pr-2 border-b border-gray-100 dark:border-gray-800 cursor-default
                    ${criticalTasks.has(task.id) ? 'text-red-600 dark:text-red-400 font-bold' : 'text-gray-700 dark:text-gray-300'}`}
                  title={task.name}
                >
                  {task.name}
                </div>
              ))}
            </div>

            {/* Day headers */}
            <div className="ml-[200px] flex bg-gray-100 dark:bg-gray-800 rounded-t-lg overflow-hidden border-b border-gray-200 dark:border-gray-700" style={{ width: `${TIMELINE_WIDTH_PX}px` }}>
              {dayHeaders.map((day, idx) => (
                <div
                  key={idx}
                  className={`flex-shrink-0 text-center text-xs font-semibold py-2 border-r border-gray-200 dark:border-gray-700 last:border-r-0
                    ${day.isWeekend ? 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400' : 'text-gray-700 dark:text-gray-300'}
                    ${day.isToday ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 ring-2 ring-blue-400 dark:ring-blue-600' : ''}`}
                  style={{ width: `${cellWidth}px` }}
                >
                  {day.label}
                </div>
              ))}
            </div>

            {/* Chart area */}
            <div className="ml-[200px] relative bg-gray-50 dark:bg-gray-800 rounded-b-lg p-2 border-t-0 border border-gray-200 dark:border-gray-700" style={{ height: positionedTasks.length * rowHeight + 'px', width: `${TIMELINE_WIDTH_PX}px` }}>
              {/* Vertical grid lines */}
              {Array.from({ length: totalChartDays }).map((_, i) => (
                <div
                  key={`grid-v-${i}`}
                  className={`absolute top-0 bottom-0 w-px ${dayHeaders[i]?.isWeekend ? 'bg-gray-300 dark:bg-gray-700' : 'bg-gray-200 dark:bg-gray-700'} opacity-50`}
                  style={{ left: `${i * cellWidth}px` }}
                />
              ))}

              {/* Today's line */}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10 shadow-lg animate-pulse"
                style={{ left: `${((new Date().getTime() - chartTimelineStart.getTime()) / (1000 * 60 * 60 * 24)) * cellWidth}px` }}
              />

              {/* Task rows & bars */}
              {positionedTasks.map((task, index) => (
                <div key={task.id} className="relative flex items-center group" style={{ height: `${rowHeight}px` }}>
                  <motion.div
                    onMouseEnter={(e) => setHoveredTask({ task, x: e.clientX, y: e.clientY })}
                    onMouseMove={(e) => setHoveredTask(prev => prev ? { ...prev, x: e.clientX, y: e.clientY } : null)}
                    onMouseLeave={() => setHoveredTask(null)}
                    className={`absolute h-9 rounded-lg shadow-md flex items-center overflow-hidden transition-all duration-300 ${task.statusClasses} ${criticalTasks.has(task.id) ? 'ring-2 ring-red-500' : ''}`}
                    style={{ left: `${task.leftPx}px`, width: `${task.widthPx}px` }}
                    title={`${task.name} — ${task.statusText}`}
                  >
                    <div className="absolute top-0 left-0 h-full bg-black bg-opacity-20 rounded-lg" style={{ width: `${task.progress}%` }} />
                    <span className="relative z-10 text-white text-xs font-semibold px-3 flex items-center gap-1 truncate w-full">
                      {task.milestone && <Star size={12} fill="currentColor" className="text-yellow-300" />}
                      {task.statusIcon} {task.name} ({task.progress ?? 0}%)
                    </span>
                  </motion.div>
                </div>
              ))}

              {/* Dependency SVG overlay */}
              <svg className="absolute top-0 left-0 w-full h-full pointer-events-none z-20" style={{ height: `${positionedTasks.length * rowHeight}px`, width: `${TIMELINE_WIDTH_PX}px` }}>
                <defs>
                  <marker id="gantt-arrowhead" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">
                    <polygon points="0 0, 10 3.5, 0 7" fill="#9CA3AF" />
                  </marker>
                </defs>
                {dependencyLines.map((line, i) => (
                  <line
                    key={i}
                    x1={`${line.x1}px`} y1={`${line.y1}px`}
                    x2={`${line.x2}px`} y2={`${line.y2}px`}
                    stroke="#9CA3AF"
                    strokeWidth="2"
                    markerEnd="url(#gantt-arrowhead)"
                  />
                ))}
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* Tooltip */}
      {hoveredTask && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.1 }}
          className="fixed z-50 bg-white dark:bg-gray-700 p-4 rounded-lg shadow-xl text-sm text-gray-900 dark:text-gray-100 pointer-events-none border border-gray-200 dark:border-gray-600"
          style={{
            top: hoveredTask.y + 15,
            left: hoveredTask.x + 15,
            maxWidth: 320
          }}
        >
          <p className="font-bold text-base mb-1">{hoveredTask.task.name}</p>
          <p className="text-gray-700 dark:text-gray-300 flex items-center gap-1"><Calendar size={14} /> Start: {hoveredTask.task.startDate}</p>
          <p className="text-gray-700 dark:text-gray-300 flex items-center gap-1"><Calendar size={14} /> End: {hoveredTask.task.endDate}</p>
          <p className="text-gray-700 dark:text-gray-300 flex items-center gap-1"><Info size={14} /> Progress: {hoveredTask.task.progress ?? 0}%</p>
          <p className="text-gray-700 dark:text-gray-300 flex items-center gap-1">{hoveredTask.task.statusIcon} Status: {hoveredTask.task.statusText}</p>
          {hoveredTask.task.assignedTo && <p className="text-gray-700 dark:text-gray-300 flex items-center gap-1"><User size={14} /> Assigned: {hoveredTask.task.assignedTo}</p>}
          {hoveredTask.task.milestone && <p className="text-yellow-500 flex items-center gap-1"><Star size={14} fill="currentColor" /> Milestone</p>}
          {(hoveredTask.task.dependsOn || []).length > 0 && (
            <p className="text-gray-700 dark:text-gray-300 flex items-center gap-1 mt-2">
              <LinkIcon size={14} /> Depends on: {(hoveredTask.task.dependsOn || []).map(id => tasks.find(t => t.id === id)?.name || id).join(', ')}
            </p>
          )}
          {criticalTasks.has(hoveredTask.task.id) && (
            <p className="text-red-500 font-semibold flex items-center gap-1 mt-2"><AlertCircle size={14} /> On Critical Path</p>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default GanttChart;