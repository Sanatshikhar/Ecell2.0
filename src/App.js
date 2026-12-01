import "./App.css";
import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Header from "./components/Header";
import Home from "./components/Home";
import pb from './lib/pocketbase';

const About = lazy(() => import("./components/About"));
const Contact = lazy(() => import("./components/Contact"));
const Team = lazy(() => import("./components/Team"));
const TechTeam = lazy(() => import("./components/TechTeam"));
const Members = lazy(() => import("./components/Join"));
const Join = lazy(() => import("./components/TechXperience"));
const ComingSoon = lazy(() => import("./components/ComingSoon"));
const Dashboard = lazy(() => import('./components/Dashboard'));
const AudiencePollPage = lazy(() => import('./components/AudiencePollPage'));
const AudiencePollResultsPage = lazy(() => import('./components/AudiencePollResultsPage'));
const Verify = lazy(() => import('./components/Verify'));
const Login = lazy(() => import('./components/Login'));
const JoiningRegSheet = lazy(() => import('./components/JoiningRegSheet'));
const CancellationRefunds = lazy(() => import('./components/CancellationRefunds'));
const TermsConditions = lazy(() => import('./components/TermsConditions'));
const Shipping = lazy(() => import('./components/Shipping'));
const Privacy = lazy(() => import('./components/Privacy'));
const ScratchLabsRegistration = lazy(() => import("./components/ScratchLabsRegistration"));
const ScratchLabsParticipantDashboard = lazy(() => import("./components/ScratchLabsParticipantDashboard"));
const AITribunalRegistration = lazy(() => import("./components/AITribunalRegistration"));
const ScratchLabsMarketingLinksForm = lazy(() => import("./components/ScratchLabsMarketingLinksForm"));
const RegistrationSlider = lazy(() => import("./components/RegistrationSlider/RegistrationSlider"));
const OrientationRegistration = lazy(() => import("./components/OrientationRegistration/OrientationRegistration"));
const MemberIdCard = lazy(() => import("./components/MemberIdCard"));
const Quiz = lazy(() => import("./components/Quiz/Quiz"));
const IdeathonRegistration = lazy(() => import("./components/Ideathon/IdeathonRegistration"));

const RouteFallback = () => (
  <div
    className="min-h-screen w-full flex items-center justify-center bg-[#f5f0ff]"
    aria-busy="true"
    aria-label="Loading page"
  >
    <div className="w-8 h-8 rounded-full border-2 border-[#d9c8f3] border-t-[#6d28d9] animate-spin" />
  </div>
);

function AppContent() {
  const [auth, setAuth] = React.useState(pb.authStore.isValid);
  const [resultsRouteUnlocked, setResultsRouteUnlocked] = React.useState(false);
  const location = useLocation();

  React.useEffect(() => {
    const unsubscribe = pb.authStore.onChange(() => {
      setAuth(pb.authStore.isValid);
      if (!pb.authStore.isValid) {
        setResultsRouteUnlocked(false);
      }
    });

    return unsubscribe;
  }, []);

  const hideHeaderPaths = [
    '/scratchlabs',
    '/scratchlabs/participant-portal',
    '/scratchlabs/marketing-links',
    '/ai-tribunal',
    '/registrations',
    '/verify',
    '/scratchlabs/audience-poll',
    '/scratchlabs/audience-poll/results',
    '/data-export',
    '/joining-registrations',
    '/cancellation-refunds',
    '/workshop',
    '/terms-conditions',
    '/shipping',
    '/privacy',
    '/register',
    '/quiz',
    '/ideathon',
  ];

  const shouldHideHeader =
    hideHeaderPaths.includes(location.pathname) ||
    location.pathname.startsWith('/member');

  const showQueryBar =
    hideHeaderPaths.includes(location.pathname) &&
    location.pathname !== '/quiz' &&
    location.pathname !== '/ideathon';

  return (
    <>
      {!shouldHideHeader && <Header />}
      <Suspense fallback={<RouteFallback />}>
        <Routes>
        <Route path="/audience-poll" element={<Navigate to="/scratchlabs/audience-poll" replace />} />
        <Route path="/workshop" element={<RegistrationSlider />} />
        <Route path="/TechTeam" element={<TechTeam />} />
        <Route path="/Members" element={<Members />} />
        <Route path="/member/:id" element={<MemberIdCard />} />
        <Route path="/members/:id" element={<MemberIdCard />} />
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        {/* <Route path="/gallery" element={<Gallery />} /> */}
        <Route path="/contact" element={<Contact />} />
        <Route path="/team" element={<Team />} />
        <Route path="/join" element={<Join />} />
        <Route path="/register" element={<OrientationRegistration />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/ideathon" element={<IdeathonRegistration />} />
        <Route path="/scratchlabs" element={<ScratchLabsRegistration />} />
        <Route path="/scratchlabs/participant-portal" element={<ScratchLabsParticipantDashboard />} />
        <Route path="/scratchlabs/marketing-links" element={<ScratchLabsMarketingLinksForm />} />
        <Route path="/ai-tribunal" element={<AITribunalRegistration />} />
        <Route path="/registrations" element={auth ? <Dashboard /> : <Login onLogin={() => setAuth(true)} />} />
        <Route path="/joining-registrations" element={auth ? <JoiningRegSheet /> : <Login onLogin={() => setAuth(true)} />} />
        <Route path="/verify" element={auth ? <Verify /> : <Login onLogin={() => setAuth(true)} />} />
        <Route path="/comingsoon" element={<ComingSoon />} />
        <Route path="/scratchlabs/audience-poll" element={<AudiencePollPage />} />

        <Route
          path="/scratchlabs/audience-poll/results"
          element={auth && resultsRouteUnlocked ? <AudiencePollResultsPage /> : <Login onLogin={() => {
            setAuth(true);
            setResultsRouteUnlocked(true);
          }} />}
        />
        <Route path="/cancellation-refunds" element={<CancellationRefunds />} />
        <Route path="/terms-conditions" element={<TermsConditions />} />
        <Route path="/shipping" element={<Shipping />} />
        <Route path="/privacy" element={<Privacy />} />
        </Routes>
      </Suspense>

      {showQueryBar && (
        <div className="global-query-bar" role="contentinfo" aria-label="Query contact details">
          <span>For any queries or question contact </span>
          <span className="global-query-team-contact">
            <span className="global-query-label">@IEC Technical Team :</span>
            <a href="tel:+917004577714" className="global-query-phone">+91 70045 77714</a>
          </span>
        </div>
      )}
    </>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;