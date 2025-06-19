import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar/Sidebar.jsx';
import Main from './components/Main/Main.jsx';
import Feedback from './components/Main/Feedback.jsx';
import Logout from './components/Main/Logout.jsx';
import { Routes, Route, useLocation } from 'react-router-dom';
import AuthLogin from './components/Main/AuthLogin.jsx';
import Share from './components/Main/Share.jsx';
import ImageGen from './components/Main/ImageGen.jsx';
import { assets } from "./assets/assets.js";
import AllImages from './components/Main/AllImages.jsx';
import PricingPage from './components/Main/Pricing.jsx';
import Pay from './components/Main/Pay.jsx';
import Canvas from './components/Canvas/Canvas.jsx';
import ManageSubscription from './components/Main/ManageSubscription.jsx';

const App = () => {
  const location = useLocation();
  const isLogoutPage = location.pathname.startsWith('/logout');
  const isLoginPage = location.pathname.startsWith('/auth/login');
  const isSharePage = location.pathname.startsWith('/share/');
  const isFeedbackPage = location.pathname.startsWith('/feedback');
  const isImagegenPage = location.pathname.startsWith('/image-gen');
  const isAllImagegenPage = location.pathname.startsWith('/image-gen/images');
  const isPricingPage = location.pathname.startsWith('/pricing');
  const isPricingPayPage = location.pathname.startsWith('/pricing/pay');
  const isSubscriptionPage = location.pathname.startsWith('/manage-subscription');

  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loadingSession, setLoadingSession] = useState(true);

  useEffect(() => {
    const fetchSessionAndPlan = async () => {
      setLoadingSession(true);
      try {
        // Fetch session data
        const sessionRes = await fetch('https://auth.devsytech.com/session', {
          method: 'GET',
          credentials: 'include',
        });
        const sessionData = await sessionRes.json();

        let plan = 'Free'; // Default plan
        if (sessionData.loggedIn) {
          // Fetch active plan if user is logged in
          const planRes = await fetch('https://auth.devsytech.com/check-active-plan', {
            method: 'GET',
            credentials: 'include',
          });
          const planData = await planRes.json();
          if (planData.success) {
            plan = planData.plan; // Basic, Free, or Pro
          }
        }

        if (sessionData.loggedIn) {
          setUser({ ...sessionData.user, plan });
          setIsLoggedIn(true);
        } else {
          setUser({ plan });
          setIsLoggedIn(false);
        }
      } catch (error) {
        console.error('Error fetching session or plan:', error);
        setUser({ plan: 'Free' });
        setIsLoggedIn(false);
      } finally {
        setLoadingSession(false);
      }
    };

    fetchSessionAndPlan();
  }, []);

  if (loadingSession) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', width: '100%' }}>
        <img src={assets.devsyai_icon} alt="Loading" style={{ width: '10%' }} />
      </div>
    );
  }

  return (
    <>
      {!isLogoutPage && !isSharePage && !isFeedbackPage && !isLoginPage && !isImagegenPage && !isAllImagegenPage && !isPricingPage && !isPricingPayPage && !isSubscriptionPage && <Sidebar user={user} isLoggedIn={isLoggedIn} />}
      <Routes>
        <Route path="/logout" element={<Logout />} />
        <Route path="/auth/login" element={<AuthLogin user={user} isLoggedIn={isLoggedIn}/>} />
        <Route path="/share/*" element={<Share user={user} isLoggedIn={isLoggedIn}/>} />
        <Route path="/feedback" element={<Feedback />} />
        <Route path="/image-gen" element={<ImageGen user={user} isLoggedIn={isLoggedIn}/>} />
        <Route path="/image-gen/images" element={<AllImages user={user} isLoggedIn={isLoggedIn}/>} />
        <Route path="/pricing" element={<PricingPage user={user} isLoggedIn={isLoggedIn}/>} />
        <Route path="/pricing/pay" element={<Pay user={user} isLoggedIn={isLoggedIn}/>} />
        <Route path="/manage-subscription" element={<ManageSubscription user={user} isLoggedIn={isLoggedIn}/>} />
        <Route
          path="/image-gen/chat/:chat_Id"
          element={<Main key={location.pathname} user={user} isLoggedIn={isLoggedIn} />}
        />
        <Route
          path="/chat/:chat_Id"
          element={<Main key={location.pathname} user={user} isLoggedIn={isLoggedIn} />}
        />
        <Route path="/" element={<Main user={user} isLoggedIn={isLoggedIn} />} />
      </Routes>
    </>
  );
};

export default App;