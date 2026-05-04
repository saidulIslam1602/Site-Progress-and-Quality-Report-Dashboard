import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import ProgressTracker from './pages/ProgressTracker';
import ActionItems from './pages/ActionItems';
import RiskRegister from './pages/RiskRegister';
import QualityRegister from './pages/QualityRegister';
import ReportingEngine from './pages/ReportingEngine';
import DatasetBuilder from './pages/DatasetBuilder';
import MeetingMinutes from './pages/MeetingMinutes';
import DocumentHub from './pages/DocumentHub';
import TemplateLibrary from './pages/TemplateLibrary';
import PowerBIIntegration from './pages/PowerBIIntegration';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="progress" element={<ProgressTracker />} />
          <Route path="actions" element={<ActionItems />} />
          <Route path="risks" element={<RiskRegister />} />
          <Route path="quality" element={<QualityRegister />} />
          <Route path="reports" element={<ReportingEngine />} />
          <Route path="datasets" element={<DatasetBuilder />} />
          <Route path="meetings" element={<MeetingMinutes />} />
          <Route path="documents" element={<DocumentHub />} />
          <Route path="templates" element={<TemplateLibrary />} />
          <Route path="powerbi" element={<PowerBIIntegration />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
