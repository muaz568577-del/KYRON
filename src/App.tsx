import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { KyronProvider, useKyron } from './context/KyronContext';
import { AdminPage } from './pages/AdminPage';
import { ArchitecturePage, AuditPage } from './pages/ArchitectureAndAuditPages';
import { DataPage, SecurityPage } from './pages/DataAndSecurityPages';
import { DocsPage, PitchDeckPage, PresentationPage, PromptPage } from './pages/DecksAndDocsPages';
import { LandingPage } from './pages/LandingPage';
import { WorkspacePage } from './pages/WorkspacePage';

const DemoUserRoute: React.FC = () => {
  const { setPersona, persona } = useKyron();
  useEffect(() => {
    if (persona !== 'seller') setPersona('seller');
  }, []);
  return <WorkspacePage initialTab="inbox" />;
};

const DemoAdminRoute: React.FC = () => {
  const { setPersona, persona } = useKyron();
  useEffect(() => {
    if (persona !== 'admin') setPersona('admin');
  }, []);
  return <AdminPage demoBanner />;
};

export function App() {
  return (
    <KyronProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/app" element={<WorkspacePage />} />
          <Route path="/demo-user" element={<DemoUserRoute />} />
          <Route path="/demo-admin" element={<DemoAdminRoute />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/data" element={<DataPage />} />
          <Route path="/security" element={<SecurityPage />} />
          <Route path="/architecture" element={<ArchitecturePage />} />
          <Route path="/presentation" element={<PresentationPage />} />
          <Route path="/pitchdeck" element={<PitchDeckPage />} />
          <Route path="/audit" element={<AuditPage />} />
          <Route path="/docs" element={<DocsPage />} />
          <Route path="/prompt" element={<PromptPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </KyronProvider>
  );
}

export default App;
