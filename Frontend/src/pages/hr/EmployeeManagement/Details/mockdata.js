// mockdata/mockdata.js

export const inlineMockEmployees = [
  {
      id: 'emp-001',
      fullName: 'Abebe Kebede',
      employeeId: 'emp-001',
      jobTitle: 'Software Engineer',
      department: 'Engineering',
      status: 'active',
      profilePhoto: 'https://placehold.co/150x150/E0F2F7/334155?text=AK',
      dateOfBirth: '1990-05-15',
      gender: 'Male',
      nationality: 'Ethiopian',
      maritalStatus: 'Single',
      email: 'abebe.kebede@example.com',
      phoneNumber: '+251911223344',
      address: 'Addis Ababa, Ethiopia',
      hireDate: '2020-01-20',
      workLocation: 'Head Office',
      reportsTo: 'Aisha Ahmed',
      employeeType: 'Full-time',
      contractType: 'Permanent',
      emergencyContacts: [
          { name: 'Abebech Kebede', relationship: 'Mother', phone: '+251911556677' },
      ],
      skills: ['React', 'Node.js', 'AWS', 'Python', 'Tailwind CSS'],
      certifications: [
          { name: 'AWS Certified Developer', issuedBy: 'Amazon', expiryDate: '2026-03-01' },
          { name: 'Professional Scrum Master', issuedBy: 'Scrum.org', expiryDate: '2024-11-20' },
      ],
      documents: [
          { name: 'CV_Abebe_Kebede.pdf', type: 'Resume', url: '#' },
          { name: 'Passport_Copy.jpg', type: 'ID Document', url: '#' },
      ],
      payroll: {
          baseSalary: 35000,
          payFrequency: 'Monthly',
          bankAccount: '1000123456789',
      },
      attendanceSummary: {
          presentDays: 20,
          lateOccasions: 2,
          absentDays: 1,
      },
      leaveBalances: [
          { type: 'Annual Leave', remainingDays: 15, totalDays: 20 },
          { type: 'Sick Leave', remainingDays: 5, totalDays: 10 },
      ],
      performance: {
          lastReviewDate: '2024-06-15',
          overallRating: 'Exceeds Expectations',
          feedbackCountLast30Days: 5,
      },
      assignedAssets: [
          { name: 'Laptop', serialNumber: 'LAPT-12345', assignedDate: '2020-01-25' },
          { name: 'Mobile Phone', serialNumber: 'PHN-67890', assignedDate: '2020-01-26' },
      ],
  },
  {
      id: '456',
      fullName: 'Tsehay Demeke',
      employeeId: 'EMP-002',
      jobTitle: 'Senior UI/UX Designer',
      department: 'Design',
      status: 'inactive',
      profilePhoto: 'https://placehold.co/150x150/F8E7F0/9B59B6?text=TD',
      dateOfBirth: '1992-10-22',
      gender: 'Female',
      nationality: 'Ethiopian',
      maritalStatus: 'Married',
      email: 'tsehay.demeke@example.com',
      phoneNumber: '+251912345678',
      address: 'Bole, Addis Ababa, Ethiopia',
      hireDate: '2019-03-10',
      workLocation: 'Remote',
      reportsTo: 'Bruk Asrat',
      employeeType: 'Full-time',
      contractType: 'Permanent',
      emergencyContacts: [
          { name: 'Yonas Demeke', relationship: 'Husband', phone: '+251912987654' },
      ],
      skills: ['Figma', 'Sketch', 'Adobe XD', 'User Research', 'Prototyping'],
      certifications: [
          { name: 'Google UX Design Professional', issuedBy: 'Coursera', expiryDate: '2025-01-10' },
      ],
      documents: [
          { name: 'Portfolio_Tsehay.pdf', type: 'Portfolio', url: '#' },
      ],
      payroll: {
          baseSalary: 42000,
          payFrequency: 'Bi-Weekly',
          bankAccount: '1000987654321',
      },
      attendanceSummary: {
          presentDays: 18,
          lateOccasions: 0,
          absentDays: 2,
      },
      leaveBalances: [
          { type: 'Annual Leave', remainingDays: 8, totalDays: 20 },
          { type: 'Sick Leave', remainingDays: 10, totalDays: 10 },
      ],
      performance: {
          lastReviewDate: '2024-05-20',
          overallRating: 'Meets Expectations',
          feedbackCountLast30Days: 1,
      },
      assignedAssets: [
          { name: 'MacBook Pro', serialNumber: 'MBP-56789', assignedDate: '2019-03-15' },
      ],
  },
];