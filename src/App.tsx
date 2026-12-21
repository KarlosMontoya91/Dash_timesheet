import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Shell } from '@/components/Shell';
import { OverviewPage } from '@/features/overview/OverviewPage';
import { ActivityPage } from '@/features/activity/ActivityPage';
import { ManagePage } from '@/features/manage/ManagePage';
import { ProgramPage } from '@/features/program/ProgramPage';
import { AccountPage } from '@/features/account/AccountPage';
import { ReportsPage } from '@/features/reports/ReportsPage';
import { DealsPage } from '@/features/deals/DealsPage';
import { SchedulePage } from '@/features/schedule/SchedulePage';
import { MessagesPage } from '@/features/messages/MessagesPage';
import { InvoicesPage } from '@/features/invoices/InvoicesPage';
import { ContactsPage } from '@/features/contacts/ContactsPage';
import { SavingsPage } from '@/features/savings/SavingsPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { HelpCenterPage } from '@/features/help/HelpCenterPage';

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Shell>
        {(shell) => (
          <Routes>
            <Route path="/" element={<Navigate to="/overview" replace />} />
            <Route path="/overview" element={<OverviewPage shell={shell} />} />
            <Route path="/activity" element={<ActivityPage shell={shell} />} />
            <Route path="/manage" element={<ManagePage />} />
            <Route path="/program" element={<ProgramPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/deals" element={<DealsPage />} />
            <Route path="/schedule" element={<SchedulePage />} />
            <Route path="/messages" element={<MessagesPage />} />
            <Route path="/invoices" element={<InvoicesPage />} />
            <Route path="/contacts" element={<ContactsPage shell={shell} />} />
            <Route path="/savings" element={<SavingsPage />} />
            <Route path="/settings" element={<SettingsPage shell={shell} />} />
            <Route path="/help" element={<HelpCenterPage />} />
            <Route path="*" element={<Navigate to="/overview" replace />} />
          </Routes>
        )}
      </Shell>
    </BrowserRouter>
  );
}

export default App;
