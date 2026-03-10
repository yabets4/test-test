// Mock data to simulate a backend API response
export const mockCustomers = [
  {
    id: "1",
    name: "Alex Johnson",
    email: "alex.johnson@example.com",
    phone: "+1-555-123-4567",
    photo: "https://images.unsplash.com/photo-1544723795-3fb6469e32a2?q=80&w=2671&auto=format&fit=crop",
    gender: "Male",
    birthday: "1990-05-15",
    company: {
      name: "Innovatech Solutions",
      industry: "Technology",
      size: "101-500 employees",
      location: "San Francisco, CA",
    },
    addresses: {
      billing: "456 Tech Drive, Suite 101, San Francisco, CA 94107",
      shipping: "456 Tech Drive, Suite 101, San Francisco, CA 94107",
    },
    tags: ["VIP", "High Value"],
  },
  {
    id: "2",
    name: "Maria Rodriguez",
    email: "maria.rodriguez@example.com",
    phone: "+1-555-987-6543",
    photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=2574&auto=format&fit=crop",
    gender: "Female",
    birthday: "1988-11-20",
    company: {
      name: "Global Finance Group",
      industry: "Finance",
      size: "5000+ employees",
      location: "New York, NY",
    },
    addresses: {
      billing: "789 Wall Street, 2nd Floor, New York, NY 10005",
      shipping: "789 Wall Street, 2nd Floor, New York, NY 10005",
    },
    tags: ["New Customer", "Corporate Client"],
  },
  {
    id: "3",
    name: "John Doe",
    email: "john.doe@example.com",
    phone: "+1-555-222-3333",
    photo: "https://images.unsplash.com/photo-1560250097-0b9c1481d2f6?q=80&w=2568&auto=format&fit=crop",
    gender: "Male",
    birthday: "1995-03-10",
    company: {
      name: "Marketing Pros",
      industry: "Marketing",
      size: "20-50 employees",
      location: "Austin, TX",
    },
    addresses: {
      billing: "123 Main Street, Austin, TX 78701",
      shipping: "123 Main Street, Austin, TX 78701",
    },
    tags: ["Marketing", "Partner"],
  }
];
