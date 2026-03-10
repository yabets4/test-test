import React, { useEffect, useState, useMemo } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutGrid, ClipboardList, ArrowRight, User, Calendar, Tag, AlertCircle, Plus, Edit, Trash2, Info as InfoIcon, CheckCircle, XCircle, Clock, Briefcase } from 'lucide-react'; // Changed Kanban to LayoutGrid
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { useProjects, useUpdateProject } from './hooks/useProject';

// Aligning with ProjectListPage status strings + 'Planned' default from DB
const COLUMN_ORDER = ['Planned', 'Active', 'On Hold', 'Completed', 'Canceled'];

const COLUMN_LABELS = {
    'Planned': 'Planned',
    'Active': 'Active',
    'On Hold': 'On Hold',
    'Completed': 'Completed',
    'Canceled': 'Canceled'
};

const ProjectKanbanBoardPage = () => {
    const navigate = useNavigate();
    const [columns, setColumns] = useState({});

    // Fetch all projects
    const { data: projectsData, isLoading, isError, error } = useProjects();
    const updateProjectMutation = useUpdateProject();

    const normalizedProjects = useMemo(() => {
        if (!projectsData) return [];
        // Robust data extraction matching ProjectListPage
        const raw = Array.isArray(projectsData) ? projectsData : (projectsData.data || projectsData);
        if (!Array.isArray(raw)) return [];

        return raw.map(p => ({
            id: p.project_id || p.projectId || p.id,
            name: p.name || 'Untitled Project',
            manager: p.manager_name || (p.manager && p.manager.name) || 'Unassigned',
            // Default to 'Planned' if empty.
            // We do NOT call toLowerCase() here so we can match the exact "Active", "Completed" strings from ProjectListPage.
            status: p.status || 'Planned',
            priority: p.priority_level || 'Medium',
            startDate: p.start_date ? p.start_date.slice(0, 10) : '',
            endDate: p.due_date ? p.due_date.slice(0, 10) : '',
            progress: Number(p.progress) || 0,
            department: p.department || '',
            description: p.description || ''
        }));
    }, [projectsData]);

    // Initialize columns
    useEffect(() => {
        const grouped = COLUMN_ORDER.reduce((acc, colStatus) => {
            acc[colStatus] = normalizedProjects.filter(p => {
                // Case-insensitive comparison is safer
                const pStatus = (p.status || '').toLowerCase();
                const cStatus = colStatus.toLowerCase();

                if (pStatus === cStatus) return true;

                // Handle known variations
                if (cStatus === 'active' && pStatus === 'in progress') return true;
                // 'Canceled' (one L) vs 'Cancelled' (two Ls)
                if ((cStatus === 'canceled' || cStatus === 'cancelled') && (pStatus === 'canceled' || pStatus === 'cancelled')) return true;

                return false;
            });
            return acc;
        }, {});

        setColumns(grouped);
    }, [normalizedProjects]);

    const onDragEnd = (result) => {
        const { source, destination } = result;
        if (!destination) return;

        if (source.droppableId === destination.droppableId && source.index === destination.index) {
            return;
        }

        const sourceCol = Array.from(columns[source.droppableId]);
        const destCol = Array.from(columns[destination.droppableId]);
        const [movedProject] = sourceCol.splice(source.index, 1);

        // Optimistic update
        const newStatus = destination.droppableId;
        movedProject.status = newStatus;

        destCol.splice(destination.index, 0, movedProject);

        setColumns({
            ...columns,
            [source.droppableId]: sourceCol,
            [destination.droppableId]: destCol
        });

        // API Call
        updateProjectMutation.mutate({
            projectId: movedProject.id,
            data: { status: newStatus }
        });
    };

    const priorityColor = (priority) => {
        const p = (priority || '').toLowerCase();
        if (p === 'high' || p === 'urgent') return 'text-red-600 bg-red-100 dark:text-red-300 dark:bg-red-900';
        if (p === 'medium') return 'text-blue-600 bg-blue-100 dark:text-blue-300 dark:bg-blue-900';
        return 'text-gray-600 bg-gray-100 dark:text-gray-300 dark:bg-gray-700';
    };

    const handleProjectClick = (projectId) => {
        navigate(`/projects/${projectId}/details`);
    };

    if (isLoading) return (
        <div className="min-h-screen flex flex-col justify-center items-center bg-gray-50 dark:bg-gray-900">
            <LoadingSpinner />
            <p className="mt-4 text-gray-500">Loading projects...</p>
        </div>
    );

    if (isError) return (
        <div className="p-8 flex justify-center">
            <div className="bg-red-50 text-red-600 p-4 rounded-lg flex items-center gap-2">
                <AlertCircle />
                <span>Error loading projects: {error?.message}</span>
            </div>
        </div>
    );

    return (
        <div className="p-6 min-h-screen bg-gray-50 dark:bg-gray-900 font-inter text-gray-900 dark:text-white overflow-x-auto">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <LayoutGrid className="text-indigo-600" /> Project Board
                    </h1>
                    <p className="text-gray-500 mt-1">Manage all projects at a glance</p>
                </div>
                <Link to="/projects/new">
                    <Button variant="primary" className="flex items-center gap-2">
                        <Plus size={20} /> New Project
                    </Button>
                </Link>
            </div>

            <DragDropContext onDragEnd={onDragEnd}>
                <div className="flex gap-6 min-w-max pb-8">
                    {COLUMN_ORDER.map(status => (
                        <div key={status} className="w-80 flex-shrink-0 flex flex-col bg-gray-100/50 dark:bg-gray-800/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                            <h2 className="font-bold text-gray-700 dark:text-gray-200 mb-4 flex items-center justify-between">
                                <span className="uppercase text-sm tracking-wider">{COLUMN_LABELS[status]}</span>
                                <span className="bg-gray-200 dark:bg-gray-700 text-xs px-2 py-1 rounded-full">
                                    {columns[status]?.length || 0}
                                </span>
                            </h2>

                            <Droppable droppableId={status}>
                                {(provided, snapshot) => (
                                    <div
                                        ref={provided.innerRef}
                                        {...provided.droppableProps}
                                        className={`flex-grow min-h-[200px] transition-colors rounded-lg ${snapshot.isDraggingOver ? 'bg-indigo-50 dark:bg-indigo-900/20' : ''}`}
                                    >
                                        {(columns[status] || []).map((project, index) => (
                                            <Draggable key={project.id} draggableId={project.id} index={index}>
                                                {(provided, snapshot) => (
                                                    <div
                                                        ref={provided.innerRef}
                                                        {...provided.draggableProps}
                                                        {...provided.dragHandleProps}
                                                        onClick={() => handleProjectClick(project.id)}
                                                        className={`bg-white dark:bg-gray-800 p-4 mb-3 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow cursor-pointer group ${snapshot.isDragging ? 'shadow-xl ring-2 ring-indigo-500 rotate-2' : ''}`}
                                                    >
                                                        <div className="flex justify-between items-start mb-2">
                                                            <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 group-hover:text-indigo-600 transition-colors">
                                                                {project.name}
                                                            </h3>
                                                        </div>

                                                        <div className="text-xs text-gray-500 dark:text-gray-400 mb-3 space-y-1">
                                                            <div className="flex items-center gap-1.5">
                                                                <Briefcase size={12} />
                                                                <span>{project.id}</span>
                                                            </div>
                                                            <div className="flex items-center gap-1.5">
                                                                <User size={12} />
                                                                <span>{project.manager}</span>
                                                            </div>
                                                            {project.endDate && (
                                                                <div className={`flex items-center gap-1.5 ${new Date(project.endDate) < new Date() ? 'text-red-500' : ''}`}>
                                                                    <Calendar size={12} />
                                                                    <span>Due: {project.endDate}</span>
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="flex items-center justify-between">
                                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${priorityColor(project.priority)}`}>
                                                                {project.priority}
                                                            </span>
                                                            {project.progress > 0 && (
                                                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                                                    <div className="w-12 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                                                        <div className="h-full bg-green-500" style={{ width: `${project.progress}%` }} />
                                                                    </div>
                                                                    <span>{project.progress}%</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </Draggable>
                                        ))}
                                        {provided.placeholder}
                                    </div>
                                )}
                            </Droppable>
                        </div>
                    ))}
                </div>
            </DragDropContext>
        </div>
    );
};

export default ProjectKanbanBoardPage;
