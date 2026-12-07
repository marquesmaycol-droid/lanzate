import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import LandingPage from '@pages/landing/LandingPage';
import BrandLogo from '@shared/ui/BrandLogo';
import { useAppStore } from '@entities/store';
import { completeOAuthFromUrl } from '@shared/lib/supabaseAuth';

const Workspace = lazy(() => import('@pages/workspace/Workspace'));
const BusinessPortal = lazy(() => import('@pages/portals/BusinessPortal'));
const CreatorPortal = lazy(() => import('@pages/portals/CreatorPortal'));
const CreateCampaign = lazy(() => import('@pages/CreateCampaign'));
const MatchResults = lazy(() => import('@pages/MatchResults'));
const StandaloneInfluencerProfile = lazy(() => import('@pages/influencerProfile/StandaloneInfluencerProfile'));
const AdminLeads = lazy(() => import('@pages/AdminLeads'));

function OAuthCallbackHandler() {
  const navigate = useNavigate();
  const setRole = useAppStore((s) => s.setRole);
  const setIsFormOpen = useAppStore((s) => s.setIsFormOpen);
  const setIsAdminOpen = useAppStore((s) => s.setIsAdminOpen);
  const setGoogleUser = useAppStore((s) => s.setGoogleUser);
  const setOAuthError = useAppStore((s) => s.setOAuthError);

  useEffect(() => {
    let active = true;
    completeOAuthFromUrl().then((res) => {
      if (!active) return;

      if (res.error) {
        setOAuthError(res.error);
        if (res.intent === 'creator-register') {
          setRole('influencer');
          setIsFormOpen(true);
        } else if (res.intent === 'create-campaign') {
          setRole('entrepreneur');
          navigate('/create-campaign');
        } else if (res.intent === 'business-portal') {
          setRole('entrepreneur');
          navigate('/negocio');
        } else if (res.intent === 'creator-portal') {
          setRole('influencer');
          navigate('/creador');
        } else if (res.intent === 'auth-modal') {
          if (res.role) setRole(res.role);
          setIsAdminOpen(true);
        }
        return;
      }

      if (res.user) {
        setOAuthError(null);
        setGoogleUser(res.user);
        if (res.intent === 'creator-register') {
          setRole('influencer');
          setIsFormOpen(true);
        } else if (res.intent === 'create-campaign') {
          setRole('entrepreneur');
          navigate('/create-campaign');
        } else if (res.intent === 'business-portal') {
          setRole('entrepreneur');
          navigate('/negocio');
        } else if (res.intent === 'creator-portal') {
          setRole('influencer');
          navigate('/creador');
        } else if (res.intent === 'auth-modal') {
          if (res.role) setRole(res.role);
          setIsAdminOpen(true);
        }
      }
    });

    return () => {
      active = false;
    };
  }, [navigate, setGoogleUser, setIsAdminOpen, setIsFormOpen, setOAuthError, setRole]);

  return null;
}

export default function App() {
  return (
    <Router>
      <OAuthCallbackHandler />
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
          <Route path="/negocio/*" element={<BusinessPortal />} />
          <Route path="/creador/*" element={<CreatorPortal />} />
          <Route path="/create-campaign" element={<CreateCampaign />} />
          <Route path="/campaign/:id/match" element={<MatchResults />} />
          <Route path="/creator/:id" element={<StandaloneInfluencerProfile />} />
          <Route path="/admin" element={<AdminLeads />} />
        </Routes>
      </Suspense>
    </Router>
  );
}
