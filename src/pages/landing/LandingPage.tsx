import { lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@entities/store';
import Header from '@widgets/header/Header';
import Hero from '@pages/landing/ui/Hero';
import HowItWorks from '@pages/landing/ui/HowItWorks';
import Testimonials from '@pages/landing/ui/Testimonials';
import CTA from '@pages/landing/ui/CTA';
import Footer from '@widgets/footer/Footer';
import DynamicDock from '@widgets/navigation/DynamicDock';
import BackToTop from '@shared/ui/BackToTop';

const InfluencerRegisterForm = lazy(() => import('@features/influencers/InfluencerRegisterForm'));
const AuthModal = lazy(() => import('@features/auth/AuthModal'));

export default function LandingPage() {
  const navigate = useNavigate();
  const {
    role,
    setRole,
    isFormOpen,
    setIsFormOpen,
    isAdminOpen,
    setIsAdminOpen,
    businessAccount,
    creatorAccount,
  } = useAppStore();

  const activeSessionRole = businessAccount
    ? 'entrepreneur'
    : creatorAccount
      ? 'influencer'
      : null;
  const effectiveRole = activeSessionRole ?? role;

  const handlePrimaryAction = () => {
    if (activeSessionRole === 'entrepreneur') {
      navigate('/negocio');
    } else if (activeSessionRole === 'influencer') {
      navigate('/creador');
    } else if (role === 'entrepreneur') {
      navigate('/create-campaign');
    } else {
      setIsFormOpen(true);
    }
  };

  const handleExploreCreators = () => {
    document.getElementById('about-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div id="landing-page" className="min-h-screen bg-white text-[#1E1E24] overflow-x-hidden">
      <Header
        role={role}
        setRole={setRole}
        onLaunchCampaign={handlePrimaryAction}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />

      <main>
        <Hero
          role={role}
          setRole={setRole}
          onLaunchCampaign={handlePrimaryAction}
          onExploreCreators={handleExploreCreators}
        />
        <HowItWorks role={role} setRole={setRole} />
        <Testimonials role={role} />
        <CTA role={role} onLaunchCampaign={handlePrimaryAction} />
      </main>

      <Footer onOpenAdmin={() => setIsAdminOpen(true)} />

      <BackToTop role={role} />

      {/* Mobile Dock: Role switcher ONLY for guests; locked panel shortcut for logged-in users */}
      <div className="lg:hidden">
        {activeSessionRole ? (
          <DynamicDock
            role={effectiveRole}
            items={[
              {
                id: 'home',
                label: 'Inicio',
                icon: 'home',
                active: true,
                onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
              },
              {
                id: 'panel',
                label: activeSessionRole === 'entrepreneur' ? 'Panel Marca' : 'Panel Creador',
                icon: activeSessionRole === 'entrepreneur' ? 'business' : 'creator',
                active: false,
                onClick: () => navigate(activeSessionRole === 'entrepreneur' ? '/negocio' : '/creador'),
              },
            ]}
          />
        ) : (
          <DynamicDock
            role={effectiveRole}
            items={[
              {
                id: 'business',
                label: 'Soy Negocio',
                icon: 'business',
                active: effectiveRole === 'entrepreneur',
                onClick: () => setRole('entrepreneur'),
              },
              {
                id: 'creator',
                label: 'Soy Creador',
                icon: 'creator',
                active: effectiveRole === 'influencer',
                onClick: () => setRole('influencer'),
              },
            ]}
          />
        )}
      </div>

      <Suspense fallback={null}>
        {isFormOpen && !businessAccount && effectiveRole === 'influencer' && (
          <InfluencerRegisterForm isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} />
        )}
        {isAdminOpen && (
          <AuthModal
            isOpen={isAdminOpen}
            onClose={() => setIsAdminOpen(false)}
            onRegisterCreator={() => {
              setIsAdminOpen(false);
              setRole('influencer');
              setIsFormOpen(true);
            }}
            onRegisterPyme={() => {
              setIsAdminOpen(false);
              setRole('entrepreneur');
              navigate('/create-campaign');
            }}
            setRole={setRole}
          />
        )}
      </Suspense>
    </div>
  );
}
