import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import "./AuthLogin.css";
import { assets } from "../../assets/assets.js";
import Session from "../Session";

const AuthLogin = () => {
  const navigate = useNavigate();
  const [theme, setTheme] = useState("System");

  const getSystemTheme = () => {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches 
      ? 'Dark' 
      : 'Light';
  };

  const applyTheme = (selectedTheme) => {
    const bodyClassList = document.body.classList;
    const actualTheme = selectedTheme === 'System' ? getSystemTheme() : selectedTheme;
    
    if (actualTheme === 'Dark') {
      bodyClassList.add('dark-theme');
      localStorage.setItem('theme', selectedTheme);
      localStorage.setItem('system-theme', 'Dark');
    } else {
      bodyClassList.remove('dark-theme');
      localStorage.setItem('theme', selectedTheme);
      localStorage.setItem('system-theme', 'Light');
    }
  };

  useEffect(() => {
    // Initialize theme
    const storedTheme = localStorage.getItem('theme') || 'System';
    const systemTheme = getSystemTheme();
    
    // If no theme is stored, set to system and store both
    if (!localStorage.getItem('theme')) {
      localStorage.setItem('theme', 'System');
      localStorage.setItem('system-theme', systemTheme);
    }
    
    setTheme(storedTheme);
    applyTheme(storedTheme);

    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemThemeChange = (e) => {
      const newSystemTheme = e.matches ? 'Dark' : 'Light';
      localStorage.setItem('system-theme', newSystemTheme);
      if (theme === 'System') {
        applyTheme('System');
      }
    };

    mediaQuery.addEventListener('change', handleSystemThemeChange);
    return () => mediaQuery.removeEventListener('change', handleSystemThemeChange);
  }, [theme]);

  return (
    <Session>
      {({ user }) => {
        useEffect(() => {
          if (user) {
            navigate("/");
          }
        }, [user, navigate]);

        if (user) {
          return null;
        } else {
          return (
            <>
            <Helmet>
                <title>Login to Devsy AI - Access Your Account</title>
                <meta name="description" content="Log in to your Devsy AI account to access our AI-powered image generation tools and more." />
                <meta name="keywords" content="Devsy AI login, AI image generator login, access Devsy AI" />
                <meta name="robots" content="noindex, follow" />
                <meta property="og:title" content="Login to Devsy AI" />
                <meta property="og:description" content="Access your Devsy AI account to start generating images with AI." />
                <meta property="og:image" content="https://ai.devsytech.com/ai-logo.ico" />
                <meta property="og:url" content="https://ai.devsytech.com/auth/login" />
                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:title" content="Login to Devsy AI" />
                <meta name="twitter:description" content="Access your Devsy AI account to start generating images with AI." />
                <meta name="twitter:image" content="https://ai.devsytech.com/ai-logo.ico" />
                <link rel="canonical" href="https://ai.devsytech.com/auth/login" />
              </Helmet>
            <div className="auth-login-container">
              <div className="left-section">
                <div>
                  <img className="logo-left" src={assets.logo} alt="" />
                </div>
                <img src={assets.ai_typing} alt="" style={{ width: "100%" }} />
              </div>
              <div className="right-section">
                <center>
                  <img className="logo-right" src={assets.logo} alt="" />
                </center>
                <h2 className="right-title">Get started</h2>

                <div className="button-group">
                  <button
                    onClick={() => {
                      window.location.href =
                        "https://auth.devsytech.com/login";
                    }}
                    className="login-button"
                  >
                    Log in
                  </button>
                  <button
                    onClick={() => {
                      window.location.href =
                        "https://auth.devsytech.com/register";
                    }}
                    className="signup-button"
                  >
                    Sign up
                  </button>
                </div>
                <Link to="/" className="try-first">
                  Try it first
                </Link>
                <div className="footer">
                  <img src={assets.devsyai_icon} alt="Logo" className="logo" />
                  <div className="footer-links">
                    <a
                      href="https://devsytech.com/legal/terms-of-use"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="footer-link"
                    >
                      Terms of use
                    </a>
                    <span className="separator">|</span>
                    <a
                      href="https://devsytech.com/legal/privacy-policy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="footer-link"
                    >
                      Privacy policy
                    </a>
                  </div>
                </div>
              </div>
            </div>
            </>
          );
        }
      }}
    </Session>
  );
};

export default AuthLogin;