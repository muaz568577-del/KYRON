import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { KyronProvider, useKyron } from './context/KyronContext';
import { LandingPage } from './pages/LandingPage';
import { AppShell } from './pages/app/AppShell';
import { AdminPage } from './pages/AdminPage';
import { DataPage } from './pages/DataPage';
import { SecurityPage } from './pages/SecurityPage';
import { AuditPage } from './pages/AuditPage';
import { ArchitecturePage } from './pages/ArchitecturePage';
import { DecksPage } from './pages/DecksPage';
import { DocsPage, PromptPage } from './pages/DocsPromptPage';

const DemoUserEntry: React.FC = () => {
  const { setPersona } = useKyron();
  useEffect(() => {
    setPersona('seller');
  }, []);
  return <AppShell guidedBanner />;
};

const DemoAdminEntry: React.FC = () => {
  const { setPersona } = useKyron();
  useEffect(() => {
    setPersona('admin');
  }, []);
  return <AdminPage />;
};

export function App() {
  return (
    <KyronProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/app" element={<AppShell />} />
          <Route path="/demo-user" element={<DemoUserEntry />} />
          <Route path="/demo-admin" element={<DemoAdminEntry />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/data" element={<DataPage />} />
          <Route path="/security" element={<SecurityPage />} />
          <Route path="/audit" element={<AuditPage />} />
          <Route path="/architecture" element={<ArchitecturePage />} />
          <Route path="/presentation" element={<DecksPage mode="presentation" />} />
          <Route path="/pitchdeck" element={<DecksPage mode="pitchdeck" />} />
          <Route path="/docs" element={<DocsPage />} />
          <Route path="/prompt" element={<PromptPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </KyronProvider>
  );
}

export default App;
