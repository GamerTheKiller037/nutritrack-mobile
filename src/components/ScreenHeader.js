import React from 'react';
import { Text, View } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import PressableScale from './PressableScale';
import { headerStyles as s } from './ui.styles';
import { colors } from '../theme';

export default function ScreenHeader({ title, subtitle, onBack, right }) {
  return (
    <View style={s.wrap}>
      {onBack ? (
        <PressableScale onPress={onBack} style={s.back}>
          <ArrowLeft size={20} color={colors.ink} />
        </PressableScale>
      ) : null}
      <View style={s.row}>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>{title}</Text>
          {subtitle ? <Text style={s.subtitle}>{subtitle}</Text> : null}
        </View>
        {right}
      </View>
    </View>
  );
}
