import { useContext, createContext, useState, useEffect } from 'react';
import { AuthClient } from '@dfinity/auth-client';


const InternetIdentityReactContext = createContext(undefined);

export function useInternetIdentity() {
  const context = useContext(InternetIdentityReactContext);
  if (!context) {
    throw new Error('useInternetIdentity must be used within InternetIdentityProvider');
  }
  return context;
}

export function InternetIdentityProvider({ children }) {
  const [authClient, setAuthClient] = useState();
  const [identity, setIdentity] = useState();
  const [loginStatus, setStatus] = useState('initializing');

  useEffect(() => {
    AuthClient.create().then(client => {
      setAuthClient(client);
      if (client.isAuthenticated()) {
        setIdentity(client.getIdentity());
      }
      setStatus('idle');
    });
  }, []);

  const login = () => {
    if (!authClient) return;
    setStatus('logging-in');
    authClient.login({
      identityProvider: process.env.II_URL,
      onSuccess: () => {
        setIdentity(authClient.getIdentity());
        setStatus('success');
      },
      onError: () => setStatus('loginError')
    });
  };

  const clear = () => {
    authClient?.logout();
    setIdentity(undefined);
    setStatus('idle');
  };

  return (
    <InternetIdentityReactContext.Provider value={{
      identity,
      login,
      clear,
      loginStatus,
      isLoggingIn: loginStatus === 'logging-in',
      isLoginSuccess: loginStatus === 'success'
    }}>
      {children}
    </InternetIdentityReactContext.Provider>
  );
}