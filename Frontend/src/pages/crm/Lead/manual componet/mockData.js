// src/data/mockData.js
export const leadSources = [
  { value: "Walk-in", label: "Walk-in" },
  { value: "Website", label: "Website" },
  { value: "Referral", label: "Referral" },
  { value: "Instagram DM", label: "Instagram DM" },
  { value: "Sales Rep", label: "Sales Rep" },
  { value: "Phone Inquiry", label: "Phone Inquiry" }
];

export const statuses = [
  { value: "New", label: "New" },
  { value: "Contacted", label: "Contacted" },
  { value: "Qualified", label: "Qualified" },
  { value: "Disqualified", label: "Disqualified" },
  { value: "Follow-up Needed", label: "Follow-up Needed" }
];

export const services = [
  { value: "L-shaped Sofa", label: "L-shaped Sofa" },
  { value: "Custom Table", label: "Custom Table" },
  { value: "Office Fit-Out", label: "Office Fit-Out" },
  { value: "Residential Project", label: "Residential Project" },
  { value: "Commercial Seating", label: "Commercial Seating" },
  { value: "Custom Cabinetry", label: "Custom Cabinetry" },
  { value: "Furniture Repair", label: "Furniture Repair" }
];

export const salesReps = [
  { value: "Amanuel - Sales", label: "Amanuel - Sales" },
  { value: "Liya - Designer", label: "Liya - Designer" },
  { value: "Ben - Field Rep", label: "Ben - Field Rep" },
  { value: "Tigist - Sales Support", label: "Tigist - Sales Support" }
];

export const priorities = [
  { value: "Low", label: "Low" },
  { value: "Medium", label: "Medium" },
  { value: "High", label: "High" },
  { value: "Urgent", label: "Urgent" }
];


export const mockLeads = [
  {
    id: "LED-1",
    label: "Jane Doe (Walk-in)",
    leadType: "individual",
    firstName: "Jane",
    lastName: "Doe",
    phonePrimary: "+251911223344",
    email: "jane.doe@example.com",
    address: "Kenenisa Hotel Rd, Addis Ababa",
    assignedTo: "Amanuel - Sales",
    leadSource: "Walk-in",
    referredBy: "",
    status: "Qualified",
    priority: "High",
    inquiry: "Looking for a custom L-shaped sofa for a new apartment. Needs to be delivered by end of the month.",
    serviceRequested: "L-shaped Sofa",
    attachments: [],
  },
  {
    id: "LED-2",
    label: "Alpha Solutions PLC",
    leadType: "company",
    companyName: "Alpha Solutions PLC",
    companyContactName: "Alex Smith",
    companyContactEmail: "alex.smith@alphasolutions.com",
    companyContactJobTitle: "Head of Procurement",
    phonePrimary: "+251912345678",
    email: "",
    address: "Meskel Flower, Addis Ababa",
    assignedTo: "Liya - Designer",
    leadSource: "Referral",
    referredBy: "John Appleseed",
    status: "New",
    priority: "Medium",
    inquiry: "Full office fit-out for their new headquarters.",
    serviceRequested: "Office Fit-Out",
    attachments: [],
  },
];

export const initialLeadState = {
  leadType: "individual",
  firstName: "", lastName: "",
  companyName: "", companyContactName: "", companyContactEmail: "", companyContactJobTitle: "",
  phonePrimary: "", email: "", address: "",
  assignedTo: "", leadSource: "", referredBy: "",
  status: "New", priority: "Medium",
  inquiry: "", serviceRequested: "", attachments: []
};