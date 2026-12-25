// Fictional sample data only
export const seed = {
  patients: [
    { id: 1, name: 'Sample Patient A', age: 34, phone: '00000 00001' },
    { id: 2, name: 'Sample Patient B', age: 58, phone: '00000 00002' },
  ],
  doctors: [
    { id: 1, name: 'Dr. Sample One', department: 'Cardiology' },
    { id: 2, name: 'Dr. Sample Two', department: 'General Medicine' },
  ],
  appointments: [{ id: 1, patient: 'Sample Patient A', doctor: 'Dr. Sample One', date: '2027-01-05', status: 'Scheduled' }],
  billing: [{ id: 1, patient: 'Sample Patient B', amount: 1500, status: 'Unpaid' }],
};

export const modules = {
  patients: { label: 'Patients', single: 'patient', fields: [['name', 'Name'], ['age', 'Age', 'number'], ['phone', 'Phone']] },
  doctors: { label: 'Doctors', single: 'doctor', fields: [['name', 'Name'], ['department', 'Department']] },
  appointments: {
    label: 'Appointments', single: 'appointment',
    fields: [['patient', 'Patient', 'patients'], ['doctor', 'Doctor', 'doctors'], ['date', 'Date', 'date']],
    status: ['Scheduled', 'Completed'],
  },
  billing: {
    label: 'Billing', single: 'bill',
    fields: [['patient', 'Patient', 'patients'], ['amount', 'Amount (₹)', 'number']],
    status: ['Unpaid', 'Paid'],
  },
};
