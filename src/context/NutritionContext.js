import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import { getProfile, savePhoto, saveProfile } from '../services/profileService';
import { addEntry, deleteEntry, listByDay, recentFoods, weeklyTotals } from '../services/entriesService';
import { getDaySteps, saveDaySteps } from '../services/stepsService';
import { calcNeeds, sumEntries } from '../utils/nutrition';
import { dayKey } from '../utils/date';
import Splash from '../components/Splash';

const NutritionContext = createContext(null);
export const useNutrition = () => useContext(NutritionContext);

export function NutritionProvider({ children }) {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [entries, setEntries] = useState([]);
  const [week, setWeek] = useState([]);
  const [recents, setRecents] = useState([]);
  const [steps, setStepsTotal] = useState(0);
  const today = dayKey();
  const stepMem = useRef({ last: 0, day: today, timer: null });

  // Pasos por día: se cargan los del día y se suman los nuevos que reporta el sensor.
  useEffect(() => {
    getDaySteps(user.id, today).then(setStepsTotal).catch(() => {});
  }, [user.id, today]);

  // Recibe la lectura acumulada de la sesión del sensor y la convierte en incremento diario.
  const setSteps = useCallback(
    (sessionSteps) => {
      const mem = stepMem.current;
      const now = dayKey();
      const delta = sessionSteps >= mem.last ? sessionSteps - mem.last : 0;
      mem.last = sessionSteps;
      if (!delta) return;
      setStepsTotal((prev) => {
        const next = (mem.day === now ? prev : 0) + delta;
        mem.day = now;
        clearTimeout(mem.timer);
        mem.timer = setTimeout(() => saveDaySteps(user.id, now, next).catch(() => {}), 1500);
        return next;
      });
    },
    [user.id]
  );

  const refresh = useCallback(async () => {
    const [p, e, w, r] = await Promise.all([
      getProfile(user.id),
      listByDay(user.id, today),
      weeklyTotals(user.id),
      recentFoods(user.id),
    ]);
    setProfile(p);
    setEntries(e);
    setWeek(w);
    setRecents(r);
  }, [user.id, today]);

  useEffect(() => {
    refresh().catch(() => {});
  }, [refresh]);

  const needs = useMemo(() => (profile ? calcNeeds(profile) : null), [profile]);
  const totals = useMemo(() => sumEntries(entries), [entries]);

  const actions = useMemo(
    () => ({
      add: async (entry) => {
        await addEntry(user.id, today, entry);
        await refresh();
      },
      remove: async (id) => {
        await deleteEntry(user.id, id);
        await refresh();
      },
      restore: async (entry) => {
        await addEntry(user.id, entry.day, entry);
        await refresh();
      },
      updateProfile: async (form) => setProfile(await saveProfile(user.id, form)),
      changePhoto: async (uri) => setProfile(await savePhoto(user.id, uri)),
    }),
    [user.id, today, refresh]
  );

  if (!profile || !needs) return <Splash />;

  return (
    <NutritionContext.Provider value={{ profile, needs, entries, totals, week, recents, steps, setSteps, refresh, ...actions }}>
      {children}
    </NutritionContext.Provider>
  );
}
