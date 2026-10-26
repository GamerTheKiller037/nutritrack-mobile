import React from 'react';
import { View } from 'react-native';
import { Leaf } from 'lucide-react-native';
import { logoStyles as s } from './ui.styles';

export default function LogoMark({ size = 64 }) {
  return (
    <View style={[s.box, { width: size, height: size, borderRadius: size * 0.3 }]}>
      <Leaf size={size * 0.5} color="#fff" strokeWidth={2.2} />
    </View>
  );
}
