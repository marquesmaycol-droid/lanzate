import { lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@entities/store';
import Header from '@widgets/header/Header';
import Hero from '@pages/landing/ui/Hero';
import ValueProp from '@pages/landing/ui/ValueProp';
import ImpactEstimator from '@pages/landing/ui/ImpactEstimator';
import HowItWorks from '@pages/landing/ui/HowItWorks';
import Testimonials from '@pages/landing/ui/Testimonials';
import CTA from '@pages/landing/ui/CTA';
import Footer from '@widgets/footer/Footer';
import DynamicDock from '@widgets/navigation/DynamicDock';
import BackToTop from '@shared/ui/BackToTop';

const CampaignForm = lazy(() => import('@features/campaigns/CampaignForm'));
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
    campaignData,
    setCampaignData,
  } = useAppStore();

  const handlePrimaryAction = () => {
    if (role === 'entrepreneur') {
      navigate('/create-campaign');
    } else {
      setIsFormOpen(true);
    }
  };

  const handleExploreCreators = () => {
    document.getElementById('how')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCampaignComplete = (data: any) => {
    setCampaignData(data);
    navigate(`/campaign/${data.id || 'demo'}/match`);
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
        <ValueProp role={role} />
        <ImpactEstimator
          role={role}
          onLaunchWithBudget={(budget) =>
            role === 'entrepreneur'
              ? navigate(`/create-campaign?budget=${budget}`)
              : setIsFormOpen(true)
          }
        />
        <HowItWorks role={role} setRole={setRole} />
        <Testimonials role={role} />
        <CTA role={role} onLaunchCampaign={handlePrimaryAction} />
      </main>

      <Footer onOpenAdmin={() => setIsAdminOpen(true)} />

      <BackToTop role={role} />

      {/* Mobile Role Switcher Dock (no duplicate Launch button) */}
      <div className="lg:hidden">
        <DynamicDock
          role={role}
          items={[
            {
              id: 'business',
              label: 'Soy Negocio',
              icon: 'business',
              active: role === 'entrepreneur',
              onClick: () => setRole('entrepreneur'),
            },
            {
              id: 'creator',
              label: 'Soy Creador',
              icon: 'creator',
              active: role === 'influencer',
              onClick: () => setRole('influencer'),
            },
          ]}
        />
      </div>

      <Suspense fallback={null}>
        {isFormOpen &&
          (role === 'entrepreneur' ? (
            <CampaignForm
              isOpen={isFormOpen}
              onClose={() => setIsFormOpen(false)}
              onComplete={handleCampaignComplete}
              initialData={campaignData || undefined}
            />
          ) : (
            <InfluencerRegisterForm isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} />
          ))}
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
