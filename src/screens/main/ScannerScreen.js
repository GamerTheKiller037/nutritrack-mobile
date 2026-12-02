import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Camera, Flashlight, FlashlightOff, X } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Button from '../../components/Button';
import PressableScale from '../../components/PressableScale';
import { isValidBarcode } from '../../utils/validators';
import { FRAME_H, FRAME_W, styles as s } from './ScannerScreen.styles';

/**
 * Se ejecuta como pantalla (no como <Modal>) y bloquea tras el primer escaneo.
 * Cerrar un <Modal> con la cámara montada desde el callback de escaneo es una causa
 * conocida de cierres inesperados en Android.
 */
export default function ScannerScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const locked = useRef(false);
  const line = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(line, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(line, { toValue: 0, duration: 1500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [line]);

  const onScan = useCallback(
    ({ data }) => {
      if (locked.current || !isValidBarcode(data)) return;
      locked.current = true;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setTimeout(() => {
        navigation.navigate('Main', { screen: 'Foods', params: { scannedCode: String(data), scanKey: Date.now() } });
      }, 250);
    },
    [navigation]
  );

  if (!permission) return <View style={s.root} />;

  if (!permission.granted) {
    return (
      <View style={s.permission}>
        <Camera size={40} color="#1F6F54" />
        <Text style={s.permTitle}>Necesitamos la cámara</Text>
        <Text style={s.permText}>Se usa únicamente para leer códigos de barras. No se guardan imágenes.</Text>
        <Button label="Permitir cámara" onPress={requestPermission} />
        <Button label="Volver" variant="ghost" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  return (
    <View style={s.root} onLayout={(e) => setBox(e.nativeEvent.layout)}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        enableTorch={torch}
        barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
        onBarcodeScanned={onScan}
      />
      {box.width > 0 ? (
        <View
          pointerEvents="none"
          style={[s.frame, { left: (box.width - FRAME_W) / 2, top: (box.height - FRAME_H) / 2 }]}
        >
          <View style={s.tl} /><View style={s.tr} /><View style={s.bl} /><View style={s.br} />
          <Animated.View style={[s.line, { transform: [{ translateY: line.interpolate({ inputRange: [0, 1], outputRange: [12, FRAME_H - 14] }) }] }]} />
        </View>
      ) : null}
      <View style={[s.topBar, { top: insets.top + 8 }]}>
        <PressableScale style={s.roundBtn} onPress={() => navigation.goBack()}>
          <X size={22} color="#fff" />
        </PressableScale>
        <PressableScale style={s.roundBtn} onPress={() => setTorch((t) => !t)}>
          {torch ? <FlashlightOff size={20} color="#fff" /> : <Flashlight size={20} color="#fff" />}
        </PressableScale>
      </View>
      <Text style={[s.hint, { bottom: insets.bottom + 48 }]}>Centra el código de barras dentro del marco</Text>
    </View>
  );
}
