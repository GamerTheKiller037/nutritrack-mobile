import React, { useEffect, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { Mic, Play, Square, Trash2 } from 'lucide-react-native';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import Card from './Card';
import Button from './Button';
import { useToast } from './Toast';
import { colors, font, spacing } from '../theme';

const MAX_MS = 60 * 1000; // límite de 60 s por nota

// Permiso de MICRÓFONO: nota de voz para describir una comida (expo-audio).
// El audio se queda en la caché del dispositivo; no se envía a ningún servidor.
export default function VoiceNote() {
  const toast = useToast();
  const recorder = useAudioRecorder(RecordingPresets.LOW_QUALITY);
  const state = useAudioRecorderState(recorder, 250);
  const player = useAudioPlayer(null);
  const [uri, setUri] = useState(null);

  const stop = async () => {
    try {
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      setUri(recorder.uri);
      toast.show('Nota de voz guardada');
    } catch (e) {
      toast.show('No se pudo detener la grabación', { type: 'error' });
    }
  };

  useEffect(() => {
    if (state.isRecording && state.durationMillis >= MAX_MS) stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.isRecording, state.durationMillis]);

  const start = async () => {
    try {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) return toast.show('Permiso de micrófono denegado', { type: 'error' });
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch (e) {
      toast.show(Platform.OS === 'web' ? 'El micrófono requiere HTTPS o localhost en web.' : 'No se pudo iniciar la grabación', { type: 'error' });
    }
  };

  const play = () => {
    if (!uri) return;
    try {
      player.replace({ uri });
      player.play();
    } catch (e) {
      toast.show('No se pudo reproducir', { type: 'error' });
    }
  };

  const secs = Math.floor((state.durationMillis || 0) / 1000);

  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: spacing.sm }}>
        <Mic size={18} color={colors.primary} />
        <Text style={font.h3}>Nota de voz (micrófono)</Text>
      </View>
      <Text style={[font.small, { marginBottom: spacing.md }]}>
        {state.isRecording ? `Grabando... ${secs} s (máx. 60 s)` : uri ? 'Tienes una nota grabada en este dispositivo.' : 'Graba una nota rápida sobre lo que comiste.'}
      </Text>
      <View style={{ gap: 8 }}>
        <Button
          label={state.isRecording ? 'Detener grabación' : 'Grabar nota'}
          icon={state.isRecording ? Square : Mic}
          variant={state.isRecording ? 'danger' : 'primary'}
          onPress={state.isRecording ? stop : start}
        />
        {uri && !state.isRecording ? (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button style={{ flex: 1 }} label="Reproducir" icon={Play} variant="soft" onPress={play} />
            <Button style={{ flex: 1 }} label="Descartar" icon={Trash2} variant="secondary" onPress={() => setUri(null)} />
          </View>
        ) : null}
      </View>
    </Card>
  );
}
