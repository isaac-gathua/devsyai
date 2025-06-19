import React, { useState, useEffect } from 'react';

function Session({ children }) {
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  useEffect(() => {
    const getUserSession = async () => {
      try {
        const response = await fetch("https://auth.devsytech.com/session", {
          method: "GET",
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (data.loggedIn) {
          setUser(data.user);
        }
      } catch (error) {
        console.error("Error fetching session:", error);
      } finally {
        setLoadingUser(false);
      }
    };

    getUserSession();
  }, []);

  return (
    <>
      {children({ user, loadingUser })}
    </>
  );
}

export default Session;