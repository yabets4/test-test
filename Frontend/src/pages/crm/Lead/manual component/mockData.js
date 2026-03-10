// src/pages/crm/Lead/manual component/mockData.js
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

export const initialLeadState = {
  leadType: "individual",
  name: "",
  companyName: "", companyContactName: "", companyContactNumber: "", companyContactJobTitle: "",
  phonePrimary: "", email: "",
  billing_address: "", shipping_address: "",
  latitude: "", longitude: "",
  assignedTo: "", leadSource: "", referredBy: "",
  status: "New", priority: "Medium",
  inquiry: "", serviceRequested: "", attachments: []
};