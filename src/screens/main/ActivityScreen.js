import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Activity, BatteryMedium, Compass, Fingerprint, Gauge, MapPin, Play, Rotate3d, Smartphone, Square, Vibrate, Wifi } from 'lucide-react-native';
import * as Location from 'expo-location';
import * as Battery from 'expo-battery';
import * as Network from 'expo-network';
import * as Device from 'expo-device';
import * as Haptics from 'expo-haptics';
import * as LocalAuthentication from 'expo-local-authentication';
import { notify } from '../../utils/dialog';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import Card from '../../components/Card';
import Button from '../../components/Button';
import FadeIn from '../../components/FadeIn';
import ProgressRing from '../../components/ProgressRing';
import AnimatedNumber from '../../components/AnimatedNumber';
import PressableScale from '../../components/PressableScale';
import { useNutrition } from '../../context/NutritionContext';
import useMotionSensors from '../../hooks/useMotionSensors';
import VoiceNote from '../../components/VoiceNote';
import { DAILY_STEP_GOAL, KCAL_PER_STEP } from '../../constants/options';
import { colors } from '../../theme';
import { styles as s } from './ActivityScreen.styles';

const f = (n) => (n || 0).toFixed(2);

function Tile({ icon: Icon, name, value }) {
  return (
    <View style={s.tile}>
      <View style={s.tileHead}>
        <Icon size={16} color={colors.primary} />
        <Text style={s.tileName}>{name}</Text>
      </View>
      <Text style={s.tileValue}>{value}</Text>
    </View>
  );
}

function Action({ icon: Icon, name, value, onPress }) {
  return (
    <PressableScale style={s.action} onPress={onPress}>
      <View style={s.actionIcon}><Icon size={18} color={colors.primary} /></View>
      <View style={{ flex: 1 }}>
        <Text style={s.actionName}>{name}</Text>
        <Text style={s.actionValue}>{value}</Text>
      </View>
    </PressableScale>
  );
}

export default function ActivityScreen() {
  const { steps, setSteps } = useNutrition();
  const [active, setActive] = useState(false);
  const m = useMotionSensors(active);
  const [hw, setHw] = useState({});
  const setHwValue = (k, v) => setHw((h) => ({ ...h, [k]: v }));

  useEffect(() => {
    setSteps(m.steps);
  }, [m.steps, setSteps]);

  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return notify('Permiso de ubicación denegado');
      const l = await Location.getCurrentPositionAsync({});
      setHwValue('loc', `${l.coords.latitude.toFixed(4)}, ${l.coords.longitude.toFixed(4)}`);
    } catch (e) {
      notify('No se pudo obtener la ubicación');
    }
  };
  const getBattery = async () => {
    try {
      setHwValue('bat', `${Math.round((await Battery.getBatteryLevelAsync()) * 100)}%`);
    } catch (e) {}
  };
  const getNetwork = async () => {
    try {
      const n = await Network.getNetworkStateAsync();
      setHwValue('net', `${n.type} · ${n.isConnected ? 'conectado' : 'sin conexión'}`);
    } catch (e) {}
  };
  const verify = async () => {
    try {
      if (!(await LocalAuthentication.hasHardwareAsync())) return notify('Este dispositivo no tiene biometría');
      const r = await LocalAuthentication.authenticateAsync({ promptMessage: 'Verifica tu identidad' });
      setHwValue('bio', r.success ? 'Verificado' : 'No verificado');
    } catch (e) {}
  };

  return (
    <Screen>
      <ScreenHeader title="Actividad" subtitle="Pasos y sensores del dispositivo." />

      <FadeIn>
        <Card>
          <View style={s.ringWrap}>
            <ProgressRing size={170} stroke={16} progress={steps / DAILY_STEP_GOAL}>
              <AnimatedNumber value={steps} style={s.ringValue} />
              <Text style={s.ringLabel}>de {DAILY_STEP_GOAL.toLocaleString('es-MX')} pasos</Text>
            </ProgressRing>
          </View>
          <Text style={s.source}>
            {active ? (m.usingPedometer ? 'Podómetro del sistema' : 'Estimado con acelerómetro') : 'Sensores detenidos'} · ≈ {Math.round(steps * KCAL_PER_STEP)} kcal hoy
          </Text>
          <Button label={active ? 'Detener sensores' : 'Iniciar sensores'} icon={active ? Square : Play} variant={active ? 'danger' : 'primary'} onPress={() => setActive((a) => !a)} />
          {active ? <Button label="Reiniciar sacudidas" variant="ghost" size="sm" onPress={m.reset} style={{ marginTop: 6 }} /> : null}
        </Card>
      </FadeIn>

      <FadeIn delay={80}>
        <Text style={s.sectionTitle}>Movimiento</Text>
        <View style={s.grid}>
          <Tile icon={Activity} name="Estado" value={m.moving ? 'En movimiento' : 'Quieto'} />
          <Tile icon={Vibrate} name="Sacudidas" value={String(m.shakes)} />
          <Tile icon={Activity} name="Acelerómetro" value={`${f(m.accel.x)} · ${f(m.accel.y)} · ${f(m.accel.z)}`} />
          <Tile icon={Rotate3d} name="Giroscopio" value={`${f(m.gyro.x)} · ${f(m.gyro.y)} · ${f(m.gyro.z)}`} />
          <Tile icon={Compass} name="Brújula" value={`${m.heading}°`} />
          <Tile icon={Gauge} name="Barómetro" value={m.pressure ? `${m.pressure.toFixed(1)} hPa` : 'No disponible'} />
        </View>
      </FadeIn>

      <FadeIn delay={140}>
        <Text style={s.sectionTitle}>Dispositivo</Text>
        <Action icon={Smartphone} name="Modelo" value={`${Device.manufacturer || ''} ${Device.modelName || 'No disponible'} · ${Device.osName || ''} ${Device.osVersion || ''}`} onPress={() => {}} />
        <Action icon={MapPin} name="Ubicación (GPS)" value={hw.loc || 'Toca para obtener'} onPress={getLocation} />
        <Action icon={BatteryMedium} name="Batería" value={hw.bat || 'Toca para consultar'} onPress={getBattery} />
        <Action icon={Wifi} name="Red" value={hw.net || 'Toca para consultar'} onPress={getNetwork} />
        <Action icon={Fingerprint} name="Biometría" value={hw.bio || 'Toca para verificar'} onPress={verify} />
        <Action icon={Vibrate} name="Vibración" value="Toca para probar" onPress={() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {})} />
      </FadeIn>

      <FadeIn delay={200}>
        <VoiceNote />
      </FadeIn>
    </Screen>
  );
}
