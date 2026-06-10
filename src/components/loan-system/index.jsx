import React, { useState } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import DashboardPage from './pages/DashboardPage';
import LoansPage from './pages/LoansPage';
import LoanProductsPage from './pages/LoanProductsPage';
import LoanWizardPage from './pages/LoanWizardPage';
import CustomersPage from './pages/CustomersPage';
import EMIPage from './pages/EMIPage';
import CollectionPage from './pages/CollectionPage';
import BranchesPage from './pages/BranchesPage';
import RecoveryPage from './pages/RecoveryPage';
import AccountingPage from './pages/AccountingPage';
import ReportsPage from './pages/ReportsPage';
import EmployeesPage from './pages/EmployeesPage';
import SettingsPage from './pages/SettingsPage';
import RBACPage from './pages/RBACPage';
import { COLORS } from './constants';

const pageMap = {
  dashboard: DashboardPage,
  loans: LoansPage,
  loanproducts: LoanProductsPage,
  loanwizard: LoanWizardPage,
  customers: CustomersPage,
  emi: EMIPage,
  collection: CollectionPage,
  branches: BranchesPage,
  recovery: RecoveryPage,
  accounting: AccountingPage,
  reports: ReportsPage,
  employees: EmployeesPage,
  rbac: RBACPage,
  settings: SettingsPage,
};

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const PageComponent = pageMap[activePage] || DashboardPage;

  const handleNewLoan = () => setActivePage('loanwizard');
  const handleLoanDone = () => setActivePage('loans');

  return (
    <div style={{ display: 'flex', height: '100vh', background: COLORS.bg, fontFamily: "'DM Sans', 'Segoe UI', sans-serif", overflow: 'hidden' }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,600;0,9..40,700;0,9..40,800;1,9..40,400&display=swap" rel="stylesheet" />
      <Sidebar active={activePage} setActive={setActivePage} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <TopBar page={activePage} onNewLoan={handleNewLoan} />
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <PageComponent onNewLoan={handleNewLoan} onDone={handleLoanDone} />
        </div>
      </div>
    </div>
  );
}
