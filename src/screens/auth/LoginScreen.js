import React, { useRef, useState } from 'react';
import { Animated, Text, View } from 'react-native';
import { Info, Lock, LogIn, Mail } from 'lucide-react-native';
import Screen from '../../components/Screen';
import Input from '../../components/Input';
import Button from '../../components/Button';
import LogoMark from '../../components/LogoMark';
import FadeIn from '../../components/FadeIn';
import { useAuth } from '../../context/AuthContext';
import useShake from '../../hooks/useShake';
import { toMessage } from '../../utils/errors';
import { authStyles as s } from './auth.styles';
import { colors } from '../../theme';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { style: shakeStyle, shake } = useShake();
  const passRef = useRef(null);

  const onSubmit = async () => {
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      await login({ email, password });
    } catch (e) {
      setError(toMessage(e));
      shake();
      setLoading(false);
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <FadeIn>
        <View style={s.hero}>
          <LogoMark />
          <Text style={s.brand}>NutriTrack</Text>
          <Text style={s.title}>Bienvenido de nuevo</Text>
          <Text style={s.subtitle}>Inicia sesión para continuar con tu seguimiento.</Text>
        </View>
      </FadeIn>

      <Animated.View style={shakeStyle}>
        {error ? (
          <View style={s.errorBox}>
            <Info size={18} color={colors.danger} />
            <Text style={s.errorText}>{error}</Text>
          </View>
        ) : null}

        <Input
          label="Correo electrónico"
          icon={Mail}
          value={email}
          onChangeText={setEmail}
          placeholder="tucorreo@ejemplo.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          maxLength={254}
          returnKeyType="next"
          onSubmitEditing={() => passRef.current?.focus()}
        />
        <Input
          ref={passRef}
          label="Contraseña"
          icon={Lock}
          secure
          value={password}
          onChangeText={setPassword}
          placeholder="Tu contraseña"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="password"
          textContentType="password"
          maxLength={64}
          returnKeyType="go"
          onSubmitEditing={onSubmit}
        />
        <Button label="Iniciar sesión" icon={LogIn} onPress={onSubmit} loading={loading} />
      </Animated.View>

      <View style={s.footer}>
        <Text style={s.footerText}>¿Aún no tienes cuenta?</Text>
        <Button label="Crear cuenta" variant="ghost" size="sm" onPress={() => navigation.navigate('Register')} />
      </View>
    </Screen>
  );
}
