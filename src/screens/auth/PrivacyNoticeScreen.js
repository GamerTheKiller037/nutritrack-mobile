import React from 'react';
import { Text } from 'react-native';
import { Check } from 'lucide-react-native';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import Card from '../../components/Card';
import Button from '../../components/Button';
import FadeIn from '../../components/FadeIn';
import { NOTICE_SECTIONS, NOTICE_UPDATED, NOTICE_VERSION } from '../../constants/privacy';
import { authStyles as s } from './auth.styles';

export default function PrivacyNoticeScreen({ navigation }) {
  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader title="Aviso de Privacidad" onBack={() => navigation.goBack()} />
      <Text style={s.noticeMeta}>Versión {NOTICE_VERSION} · Actualizado el {NOTICE_UPDATED}</Text>
      {NOTICE_SECTIONS.map((sec, i) => (
        <FadeIn key={sec.title} delay={i * 50}>
          <Card style={s.noticeCard}>
            <Text style={s.noticeTitle}>{sec.title}</Text>
            <Text style={s.noticeBody}>{sec.body}</Text>
          </Card>
        </FadeIn>
      ))}
      <Button label="Entendido" icon={Check} onPress={() => navigation.goBack()} />
    </Screen>
  );
}
