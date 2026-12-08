import React, { forwardRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { inputStyles as s } from './ui.styles';
import { colors } from '../theme';

const Input = forwardRef(function Input({ label, icon: Icon, error, secure = false, style, ...props }, ref) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(secure);
  return (
    <View style={[s.wrap, style]}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <View style={[s.box, focused && s.focused, !!error && s.error]}>
        {Icon ? <Icon size={18} color={focused ? colors.primary : colors.muted} /> : null}
        <TextInput
          ref={ref}
          style={s.input}
          placeholderTextColor="#9AA39E"
          secureTextEntry={hidden}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          maxLength={200}
          autoCorrect={false}
          {...props}
        />
        {secure ? (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={12}>
            {hidden ? <Eye size={18} color={colors.muted} /> : <EyeOff size={18} color={colors.muted} />}
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={s.errorText}>{error}</Text> : null}
    </View>
  );
});

export default Input;
