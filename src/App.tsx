import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ToastBanner } from './components/common/ToastBanner';
import { LoginScreen } from './screens/auth/LoginScreen';
import { AdminDashboard } from './screens/admin/AdminDashboard';
import { AdminProfilesScreen } from './screens/admin/AdminProfilesScreen';
import { SignaturePadScreen } from './screens/admin/SignaturePadScreen';
import { ResidentsScreen } from './screens/admin/ResidentsScreen';
import { AddResidentScreen } from './screens/admin/AddResidentScreen';
import { GuardsScreen } from './screens/admin/GuardsScreen';
import { FinanceScreen } from './screens/admin/FinanceScreen';
import { IncomeScreen } from './screens/admin/IncomeScreen';
import { ApprovePaymentsScreen } from './screens/admin/ApprovePaymentsScreen';
import { ExpenseScreen } from './screens/admin/ExpenseScreen';
import { ManageMovementsScreen } from './screens/admin/ManageMovementsScreen';
import { AdminReportsScreen } from './screens/admin/AdminReportsScreen';
import { ResidentDashboard } from './screens/resident/ResidentDashboard';
import { ResidentPaymentsMenuScreen } from './screens/resident/ResidentPaymentsMenuScreen';
import { UploadPaymentScreen } from './screens/resident/UploadPaymentScreen';
import { PaymentHistoryScreen } from './screens/resident/PaymentHistoryScreen';
import { GuardOnDutyScreen } from './screens/resident/GuardOnDutyScreen';
import { ResidentProfileScreen } from './screens/resident/ResidentProfileScreen';
import { VisitorsScreen } from './screens/resident/VisitorsScreen';
import { AddVisitorScreen } from './screens/resident/AddVisitorScreen';
import { AdminVisitorListScreen } from './screens/common/AdminVisitorListScreen';
import { ResidentVisitorCalendarScreen } from './screens/common/ResidentVisitorCalendarScreen';
import { VisitorHistoryScreen } from './screens/common/VisitorHistoryScreen';
import { ViewReportsScreen } from './screens/common/ViewReportsScreen';
import { GuardDashboard } from './screens/guard/GuardDashboard';
import { GuardVisitorRegistrationScreen } from './screens/guard/GuardVisitorRegistrationScreen';
import { ActiveVisitorsScreen } from './screens/guard/ActiveVisitorsScreen';
import { GuardUploadScreen } from './screens/guard/GuardUploadScreen';
import { GuardReportsListScreen } from './screens/guard/GuardReportsListScreen';
import { GuardResidentsScreen } from './screens/guard/GuardResidentsScreen';

function AppRouter() {
  const { isAuthenticated, currentUser, route } = useApp();

  if (!isAuthenticated || route.name === '/login') {
    return <LoginScreen />;
  }

  switch (route.name) {
    case '/admin':
      return <AdminDashboard />;
    case '/admin-profiles':
      return <AdminProfilesScreen />;
    case '/admin-signature':
      return <SignaturePadScreen />;
    case '/residents':
      return <ResidentsScreen />;
    case '/add-resident':
      return <AddResidentScreen />;
    case '/guards':
      return <GuardsScreen />;
    case '/finance':
      return <FinanceScreen />;
    case '/income':
      return <IncomeScreen />;
    case '/approve-payments':
      return <ApprovePaymentsScreen />;
    case '/expense':
      return <ExpenseScreen />;
    case '/manage-movements':
      return <ManageMovementsScreen />;
    case '/admin-reports':
      return <AdminReportsScreen />;
    case '/resident':
      return <ResidentDashboard />;
    case '/resident-payments-menu':
      return <ResidentPaymentsMenuScreen />;
    case '/upload-payment':
      return <UploadPaymentScreen />;
    case '/payment-history':
      return <PaymentHistoryScreen residentId={route.params?.residentId} />;
    case '/visitors':
      return <VisitorsScreen />;
    case '/add-visitor':
      return <AddVisitorScreen />;
    case '/guard-on-duty':
      return <GuardOnDutyScreen />;
    case '/resident-profile':
      return <ResidentProfileScreen />;
    case '/admin-visitors':
      return <AdminVisitorListScreen />;
    case '/resident-visitor-calendar':
      return (
        <ResidentVisitorCalendarScreen
          residentId={route.params?.residentId ?? currentUser?.id ?? '2'}
        />
      );
    case '/visitor-history':
      return <VisitorHistoryScreen />;
    case '/view-reports':
      return <ViewReportsScreen />;
    case '/guard':
      return <GuardDashboard />;
    case '/guard-visitor-registration':
      return <GuardVisitorRegistrationScreen />;
    case '/active-visitors':
      return <ActiveVisitorsScreen />;
    case '/guard-upload':
      return <GuardUploadScreen />;
    case '/guard-reports':
      return <GuardReportsListScreen />;
    case '/guard-residents':
      return <GuardResidentsScreen />;
    default:
      if (currentUser?.role === 'admin') return <AdminDashboard />;
      if (currentUser?.role === 'resident') return <ResidentDashboard />;
      if (currentUser?.role === 'guard') return <GuardDashboard />;
      return <LoginScreen />;
  }
}

export function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppRouter />
        <ToastBanner />
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;
