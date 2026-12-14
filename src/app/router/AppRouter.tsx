import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import LandingPage from '@pages/landing/LandingPage';
import AuthLoadingOverlay from '@shared/ui/AuthLoadingOverlay';
import { RoleRouteGuard, CreatorRegisterRouteGuard } from '@app/router/RouteGuards';
import { useAppStore } from '@entities/store';
import { completeOAuthFromUrl, hasPendingOAuthCallback } from '@shared/lib/supabaseAuth';

const BusinessPortal = lazy(() => import('@pages/portals/BusinessPortal'));
const CreatorPortal = lazy(() => import('@pages/portals/CreatorPortal'));
const CreateCampaign = lazy(() => import('@pages/CreateCampaign'));
const MatchResults = lazy(() => import('@pages/MatchResults'));
const StandaloneInfluencerProfile = lazy(() => import('@pages/influencerProfile/StandaloneInfluencerProfile'));
const AdminLeads = lazy(() => import('@pages/AdminLeads'));
const ResetPassword = lazy(() => import('@pages/ResetPassword'));
const Login = lazy(() => import('@pages/Login'));
const PrivacyPolicy = lazy(() => import('@pages/legal/PrivacyPolicy'));
const TermsOfUse = lazy(() => import('@pages/legal/TermsOfUse'));
const ClaimsBook = lazy(() => import('@pages/legal/ClaimsBook'));
const NotFound = lazy(() => import('@pages/NotFound'));

function OAuthCallbackHandler() {
  const navigate = useNavigate();
  const setRole = useAppStore((s) => s.setRole);
  const setIsFormOpen = useAppStore((s) => s.setIsFormOpen);
  const setIsAdminOpen = useAppStore((s) => s.setIsAdminOpen);
  const setGoogleUser = useAppStore((s) => s.setGoogleUser);
  const setOAuthError = useAppStore((s) => s.setOAuthError);
  const setAuthTransitioning = useAppStore((s) => s.setAuthTransitioning);

  useEffect(() => {
    let active = true;
    const pendingOAuth = hasPendingOAuthCallback();
    if (pendingOAuth) {
      setAuthTransitioning(true);
    }

    completeOAuthFromUrl()
      .then((res) => {
        if (!active) return;

        if (res.isRecovery) {
          setOAuthError(null);
          setAuthTransitioning(false);
          navigate('/reset-password');
          return;
        }

        if (res.error) {
          setOAuthError(res.error);
          setAuthTransitioning(false);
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
          if (res.intent === 'business-portal') {
            setRole('entrepreneur');
            setAuthTransitioning(false);
            navigate('/negocio', { replace: true });
          } else if (res.intent === 'creator-portal') {
            setRole('influencer');
            setAuthTransitioning(false);
            navigate('/creador', { replace: true });
          } else if (res.intent === 'auth-modal') {
            if (res.role) setRole(res.role);
            setAuthTransitioning(false);
            if (window.location.pathname !== '/login') {
              setIsAdminOpen(true);
            }
          } else if (res.intent === 'creator-register') {
            setRole('influencer');
            setAuthTransitioning(false);
            setIsFormOpen(true);
          } else if (res.intent === 'create-campaign') {
            setRole('entrepreneur');
            setAuthTransitioning(false);
            navigate('/create-campaign');
          } else {
            setAuthTransitioning(false);
          }
        } else if (pendingOAuth) {
          setAuthTransitioning(false);
        }
      })
      .catch(() => {
        if (!active) return;
        setOAuthError('No pudimos completar el acceso con Google. Intenta nuevamente.');
        setAuthTransitioning(false);
      });

    return () => {
      active = false;
    };
  }, [navigate, setAuthTransitioning, setGoogleUser, setIsAdminOpen, setIsFormOpen, setOAuthError, setRole]);

  return null;
}

export default function App() {
  const role = useAppStore((s) => s.role);
  const authTransitioning = useAppStore((s) => s.authTransitioning);

  return (
    <Router>
      <OAuthCallbackHandler />
      <AuthLoadingOverlay visible={authTransitioning} role={role} />
      <Suspense fallback={<AuthLoadingOverlay visible role={role} />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/workspace/*" element={<Navigate to="/negocio" replace />} />
          <Route
            path="/negocio/*"
            element={
              <RoleRouteGuard allowedRole="entrepreneur">
                <BusinessPortal />
              </RoleRouteGuard>
            }
          />
          <Route
            path="/creador/*"
            element={
              <RoleRouteGuard allowedRole="influencer">
                <CreatorPortal />
              </RoleRouteGuard>
            }
          />
          <Route
            path="/create-campaign"
            element={
              <RoleRouteGuard allowedRole="entrepreneur">
                <CreateCampaign />
              </RoleRouteGuard>
            }
          />
          <Route
            path="/crear-campana"
            element={
              <RoleRouteGuard allowedRole="entrepreneur">
                <Navigate to="/create-campaign" replace />
              </RoleRouteGuard>
            }
          />
          <Route path="/registro-creador" element={<CreatorRegisterRouteGuard />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route
            path="/campaign/:id/match"
            element={
              <RoleRouteGuard allowedRole="entrepreneur">
                <MatchResults />
              </RoleRouteGuard>
            }
          />
          <Route path="/creator/:id" element={<StandaloneInfluencerProfile />} />
          <Route path="/admin" element={<AdminLeads />} />
          <Route path="/privacidad" element={<PrivacyPolicy />} />
          <Route path="/privacy" element={<Navigate to="/privacidad" replace />} />
          <Route path="/terminos" element={<TermsOfUse />} />
          <Route path="/terms" element={<Navigate to="/terminos" replace />} />
          <Route path="/libro-reclamaciones" element={<ClaimsBook />} />
          <Route path="/reclamaciones" element={<Navigate to="/libro-reclamaciones" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Router>
  );
}
