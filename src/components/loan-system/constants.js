export const COLORS = {
  bg: "#0F1117",
  surface: "#161B27",
  card: "#1C2333",
  border: "#2A3349",
  accent: "#F59E0B",
  accentDim: "#92400E",
  green: "#10B981",
  red: "#EF4444",
  blue: "#3B82F6",
  purple: "#8B5CF6",
  text: "#F1F5F9",
  muted: "#64748B",
  subtle: "#94A3B8",
};

export const navItems = [
  { id: "dashboard", icon: "⬡", label: "Dashboard" },
  { id: "loans", icon: "◈", label: "Loan Applications" },
  { id: "loanproducts", icon: "◑", label: "Loan Products" },
  { id: "loanwizard", icon: "◐", label: "New Application" },
  { id: "customers", icon: "◎", label: "Customer Management" },
  { id: "emi", icon: "◇", label: "EMI Management" },
  { id: "collection", icon: "◆", label: "Collections" },
  { id: "employees", icon: "▣", label: "Employee Management" },
  { id: "branches", icon: "⬡", label: "Branches" },
  { id: "accounting", icon: "◰", label: "Accounting" },
  { id: "reports", icon: "▦", label: "Reports" },
  { id: "recovery", icon: "⚠", label: "Recovery" },
  { id: "rbac", icon: "⊛", label: "Roles & Permissions" },
  { id: "settings", icon: "◈", label: "Settings" },
];

export const mockMetrics = [
  { label: "Total Portfolio", value: "₹4.82 Cr", change: "+12.4%", up: true, sub: "Active loan book" },
  { label: "Active Loans", value: "1,284", change: "+8.2%", up: true, sub: "Across all branches" },
  { label: "Today's Collection", value: "₹3.4 L", change: "+5.1%", up: true, sub: "94 transactions" },
  { label: "Overdue Loans", value: "127", change: "+2.1%", up: false, sub: "Requiring attention" },
  { label: "Pending Applications", value: "56", change: "-3.2%", up: true, sub: "Awaiting review" },
  { label: "NPA Accounts", value: "23", change: "-1.4%", up: true, sub: "90+ days overdue" },
];

export const mockLoans = [
  { id: "LN-2024-001", customer: "Rajesh Kumar", type: "Personal", amount: "₹2,50,000", emi: "₹5,840", status: "Active", stage: "Approval", due: "2025-07-15", score: 742 },
  { id: "LN-2024-002", customer: "Priya Sharma", type: "Gold Loan", amount: "₹85,000", emi: "₹2,140", status: "Overdue", stage: "Credit Score", due: "2025-06-01", score: 618 },
  { id: "LN-2024-003", customer: "Amit Patel", type: "Business", amount: "₹12,00,000", emi: "₹28,400", status: "Active", stage: "Disbursed", due: "2025-07-20", score: 788 },
  { id: "LN-2024-004", customer: "Sunita Verma", type: "Vehicle", amount: "₹4,20,000", emi: "₹9,200", status: "Under Review", stage: "Field Check", due: "—", score: 701 },
  { id: "LN-2024-005", customer: "Deepak Singh", type: "Home", amount: "₹35,00,000", emi: "₹68,500", status: "Active", stage: "Approval", due: "2025-07-10", score: 812 },
  { id: "LN-2024-006", customer: "Meena Joshi", type: "Education", amount: "₹6,00,000", emi: "₹11,200", status: "Closed", stage: "Disbursed", due: "—", score: 756 },
  { id: "LN-2024-007", customer: "Vikram Nair", type: "Salary", amount: "₹1,80,000", emi: "₹4,100", status: "Defaulter", stage: "Overdue", due: "2025-05-01", score: 549 },
  { id: "LN-2024-008", customer: "Lakshmi Iyer", type: "Personal", amount: "₹3,00,000", emi: "₹7,200", status: "Active", stage: "Credit Score", due: "2025-07-18", score: 769 },
];

export const loanWorkflowStages = [
  'Submitted',
  'Doc Verify',
  'Field Check',
  'Credit Score',
  'Approval',
  'Disbursed',
];

export const loanStageColor = (stage) => {
  if (stage === 'Submitted') return { bg: '#312e81', text: '#818cf8' };
  if (stage === 'Doc Verify') return { bg: '#0f172a', text: '#38bdf8' };
  if (stage === 'Field Check') return { bg: '#1f2937', text: '#a855f7' };
  if (stage === 'Credit Score') return { bg: '#064e3b', text: '#34d399' };
  if (stage === 'Approval') return { bg: '#78350f', text: '#fbbf24' };
  if (stage === 'Disbursed') return { bg: '#092e20', text: '#6ee7b7' };
  return { bg: '#292524', text: '#a8a29e' };
};

export const mockCustomers = [
  { id: "C-001", name: "Rajesh Kumar", phone: "98765-43210", email: "rajesh.kumar@gmail.com", city: "Indore", state: "MP", address: "12 MG Road, Indore, MP 452001", gender: "Male", dob: "1985-03-12", occupation: "Salaried", income: "₹45,000/mo", creditScore: 742, loans: 2, outstanding: "₹2,50,000", kyc: "Verified", risk: "Low", branch: "Main Branch", status: "Active", joinedDate: "2022-01-15", aadhaar: "XXXX-XXXX-1234", pan: "ABCPK1234R" },
  { id: "C-002", name: "Priya Sharma", phone: "87654-32109", email: "priya.sharma@gmail.com", city: "Bhopal", state: "MP", address: "45 Arera Colony, Bhopal, MP 462016", gender: "Female", dob: "1990-07-22", occupation: "Salaried", income: "₹38,000/mo", creditScore: 618, loans: 1, outstanding: "₹85,000", kyc: "Verified", risk: "Medium", branch: "Main Branch", status: "Active", joinedDate: "2022-03-10", aadhaar: "XXXX-XXXX-2345", pan: "BCDQL2345S" },
  { id: "C-003", name: "Amit Patel", phone: "76543-21098", email: "amit.patel@gmail.com", city: "Indore", state: "MP", address: "78 Scheme 54, Indore, MP 452010", gender: "Male", dob: "1978-11-05", occupation: "Self-Employed", income: "₹90,000/mo", creditScore: 788, loans: 3, outstanding: "₹12,00,000", kyc: "Verified", risk: "Low", branch: "Vijay Nagar", status: "Active", joinedDate: "2021-08-20", aadhaar: "XXXX-XXXX-3456", pan: "CEFQM3456T" },
  { id: "C-004", name: "Sunita Verma", phone: "65432-10987", email: "sunita.verma@gmail.com", city: "Dewas", state: "MP", address: "23 Nanda Nagar, Dewas, MP 455001", gender: "Female", dob: "1992-05-18", occupation: "Salaried", income: "₹25,000/mo", creditScore: 520, loans: 1, outstanding: "₹4,20,000", kyc: "Pending", risk: "High", branch: "Dewas Road", status: "Active", joinedDate: "2023-02-14", aadhaar: "XXXX-XXXX-4567", pan: "DFGRN4567U" },
  { id: "C-005", name: "Deepak Singh", phone: "54321-09876", email: "deepak.singh@gmail.com", city: "Indore", state: "MP", address: "56 Palasia, Indore, MP 452001", gender: "Male", dob: "1972-09-30", occupation: "Business Owner", income: "₹1,50,000/mo", creditScore: 812, loans: 2, outstanding: "₹35,00,000", kyc: "Verified", risk: "Low", branch: "Main Branch", status: "Active", joinedDate: "2020-11-05", aadhaar: "XXXX-XXXX-5678", pan: "EGHSO5678V" },
  { id: "C-006", name: "Vikram Nair", phone: "43210-98765", email: "vikram.nair@gmail.com", city: "Pithampur", state: "MP", address: "90 Industrial Area, Pithampur, MP 454774", gender: "Male", dob: "1988-01-14", occupation: "Salaried", income: "₹32,000/mo", creditScore: 549, loans: 1, outstanding: "₹1,80,000", kyc: "Verified", risk: "High", branch: "Pithampur", status: "Active", joinedDate: "2022-07-22", aadhaar: "XXXX-XXXX-6789", pan: "FHITP6789W" },
  { id: "C-007", name: "Meena Joshi", phone: "32109-87654", email: "meena.joshi@gmail.com", city: "Indore", state: "MP", address: "34 Rajwada Area, Indore, MP 452003", gender: "Female", dob: "1995-04-08", occupation: "Salaried", income: "₹28,000/mo", creditScore: 756, loans: 1, outstanding: "₹6,00,000", kyc: "Verified", risk: "Low", branch: "Main Branch", status: "Active", joinedDate: "2023-04-01", aadhaar: "XXXX-XXXX-7890", pan: "GIJUQ7890X" },
  { id: "C-008", name: "Sanjay Mehta", phone: "21098-76543", email: "sanjay.mehta@gmail.com", city: "Bhopal", state: "MP", address: "67 MP Nagar, Bhopal, MP 462011", gender: "Male", dob: "1980-12-25", occupation: "Self-Employed", income: "₹75,000/mo", creditScore: 702, loans: 2, outstanding: "₹8,50,000", kyc: "Verified", risk: "Medium", branch: "Main Branch", status: "Active", joinedDate: "2021-05-17", aadhaar: "XXXX-XXXX-8901", pan: "HJKVR8901Y" },
  { id: "C-009", name: "Lakshmi Iyer", phone: "10987-65432", email: "lakshmi.iyer@gmail.com", city: "Indore", state: "MP", address: "11 Sapna Sangeeta, Indore, MP 452001", gender: "Female", dob: "1993-08-19", occupation: "Salaried", income: "₹42,000/mo", creditScore: 769, loans: 1, outstanding: "₹3,00,000", kyc: "Verified", risk: "Low", branch: "Vijay Nagar", status: "Active", joinedDate: "2022-10-08", aadhaar: "XXXX-XXXX-9012", pan: "IKLWS9012Z" },
  { id: "C-010", name: "Ravi Gupta", phone: "90876-54321", email: "ravi.gupta@gmail.com", city: "Dewas", state: "MP", address: "88 Station Road, Dewas, MP 455001", gender: "Male", dob: "1975-06-03", occupation: "Business Owner", income: "₹60,000/mo", creditScore: 488, loans: 1, outstanding: "₹7,50,000", kyc: "Pending", risk: "High", branch: "Dewas Road", status: "Inactive", joinedDate: "2023-01-20", aadhaar: "XXXX-XXXX-0123", pan: "JLMXT0123A" },
  { id: "C-011", name: "Ananya Singh", phone: "89765-43210", email: "ananya.singh@gmail.com", city: "Indore", state: "MP", address: "22 Vijay Nagar, Indore, MP 452010", gender: "Female", dob: "1998-02-14", occupation: "Salaried", income: "₹22,000/mo", creditScore: 680, loans: 0, outstanding: "₹0", kyc: "Verified", risk: "Low", branch: "Vijay Nagar", status: "Active", joinedDate: "2024-01-10", aadhaar: "XXXX-XXXX-1122", pan: "KMNYU1234B" },
  { id: "C-012", name: "Kiran Patel", phone: "78654-32109", email: "kiran.patel@gmail.com", city: "Pithampur", state: "MP", address: "45 Phase 2, Pithampur, MP 454774", gender: "Male", dob: "1983-10-07", occupation: "Self-Employed", income: "₹55,000/mo", creditScore: 721, loans: 2, outstanding: "₹9,20,000", kyc: "Verified", risk: "Medium", branch: "Pithampur", status: "Active", joinedDate: "2021-12-01", aadhaar: "XXXX-XXXX-2233", pan: "LNOZV2345C" },
  { id: "C-013", name: "Pooja Agarwal", phone: "67543-21098", email: "pooja.agarwal@gmail.com", city: "Indore", state: "MP", address: "91 Scheme 78, Indore, MP 452010", gender: "Female", dob: "1991-07-29", occupation: "Salaried", income: "₹35,000/mo", creditScore: 748, loans: 1, outstanding: "₹4,50,000", kyc: "Verified", risk: "Low", branch: "Main Branch", status: "Active", joinedDate: "2022-06-15", aadhaar: "XXXX-XXXX-3344", pan: "MOPAW3456D" },
  { id: "C-014", name: "Suresh Sharma", phone: "56432-10987", email: "suresh.sharma@gmail.com", city: "Bhopal", state: "MP", address: "17 New Market, Bhopal, MP 462003", gender: "Male", dob: "1970-03-11", occupation: "Government Employee", income: "₹55,000/mo", creditScore: 810, loans: 1, outstanding: "₹18,00,000", kyc: "Verified", risk: "Low", branch: "Main Branch", status: "Active", joinedDate: "2020-04-22", aadhaar: "XXXX-XXXX-4455", pan: "NPQBX4567E" },
  { id: "C-015", name: "Nisha Malhotra", phone: "45321-09876", email: "nisha.malhotra@gmail.com", city: "Indore", state: "MP", address: "63 South Tukoganj, Indore, MP 452001", gender: "Female", dob: "1996-11-18", occupation: "Salaried", income: "₹30,000/mo", creditScore: 601, loans: 1, outstanding: "₹1,50,000", kyc: "Pending", risk: "Medium", branch: "Vijay Nagar", status: "Active", joinedDate: "2023-09-05", aadhaar: "XXXX-XXXX-5566", pan: "OQRCY5678F" },
];

export const mockEMI = [
  { customer: "Rajesh Kumar", loanId: "LN-2024-001", due: "Jul 15, 2025", amount: "₹5,840", status: "Upcoming", days: 7 },
  { customer: "Priya Sharma", loanId: "LN-2024-002", due: "Jun 01, 2025", amount: "₹2,140", status: "Overdue", days: -37 },
  { customer: "Amit Patel", loanId: "LN-2024-003", due: "Jul 20, 2025", amount: "₹28,400", status: "Upcoming", days: 12 },
  { customer: "Deepak Singh", loanId: "LN-2024-005", due: "Jul 10, 2025", amount: "₹68,500", status: "Upcoming", days: 2 },
  { customer: "Vikram Nair", loanId: "LN-2024-007", due: "May 01, 2025", amount: "₹4,100", status: "Defaulted", days: -68 },
  { customer: "Lakshmi Iyer", loanId: "LN-2024-008", due: "Jul 18, 2025", amount: "₹7,200", status: "Upcoming", days: 10 },
];

export const mockCollections = [
  { agent: "Ravi Menon", route: "Sector 12-15", assigned: 18, collected: 16, amount: "₹1,24,800", efficiency: 89 },
  { agent: "Sonal Gupta", route: "Old City", assigned: 22, collected: 20, amount: "₹98,400", efficiency: 91 },
  { agent: "Harish Reddy", route: "Industrial Zone", assigned: 12, collected: 10, amount: "₹2,14,000", efficiency: 83 },
  { agent: "Kavya Nair", route: "Residential East", assigned: 25, collected: 24, amount: "₹87,600", efficiency: 96 },
];

export const mockBranches = [
  { id: "BR-001", code: "IND-MAIN", name: "Main Branch", city: "Indore", state: "MP", address: "1 AB Road, Indore, MP 452001", phone: "0731-4001234", email: "main@loansphere.in", manager: "Suresh Agarwal", managerId: "EMP-001", staff: 14, activeLoans: 342, collection: "₹12.4 L", target: 85, status: "Active", openedDate: "2018-04-01" },
  { id: "BR-002", code: "IND-VIJAY", name: "Vijay Nagar", city: "Indore", state: "MP", address: "22 Scheme 54, Vijay Nagar, Indore, MP 452010", phone: "0731-4002345", email: "vijay@loansphere.in", manager: "Kavitha Rao", managerId: "EMP-002", staff: 8, activeLoans: 198, collection: "₹7.8 L", target: 92, status: "Active", openedDate: "2019-06-15" },
  { id: "BR-003", code: "DEW-ROAD", name: "Dewas Road", city: "Dewas", state: "MP", address: "45 Dewas Road, Dewas, MP 455001", phone: "07272-401234", email: "dewas@loansphere.in", manager: "Prakash Tiwari", managerId: "EMP-003", staff: 6, activeLoans: 145, collection: "₹5.2 L", target: 78, status: "Active", openedDate: "2020-02-10" },
  { id: "BR-004", code: "PTH-MAIN", name: "Pithampur", city: "Pithampur", state: "MP", address: "90 Industrial Area, Pithampur, MP 454774", phone: "07223-401234", email: "pithampur@loansphere.in", manager: "Anita Saxena", managerId: "EMP-004", staff: 5, activeLoans: 89, collection: "₹3.1 L", target: 71, status: "Active", openedDate: "2021-01-05" },
  { id: "BR-005", code: "IND-PAL", name: "Palasia", city: "Indore", state: "MP", address: "78 Palasia Square, Indore, MP 452001", phone: "0731-4003456", email: "palasia@loansphere.in", manager: "Rohit Kumar", managerId: "EMP-009", staff: 7, activeLoans: 121, collection: "₹4.9 L", target: 82, status: "Active", openedDate: "2021-08-20" },
  { id: "BR-006", code: "BHO-CTR", name: "Bhopal Central", city: "Bhopal", state: "MP", address: "12 New Market, Bhopal, MP 462003", phone: "0755-4001234", email: "bhopal@loansphere.in", manager: "Divya Sharma", managerId: "EMP-010", staff: 10, activeLoans: 215, collection: "₹8.6 L", target: 88, status: "Active", openedDate: "2020-10-01" },
  { id: "BR-007", code: "JAB-MAIN", name: "Jabalpur", city: "Jabalpur", state: "MP", address: "34 Napier Town, Jabalpur, MP 482001", phone: "0761-4001234", email: "jabalpur@loansphere.in", manager: "Manish Soni", managerId: "EMP-013", staff: 6, activeLoans: 98, collection: "₹3.8 L", target: 68, status: "Active", openedDate: "2022-03-15" },
  { id: "BR-008", code: "GWL-MAIN", name: "Gwalior", city: "Gwalior", state: "MP", address: "56 City Centre, Gwalior, MP 474011", phone: "0751-4001234", email: "gwalior@loansphere.in", manager: "Sneha Gupta", managerId: "EMP-014", staff: 5, activeLoans: 76, collection: "₹2.9 L", target: 61, status: "Inactive", openedDate: "2023-07-01" },
];

export const monthlyData = [
  { month: "Jan", disbursed: 42, collected: 38, overdue: 4 },
  { month: "Feb", disbursed: 58, collected: 52, overdue: 6 },
  { month: "Mar", disbursed: 71, collected: 65, overdue: 8 },
  { month: "Apr", disbursed: 63, collected: 60, overdue: 5 },
  { month: "May", disbursed: 89, collected: 82, overdue: 9 },
  { month: "Jun", disbursed: 76, collected: 71, overdue: 7 },
];

export const loanTypeData = [
  { type: "Personal", count: 412, pct: 32, color: "#F59E0B" },
  { type: "Gold", count: 287, pct: 22, color: "#10B981" },
  { type: "Business", count: 198, pct: 15, color: "#3B82F6" },
  { type: "Vehicle", count: 176, pct: 14, color: "#8B5CF6" },
  { type: "Home", count: 143, pct: 11, color: "#EF4444" },
  { type: "Other", count: 68, pct: 6, color: "#64748B" },
];

export const approvalStages = [
  { stage: "Submitted", count: 56, color: "#3B82F6" },
  { stage: "Doc Verify", count: 44, color: "#8B5CF6" },
  { stage: "Field Check", count: 38, color: "#F59E0B" },
  { stage: "Credit Score", count: 31, color: "#F97316" },
  { stage: "Approval", count: 24, color: "#10B981" },
];

export const statusColor = (s) => {
  if (s === "Active") return { bg: "#064E3B", text: "#10B981" };
  if (s === "Overdue" || s === "Defaulter" || s === "Defaulted") return { bg: "#450A0A", text: "#EF4444" };
  if (s === "Closed") return { bg: "#1E3A2F", text: "#34D399" };
  if (s === "Under Review") return { bg: "#1E1B4B", text: "#818CF8" };
  return { bg: "#292524", text: "#A8A29E" };
};

export const riskColor = (r) => {
  if (r === "Low") return { bg: "#064E3B", text: "#10B981" };
  if (r === "Medium") return { bg: "#451A03", text: "#F59E0B" };
  if (r === "High") return { bg: "#450A0A", text: "#EF4444" };
  return { bg: "#1E293B", text: "#94A3B8" };
};

export const kycColor = (k) => {
  if (k === "Verified") return { bg: "#064E3B", text: "#10B981" };
  return { bg: "#451A03", text: "#F59E0B" };
};

export const employeeStatusColor = (s) => {
  if (s === "Active") return { bg: "#064E3B", text: "#10B981" };
  if (s === "On Leave") return { bg: "#451A03", text: "#F59E0B" };
  if (s === "Inactive") return { bg: "#1E293B", text: "#94A3B8" };
  if (s === "Suspended") return { bg: "#450A0A", text: "#EF4444" };
  return { bg: "#1E293B", text: "#94A3B8" };
};

export const branchStatusColor = (s) => {
  if (s === "Active") return { bg: "#064E3B", text: "#10B981" };
  return { bg: "#1E293B", text: "#94A3B8" };
};

export const productStatusColor = (s) => {
  if (s === "Active") return { bg: "#064E3B", text: "#10B981" };
  return { bg: "#1E293B", text: "#94A3B8" };
};

export const mockLoanProducts = [
  { id: "LP-001", name: "Personal Loan Standard", type: "Personal", minAmount: 50000, maxAmount: 500000, interestRate: 12.5, tenure: "12–60", processingFee: 1.5, eligibility: "Salaried", description: "Standard personal loan for salaried individuals with stable income.", status: "Active", createdAt: "2020-01-01", disbursedCount: 412 },
  { id: "LP-002", name: "Personal Loan Premium", type: "Personal", minAmount: 100000, maxAmount: 2500000, interestRate: 10.5, tenure: "12–84", processingFee: 1.0, eligibility: "Salaried / Self-Employed", description: "Premium personal loan for high-income borrowers with excellent credit score.", status: "Active", createdAt: "2020-06-01", disbursedCount: 98 },
  { id: "LP-003", name: "Gold Loan Classic", type: "Gold Loan", minAmount: 20000, maxAmount: 2000000, interestRate: 9.5, tenure: "6–24", processingFee: 0.5, eligibility: "All", description: "Loan against gold ornaments and jewelry. Quick processing within 24 hours.", status: "Active", createdAt: "2019-11-01", disbursedCount: 287 },
  { id: "LP-004", name: "Business Loan SME", type: "Business", minAmount: 100000, maxAmount: 5000000, interestRate: 14.0, tenure: "12–60", processingFee: 2.0, eligibility: "Business Owner (2+ years)", description: "Loan for small and medium enterprises to meet working capital or expansion needs.", status: "Active", createdAt: "2020-03-15", disbursedCount: 198 },
  { id: "LP-005", name: "Vehicle Loan Standard", type: "Vehicle", minAmount: 50000, maxAmount: 1500000, interestRate: 11.0, tenure: "12–84", processingFee: 1.5, eligibility: "Salaried / Self-Employed", description: "Loan for purchase of new or used vehicles including two-wheelers and four-wheelers.", status: "Active", createdAt: "2020-01-01", disbursedCount: 176 },
  { id: "LP-006", name: "Home Loan Basic", type: "Home", minAmount: 500000, maxAmount: 10000000, interestRate: 8.5, tenure: "60–240", processingFee: 1.0, eligibility: "Salaried / Government Employee", description: "Affordable home loan for purchase of residential property.", status: "Active", createdAt: "2019-08-01", disbursedCount: 143 },
  { id: "LP-007", name: "Education Loan", type: "Education", minAmount: 100000, maxAmount: 2000000, interestRate: 9.0, tenure: "12–84", processingFee: 0.0, eligibility: "Students (18–35 years)", description: "Education loan for higher studies in India and abroad. Moratorium period available.", status: "Active", createdAt: "2021-01-01", disbursedCount: 68 },
  { id: "LP-008", name: "Salary Advance", type: "Salary", minAmount: 10000, maxAmount: 500000, interestRate: 18.0, tenure: "3–12", processingFee: 2.5, eligibility: "Salaried (min ₹15,000/mo)", description: "Short-term salary advance loan for immediate financial needs.", status: "Inactive", createdAt: "2022-04-01", disbursedCount: 31 },
];

export const mockEmployees = [
  { id: "EMP-001", name: "Suresh Agarwal", email: "suresh.a@loansphere.in", phone: "98765-11111", gender: "Male", role: "Branch Manager", department: "Operations", branch: "Main Branch", status: "Active", joiningDate: "2019-06-01", salary: "₹65,000", targets: 100, performance: 92, avatar: "SA" },
  { id: "EMP-002", name: "Kavitha Rao", email: "kavitha.r@loansphere.in", phone: "87654-22222", gender: "Female", role: "Branch Manager", department: "Operations", branch: "Vijay Nagar", status: "Active", joiningDate: "2019-09-15", salary: "₹58,000", targets: 100, performance: 96, avatar: "KR" },
  { id: "EMP-003", name: "Prakash Tiwari", email: "prakash.t@loansphere.in", phone: "76543-33333", gender: "Male", role: "Branch Manager", department: "Operations", branch: "Dewas Road", status: "Active", joiningDate: "2020-02-01", salary: "₹52,000", targets: 100, performance: 81, avatar: "PT" },
  { id: "EMP-004", name: "Anita Saxena", email: "anita.s@loansphere.in", phone: "65432-44444", gender: "Female", role: "Branch Manager", department: "Operations", branch: "Pithampur", status: "Active", joiningDate: "2021-01-10", salary: "₹48,000", targets: 100, performance: 74, avatar: "AS" },
  { id: "EMP-005", name: "Ravi Menon", email: "ravi.m@loansphere.in", phone: "54321-55555", gender: "Male", role: "Field Agent", department: "Collections", branch: "Main Branch", status: "Active", joiningDate: "2020-07-15", salary: "₹28,000", targets: 18, performance: 89, avatar: "RM" },
  { id: "EMP-006", name: "Sonal Gupta", email: "sonal.g@loansphere.in", phone: "43210-66666", gender: "Female", role: "Field Agent", department: "Collections", branch: "Vijay Nagar", status: "Active", joiningDate: "2021-03-20", salary: "₹26,000", targets: 22, performance: 91, avatar: "SG" },
  { id: "EMP-007", name: "Harish Reddy", email: "harish.r@loansphere.in", phone: "32109-77777", gender: "Male", role: "Field Agent", department: "Collections", branch: "Dewas Road", status: "On Leave", joiningDate: "2021-08-05", salary: "₹24,000", targets: 12, performance: 83, avatar: "HR" },
  { id: "EMP-008", name: "Kavya Nair", email: "kavya.n@loansphere.in", phone: "21098-88888", gender: "Female", role: "Field Agent", department: "Collections", branch: "Main Branch", status: "Active", joiningDate: "2022-01-10", salary: "₹25,000", targets: 25, performance: 96, avatar: "KN" },
  { id: "EMP-009", name: "Pradeep Kumar", email: "pradeep.k@loansphere.in", phone: "10987-99999", gender: "Male", role: "Credit Officer", department: "Credit", branch: "Main Branch", status: "Active", joiningDate: "2019-12-01", salary: "₹42,000", targets: 50, performance: 88, avatar: "PK" },
  { id: "EMP-010", name: "Divya Sharma", email: "divya.s@loansphere.in", phone: "90876-00001", gender: "Female", role: "Credit Officer", department: "Credit", branch: "Bhopal Central", status: "Active", joiningDate: "2020-10-15", salary: "₹38,000", targets: 40, performance: 85, avatar: "DS" },
  { id: "EMP-011", name: "Mohan Das", email: "mohan.d@loansphere.in", phone: "89765-11112", gender: "Male", role: "Recovery Agent", department: "Recovery", branch: "Main Branch", status: "Active", joiningDate: "2021-05-20", salary: "₹22,000", targets: 15, performance: 78, avatar: "MD" },
  { id: "EMP-012", name: "Sunita Patel", email: "sunita.p@loansphere.in", phone: "78654-22223", gender: "Female", role: "Recovery Agent", department: "Recovery", branch: "Vijay Nagar", status: "Active", joiningDate: "2022-03-10", salary: "₹21,000", targets: 12, performance: 82, avatar: "SP" },
  { id: "EMP-013", name: "Rahul Joshi", email: "rahul.j@loansphere.in", phone: "67543-33334", gender: "Male", role: "Sales Executive", department: "Sales", branch: "Main Branch", status: "Active", joiningDate: "2022-09-01", salary: "₹30,000", targets: 30, performance: 94, avatar: "RJ" },
  { id: "EMP-014", name: "Preeti Singh", email: "preeti.s@loansphere.in", phone: "56432-44445", gender: "Female", role: "Sales Executive", department: "Sales", branch: "Vijay Nagar", status: "On Leave", joiningDate: "2023-01-15", salary: "₹28,000", targets: 25, performance: 87, avatar: "PS" },
  { id: "EMP-015", name: "Admin User", email: "admin@loansphere.in", phone: "45321-55556", gender: "Male", role: "Admin", department: "IT", branch: "Main Branch", status: "Active", joiningDate: "2018-01-01", salary: "₹75,000", targets: 0, performance: 100, avatar: "AU" },
];
