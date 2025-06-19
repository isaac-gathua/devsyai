import React, { useEffect, useState } from "react";
import "./Logout.css"; // Import the CSS file
import { assets } from "../../assets/assets.js";

const Logout = () => {
  useEffect(() => {
    // Redirect to logout.php after 2 seconds
    const timer = setTimeout(() => {
      window.location.href = "https://auth.devsytech.com/logout";
    }, 2000);

    // Clean up the timeout if the component unmounts before the redirect
    return () => clearTimeout(timer);
  },);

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
    <div className="container-login">
      <title>Logging Out - Devsy AI</title>
      <meta
        name="description"
        content="Logging out of your Devsy AI account."
      />
      <div className="form-container">
        <img
          src={assets.logo}
          style={{ width: "70%" }}
          alt="Devsy AI Logo"
          className="logo"
        />
        <h1>Logging Out...</h1>
        <p className="logout-message">You will be redirected shortly.</p>
        <div className="loader"></div> {/* Add a loader for visual feedback */}
      </div>
    </div>
  );
};

export default Logout;