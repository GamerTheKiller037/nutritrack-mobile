import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, Text, View } from 'react-native';
import { Plus } from 'lucide-react-native';
import Button from './Button';
import Chip from './Chip';
import Input from './Input';
import { MEALS } from '../constants/options';
import { toNumber } from '../utils/validators';
import { round1 } from '../utils/nutrition';
import { styles as s } from './AddFoodSheet.styles';

const QUICK = [50, 100, 150, 200, 250];

export default function AddFoodSheet({ food, initialMeal, onClose, onConfirm }) {
  const [grams, setGrams] = useState('100');
  const [meal, setMeal] = useState(initialMeal);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (food) {
      setGrams('100');
      setMeal(initialMeal);
      setError('');
    }
  }, [food, initialMeal]);

  const g = toNumber(grams);
  const valid = g > 0 && g <= 5000;
  const k = valid ? g / 100 : 0;

  const submit = async () => {
    if (!valid) return setError('Ingresa un peso entre 1 y 5000 g.');
    setSaving(true);
    await onConfirm({ grams: g, meal });
    setSaving(false);
  };

  return (
    <Modal visible={!!food} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={s.backdrop} onPress={onClose}>
          <Pressable style={s.sheet} onPress={() => {}}>
            <View style={s.handle} />
            <Text style={s.title} numberOfLines={2}>{food?.name}</Text>
            <Text style={s.sub}>{food ? `${Math.round(food.kcal)} kcal por 100 g` : ''}</Text>

            <Input label="Cantidad (gramos)" value={grams} onChangeText={(v) => { setGrams(v); setError(''); }} keyboardType="decimal-pad" maxLength={6} error={error} />
            <View style={s.chips}>
              {QUICK.map((q) => <Chip key={q} label={`${q} g`} active={g === q} onPress={() => setGrams(String(q))} />)}
            </View>

            <Text style={s.label}>Tiempo de comida</Text>
            <View style={s.chips}>
              {MEALS.map(({ key, icon }) => <Chip key={key} label={key} icon={icon} active={meal === key} onPress={() => setMeal(key)} />)}
            </View>

            {food ? (
              <View style={s.preview}>
                <Text style={s.previewKcal}>{Math.round(food.kcal * k)} kcal</Text>
                <Text style={s.previewMacros}>
                  P {round1(food.protein * k)} · C {round1(food.carbs * k)} · G {round1(food.fat * k)}
                </Text>
              </View>
            ) : null}

            <Button label={`Agregar a ${meal}`} icon={Plus} onPress={submit} loading={saving} />
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
