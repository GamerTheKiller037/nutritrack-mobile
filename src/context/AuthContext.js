import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { loginUser, logoutUser, registerUser, restoreSession } from '../services/authService';
import { deleteAccount } from '../services/accountService';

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
      login: async (credentials) => setState({ status: 'in', user: await loginUser(credentials) }),
      register: async (data) => setState({ status: 'in', user: await registerUser(data) }),
      logout: async () => {
        await logoutUser();
        setState({ status: 'out', user: null });
      },
      removeAccount: async (userId) => {
        await deleteAccount(userId);
        setState({ status: 'out', user: null });
      },
    }),
    []
  );

  const value = useMemo(() => ({ ...state, ...actions }), [state, actions]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
