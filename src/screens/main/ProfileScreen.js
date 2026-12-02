import React, { useEffect, useState } from 'react';
import { Share, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { Camera, Check, Cloud, Download, Image as ImageIcon, LogOut, Save, ShieldCheck, Trash2, X } from 'lucide-react-native';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Chip from '../../components/Chip';
import Avatar from '../../components/Avatar';
import FadeIn from '../../components/FadeIn';
import { useToast } from '../../components/Toast';
import { useAuth } from '../../context/AuthContext';
import { useNutrition } from '../../context/NutritionContext';
import { ACTIVITY_LEVELS, GOALS } from '../../constants/options';
import { getConsent } from '../../services/authService';
import { exportUserData } from '../../services/accountService';
import { requestAllPermissions } from '../../services/permissionService';
import { formatDateTime } from '../../utils/date';
import { toMessage } from '../../utils/errors';
import { confirmAction } from '../../utils/dialog';
import { colors } from '../../theme';
import { styles as s } from './ProfileScreen.styles';

export default function ProfileScreen({ navigation }) {
  const { user, logout, removeAccount } = useAuth();
  const { profile, needs, updateProfile, changePhoto } = useNutrition();
  const toast = useToast();
  const [form, setForm] = useState({
    sex: profile.sex,
    age: String(profile.age),
    weight: String(profile.weight),
    height: String(profile.height),
    activity: profile.activity,
    goal: profile.goal,
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [perms, setPerms] = useState(null);
  const [consent, setConsent] = useState(null);

  useEffect(() => {
    getConsent(user.id).then(setConsent).catch(() => {});
  }, [user.id]);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const save = async () => {
    setSaving(true);
    try {
      await updateProfile(form);
      setErrors({});
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      toast.show('Perfil actualizado');
    } catch (e) {
      if (e.fields) setErrors(e.fields);
      toast.show(toMessage(e), { type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const pickPhoto = async (fromCamera) => {
    try {
      const perm = fromCamera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) return toast.show('Permiso denegado', { type: 'error' });
      const opts = { allowsEditing: true, aspect: [1, 1], quality: 0.6 };
      const r = fromCamera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync({ ...opts, mediaTypes: ['images'] });
      if (!r.canceled) {
        await changePhoto(r.assets[0].uri);
        toast.show('Foto actualizada');
      }
    } catch (e) {
      toast.show(toMessage(e), { type: 'error' });
    }
  };

  const exportData = async () => {
    try {
      await Share.share({ message: await exportUserData(user.id) });
    } catch (e) {
      toast.show(toMessage(e), { type: 'error' });
    }
  };

  const confirmDelete = () =>
    confirmAction({
      title: 'Eliminar cuenta',
      message: 'Se borrarán de forma permanente tu cuenta, perfil y registros. Esta acción no se puede deshacer.',
      confirmText: 'Eliminar',
      destructive: true,
      onConfirm: () => removeAccount(user.id).catch((e) => toast.show(toMessage(e), { type: 'error' })),
    });

  return (
    <Screen>
      <ScreenHeader title="Perfil" />

      <FadeIn>
        <Card>
          <View style={s.avatarWrap}>
            <Avatar name={user.name} uri={profile.photoUri} size={96} />
            <View style={{ alignItems: 'center' }}>
              <Text style={s.name}>{user.name}</Text>
              <Text style={s.email}>{user.email}</Text>
            </View>
            <View style={s.photoBtns}>
              <Button label="Cámara" icon={Camera} size="sm" variant="soft" onPress={() => pickPhoto(true)} />
              <Button label="Galería" icon={ImageIcon} size="sm" variant="soft" onPress={() => pickPhoto(false)} />
            </View>
          </View>
        </Card>
      </FadeIn>

      <FadeIn delay={60}>
        <Card>
          <Text style={s.sectionTitle}>Datos físicos</Text>
          <Text style={s.label}>Sexo</Text>
          <View style={s.chips}>
            <Chip label="Hombre" active={form.sex === 'M'} onPress={() => set('sex', 'M')} />
            <Chip label="Mujer" active={form.sex === 'F'} onPress={() => set('sex', 'F')} />
          </View>
          <View style={s.trio}>
            <Input style={{ flex: 1 }} label="Edad" value={form.age} onChangeText={(v) => set('age', v)} keyboardType="number-pad" maxLength={3} error={errors.age} />
            <Input style={{ flex: 1 }} label="Peso (kg)" value={form.weight} onChangeText={(v) => set('weight', v)} keyboardType="decimal-pad" maxLength={5} error={errors.weight} />
            <Input style={{ flex: 1 }} label="Altura (cm)" value={form.height} onChangeText={(v) => set('height', v)} keyboardType="decimal-pad" maxLength={5} error={errors.height} />
          </View>
          <Text style={s.label}>Nivel de actividad</Text>
          <View style={s.chips}>
            {ACTIVITY_LEVELS.map((a) => <Chip key={a.value} label={a.label} active={form.activity === a.value} onPress={() => set('activity', a.value)} />)}
          </View>
          <Text style={s.label}>Objetivo</Text>
          <View style={s.chips}>
            {GOALS.map((g) => <Chip key={g.key} label={g.label} active={form.goal === g.key} onPress={() => set('goal', g.key)} />)}
          </View>
          <Button label="Guardar cambios" icon={Save} onPress={save} loading={saving} />
        </Card>
      </FadeIn>

      <FadeIn delay={120}>
        <Card>
          <Text style={s.sectionTitle}>Tus requerimientos</Text>
          {[
            ['Metabolismo basal (BMR)', `${needs.bmr} kcal`],
            ['Gasto total (TDEE)', `${needs.tdee} kcal`],
            ['Meta diaria', `${needs.target} kcal`],
            ['Proteína', `${needs.protein} g`],
            ['Carbohidratos', `${needs.carbs} g`],
            ['Grasas', `${needs.fat} g`],
          ].map(([k, v]) => (
            <View key={k} style={s.statRow}>
              <Text style={s.statKey}>{k}</Text>
              <Text style={s.statVal}>{v}</Text>
            </View>
          ))}
        </Card>
      </FadeIn>

      <FadeIn delay={180}>
        <Card>
          <Text style={s.sectionTitle}>Permisos del dispositivo</Text>
          {perms
            ? perms.map((p) => (
                <View key={p.key} style={s.permRow}>
                  {p.granted ? <Check size={18} color={colors.success} strokeWidth={3} /> : <X size={18} color={colors.danger} strokeWidth={3} />}
                  <Text style={s.permLabel}>{p.label}{p.note ? ` · ${p.note}` : ''}</Text>
                </View>
              ))
            : null}
          <Button label="Solicitar permisos" icon={ShieldCheck} variant="soft" onPress={async () => setPerms(await requestAllPermissions())} style={{ marginTop: perms ? 8 : 0 }} />
        </Card>
      </FadeIn>

      <FadeIn delay={240}>
        <Card>
          <Text style={s.sectionTitle}>Privacidad y cuenta</Text>
          {consent ? <Text style={s.consent}>Consentimiento aceptado el {formatDateTime(consent.accepted_at)} (aviso v{consent.notice_version}).</Text> : null}
          <View style={s.stack}>
            <Button label="Nube, recordatorios y analítica" icon={Cloud} variant="secondary" onPress={() => navigation.navigate('Cloud')} />
            <Button label="Ver Aviso de Privacidad" icon={ShieldCheck} variant="secondary" onPress={() => navigation.navigate('PrivacyNotice')} />
            <Button label="Exportar mis datos" icon={Download} variant="secondary" onPress={exportData} />
            <Button label="Cerrar sesión" icon={LogOut} variant="secondary" onPress={() => logout().catch(() => {})} />
            <Button label="Eliminar mi cuenta y datos" icon={Trash2} variant="danger" onPress={confirmDelete} />
          </View>
        </Card>
      </FadeIn>
    </Screen>
  );
}
