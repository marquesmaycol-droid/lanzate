import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from '@pages/landing/LandingPage';

const Workspace = lazy(() => import('@pages/workspace/Workspace'));
const CreateCampaign = lazy(() => import('@pages/CreateCampaign'));
const MatchResults = lazy(() => import('@pages/MatchResults'));
const StandaloneInfluencerProfile = lazy(() => import('@pages/influencerProfile/StandaloneInfluencerProfile'));
const AdminLeads = lazy(() => import('@pages/AdminLeads'));

export default function App() {
  return (
    <Router>
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm text-gray-500">Cargando...</div>}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/workspace/*" element={<Workspace />} />
          <Route path="/create-campaign" element={<CreateCampaign />} />
          <Route path="/campaign/:id/match" element={<MatchResults />} />
          <Route path="/creator/:id" element={<StandaloneInfluencerProfile />} />
          <Route path="/admin" element={<AdminLeads />} />
        </Routes>
      </Suspense>
    </Router>
  );
}
