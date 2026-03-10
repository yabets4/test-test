import { useState, useEffect, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/input';
import useDecodedToken from '../../utils/useDecodeToken';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { useOrderDetails } from './hooks/useProject';
import { useProject as useSingleProject, useCreateProject, useUpdateProject } from './hooks/useProject'; // Added imports for single-project and create/update mutations
import { useProjectInfoNormalized } from './hooks/useProject'; // Use unified info hook

// Import refactored components
import ProjectOverviewSection from './components/ProjectOverviewSection';
import TimelinePrioritySection from './components/TimelinePrioritySection';
import LocationDeliverySection from './components/LocationDeliverySection';
import DesignBOMSection from './components/DesignBOMSection';
import EmployeeAssignmentSection from './components/EmployeeAssignmentSection';
import ToolMachinePlanningSection from './components/ToolMachinePlanningSection';
import MaterialsEstimationSection from './components/MaterialsEstimationSection';
import CostingFinancialsSection from './components/CostingFinancialsSection';
import QualityControlRiskSection from './components/QualityControlRiskSection';
import DocumentsCommunicationSection from './components/DocumentsCommunicationSection';
import ApprovalWorkflowSection from './components/ApprovalWorkflowSection';

// Lucide React Icons
import {
    ClipboardList, ArrowLeft, Save, AlertCircle, XCircle,
    Calendar, MapPin, Settings as SettingsIcon, Users, Wrench, Recycle, Banknote, ShieldCheck, FileText, CheckCircle, ChevronRight,
    Layout, Star, Clock, Map, Hammer, Layers, DollarSign, AlertTriangle, FileUp, CheckSquare
} from 'lucide-react';

const ProjectFormPage = () => {
    const { projectId } = useParams(); // Get project ID from URL for edit mode
    const navigate = useNavigate(); // For redirection after save

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({
        // SECTION 1: Project Overview
        name: '',
        type: '', // Project Type
        linkedSalesOrderId: '',
        customer: '',
        managerId: '', // Project Manager (Employee)
        description: '',

        // SECTION 2: Timeline & Priority
        startDate: '', // Estimated Start Date
        endDate: '', // Estimated End Date / Deadline
        priorityLevel: 'Medium', // Default priority
        status: 'Active', // Default status: "Confirmed" or "Active"

        // SECTION 3: Location & Delivery
        productionLocation: '', // Workshop or manufacturing site
        siteAddress: '',
        siteLatitude: '',
        siteLongitude: '',
        linkedShowroomOrProjectSite: '',

        // CRM Integration
        leadId: '',
        customerId: '',

        // SECTION 4: Design & BOM
        linkedDesignFileTemplateId: '',
        linkedProducts: '', // Comma-separated product IDs/names
        billOfMaterialsVersion: '',
        customRequirementsUploads: '', // Text area for notes/sketches

        // SECTION 5: Employee Assignment
        projectTeamMembers: [], // Array of { employeeId, roleOrSkillTags }
        roleOrSkillTags: '', // Comma-separated tags (for backward compatibility or overall project tags)

        // SECTION 6: Tool & Machine Planning
        requiredToolTypes: [], // Changed to array for multi-select
        toolQuantityReservationWindow: '', // E.g., "3 drills for 5 days"
        toolAssignments: [], // New field: array of { toolTypeId, assignments: [{ id, assignedEmployeeId, startDate, endDate, startTime, endTime }] }

        // SECTION 7: Materials Estimation
        triggerMaterialRequest: 'Yes', // Option to create pre-filled request to store

        // SECTION 8: Costing & Financials
        estimatedLaborCost: '',
        estimatedOverhead: '',
        estimatedProfitMargin: '', // Percentage or ETB
        estimatedMaterialCost: '',
        paymentReceivedDepositStatus: 'Not Received',

        // SECTION 9: Quality Control & Risk
        qcCheckpoints: '', // Text area for checkpoints
        qcResponsibleEmployeeId: '',
        knownRisksWarnings: '', // Text area for risks

        // SECTION 10: Documents & Communication
        uploadedFiles: [], // Changed to array of file objects/names
        notesInstructions: '', // Internal notes
        customerComments: '', // From customer portal

        // SECTION 11: Approval Workflow
        designApprovalNeeded: 'No',
        approvalChain: '', // Comma-separated approvers names/IDs

        // Existing fields that might be updated based on new structure
        budget: '',
        progress: 0,
        department: '', // Moved to Project Overview implicitly via manager's department
        items: [], // Automated Tasks from BOM
        laborRuleId: '',
        overheadRuleId: '',
    });
    const [isEditing, setIsEditing] = useState(false);
    const [selectedTeamMemberToAdd, setSelectedTeamMemberToAdd] = useState('');
    const [memberRoleTags, setMemberRoleTags] = useState('');
    const [selectedToolTypeToAdd, setSelectedToolTypeToAdd] = useState('');
    const [selectedSalesOrderId, setSelectedSalesOrderId] = useState('');
    const [selectedSalesOrderItem, setSelectedSalesOrderItem] = useState('');

    const { decodedToken } = useDecodedToken();

    // Compute approval statuses based on form data
    const approvals = useMemo(() => ({
        bomApproved: !!(formData.billOfMaterialsVersion && formData.linkedProducts),
        designApproved: !!(formData.linkedDesignFileTemplateId && formData.customRequirementsUploads),
        budgetApproved: !!(formData.estimatedLaborCost && formData.estimatedOverhead && formData.estimatedProfitMargin && formData.budget),
        employeeAssignmentApproved: formData.projectTeamMembers.length > 0,
        toolAssignmentApproved: formData.requiredToolTypes.length > 0 && formData.toolAssignments.some(ta => ta.assignments.length > 0),
    }), [formData]);

    const completionPercentage = useMemo(() => {
        const values = Object.values(approvals);
        const approvedCount = values.filter(Boolean).length;
        return Math.round((approvedCount / values.length) * 100);
    }, [approvals]);

    const [activeSection, setActiveSection] = useState('overview');

    const sections = [
        { id: 'overview', label: 'Project Overview', icon: <Layout size={20} /> },
        { id: 'timeline', label: 'Timeline & Priority', icon: <Clock size={20} /> },
        { id: 'location', label: 'Location & Delivery', icon: <Map size={20} /> },
        { id: 'design', label: 'Design & BOM', icon: <Layers size={20} /> },
        { id: 'team', label: 'Team Assignment', icon: <Users size={20} /> },
        { id: 'tools', label: 'Tool Planning', icon: <Hammer size={20} /> },
        { id: 'materials', label: 'Materials', icon: <Wrench size={20} /> },
        { id: 'finance', label: 'Financials', icon: <DollarSign size={20} /> },
        { id: 'qc', label: 'QC & Risk', icon: <ShieldCheck size={20} /> },
        { id: 'docs', label: 'Documents', icon: <FileUp size={20} /> },
        { id: 'approval', label: 'Approval', icon: <CheckSquare size={20} /> },
    ];

    useEffect(() => {
        const observerOptions = {
            root: null,
            rootMargin: '-20% 0px -70% 0px',
            threshold: 0
        };

        const callback = (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setActiveSection(entry.target.id);
                }
            });
        };

        const observer = new IntersectionObserver(callback, observerOptions);

        sections.forEach(s => {
            const el = document.getElementById(s.id);
            if (el) observer.observe(el);
        });

        return () => observer.disconnect();
    }, [loading]);

    const scrollToSection = (id) => {
        const element = document.getElementById(id);
        if (element) {
            const offset = 100;
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;

            window.scrollTo({
                top: offsetPosition,
                behavior: "smooth"
            });
            setActiveSection(id);
        }
    };


    const projectStatuses = [
        { value: 'Confirmed', label: 'Confirmed' },
        { value: 'Active', label: 'Active' },
        { value: 'On Hold', label: 'On Hold' },
        { value: 'Completed', label: 'Completed' },
        { value: 'Canceled', label: 'Canceled' },
    ];

    const projectTypes = [
        { value: 'Customer Order', label: 'Customer Order' },
        { value: 'Internal', label: 'Internal' },
        { value: 'R&D', label: 'R&D' },
    ];

    const priorityLevels = [
        { value: 'High', label: 'High' },
        { value: 'Medium', label: 'Medium' },
        { value: 'Low', label: 'Low' },
    ];

    const paymentStatuses = [
        { value: 'Not Received', label: 'Not Received' },
        { value: 'Partial', label: 'Partial' },
        { value: 'Full', label: 'Full' },
    ];

    // Employee options will be provided by the `useProject` hook; no hardcoded fallback.

    // Employees will be provided by the combined useProject hook below
    // (normalize to the same shape as previous hook)
    // const empRows / mockEmployees are defined after the useProject hook usage

    // --- Combined project data (employees, locations, orders, departments, costing, products, boms, designs) via useProject ---
    const companyId = decodedToken?.company_id;
    const {
        employees,
        locations,
        orders,
        departments,
        costingRules,
        products,
        boms,
        designs,
        tools,
        isLoading: isInfoLoading
    } = useProjectInfoNormalized();

    const toolOptions = useMemo(() =>
        (Array.isArray(tools) ? tools : []).map(t => ({
            value: t.id,
            label: `${t.name} (${t.name})` // Changed from asset_id || type to name for consistency
        })), [tools]);

    const createMutation = useCreateProject();
    const updateMutation = useUpdateProject();

    // Query for single project when editing
    const projectQuery = useSingleProject(projectId);

    // Get BOM details for automated task generation from locally fetched boms
    const selectedBomData = useMemo(() => {
        if (!formData.billOfMaterialsVersion) return null;
        return boms.find(b => b.bom_id === formData.billOfMaterialsVersion || b.id === formData.billOfMaterialsVersion);
    }, [boms, formData.billOfMaterialsVersion]);

    const bomData = selectedBomData; // Alias for compatibility with existing logic

    // Query for full order details when an order is selected
    const { data: orderDetailsData, isLoading: isOrderDetailsLoading } = useOrderDetails(selectedSalesOrderId);
    const orderDetails = useMemo(() => orderDetailsData?.data || orderDetailsData, [orderDetailsData]);

    // Normalize employees for selects
    const empRows = Array.isArray(employees) ? employees : [];

    // Filter managers by selected department if applicable
    const filteredEmployees = useMemo(() => {
        if (!formData.department) return empRows;
        const selectedDept = String(formData.department).trim();
        const selectedDeptLower = selectedDept.toLowerCase();

        return empRows.filter(e => {
            const deptId = String(e.department_id || '').trim();
            const deptName = String(e.department_name || e.department || '').trim().toLowerCase();
            return (deptId !== '' && deptId === selectedDept) || (deptName !== '' && deptName === selectedDeptLower);
        });
    }, [empRows, formData.department]);

    const mockEmployees = useMemo(() => {
        const seen = new Set();
        return filteredEmployees
            .filter(e => {
                const id = e.employee_id || e.id || e.employeeId;
                if (seen.has(id)) return false;
                seen.add(id);
                return true;
            })
            .map(e => ({
                value: e.employee_id || e.id || e.employeeId,
                label: e.name || e.full_name || e.username || e.employee_id || e.id
            }));
    }, [filteredEmployees]);

    // Normalize locations for selects
    const companyLocations = useMemo(() => {
        const locs = Array.isArray(locations) ? locations : [];
        return locs.map(loc => ({ value: loc.id || loc.location_id || loc.id, label: loc.name || loc.location_name || loc.name }));
    }, [locations]);

    // Normalize departments for selects
    const mockDepartments = useMemo(() =>
        (Array.isArray(departments) ? departments : []).map(d => ({ value: d.department_id || d.id, label: d.name })),
        [departments]);

    // Identify the currently selected order item's product details
    const selectedItemDetails = useMemo(() => {
        if (!selectedSalesOrderId || !selectedSalesOrderItem || !orderDetails) return null;
        const item = (orderDetails.items || []).find(it => String(it.id) === String(selectedSalesOrderItem));
        if (!item) return null;
        // Find matching product from products list (robust matching)
        return products.find(p => {
            const prodName = (p.product_name || p.name || '').toLowerCase().trim();
            const itemName = (item.product_name || item.item || '').toLowerCase().trim();
            const prodId = String(p.product_id || p.id).trim();
            const itemProdId = String(item.product_id || '').trim();

            return (prodName === itemName && itemName !== '') || (prodId === itemProdId && itemProdId !== '');
        });
    }, [selectedSalesOrderId, selectedSalesOrderItem, orderDetails, products]);

    // Normalize designs for selects - Filter by selected product if applicable
    const mockDesignFiles = useMemo(() => {
        let list = Array.isArray(designs) ? designs : [];
        if (selectedItemDetails) {
            const prodId = String(selectedItemDetails.product_id || selectedItemDetails.id || '').trim().toLowerCase();
            const prodName = (selectedItemDetails.product_name || selectedItemDetails.name || '').trim().toLowerCase();

            list = list.filter(d => {
                const d_prodId = String(d.product_id || d.productId || '').trim().toLowerCase();
                const d_name = (d.design_name || d.name || '').toLowerCase();
                const d_joinedProdName = (d.productName || d.product_name || '').toLowerCase().trim();

                const matchId = (prodId !== '' && (d_prodId === prodId));
                const matchName = (prodName !== '' && (d_name.includes(prodName) || d_joinedProdName === prodName));

                return matchId || matchName;
            });
        }
        return list.map(d => ({ value: d.design_id || d.id, label: d.design_name || d.name }));
    }, [designs, selectedItemDetails]);

    // Filter BOMs by selected product
    const filteredBoms = useMemo(() => {
        if (!selectedItemDetails) return [];

        const prodId = String(selectedItemDetails.product_id || selectedItemDetails.id || '').trim().toLowerCase();
        const prodName = (selectedItemDetails.product_name || selectedItemDetails.name || '').trim().toLowerCase();

        return (Array.isArray(boms) ? boms : []).filter(b => {
            const b_prodId = String(b.product_id || b.productId || '').trim().toLowerCase();
            const b_prodCode = String(b.product_code || '').trim().toLowerCase();
            const b_name = (b.name || '').toLowerCase();
            const b_joinedProdName = (b.productName || '').toLowerCase().trim();

            // Try matching by ID first, then by product code, then by joined product name, then by BOM name as a fallback
            const matchId = (prodId !== '' && (b_prodId === prodId || b_prodCode === prodId));
            const matchName = (prodName !== '' && (b_joinedProdName === prodName || b_name.includes(prodName)));

            return matchId || matchName;
        });
    }, [boms, selectedItemDetails]);

    // Determine if the product is customizable based on type OR existence of BOMs
    const isCustomizable = useMemo(() => {
        const typeMatch = selectedItemDetails?.product_type?.toLowerCase()?.includes('customizable') ||
            selectedItemDetails?.productType?.toLowerCase()?.includes('customizable') ||
            selectedItemDetails?.category?.toLowerCase()?.includes('customizable');

        return typeMatch || (filteredBoms.length > 0);
    }, [selectedItemDetails, filteredBoms]);

    // Debugging logs to identify mismatches
    useEffect(() => {
        if (selectedSalesOrderItem) {
            console.group('BOM Filtering Debug');
            console.log('Selected Sales Order Item ID:', selectedSalesOrderItem);
            console.log('Detected Product Details:', selectedItemDetails);
            console.log('Is Customizable (Final):', isCustomizable);
            console.log('Matched BOMs Count:', filteredBoms.length);
            console.log('Global BOMs List Count:', (Array.isArray(boms) ? boms : []).length);
            console.groupEnd();
        }
    }, [selectedSalesOrderItem, selectedItemDetails, isCustomizable, filteredBoms, boms]);

    // Sales orders are provided by the `useProject` hook; no static fallback provided here.

    // Use orders returned by useProject (normalize same as previous behavior)
    const ordersResp = Array.isArray(orders) ? orders : (orders && orders.data ? orders.data : []);
    console.log(ordersResp);

    const rawOrders = Array.isArray(ordersResp)
        ? ordersResp
        : (ordersResp && Array.isArray(ordersResp.data) ? ordersResp.data : []);

    const salesOrders = useMemo(() => (Array.isArray(rawOrders) ? rawOrders : []).map(o => ({
        id: o.id,
        // Use the backend's human-readable order id (e.g. ORD-002) when available
        orderId: o.order_id || o.orderId || o.id,
        customer: o.customer_name || o.customer || '',
        orderDate: o.order_date || o.orderDate || null,
        deliveryDate: o.delivery_date || o.deliveryDate || null,
        quoteId: o.quote_id || o.quoteId || null,
        status: o.status || null,
        totalAmount: Number(o.total_amount) || 0,
        leadId: o.lead_id || o.leadId || null,
        // Normalize items to { id, item, qty, price, deliveryLocation, description }
        orderItems: Array.isArray(o.items) ? o.items.map((it, index) => ({
            id: it.id || it.item_id || `${o.order_id || o.id}-${index}`,
            item: it.product_name || it.item || it.name || '',
            qty: Number(it.quantity || it.qty) || 0,
            price: Number(it.unit_price || it.price) || 0,
            deliveryLocation: it.delivery_location || it.deliveryLocation || '',
            description: it.description || '',
            order_id: it.order_id || o.order_id || o.orderId || null,
        })) : [],
    })), [rawOrders]);

    // Helper to normalize keys from snake_case to camelCase
    const normalizeKeys = (obj) => {
        if (Array.isArray(obj)) {
            return obj.map(v => normalizeKeys(v));
        } else if (obj !== null && obj.constructor === Object) {
            return Object.keys(obj).reduce((result, key) => {
                const camelKey = key.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
                result[camelKey] = normalizeKeys(obj[key]);
                return result;
            }, {});
        }
        return obj;
    };

    const handleGenerateTasksFromBOM = () => {
        if (!bomData || !bomData.components) {
            alert('Selection Required: Link an approved Bill of Materials iteration first.');
            return;
        }

        const newTasks = bomData.components.map(comp => ({
            name: `Procure/Prep: ${comp.name}`,
            description: `Required component for ${formData.linkedProducts || 'Product'} (BOM: ${bomData.name})`,
            status: 'pending',
            material_costs: comp.cost || 0
        }));

        // Check if product requires QC
        const linkedProduct = allProducts.find(p => (p.id || p.product_id) === bomData.product_id);
        if (linkedProduct?.qc_required || linkedProduct?.qcRequired) {
            newTasks.push({
                name: 'Final QC Inspection',
                description: `Mandatory quality validation for ${linkedProduct.name}`,
                status: 'pending',
                material_costs: 0
            });
        }

        setFormData(prev => ({
            ...prev,
            items: [...(prev.items || []), ...newTasks]
        }));

        alert(`Automation Successful: Generated ${newTasks.length} tasks sequence from BOM components.`);
    };

    useEffect(() => {
        if (projectId) {
            setIsEditing(true);
            setLoading(true);
            setError(null);

            if (projectQuery.isLoading) return;
            if (projectQuery.isError) {
                setError(projectQuery.error?.message || 'Failed to load project');
                setLoading(false);
                return;
            }

            const apiData = projectQuery.data && (projectQuery.data.data || projectQuery.data);
            // Debug log to inspect the actual shape returned by the API
            // eslint-disable-next-line no-console
            console.log('projectQuery.data:', projectQuery.data);

            // Support payloads like { project: {...} } or { data: { project: {...} } }
            let payload = apiData;
            if (apiData && apiData.project) payload = apiData.project;
            if (apiData && apiData.data && apiData.data.project) payload = apiData.data.project;

            if (payload) {
                // Normalize all keys in payload first
                const normalizedPayload = normalizeKeys(payload);

                const safeParse = (v) => {
                    if (!v) return [];
                    try {
                        const parsed = typeof v === 'string' ? JSON.parse(v) : v;
                        return normalizeKeys(parsed);
                    } catch (e) { return []; }
                };

                // Normalize team, tools and items coming from API to the shapes expected by the form
                const rawTeam = normalizedPayload.projectTeamMembers || [];
                const mappedTeam = Array.isArray(rawTeam) ? rawTeam.map(m => ({
                    employeeId: m.employeeId || m.employee_id,
                    roleOrSkillTags: m.roleOrSkillTags || m.role_or_skill_tags || ''
                })) : [];

                const rawTools = normalizedPayload.toolAssignments || [];
                // Group flat assignments by toolName
                const groupedTools = {};
                if (Array.isArray(rawTools)) {
                    rawTools.forEach(assign => {
                        const toolName = assign.toolName || assign.toolTypeId || assign.toolType;
                        if (!toolName) return;
                        if (!groupedTools[toolName]) {
                            groupedTools[toolName] = {
                                toolName: toolName,
                                assignments: []
                            };
                        }
                        // Only add if it has an assignment ID (meaning it's a real assignment row)
                        if (assign.id) {
                            groupedTools[toolName].assignments.push({
                                ...assign,
                                startDate: assign.startDate ? assign.startDate.slice(0, 10) : '',
                                endDate: assign.endDate ? assign.endDate.slice(0, 10) : ''
                            });
                        }
                    });
                }
                const mappedTools = Object.values(groupedTools);

                const rawItems = Array.isArray(normalizedPayload.items) ? normalizedPayload.items : [];
                const itemsProducts = rawItems.length ? rawItems.map(it => it.item || it.productName || it.name || '').filter(Boolean).join(', ') : null;

                const normalized = {
                    name: normalizedPayload.name || normalizedPayload.projectName || '',
                    type: normalizedPayload.type || '',
                    linkedSalesOrderId: normalizedPayload.linkedSalesOrderId || '',
                    customer: normalizedPayload.customer || normalizedPayload.customerName || '',
                    leadId: normalizedPayload.leadId || '',
                    customerId: normalizedPayload.customerId || '',
                    managerId: normalizedPayload.managerId || (normalizedPayload.manager && normalizedPayload.manager.id) || normalizedPayload.managerName || '',
                    description: normalizedPayload.description || '',

                    startDate: normalizedPayload.startDate ? normalizedPayload.startDate.slice(0, 10) : (normalizedPayload.dueDate ? normalizedPayload.dueDate.slice(0, 10) : ''),
                    endDate: normalizedPayload.endDate ? normalizedPayload.endDate.slice(0, 10) : (normalizedPayload.dueDate ? normalizedPayload.dueDate.slice(0, 10) : ''),
                    priorityLevel: normalizedPayload.priorityLevel || 'Medium',
                    status: normalizedPayload.status || 'Active',

                    productionLocation: normalizedPayload.productionLocation || '',
                    siteAddress: normalizedPayload.siteAddress || normalizedPayload.deliveryLocation || normalizedPayload.deliveryAddress || '',
                    siteLatitude: normalizedPayload.siteLatitude || normalizedPayload.latitude || '',
                    siteLongitude: normalizedPayload.siteLongitude || normalizedPayload.longitude || '',
                    linkedShowroomOrProjectSite: normalizedPayload.linkedShowroomOrProjectSite || '',

                    linkedDesignFileTemplateId: normalizedPayload.linkedDesignFileTemplateId || '',
                    linkedProducts: itemsProducts || normalizedPayload.linkedProducts || '',
                    billOfMaterialsVersion: normalizedPayload.billOfMaterialsVersion || '',
                    customRequirementsUploads: normalizedPayload.customRequirementsUploads || '',

                    projectTeamMembers: mappedTeam.length ? mappedTeam : (safeParse(normalizedPayload.projectTeamMembers) || []),
                    roleOrSkillTags: normalizedPayload.roleOrSkillTags || '',

                    requiredToolTypes: normalizedPayload.requiredToolTypes || (mappedTools.length ? mappedTools.map(t => t.toolName) : []),
                    toolQuantityReservationWindow: normalizedPayload.toolQuantityReservationWindow || '',
                    toolAssignments: mappedTools.length ? mappedTools : (safeParse(normalizedPayload.toolAssignments) || []),

                    triggerMaterialRequest: normalizedPayload.triggerMaterialRequest || 'Yes',

                    estimatedLaborCost: normalizedPayload.estimatedLaborCost || normalizedPayload.estimatedLaborCostBaseline || '',
                    estimatedOverhead: normalizedPayload.estimatedOverhead || normalizedPayload.estimatedOverheadBaseline || '',
                    estimatedProfitMargin: normalizedPayload.estimatedProfitMargin || '',
                    estimatedMaterialCost: normalizedPayload.estimatedMaterialCost || normalizedPayload.estimatedMaterialCostBaseline || normalizedPayload.estimated_material_cost || '',
                    paymentReceivedDepositStatus: normalizedPayload.paymentReceivedDepositStatus || 'Not Received',

                    qcCheckpoints: normalizedPayload.qcCheckpoints || '',
                    qcResponsibleEmployeeId: normalizedPayload.qcResponsibleEmployeeId || '',
                    knownRisksWarnings: normalizedPayload.knownRisksWarnings || '',

                    uploadedFiles: normalizedPayload.uploadedFiles || [],
                    notesInstructions: normalizedPayload.notesInstructions || '',
                    customerComments: normalizedPayload.customerComments || '',

                    designApprovalNeeded: normalizedPayload.designApprovalNeeded || 'No',
                    approvalChain: normalizedPayload.approvalChain || '',

                    budget: normalizedPayload.budget || '',
                    progress: normalizedPayload.progress || 0,
                    department: normalizedPayload.department || '',
                    laborRuleId: normalizedPayload.laborRuleId || normalizedPayload.labor_rule_id || '',
                    overheadRuleId: normalizedPayload.overheadRuleId || normalizedPayload.overhead_rule_id || '',
                };

                setFormData(normalized);
                if (normalized.linkedSalesOrderId) {
                    setSelectedSalesOrderId(normalized.linkedSalesOrderId);
                }
            } else {
                setError('Project not found for editing.');
            }
            setLoading(false);
        } else {
            setIsEditing(false);
            setLoading(false);
            // Initialize with default values for new project
            setFormData({
                // SECTION 1: Project Overview
                name: '', type: '', linkedSalesOrderId: '', customer: '', managerId: '', description: '',
                // SECTION 2: Timeline & Priority
                startDate: new Date().toISOString().slice(0, 10), endDate: '', priorityLevel: 'Medium', status: 'Confirmed',
                // SECTION 3: Location & Delivery
                productionLocation: '', siteAddress: '', siteLatitude: '', siteLongitude: '', linkedShowroomOrProjectSite: '',
                // SECTION 4: Design & BOM
                linkedDesignFileTemplateId: '', linkedProducts: '', billOfMaterialsVersion: '', customRequirementsUploads: '',
                // SECTION 5: Employee Assignment
                projectTeamMembers: [], roleOrSkillTags: '',
                // SECTION 6: Tool & Machine Planning
                requiredToolTypes: [], toolQuantityReservationWindow: '', toolAssignments: [],
                // SECTION 7: Materials Estimation
                triggerMaterialRequest: 'Yes',
                // SECTION 8: Costing & Financials
                estimatedLaborCost: '', estimatedOverhead: '', estimatedProfitMargin: '', estimatedMaterialCost: '', paymentReceivedDepositStatus: 'Not Received',
                // SECTION 9: Quality Control & Risk
                qcCheckpoints: '', qcResponsibleEmployeeId: '', knownRisksWarnings: '',
                // SECTION 10: Documents & Communication
                uploadedFiles: [], notesInstructions: '', customerComments: '',
                // SECTION 11: Approval Workflow
                designApprovalNeeded: 'No', approvalChain: '',
                // Existing fields
                budget: '', progress: 0, department: '',
            });
        }
    }, [projectId, projectQuery.data, projectQuery.isLoading, projectQuery.isError]);

    // Debug: log formData when updated in edit mode to verify mappings
    useEffect(() => {
        if (isEditing) {
            // eslint-disable-next-line no-console
            console.log('Project formData after load:', formData);
        }
    }, [formData, isEditing]);

    // Prefill logic when sales order is selected (only for Customer Order type)
    useEffect(() => {
        const selectedOrderFromList = orders?.find(o => String(o.id) === String(selectedSalesOrderId) || String(o.order_id) === String(selectedSalesOrderId));
        const selectedOrder = orderDetails || selectedOrderFromList;

        if (selectedSalesOrderId && formData.type === 'Customer Order' && selectedOrder) {
            const items = selectedOrder.items || [];
            const computedBudget = selectedOrder.totalAmount || items.reduce((total, item) => total + ((Number(item.price) || 0) * (Number(item.qty) || 0)), 0);

            // Collect all attachments from lead, quote, and quote items, AND order
            const allFiles = [];
            if (selectedOrder.lead?.attachments) {
                selectedOrder.lead.attachments.forEach(att => {
                    allFiles.push({ name: att.file_url.split('/').pop(), url: att.file_url, source: 'Lead' });
                });
            }
            if (selectedOrder.quote?.attachments) {
                selectedOrder.quote.attachments.forEach(att => {
                    allFiles.push({ name: att.file_url.split('/').pop(), url: att.file_url, source: 'Quote' });
                });
            }
            if (selectedOrder.quote?.items) {
                selectedOrder.quote.items.forEach(qi => {
                    if (qi.attachments) {
                        qi.attachments.forEach(att => {
                            allFiles.push({ name: att.file_url.split('/').pop(), url: att.file_url, source: `Quote Item: ${qi.product_name || qi.name}` });
                        });
                    }
                });
            }
            if (selectedOrder.attachments) {
                selectedOrder.attachments.forEach(att => {
                    allFiles.push({ name: att.file_url.split('/').pop(), url: att.file_url, source: 'Sales Order' });
                });
            }

            // Find first Approved BOM and Design from related data
            const firstBom = selectedOrder.relatedData?.boms?.[0];
            const firstDesign = selectedOrder.relatedData?.designs?.[0];
            // Find first active labor/overhead rule to pre-select
            const laborRule = selectedOrder.costingRules?.find(r => r.type?.toLowerCase() === 'labor');
            const overheadRule = selectedOrder.costingRules?.find(r => r.type?.toLowerCase() === 'overhead');

            const totalPaid = Number(selectedOrder.total_paid) || 0;
            const totalAmount = Number(selectedOrder.total_amount) || computedBudget || 0;
            let depositStatus = 'Not Received';
            if (totalPaid >= totalAmount && totalAmount > 0) {
                depositStatus = 'Full';
            } else if (totalPaid > 0) {
                depositStatus = 'Partial';
            }

            setFormData(prev => ({
                ...prev,
                linkedSalesOrderId: selectedOrder.order_id || selectedOrder.id,
                customer: selectedOrder.customer_name || selectedOrder.lead_name || selectedOrder.customer || '',
                leadId: selectedOrder.lead_id || '',
                customerId: selectedOrder.customer_id || '',
                siteAddress: selectedOrder.customer_address || selectedOrder.lead_address || '',
                siteLatitude: selectedOrder.customer_lat || selectedOrder.lead_lat || '',
                siteLongitude: selectedOrder.customer_long || selectedOrder.lead_long || '',
                endDate: selectedOrder.delivery_date ? selectedOrder.delivery_date.slice(0, 10) : (selectedOrder.delivery_date || ''),
                linkedProducts: items.map(item => item.product_name || item.item).join(', '),
                description: [
                    selectedOrder.notes || '',
                    ...items.map(item => `${item.product_name || item.item}${item.description ? `: ${item.description}` : ''}`)
                ].filter(Boolean).join('\n'),
                budget: computedBudget,
                uploadedFiles: allFiles,
                linkedDesignFileTemplateId: firstDesign?.design_id || '',
                billOfMaterialsVersion: firstBom?.bom_id || '',
                estimatedLaborCost: selectedOrder.estimated_labor_cost || laborRule?.rate || '',
                estimatedOverhead: selectedOrder.estimated_overhead || overheadRule?.rate || '',
                estimatedMaterialCost: selectedOrder.estimated_material_cost || selectedOrder.estimatedMaterialCost || '',
                estimatedProfitMargin: selectedOrder.estimated_profit_margin || '',
                paymentReceivedDepositStatus: depositStatus,
            }));
            // Set first order item as selected by default
            setSelectedSalesOrderItem(items?.[0]?.id || '');
        } else if (!selectedSalesOrderId && !isEditing) {
            // Clear prefilled fields if no sales order selected or not Customer Order
            setFormData(prev => ({
                ...prev,
                linkedSalesOrderId: '',
                customer: '',
                siteAddress: '',
                linkedProducts: '',
                description: '',
                budget: '',
                uploadedFiles: [],
                estimatedLaborCost: '',
                estimatedOverhead: '',
                linkedDesignFileTemplateId: '',
                billOfMaterialsVersion: '',
                endDate: '',
            }));
            setSelectedSalesOrderItem('');
        }
    }, [selectedSalesOrderId, formData.type, orderDetails, orders, isEditing]);

    // Handle state cleanup and auto-filling when the selected order item changes
    useEffect(() => {
        if (!selectedSalesOrderItem) return;

        if (selectedItemDetails) {
            const isCustomizable = selectedItemDetails.product_type?.toLowerCase() === 'customizable';

            setFormData(prev => {
                const updates = {};

                // Clear BOM if product is not customizable
                if (!isCustomizable && prev.billOfMaterialsVersion) {
                    updates.billOfMaterialsVersion = '';
                }

                // If customizable, we might want to automatically select the first design as a template
                // or just ensure the current selection is still valid for this product
                const currentDesign = designs?.find(d => d.design_id === prev.linkedDesignFileTemplateId || d.id === prev.linkedDesignFileTemplateId);
                if (currentDesign && currentDesign.product_id !== selectedItemDetails.product_id) {
                    updates.linkedDesignFileTemplateId = '';
                }

                if (Object.keys(updates).length > 0) {
                    return { ...prev, ...updates };
                }
                return prev;
            });
        }
    }, [selectedSalesOrderItem, selectedItemDetails, designs]);

    // Clear sales order selection when type changes to non-Customer Order
    useEffect(() => {
        if (formData.type !== 'Customer Order') {
            setSelectedSalesOrderId('');
            setFormData(prev => ({
                ...prev,
                linkedSalesOrderId: '',
                customer: '',
                siteAddress: '',
                linkedProducts: '',
                description: '',
                budget: '',
                // Don't clear other fields in edit mode to avoid data loss
                // unless explicitly changing type which might warrant a reset, 
                // but usually safer to keep existing data.
            }));
            setSelectedSalesOrderItem('');
        }
    }, [formData.type]);

    // Clear endDate if it becomes before startDate
    useEffect(() => {
        if (formData.startDate && formData.endDate && new Date(formData.endDate) < new Date(formData.startDate)) {
            setFormData(prev => ({
                ...prev,
                endDate: '',
            }));
        }
    }, [formData.startDate, formData.endDate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name, value) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    // --- Handlers for dynamic lists (Team Members, Tool Types, Uploaded Files) ---
    const handleAddTeamMember = () => {
        if (selectedTeamMemberToAdd && memberRoleTags.trim() && !formData.projectTeamMembers.some(member => member.employeeId === selectedTeamMemberToAdd)) {
            setFormData(prev => ({
                ...prev,
                projectTeamMembers: [...prev.projectTeamMembers, { employeeId: selectedTeamMemberToAdd, roleOrSkillTags: memberRoleTags.trim() }]
            }));
            setSelectedTeamMemberToAdd('');
            setMemberRoleTags('');
        }
    };

    const handleRemoveTeamMember = (memberId) => {
        setFormData(prev => ({
            ...prev,
            projectTeamMembers: prev.projectTeamMembers.filter(member => member.employeeId !== memberId)
        }));
    };

    const handleAddToolType = () => {
        if (selectedToolTypeToAdd) {
            setFormData(prev => ({
                ...prev,
                requiredToolTypes: [...prev.requiredToolTypes, selectedToolTypeToAdd],
                // Initialize tool assignment for this new tool type with empty assignments array (using toolName as key)
                toolAssignments: [...prev.toolAssignments, { toolName: selectedToolTypeToAdd, assignments: [] }]
            }));
            setSelectedToolTypeToAdd('');
        }
    };

    const handleRemoveToolType = (index) => {
        setFormData(prev => ({
            ...prev,
            requiredToolTypes: prev.requiredToolTypes.filter((_, i) => i !== index),
            toolAssignments: prev.toolAssignments.filter((_, i) => i !== index)
        }));
    };

    const handleAddToolAssignment = (toolName) => {
        setFormData(prev => ({
            ...prev,
            toolAssignments: prev.toolAssignments.map(assignment =>
                assignment.toolName === toolName
                    ? {
                        ...assignment,
                        assignments: [
                            ...assignment.assignments,
                            { id: Date.now(), assignedEmployeeId: '', startDate: '', endDate: '', startTime: '', endTime: '' }
                        ]
                    }
                    : assignment
            )
        }));
    };

    const handleRemoveToolAssignment = (toolName, assignmentId) => {
        setFormData(prev => ({
            ...prev,
            toolAssignments: prev.toolAssignments.map(assignment =>
                assignment.toolName === toolName
                    ? {
                        ...assignment,
                        assignments: assignment.assignments.filter(a => a.id !== assignmentId)
                    }
                    : assignment
            )
        }));
    };

    const handleToolAssignmentChange = (toolName, assignmentId, field, value) => {
        setFormData(prev => ({
            ...prev,
            toolAssignments: prev.toolAssignments.map(assignment =>
                assignment.toolName === toolName
                    ? {
                        ...assignment,
                        assignments: assignment.assignments.map(a =>
                            a.id === assignmentId ? { ...a, [field]: value } : a
                        )
                    }
                    : assignment
            )
        }));
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        const newFiles = files.map(file => ({
            name: file.name,
            url: URL.createObjectURL(file) // Create a temporary URL for display
        }));
        setFormData(prev => ({
            ...prev,
            uploadedFiles: [...prev.uploadedFiles, ...newFiles]
        }));
    };

    const handleRemoveFile = (fileName) => {
        setFormData(prev => ({
            ...prev,
            uploadedFiles: prev.uploadedFiles.filter(file => file.name !== fileName)
        }));
    };

    // Helper to get employee name from ID
    const getEmployeeLabel = (employeeId) => {
        const allEmp = Array.isArray(employees) ? employees : [];
        const emp = allEmp.find(e => String(e.employee_id || e.id || e.employeeId) === String(employeeId));
        return emp ? (emp.name || emp.full_name || emp.employee_id) : 'Unknown Employee';
    };

    // Helper to get tool type label from ID
    const getToolTypeLabel = (toolTypeId) => {
        return toolOptions.find(tool => String(tool.value) === String(toolTypeId))?.label || 'Unknown Tool';
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        // Basic validation for required fields
        const requiredFields = ['name', 'type', 'startDate', 'endDate', 'managerId', 'productionLocation', 'status', 'priorityLevel'];
        for (const field of requiredFields) {
            if (!formData[field]) {
                setError(`Please fill in the required field: ${field.replace(/([A-Z])/g, ' $1').trim()}.`);
                setLoading(false);
                return;
            }
        }

        // Date validation: endDate should not be before startDate
        if (formData.startDate && formData.endDate && new Date(formData.endDate) < new Date(formData.startDate)) {
            setError('End date cannot be before the start date.');
            setLoading(false);
            return;
        }

        // Check if all section approvals are checked
        const allApprovalsChecked = Object.values(approvals).every(Boolean);
        let updatedFormData = { ...formData };

        if (!allApprovalsChecked) {
            updatedFormData.status = 'Draft';
            alert('Warning: Not all sections have been approved. The project status has been set to "Draft". Please ensure all approvals are obtained before proceeding.');
        }

        try {
            const projectToSave = {
                ...updatedFormData,
                budget: Number(updatedFormData.budget) || 0,
                progress: Number(updatedFormData.progress) || 0,
                start_date: updatedFormData.startDate || null,
                due_date: updatedFormData.endDate || updatedFormData.due_date || null,
                estimated_labor_cost: Number(updatedFormData.estimatedLaborCost) || 0,
                estimated_overhead: Number(updatedFormData.estimatedOverhead) || 0,
                estimated_profit_margin: Number(updatedFormData.estimatedProfitMargin) || 0,
                lead_id: updatedFormData.leadId || null,
                customer_id: updatedFormData.customerId || null,
                site_address: updatedFormData.siteAddress || null,
                site_latitude: updatedFormData.siteLatitude || null,
                site_longitude: updatedFormData.siteLongitude || null,
                manager_id: updatedFormData.managerId || null,
                qc_responsible_employee_id: updatedFormData.qcResponsibleEmployeeId || null,
                projectTeamMembers: updatedFormData.projectTeamMembers || [],
                toolAssignments: (updatedFormData.toolAssignments || []).map(t => ({
                    ...t,
                    tool_id: t.toolName // Map toolName to tool_id for backend which expects tool_id
                })),
                uploadedFiles: updatedFormData.uploadedFiles || [],
                labor_rule_id: updatedFormData.laborRuleId || null,
                overhead_rule_id: updatedFormData.overheadRuleId || null,
            };

            if (isEditing) {
                const res = await updateMutation.mutateAsync({ projectId, data: projectToSave });
                const warnings = res?.warnings || res?.data?.warnings || [];
                if (warnings.length > 0) {
                    alert(`Project updated successfully, but with warnings:\n\n- ${warnings.join('\n- ')}`);
                } else {
                    alert('Project updated successfully!');
                }
            } else {
                const res = await createMutation.mutateAsync(projectToSave);
                const warnings = res?.warnings || res?.data?.warnings || [];
                if (warnings.length > 0) {
                    alert(`New project created successfully, but with warnings:\n\n- ${warnings.join('\n- ')}`);
                } else {
                    alert('New project created successfully!');
                }
            }

            navigate('/projects'); // Redirect back to project list
        } catch (err) {
            setError(`Failed to save project: ${err.message || 'An unexpected error occurred.'}`);
            console.error('Project save error:', err);
        } finally {
            setLoading(false);
        }
    };

    const title = isEditing ? `Edit Project: ${formData.name || projectId}` : 'Create New Project';

    if (loading && isEditing) { // Show loading spinner only when fetching existing project data
        return (
            <div className="container mx-auto p-6 bg-gradient-to-br from-blue-50 to-indigo-50 min-h-screen font-inter dark:from-gray-900 dark:to-black">
                <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
                    <LoadingSpinner />
                    <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">Loading project data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full min-h-screen bg-[#f8fafc] dark:bg-[#0f172a] font-inter text-slate-900 dark:text-slate-100">
            {/* Premium Header */}
            <div className="sticky top-0 z-30 w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 py-4">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-500/30 text-white">
                            <ClipboardList className="w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">{title}</h1>
                            <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2">
                                <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                                {isEditing ? `ID: ${projectId}` : 'Drafting new high-priority project'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <Link to="/projects" className="hidden sm:block">
                            <Button variant="ghost" className="flex items-center gap-2 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">
                                <ArrowLeft size={18} /> Cancel
                            </Button>
                        </Link>
                        <Button
                            onClick={handleSubmit}
                            variant="primary"
                            disabled={loading || createMutation.isPending || updateMutation.isPending}
                            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-2.5 rounded-xl shadow-xl shadow-blue-500/20 bg-blue-600 hover:bg-blue-700 text-white transition-all duration-300"
                        >
                            {(loading || createMutation.isPending || updateMutation.isPending) ? <LoadingSpinner size={18} /> : <Save size={18} />}
                            {isEditing ? 'Update Project' : 'Create Project'}
                        </Button>
                    </div>
                </div>

                {/* Completion Progress Bar */}
                <div className="max-w-7xl mx-auto mt-4 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(37,99,235,0.5)]"
                        style={{ width: `${completionPercentage}%` }}
                    />
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 lg:flex gap-10">
                {/* Sticky Sidebar Navigation */}
                <aside className="hidden lg:block w-72 shrink-0">
                    <div className="sticky top-32 space-y-6">
                        <div className="p-6 bg-white dark:bg-slate-800 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700/50">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 px-2">Navigation</h3>
                            <nav className="space-y-1.5">
                                {sections.map((section) => (
                                    <button
                                        key={section.id}
                                        onClick={() => scrollToSection(section.id)}
                                        className={`w-full flex items-center justify-between group px-4 py-3 rounded-2xl transition-all duration-300 
                                            ${activeSection === section.id
                                                ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-bold shadow-sm'
                                                : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-white'}`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className={`${activeSection === section.id ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 group-hover:text-blue-500'} transition-colors`}>
                                                {section.icon}
                                            </span>
                                            <span className="text-sm">{section.label}</span>
                                        </div>
                                        {activeSection === section.id && (
                                            <ChevronRight size={14} className="animate-pulse" />
                                        )}
                                    </button>
                                ))}
                            </nav>
                        </div>

                        {/* Summary Widget */}
                        <div className="p-6 bg-gradient-to-br from-indigo-600 to-blue-700 rounded-3xl shadow-xl shadow-blue-500/20 text-white relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                                <ClipboardList size={80} />
                            </div>
                            <h4 className="text-xs font-bold uppercase tracking-wider opacity-80 mb-1">Current Progress</h4>
                            <div className="text-3xl font-black mb-2">{completionPercentage}%</div>
                            <p className="text-[10px] opacity-70 leading-relaxed">
                                Complete all active sections to ensure data integrity before submission.
                            </p>
                        </div>
                    </div>
                </aside>

                {/* Main Form Content */}
                <main className="flex-1 space-y-8 max-w-4xl mx-auto lg:mx-0 pb-32">
                    {error && (
                        <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/50 text-red-600 dark:text-red-400 px-6 py-4 rounded-3xl flex items-center gap-4 shadow-sm animate-shake">
                            <AlertCircle className="shrink-0" size={24} />
                            <p className="text-sm font-medium">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Section Wrapper Component */}
                        {[
                            {
                                id: 'overview', component: <ProjectOverviewSection
                                    formData={formData}
                                    handleChange={handleChange}
                                    handleSelectChange={handleSelectChange}
                                    projectTypes={projectTypes}
                                    mockSalesOrders={salesOrders}
                                    selectedSalesOrderId={selectedSalesOrderId}
                                    setSelectedSalesOrderId={setSelectedSalesOrderId}
                                    selectedSalesOrderItem={selectedSalesOrderItem}
                                    setSelectedSalesOrderItem={setSelectedSalesOrderItem}
                                    mockDepartments={mockDepartments}
                                    mockManagers={mockEmployees}
                                    productionLocations={companyLocations}
                                    isOrderDetailsLoading={isOrderDetailsLoading}
                                    currentOrderDetails={orderDetails}
                                />
                            },
                            {
                                id: 'timeline', component: <TimelinePrioritySection
                                    formData={formData}
                                    handleChange={handleChange}
                                    handleSelectChange={handleSelectChange}
                                    priorityLevels={priorityLevels}
                                    projectStatuses={projectStatuses}
                                />
                            },
                            {
                                id: 'location', component: <LocationDeliverySection
                                    formData={formData}
                                    handleChange={handleChange}
                                    handleSelectChange={handleSelectChange}
                                    productionLocations={companyLocations}
                                />
                            },
                            {
                                id: 'design', component: <DesignBOMSection
                                    formData={formData}
                                    handleChange={handleChange}
                                    handleSelectChange={handleSelectChange}
                                    mockDesignFiles={mockDesignFiles}
                                    boms={filteredBoms}
                                    products={products}
                                    productType={isCustomizable ? 'customizable' : 'fixed'}
                                />
                            },
                            {
                                id: 'team', component: <EmployeeAssignmentSection
                                    formData={formData}
                                    mockEmployees={mockEmployees}
                                    selectedTeamMemberToAdd={selectedTeamMemberToAdd}
                                    setSelectedTeamMemberToAdd={setSelectedTeamMemberToAdd}
                                    memberRoleTags={memberRoleTags}
                                    setMemberRoleTags={setMemberRoleTags}
                                    onAddTeamMember={handleAddTeamMember}
                                    onRemoveTeamMember={handleRemoveTeamMember}
                                    getEmployeeLabel={getEmployeeLabel}
                                />
                            },
                            {
                                id: 'tools', component: <ToolMachinePlanningSection
                                    formData={formData}
                                    mockToolTypes={toolOptions}
                                    mockEmployees={mockEmployees}
                                    selectedToolTypeToAdd={selectedToolTypeToAdd}
                                    setSelectedToolTypeToAdd={setSelectedToolTypeToAdd}
                                    onAddToolType={handleAddToolType}
                                    onRemoveToolType={handleRemoveToolType}
                                    onAddToolAssignment={handleAddToolAssignment}
                                    onRemoveToolAssignment={handleRemoveToolAssignment}
                                    onToolAssignmentChange={handleToolAssignmentChange}
                                    getToolTypeLabel={getToolTypeLabel}
                                    getEmployeeLabel={getEmployeeLabel}
                                />
                            },
                            {
                                id: 'materials', component: <MaterialsEstimationSection
                                    formData={formData}
                                    handleSelectChange={handleSelectChange}
                                    generateTasks={handleGenerateTasksFromBOM}
                                    hasBOM={!!formData.billOfMaterialsVersion}
                                />
                            },
                            {
                                id: 'finance', component: <CostingFinancialsSection
                                    formData={formData}
                                    handleChange={handleChange}
                                    handleSelectChange={handleSelectChange}
                                    paymentStatuses={paymentStatuses}
                                    costingRules={costingRules}
                                />
                            },
                            {
                                id: 'qc', component: <QualityControlRiskSection
                                    formData={formData}
                                    handleChange={handleChange}
                                    handleSelectChange={handleSelectChange}
                                    mockEmployees={mockEmployees}
                                />
                            },
                            {
                                id: 'docs', component: <DocumentsCommunicationSection
                                    formData={formData}
                                    handleChange={handleChange}
                                    onFileChange={handleFileChange}
                                    onRemoveFile={handleRemoveFile}
                                />
                            },
                            {
                                id: 'approval', component: <ApprovalWorkflowSection
                                    approvals={approvals}
                                />
                            }
                        ].map((sec) => (
                            <section
                                key={sec.id}
                                id={sec.id}
                                className="scroll-mt-32 p-1 bg-white dark:bg-slate-800 rounded-[2.5rem] shadow-xl shadow-slate-200/40 dark:shadow-none border border-slate-100 dark:border-slate-700/50 overflow-hidden"
                            >
                                <div className="p-8 sm:p-10">
                                    {sec.component}
                                </div>
                            </section>
                        ))}

                        <div className="flex flex-col sm:flex-row justify-end gap-4 pt-10 border-t border-slate-200 dark:border-slate-800">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => navigate('/projects')}
                                className="px-10 py-4 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold transition-all"
                            >
                                Cancel Changes
                            </Button>
                            <Button
                                type="submit"
                                variant="primary"
                                disabled={loading || createMutation.isPending || updateMutation.isPending}
                                className="px-12 py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-2xl shadow-blue-500/30 transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3"
                            >
                                {(loading || createMutation.isPending || updateMutation.isPending) ? <LoadingSpinner size={20} /> : <Save size={20} />}
                                {isEditing ? 'Save All Updates' : 'Launch New Project'}
                            </Button>
                        </div>
                    </form>
                </main>
            </div>
        </div>
    );
};

export default ProjectFormPage;
