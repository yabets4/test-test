export const mockProjects = [
    {
        id: 'proj-001', name: 'Website Redesign', type: 'Client Job', linkedSalesOrderId: 'SO-001', customer: 'ABC Corp', description: 'Complete overhaul of the company website, focusing on modern UI/UX and improved performance.',
        startDate: '2025-01-10', endDate: '2025-08-30', priorityLevel: 'High', status: 'Active',
        productionLocation: 'Workshop A', deliveryLocation: 'Client Site', linkedShowroomOrProjectSite: 'Showroom X',
        linkedDesignFileTemplateId: 'design-file-001', linkedProducts: 'Web Platform, CRM Integration', billOfMaterialsVersion: 'BOM-WEB-V2', customRequirementsUploads: 'See attached sketches for specific layout.',
        manager: { id: 'mgr-001', name: 'John Smith' }, department: 'Marketing',
        projectTeamMembers: [{ employeeId: 'emp-001', roleOrSkillTags: 'Frontend' }, { employeeId: 'emp-002', roleOrSkillTags: 'Backend' }], roleOrSkillTags: 'Frontend, Backend, UI/UX',
        requiredToolTypes: ['tool-type-001', 'tool-type-002'], toolQuantityReservationWindow: 'All project duration',
        toolAssignments: [{ id: 1, toolTypeId: 'tool-type-001', assignedEmployeeId: 'emp-001', startDate: '2025-01-10', endDate: '2025-01-15', startTime: '09:00', endTime: '17:00' }],
        triggerMaterialRequest: 'No', estimatedLaborCost: 70000, estimatedOverhead: 10000, estimatedProfitMargin: 20, paymentReceivedDepositStatus: 'Partial',
        qcCheckpoints: 'UI/UX Review, Code Review, Performance Testing', qcResponsibleEmployeeId: 'emp-001', knownRisksWarnings: 'Potential delays in third-party API integration.',
        uploadedFiles: [{name: 'design_v1.pdf', url: '#'}, {name: 'wireframes.zip', url: '#'}], notesInstructions: 'Focus on mobile responsiveness.', customerComments: 'Client wants more interactive elements.',
        designApprovalNeeded: 'Yes', approvalChain: 'John Smith, Jane Doe',
        budget: 150000, progress: 75
    },
    {
        id: 'proj-002', name: 'New HR System Implementation', type: 'Internal', linkedSalesOrderId: '', customer: 'Internal', description: 'Deploying a new HRIS platform to streamline HR operations and employee data management.',
        startDate: '2024-11-01', endDate: '2025-07-15', priorityLevel: 'High', status: 'Completed',
        productionLocation: 'Head Office', deliveryLocation: 'N/A', linkedShowroomOrProjectSite: '',
        linkedDesignFileTemplateId: 'design-file-002', linkedProducts: 'HRIS Software', billOfMaterialsVersion: 'BOM-HRIS-V1', customRequirementsUploads: '',
        manager: { id: 'mgr-002', name: 'Jane Doe' }, department: 'HR',
        projectTeamMembers: [{ employeeId: 'emp-001', roleOrSkillTags: 'HR Specialist' }, { employeeId: 'emp-003', roleOrSkillTags: 'IT Support' }], roleOrSkillTags: 'HR, IT Support',
        requiredToolTypes: ['tool-type-003'], toolQuantityReservationWindow: '2 weeks for migration',
        toolAssignments: [{ id: 2, toolTypeId: 'tool-type-003', assignedEmployeeId: 'emp-003', startDate: '2024-11-01', endDate: '2024-11-10', startTime: '08:00', endTime: '16:00' }],
        triggerMaterialRequest: 'No', estimatedLaborCost: 120000, estimatedOverhead: 15000, estimatedProfitMargin: 10, paymentReceivedDepositStatus: 'Full',
        qcCheckpoints: 'Data Integrity Check, User Acceptance Testing', qcResponsibleEmployeeId: 'emp-003', knownRisksWarnings: 'Data privacy compliance issues.',
        uploadedFiles: [{name: 'HRIS_SOP.docx', url: '#'}], notesInstructions: 'Ensure all legacy data is accurately transferred.', customerComments: '',
        designApprovalNeeded: 'No', approvalChain: 'Jane Doe',
        budget: 200000, progress: 100
    },
];

export const mockManagers = [
    { value: 'mgr-001', label: 'John Smith' },
    { value: 'mgr-002', label: 'Jane Doe' },
    { value: 'mgr-003', label: 'Michael Brown' },
];

export const mockDepartments = [
    { value: 'Marketing', label: 'Marketing' },
    { value: 'HR', label: 'Human Resources' },
    { value: 'IT', label: 'Information Technology' },
    { value: 'Finance', label: 'Finance' },
    { value: 'Operations', label: 'Operations' },
];

export const projectStatuses = [
    { value: 'Confirmed', label: 'Confirmed' },
    { value: 'Active', label: 'Active' },
    { value: 'On Hold', label: 'On Hold' },
    { value: 'Completed', label: 'Completed' },
    { value: 'Canceled', label: 'Canceled' },
];

export const projectTypes = [
    { value: 'Customer Order', label: 'Customer Order' },
    { value: 'Internal', label: 'Internal' },
    { value: 'R&D', label: 'R&D' },
];

export const priorityLevels = [
    { value: 'High', label: 'High' },
    { value: 'Medium', label: 'Medium' },
    { value: 'Low', label: 'Low' },
];

export const productionLocations = [
    { value: 'Workshop A', label: 'Workshop A' },
    { value: 'Workshop B', label: 'Workshop B' },
    { value: 'Storage C', label: 'Storage C' },
    { value: 'External Partner', label: 'External Partner' },
];

export const paymentStatuses = [
    { value: 'Not Received', label: 'Not Received' },
    { value: 'Partial', label: 'Partial' },
    { value: 'Full', label: 'Full' },
];

export const mockEmployees = [
    { value: 'emp-001', label: 'Aisha Demisse' },
    { value: 'emp-002', label: 'Tesfaye Gebre' },
    { value: 'emp-003', label: 'Sara Ali' },
    { value: 'emp-004', label: 'Kebede Worku' },
    { value: 'emp-005', label: 'Yonas' },
    { value: 'emp-006', label: 'Mekdes' },
    { value: 'emp-007', label: 'Abebe' },
];

export const mockToolTypes = [
    { value: 'tool-type-001', label: 'CNC Router' },
    { value: 'tool-type-002', label: 'Upholstery Gun' },
    { value: 'tool-type-003', label: 'Table Saw' },
    { value: 'tool-type-004', label: 'Paint Spray Gun' },
    { value: 'tool-type-005', label: 'Drill Press' },
    { value: 'tool-type-006', label: 'Welding Machine' },
    { value: 'tool-type-007', label: 'Forklift' },
];

export const mockDesignFiles = [
    { value: 'design-file-001', label: 'Website Redesign - UI/UX v1.0' },
    { value: 'design-file-002', label: 'HR System - Flowchart v2.1' },
    { value: 'design-file-003', label: 'Mobile App - Wireframes Alpha' },
];

export const mockSalesOrders = [
    {
        id: 'SO-001',
        customer: 'ABC Corp',
        orderItems: [
            {
                id: 'item-001',
                item: 'Custom Furniture Set',
                qty: 5,
                price: 150000,
                deliveryLocation: 'Client Site A',
                description: 'Complete furniture set for office renovation'
            },
            {
                id: 'item-002',
                item: 'Office Chairs',
                qty: 20,
                price: 50000,
                deliveryLocation: 'Client Site A',
                description: 'Ergonomic office chairs'
            }
        ]
    },
    {
        id: 'SO-002',
        customer: 'XYZ Industries',
        orderItems: [
            {
                id: 'item-003',
                item: 'Industrial Equipment',
                qty: 2,
                price: 300000,
                deliveryLocation: 'Factory Site B',
                description: 'Heavy machinery for production line'
            }
        ]
    },
    {
        id: 'SO-003',
        customer: 'Tech Solutions Ltd',
        orderItems: [
            {
                id: 'item-004',
                item: 'Server Rack System',
                qty: 1,
                price: 200000,
                deliveryLocation: 'Data Center C',
                description: 'High-capacity server infrastructure'
            },
            {
                id: 'item-005',
                item: 'Network Equipment',
                qty: 10,
                price: 75000,
                deliveryLocation: 'Data Center C',
                description: 'Switches and routers for network setup'
            }
        ]
    }
];
