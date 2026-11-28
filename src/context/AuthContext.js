import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { loginUser, logoutUser, registerUser, restoreSession } from '../services/authService';
import { deleteAccount } from '../services/accountService';
import { onSignedIn, onSignedOut } from '../services/bootstrap';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', user: null });

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const user = await restoreSession();
        if (alive) setState(user ? { status: 'in', user } : { status: 'out', user: null });
        if (user) onSignedIn(user);
      } catch (e) {
        if (alive) setState({ status: 'out', user: null });
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const actions = useMemo(
    () => ({
      login: async (credentials) => {
        const user = await loginUser(credentials);
        setState({ status: 'in', user });
        onSignedIn(user, { password: credentials.password, event: 'login' });
      },
      register: async (data) => {
        const user = await registerUser(data);
        setState({ status: 'in', user });
        onSignedIn(user, { password: data.password, event: 'sign_up' });
      },
      logout: async () => {
        await logoutUser();
        await onSignedOut();
        setState({ status: 'out', user: null });
      },
      removeAccount: async (userId) => {
        await deleteAccount(userId);
        await onSignedOut();
        setState({ status: 'out', user: null });
      },
    }),
    []
  );

  const value = useMemo(() => ({ ...state, ...actions }), [state, actions]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
