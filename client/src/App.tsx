import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { AppShell } from './components/layout/AppShell';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { ClientsDirectory } from './pages/ClientsDirectory';
import { ClientProfile } from './pages/ClientProfile';
import { DataCollectionForm } from './pages/DataCollectionForm';
import { DataCollectionDetails } from './pages/DataCollectionDetails';
import { TechnicalKnowledgeCenter } from './pages/TechnicalKnowledgeCenter';
import { SoftwareTools } from './pages/SoftwareTools';
import { SqlScripts } from './pages/SqlScripts';
import { ChecklistsPage } from './pages/ChecklistsPage';
import { ChecklistBuilderPage } from './pages/ChecklistBuilderPage';
import { ChecklistExecutionPage } from './pages/ChecklistExecutionPage';
import { Settings } from './pages/Settings';

export const App: React.FC = () => {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Auth Route */}
            <Route path="/login" element={<Login />} />

            {/* Protected Application Routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={<AppShell />}>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />

                {/* Module 1: Clients & Data Collection Routes */}
                <Route path="/clients" element={<ClientsDirectory />} />
                <Route path="/clients/:id" element={<ClientProfile />} />
                <Route path="/clients/:id/data-collection/new" element={<DataCollectionForm />} />
                <Route path="/clients/:id/data-collection/:recordId/edit" element={<DataCollectionForm />} />
                <Route path="/clients/:id/data-collection/:recordId" element={<DataCollectionDetails />} />

                {/* Other Modules Placeholders */}
                <Route path="/knowledge-center" element={<TechnicalKnowledgeCenter />} />
                <Route path="/knowledge" element={<Navigate to="/knowledge-center" replace />} />
                <Route path="/software-tools" element={<SoftwareTools />} />
                <Route path="/software" element={<Navigate to="/software-tools" replace />} />
                <Route path="/sql-scripts" element={<SqlScripts />} />
                <Route path="/commands" element={<Navigate to="/sql-scripts" replace />} />
                <Route path="/checklists" element={<ChecklistsPage />} />
                <Route path="/checklists/new" element={<ChecklistBuilderPage />} />
                <Route path="/checklists/:id/edit" element={<ChecklistBuilderPage />} />
                <Route path="/checklist-executions/:id" element={<ChecklistExecutionPage />} />
                <Route path="/settings" element={<Settings />} />
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
};

export default App;
