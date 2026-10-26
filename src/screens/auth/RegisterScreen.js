import React, { useRef, useState } from 'react';
import { Animated, Text, View } from 'react-native';
import { Info, Lock, Mail, ShieldCheck, User, UserPlus } from 'lucide-react-native';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Checkbox from '../../components/Checkbox';
import PasswordStrength from '../../components/PasswordStrength';
import FadeIn from '../../components/FadeIn';
import { useAuth } from '../../context/AuthContext';
import useShake from '../../hooks/useShake';
import { toMessage } from '../../utils/errors';
import { validateRegistration } from '../../utils/validators';
import { authStyles as s } from './auth.styles';
import { colors } from '../../theme';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', consentData: false, consentSensitive: false });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { style: shakeStyle, shake } = useShake();
  const emailRef = useRef(null);
  const passRef = useRef(null);
  const confirmRef = useRef(null);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const onSubmit = async () => {
    if (loading) return;
    const found = validateRegistration(form);
    if (Object.keys(found).length) {
      setErrors(found);
      shake();
      return;
    }
    setLoading(true);
    try {
      await register(form);
    } catch (e) {
      setErrors(e.fields || { form: toMessage(e) });
      shake();
      setLoading(false);
    }
  };

  const consentOk = form.consentData && form.consentSensitive;

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader title="Crear cuenta" subtitle="Solo te tomará un minuto." onBack={() => navigation.goBack()} />

      <Animated.View style={shakeStyle}>
        {errors.form ? (
          <View style={s.errorBox}>
            <Info size={18} color={colors.danger} />
            <Text style={s.errorText}>{errors.form}</Text>
          </View>
        ) : null}

        <Input label="Nombre" icon={User} value={form.name} onChangeText={(v) => set('name', v)} placeholder="Tu nombre" autoCapitalize="words" maxLength={60} error={errors.name} returnKeyType="next" onSubmitEditing={() => emailRef.current?.focus()} />
        <Input ref={emailRef} label="Correo electrónico" icon={Mail} value={form.email} onChangeText={(v) => set('email', v)} placeholder="tucorreo@ejemplo.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} maxLength={254} error={errors.email} returnKeyType="next" onSubmitEditing={() => passRef.current?.focus()} />
        <Input ref={passRef} label="Contraseña" icon={Lock} secure value={form.password} onChangeText={(v) => set('password', v)} placeholder="Mínimo 8 caracteres" autoCapitalize="none" autoCorrect={false} maxLength={64} error={errors.password} returnKeyType="next" onSubmitEditing={() => confirmRef.current?.focus()} />
        <PasswordStrength password={form.password} />
        <Input ref={confirmRef} label="Confirmar contraseña" icon={Lock} secure value={form.confirm} onChangeText={(v) => set('confirm', v)} placeholder="Repite tu contraseña" autoCapitalize="none" autoCorrect={false} maxLength={64} error={errors.confirm} returnKeyType="done" />

        <FadeIn delay={80}>
          <View style={s.section}>
            <Text style={s.consentTitle}>Aviso y consentimiento</Text>
            <Checkbox
              checked={form.consentData}
              onChange={(v) => set('consentData', v)}
              label="Acepto el tratamiento de mis datos personales de identificación conforme al Aviso de Privacidad."
            />
            <Checkbox
              checked={form.consentSensitive}
              onChange={(v) => set('consentSensitive', v)}
              label="Autorizo expresamente el tratamiento de mis datos sensibles de salud (peso, estatura, edad, objetivo y alimentación)."
            />
            {errors.consent ? <Text style={[s.errorText, { marginBottom: 8 }]}>{errors.consent}</Text> : null}
            <Button label="Leer el Aviso de Privacidad completo" icon={ShieldCheck} variant="soft" onPress={() => navigation.navigate('PrivacyNotice')} />
          </View>
        </FadeIn>

        <Button label="Crear cuenta" icon={UserPlus} onPress={onSubmit} loading={loading} disabled={!consentOk} style={{ marginTop: 12 }} />
      </Animated.View>
    </Screen>
  );
}
