import React, { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { BarChart3, Bell, CloudDownload, CloudUpload, Droplets, ImageDown, ImageUp, Info, Send } from 'lucide-react-native';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import Card from '../../components/Card';
import Button from '../../components/Button';
import SwitchRow from '../../components/SwitchRow';
import FadeIn from '../../components/FadeIn';
import { useToast } from '../../components/Toast';
import { useAuth } from '../../context/AuthContext';
import { useNutrition } from '../../context/NutritionContext';
import { cloudConfigured, analyticsConfigured } from '../../config/env';
import { isCloudConnected } from '../../services/cloud/cloudAuth';
import { downloadBackup, downloadProfilePhoto, uploadBackup, uploadProfilePhoto } from '../../services/cloud/cloudBackup';
import { buildBackup, restoreBackup } from '../../services/accountService';
import { getSetting, setSetting } from '../../services/settingsService';
import { setAnalyticsEnabled, track } from '../../services/analyticsService';
import { getPushToken, sendTestPush, setMealReminders, setWaterReminders } from '../../services/notificationService';
import { AppError, toMessage } from '../../utils/errors';
import { formatDateTime } from '../../utils/date';
import { confirmAction } from '../../utils/dialog';
import { colors } from '../../theme';
import { styles as s } from './CloudScreen.styles';

export default function CloudScreen({ navigation }) {
  const { user } = useAuth();
  const { profile, refresh, changePhoto } = useNutrition();
  const toast = useToast();
  const [busy, setBusy] = useState(null);
  const [connected, setConnected] = useState(false);
  const [lastBackup, setLastBackup] = useState(null);
  const [flags, setFlags] = useState({ analytics: true, meals: false, water: false });

  useEffect(() => {
    (async () => {
      setConnected(await isCloudConnected());
      setLastBackup(await getSetting(user.id, 'last_backup', null));
      setFlags({
        analytics: (await getSetting(user.id, 'analytics_enabled', '1')) === '1',
        meals: (await getSetting(user.id, 'reminders_meals', '0')) === '1',
        water: (await getSetting(user.id, 'reminders_water', '0')) === '1',
      });
    })().catch(() => {});
  }, [user.id]);

  const run = useCallback(
    async (key, fn) => {
      setBusy(key);
      try {
        await fn();
      } catch (e) {
        toast.show(toMessage(e, 'No se pudo completar la acción.'), { type: 'error' });
      } finally {
        setBusy(null);
      }
    },
    [toast]
  );

  const backup = () =>
    run('backup', async () => {
      const data = await buildBackup(user.id);
      const at = await uploadBackup(data);
      await setSetting(user.id, 'last_backup', at);
      setLastBackup(at);
      track('cloud_backup', { entries: data.entries.length });
      toast.show('Respaldo guardado en la nube');
    });

  const restore = () =>
    run('restore', async () => {
      const b = await downloadBackup();
      if (!b) throw new AppError('No hay respaldo en la nube todavía.');
      const r = await restoreBackup(user.id, b.data);
      await refresh();
      track('cloud_restore', { entries: r.restored });
      toast.show(`${r.restored} registros restaurados`);
    });

  const confirmRestore = () =>
    confirmAction({
      title: 'Restaurar respaldo',
      message: 'Se reemplazarán tus registros de comidas actuales por los del respaldo.',
      confirmText: 'Restaurar',
      onConfirm: restore,
    });

  const uploadPhoto = () =>
    run('photo', async () => {
      if (!profile.photoUri) throw new AppError('Primero elige una foto de perfil en la sección Perfil.');
      await uploadProfilePhoto(profile.photoUri);
      track('cloud_photo_upload');
      toast.show('Foto guardada en la nube');
    });

  const restorePhoto = () =>
    run('photoDown', async () => {
      const uri = await downloadProfilePhoto();
      if (!uri) throw new AppError('No hay foto guardada en la nube.');
      await changePhoto(uri);
      toast.show('Foto restaurada desde la nube');
    });

  const testPush = () =>
    run('push', async () => {
      await sendTestPush(await getPushToken());
      toast.show('Notificación push enviada');
    });

  const toggle = (key, settingKey, apply) => async (value) => {
    try {
      if (!(await apply(value))) return toast.show('Permiso de notificaciones denegado', { type: 'error' });
      await setSetting(user.id, settingKey, value ? '1' : '0');
      setFlags((f) => ({ ...f, [key]: value }));
    } catch (e) {
      toast.show(toMessage(e), { type: 'error' });
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader title="Nube y avisos" subtitle="Respaldo, recordatorios y analítica." onBack={() => navigation.goBack()} />

      {!cloudConfigured ? (
        <View style={s.warn}>
          <Info size={18} color={colors.muted} />
          <Text style={s.warnText}>Firebase no está configurado. Llena el archivo .env (ver docs/CONFIGURACION_NUBE.md) y reinicia con &quot;npx expo start -c&quot;.</Text>
        </View>
      ) : null}

      <FadeIn>
        <Card>
          <Text style={s.title}>Cuenta en la nube</Text>
          <View style={s.status}>
            <View style={[s.dot, { backgroundColor: connected ? colors.success : colors.border }]} />
            <Text style={s.statusText}>{connected ? 'Conectada (Firebase Auth)' : 'Sin conexión'}</Text>
          </View>
          <Text style={s.text}>Se crea al iniciar sesión usando tu mismo correo y contraseña. Si aparece &quot;Sin conexión&quot;, cierra sesión y vuelve a entrar.</Text>
        </Card>
      </FadeIn>

      <FadeIn delay={60}>
        <Card>
          <Text style={s.title}>Respaldo en la nube (Firestore)</Text>
          <Text style={s.text}>{lastBackup ? `Último respaldo: ${formatDateTime(lastBackup)}` : 'Aún no has hecho un respaldo.'}</Text>
          <View style={s.stack}>
            <Button label="Respaldar ahora" icon={CloudUpload} onPress={backup} loading={busy === 'backup'} disabled={!connected} />
            <Button label="Restaurar respaldo" icon={CloudDownload} variant="secondary" onPress={confirmRestore} loading={busy === 'restore'} disabled={!connected} />
            <Button label="Subir foto de perfil a la nube" icon={ImageUp} variant="secondary" onPress={uploadPhoto} loading={busy === 'photo'} disabled={!connected} />
            <Button label="Recuperar foto desde la nube" icon={ImageDown} variant="secondary" onPress={restorePhoto} loading={busy === 'photoDown'} disabled={!connected} />
          </View>
        </Card>
      </FadeIn>

      <FadeIn delay={120}>
        <Card>
          <Text style={s.title}>Notificaciones</Text>
          <SwitchRow icon={Bell} title="Recordatorios de comidas" subtitle="8:30, 14:30 y 20:00" value={flags.meals} onValueChange={toggle('meals', 'reminders_meals', (v) => setMealReminders(v))} />
          <SwitchRow icon={Droplets} title="Recordatorios de agua" subtitle="11:00, 15:00 y 18:00" value={flags.water} onValueChange={toggle('water', 'reminders_water', (v) => setWaterReminders(v))} />
          <Button label="Enviar push de prueba (nube)" icon={Send} variant="secondary" onPress={testPush} loading={busy === 'push'} style={{ marginTop: 8 }} />
        </Card>
      </FadeIn>

      <FadeIn delay={180}>
        <Card>
          <Text style={s.title}>Analítica</Text>
          <SwitchRow
            icon={BarChart3}
            title="Analítica anónima (Google Analytics)"
            subtitle={analyticsConfigured ? 'Solo eventos de uso, sin datos personales' : 'No configurada en .env'}
            value={flags.analytics}
            onValueChange={toggle('analytics', 'analytics_enabled', async (v) => { setAnalyticsEnabled(v); return true; })}
          />
        </Card>
      </FadeIn>
    </Screen>
  );
}
