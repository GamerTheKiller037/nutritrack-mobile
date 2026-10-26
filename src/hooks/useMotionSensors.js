import { useCallback, useEffect, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { Accelerometer, Barometer, Gyroscope, Magnetometer, Pedometer } from 'expo-sensors';

const ZERO = { x: 0, y: 0, z: 0 };

export default function useMotionSensors(active) {
  const [pedometer, setPedometer] = useState({ available: null, steps: 0 });
  const [accel, setAccel] = useState(ZERO);
  const [gyro, setGyro] = useState(ZERO);
  const [mag, setMag] = useState(ZERO);
  const [pressure, setPressure] = useState(null);
  const [accelSteps, setAccelSteps] = useState(0);
  const [shakes, setShakes] = useState(0);
  const [moving, setMoving] = useState(false);
  const mem = useRef({ lastStep: 0, lastShake: 0, above: false });

  const reset = useCallback(() => {
    setAccelSteps(0);
    setShakes(0);
  }, []);

  useEffect(() => {
    if (!active) return undefined;
    let alive = true;
    const subs = [];
    const safe = (fn) => {
      try {
        fn();
      } catch (e) {}
    };

    safe(() => Accelerometer.setUpdateInterval(120));
    safe(() => Gyroscope.setUpdateInterval(250));
    safe(() => Magnetometer.setUpdateInterval(300));

    safe(() =>
      subs.push(
        Accelerometer.addListener((d) => {
          setAccel(d);
          const m = Math.sqrt(d.x * d.x + d.y * d.y + d.z * d.z);
          const now = Date.now();
          setMoving(Math.abs(m - 1) > 0.08);
          if (m > 1.2 && !mem.current.above && now - mem.current.lastStep > 350) {
            mem.current.above = true;
            mem.current.lastStep = now;
            setAccelSteps((n) => n + 1);
          }
          if (m < 1.05) mem.current.above = false;
          if (m > 2.2 && now - mem.current.lastShake > 800) {
            mem.current.lastShake = now;
            setShakes((n) => n + 1);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
          }
        })
      )
    );
    safe(() => subs.push(Gyroscope.addListener(setGyro)));
    safe(() => subs.push(Magnetometer.addListener(setMag)));

    (async () => {
      try {
        const ok = await Pedometer.isAvailableAsync();
        if (!alive) return;
        setPedometer((p) => ({ ...p, available: ok }));
        if (ok) {
          await Pedometer.requestPermissionsAsync();
          if (!alive) return;
          subs.push(Pedometer.watchStepCount((r) => setPedometer((p) => ({ ...p, steps: r.steps }))));
        }
      } catch (e) {
        if (alive) setPedometer((p) => ({ ...p, available: false }));
      }
      try {
        if (await Barometer.isAvailableAsync()) {
          if (!alive) return;
          Barometer.setUpdateInterval(1000);
          subs.push(Barometer.addListener((d) => setPressure(d.pressure)));
        }
      } catch (e) {}
    })();

    return () => {
      alive = false;
      subs.forEach((x) => x && x.remove && x.remove());
    };
  }, [active]);

  const heading = Math.round(((Math.atan2(mag.y, mag.x) * 180) / Math.PI + 360) % 360);
  const steps = pedometer.available ? pedometer.steps : accelSteps;

  return { steps, usingPedometer: !!pedometer.available, accel, gyro, mag, heading, pressure, accelSteps, shakes, moving, reset };
}
