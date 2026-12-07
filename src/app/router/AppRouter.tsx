import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from '@pages/landing/LandingPage';
import BrandLogo from '@shared/ui/BrandLogo';

const Workspace = lazy(() => import('@pages/workspace/Workspace'));
const CreateCampaign = lazy(() => import('@pages/CreateCampaign'));
const MatchResults = lazy(() => import('@pages/MatchResults'));
const StandaloneInfluencerProfile = lazy(() => import('@pages/influencerProfile/StandaloneInfluencerProfile'));
const AdminLeads = lazy(() => import('@pages/AdminLeads'));

export default function App() {
  return (
    <Router>
      <Suspense
        fallback={
          <div className="min-h-screen bg-white flex items-center justify-center">
            <div className="animate-pulse">
              <BrandLogo />
            </div>
          </div>
        }
      >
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
