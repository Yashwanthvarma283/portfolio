import React, { useState, useEffect, useRef, useMemo } from 'react';
import { AnimatePresence } from 'motion/react';
import VoiceAssistant from './components/VoiceAssistant';
import ProfileGate from './components/ProfileGate';
import OwnerSignIn from './components/OwnerSignIn';
import { ProfileProvider, useProfile } from './context/ProfileContext';
import { buildProfileConfig } from './data/profileConfigs';
import { kerb, isStatic } from './lib/kerbMotion';
import { gsap, ScrollTrigger } from './lib/gsap';

import KerbLoader from './components/kerb/KerbLoader';
import KerbCursor from './components/kerb/KerbCursor';
import KerbNav from './components/kerb/KerbNav';
import KerbHero from './components/kerb/KerbHero';
import KerbLineup from './components/kerb/KerbLineup';
import KerbClock from './components/kerb/KerbClock';
import KerbProduct from './components/kerb/KerbProduct';
import KerbPrint from './components/kerb/KerbPrint';
import KerbFabric from './components/kerb/KerbFabric';
import KerbNight from './components/kerb/KerbNight';
import KerbShop from './components/kerb/KerbShop';
import KerbLooks from './components/kerb/KerbLooks';
import KerbFit from './components/kerb/KerbFit';
import KerbFeatured from './components/kerb/KerbFeatured';
import KerbJoin from './components/kerb/KerbJoin';
import KerbFooter from './components/kerb/KerbFooter';
import Seam from './components/kerb/Seam';
import OwnerStudio from './components/kerb/OwnerStudio';

// Cross-reference signature modules ported from the 28 reference websites (styled strictly in Kerbcode colours & fonts)
import VoltTechStack from './components/refs/VoltTechStack';
import CairnDepartureBoard from './components/refs/CairnDepartureBoard';
import IronFlapBoard from './components/refs/IronFlapBoard';
import NovaPadLoupe from './components/refs/NovaPadLoupe';
import EmberRoastDial from './components/refs/EmberRoastDial';
import KanakFestiveFan from './components/refs/KanakFestiveFan';
import IronProgrammePile from './components/refs/IronProgrammePile';
import WatchBento from './components/refs/WatchBento';
import IronLoadBar from './components/refs/IronLoadBar';
import CairnClimb from './components/refs/CairnClimb';
import TidemarkLevels from './components/refs/TidemarkLevels';
import CircuitDirectory from './components/refs/CircuitDirectory';
import CairnTrekArc from './components/refs/CairnTrekArc';
import PulpJourneyLedger from './components/refs/PulpJourneyLedger';
import WatchCertificateCase from './components/refs/WatchCertificateCase';
import KanakAchievements from './components/refs/KanakAchievements';

// Exact section background colors & Seam transition kinds from Day-20 Kerbcode Page.tsx
const SECTION_BG = {
  hero: '#A49A74',
  lineup: '#E1E5EA',
  journey: '#E8DFD0',
  certificates: '#E8DFD0',
  achievements: '#E1E5EA',
  clock: '#D3D9E1',
  product: '#E3EDF9',
  print: '#E8DFD0',
  fabric: '#DDD2BE',
  night: '#07161D',
  shop: '#F7F8FA',
  looks: '#0B2530',
  fit: '#E1E5EA',
  featured: '#0E0F11',
  voltStack: '#A49A74',
  departureBoard: '#0E0F11',
  flapBoard: '#A49A74',
  padLoupe: '#E1E5EA',
  roastDial: '#0E0F11',
  festiveFan: '#0E0F11',
  programmePile: '#E1E5EA',
  watchBento: '#A49A74',
  loadBar: '#0E0F11',
  climb: '#0E0F11',
  tidemarkLevels: '#E1E5EA',
  circuitDirectory: '#A49A74',
  trekArc: '#0E0F11',
  join: '#EC6A2C',
};

const SEAM_KINDS = ['diag', 'curve', 'stairs', 'panel', 'notch', 'diagR'];

function Shell() {
  const {
    personaId,
    persona,
    pick,
    setPersonaId,
    isOwner,
    editorOpen,
    setEditorOpen,
    data,
    savePortfolioData,
    resetPortfolioData,
    ownerModalOpen,
    closeOwnerModal,
    ownerSignedIn,
  } = useProfile();

  const [isLoading, setIsLoading] = useState(true);
  const pointerRef = useRef({
    x: typeof window !== 'undefined' ? window.innerWidth / 2 : 720,
    y: typeof window !== 'undefined' ? window.innerHeight / 2 : 450,
  });
  const everPicked = useRef(Boolean(persona));
  if (persona) everPicked.current = true;

  useEffect(() => {
    const track = (e) => {
      pointerRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('pointerdown', track, true);
    return () => window.removeEventListener('pointerdown', track, true);
  }, []);

  const handlePick = (id, point) => {
    if (point) pointerRef.current = point;
    pick(id);
  };

  const replayLoader = () => {
    if (window.lenis) {
      window.lenis.scrollTo(0, { immediate: true });
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    kerb.reset();
    setIsLoading(true);
  };

  useEffect(() => {
    const lenis = window.lenis;
    if (!lenis) return;
    if (persona && !isLoading && !editorOpen) {
      lenis.start();
      requestAnimationFrame(() => ScrollTrigger.refresh());
    } else {
      lenis.stop();
    }
  }, [persona, isLoading, editorOpen]);

  const config = useMemo(
    () => buildProfileConfig(personaId || 'visitor', data),
    [personaId, data]
  );

  // Trigger Kerbcode [data-reveal] animations whenever the active profile changes
  useEffect(() => {
    if (!persona || isStatic()) return undefined;
    const timer = setTimeout(() => {
      kerb.lift();
      const els = document.querySelectorAll('[data-reveal]');
      els.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 86%' },
          }
        );
      });
      ScrollTrigger.refresh();
    }, 80);
    return () => clearTimeout(timer);
  }, [personaId, data]);

  const renderSection = (secId) => {
    switch (secId) {
      case 'hero':
        return <KerbHero config={config.hero} />;
      case 'lineup':
        return <KerbLineup config={config.lineup} />;
      case 'clock':
        return <KerbClock config={config.clock} />;
      case 'product':
        return <KerbProduct config={config.product} />;
      case 'print':
        return <KerbPrint config={config.print} />;
      case 'fabric':
        return <KerbFabric config={config.fabric} />;
      case 'night':
        return <KerbNight config={config.night} />;
      case 'shop':
        return <KerbShop config={config.shop} />;
      case 'looks':
        return <KerbLooks config={config.looks} />;
      case 'fit':
        return <KerbFit config={config.fit} />;
      case 'featured':
        return <KerbFeatured config={config.featured} />;
      case 'voltStack':
        return <VoltTechStack data={config.voltStack} />;
      case 'departureBoard':
        return <CairnDepartureBoard data={config.departureBoard} />;
      case 'flapBoard':
        return <IronFlapBoard data={config.flapBoard} />;
      case 'padLoupe':
        return <NovaPadLoupe data={config.padLoupe} />;
      case 'roastDial':
        return <EmberRoastDial data={config.roastDial} />;
      case 'festiveFan':
        return <KanakFestiveFan data={config.festiveFan} />;
      case 'programmePile':
        return <IronProgrammePile data={config.programmePile} />;
      case 'watchBento':
        return <WatchBento data={config.watchBento} />;
      case 'loadBar':
        return <IronLoadBar data={config.loadBar} />;
      case 'climb':
        return <CairnClimb data={config.climb} />;
      case 'tidemarkLevels':
        return <TidemarkLevels data={config.tidemarkLevels} />;
      case 'circuitDirectory':
        return <CircuitDirectory data={config.circuitDirectory} />;
      case 'trekArc':
        return <CairnTrekArc data={config.trekArc} />;
      case 'journey':
        return <PulpJourneyLedger data={config.journey} />;
      case 'certificates':
        return <WatchCertificateCase data={config.certificates} />;
      case 'achievements':
        return <KanakAchievements data={config.achievements} />;
      case 'join':
        return (
          <KerbJoin
            config={config.join}
            targetEmail={data.email}
            personaName={persona?.name || 'Visitor'}
          />
        );
      default:
        return null;
    }
  };

  const sections = config.sections || [];

  return (
    <div className="k-scope min-h-screen antialiased">
      {isLoading && (
        <KerbLoader
          name={(data.firstName || 'YASHWANTH').toUpperCase()}
          sub={`${(data.lastName || 'VARMA RACHARLA').toUpperCase()} · B.E. CS · PORTFOLIO`}
          onComplete={() => setIsLoading(false)}
        />
      )}

      <KerbCursor />

      {persona && (
        <>
          <KerbNav
            navItems={config.nav}
            personaName={persona.name}
            onOpenEditor={() => setEditorOpen(true)}
          />
          <main key={persona.id} className="k-main">
            {sections.map((secId, i) => {
              const fromBg = SECTION_BG[secId] || '#E1E5EA';
              const nextId = sections[i + 1];
              const isWashToNight = nextId === 'night';
              const seamKind = isWashToNight ? 'wash' : SEAM_KINDS[i % SEAM_KINDS.length];
              return (
                <React.Fragment key={secId}>
                  {renderSection(secId)}
                  <Seam
                    kind={seamKind}
                    from={fromBg}
                    to={isWashToNight ? '#0E3A4C' : undefined}
                    h={isWashToNight ? 40 : 26}
                  />
                </React.Fragment>
              );
            })}
            <KerbFooter
              data={data}
              navItems={config.nav}
              personaLabel={config.label}
              onReplayLoader={replayLoader}
            />
          </main>
        </>
      )}

      {/* Untouchable AI Voice Agent */}
      {persona && !isLoading && <VoiceAssistant key={persona.id} personaId={persona.id} />}

      {/* Netflix-style 5-Profile Selection Gate */}
      <AnimatePresence custom={{ origin: pointerRef.current, first: !everPicked.current }}>
        {!persona && (
          <ProfileGate
            key="gate"
            onPick={handlePick}
            reveal={!isLoading}
            landed={!isLoading}
            origin={pointerRef.current}
            first={!everPicked.current}
          />
        )}
      </AnimatePresence>

      {/* Owner Sign-In Modal (Email + Password) */}
      {ownerModalOpen && <OwnerSignIn onClose={closeOwnerModal} onSuccess={ownerSignedIn} />}

      {/* Owner Live Data Editor Studio */}
      {isOwner && (
        <OwnerStudio
          data={data}
          onSave={savePortfolioData}
          onReset={resetPortfolioData}
          open={editorOpen}
          onClose={() => setEditorOpen(false)}
          previewPersona={personaId || 'owner'}
          onChangePreviewPersona={(nextId) => setPersonaId(nextId)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ProfileProvider>
      <Shell />
    </ProfileProvider>
  );
}
