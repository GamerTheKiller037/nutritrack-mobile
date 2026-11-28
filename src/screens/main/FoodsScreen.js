import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Plus, ScanBarcode, Search, SearchX } from 'lucide-react-native';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Chip from '../../components/Chip';
import EmptyState from '../../components/EmptyState';
import PressableScale from '../../components/PressableScale';
import AddFoodSheet from '../../components/AddFoodSheet';
import { useToast } from '../../components/Toast';
import { useNutrition } from '../../context/NutritionContext';
import { FOODS } from '../../constants/foods';
import { MEALS } from '../../constants/options';
import { fetchProductByBarcode } from '../../services/foodLookupService';
import { defaultMeal } from '../../utils/nutrition';
import { cleanText, toNumber } from '../../utils/validators';
import { toMessage } from '../../utils/errors';
import { track } from '../../services/analyticsService';
import * as Haptics from 'expo-haptics';
import { colors } from '../../theme';
import { styles as s } from './FoodsScreen.styles';

export default function FoodsScreen({ navigation, route }) {
  const { add, recents } = useNutrition();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [meal, setMeal] = useState(defaultMeal());
  const [selected, setSelected] = useState(null);
  const [lookup, setLookup] = useState(false);
  const [manual, setManual] = useState({ name: '', kcal: '', protein: '', carbs: '', fat: '' });
  const [manualError, setManualError] = useState('');

  // Meta desde el Diario (botón +)
  useEffect(() => {
    if (route.params?.meal) setMeal(route.params.meal);
  }, [route.params?.meal]);

  // Resultado del escáner
  const handleBarcode = useCallback(
    async (code) => {
      setLookup(true);
      const food = await fetchProductByBarcode(code);
      setLookup(false);
      track('barcode_scanned', { found: !!food });
      if (food) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        setSelected(food);
      } else {
        toast.show('Producto no encontrado. Prueba el registro manual.', { type: 'error' });
      }
    },
    [toast]
  );

  useEffect(() => {
    if (route.params?.scannedCode) handleBarcode(route.params.scannedCode);
  }, [route.params?.scanKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const results = useMemo(() => {
    const q = cleanText(query, 40).toLowerCase();
    return FOODS.filter((f) => f.name.toLowerCase().includes(q));
  }, [query]);

  const confirm = async ({ grams, meal: m }) => {
    const k = grams / 100;
    try {
      await add({ name: selected.name, meal: m, grams, kcal: selected.kcal * k, protein: selected.protein * k, carbs: selected.carbs * k, fat: selected.fat * k });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      track('food_added', { meal: m, method: 'search' });
      toast.show(`${selected.name} agregado a ${m}`);
      setSelected(null);
    } catch (e) {
      toast.show(toMessage(e), { type: 'error' });
    }
  };

  const addManual = async () => {
    const kcal = toNumber(manual.kcal);
    if (!cleanText(manual.name, 80) || !(kcal > 0)) return setManualError('Escribe un nombre y las calorías.');
    try {
      await add({
        name: manual.name,
        meal,
        grams: 0,
        kcal,
        protein: toNumber(manual.protein) || 0,
        carbs: toNumber(manual.carbs) || 0,
        fat: toNumber(manual.fat) || 0,
      });
      setManual({ name: '', kcal: '', protein: '', carbs: '', fat: '' });
      setManualError('');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      track('food_added', { meal, method: 'manual' });
      toast.show(`Registrado en ${meal}`);
    } catch (e) {
      setManualError(toMessage(e));
    }
  };

  const setM = (k) => (v) => setManual((m) => ({ ...m, [k]: v }));

  return (
    <Screen>
      <ScreenHeader title="Alimentos" subtitle="Busca, escanea o registra manualmente." />

      <View style={s.searchRow}>
        <Input style={{ flex: 1 }} icon={Search} value={query} onChangeText={setQuery} placeholder="Buscar alimento" maxLength={40} autoCorrect={false} />
        <PressableScale style={s.scanBtn} onPress={() => navigation.navigate('Scanner')}>
          <ScanBarcode size={22} color="#fff" />
        </PressableScale>
      </View>

      {lookup ? (
        <View style={s.loading}>
          <ActivityIndicator color={colors.primary} />
          <Text style={s.loadingText}>Buscando producto...</Text>
        </View>
      ) : null}

      <View style={s.recents}>
        {MEALS.map(({ key, icon }) => <Chip key={key} label={key} icon={icon} active={meal === key} onPress={() => setMeal(key)} />)}
      </View>

      {!query && recents.length > 0 ? (
        <>
          <Text style={s.sectionTitle}>Recientes</Text>
          <View style={s.recents}>
            {recents.map((f) => <Chip key={f.id} label={f.name} onPress={() => setSelected(f)} />)}
          </View>
        </>
      ) : null}

      <Text style={s.sectionTitle}>Base de alimentos (por 100 g)</Text>
      {results.length === 0 ? (
        <EmptyState icon={SearchX} title="Sin resultados" text="Prueba otro nombre o usa el registro manual de abajo." />
      ) : (
        results.map((f) => (
          <PressableScale key={f.id} style={s.foodRow} onPress={() => setSelected(f)}>
            <View style={{ flex: 1 }}>
              <Text style={s.foodName}>{f.name}</Text>
              <Text style={s.foodMeta}>{f.kcal} kcal · P {f.protein} · C {f.carbs} · G {f.fat}</Text>
            </View>
            <View style={s.plus}><Plus size={18} color={colors.primary} strokeWidth={2.6} /></View>
          </PressableScale>
        ))
      )}

      <Card style={{ marginTop: 12 }}>
        <Text style={s.sectionTitle}>Registro manual</Text>
        <Input value={manual.name} onChangeText={setM('name')} placeholder="Nombre del alimento" maxLength={80} error={manualError} />
        <View style={s.manualRow}>
          <Input style={{ flex: 1 }} value={manual.kcal} onChangeText={setM('kcal')} placeholder="kcal" keyboardType="decimal-pad" maxLength={6} />
          <Input style={{ flex: 1 }} value={manual.protein} onChangeText={setM('protein')} placeholder="Prot" keyboardType="decimal-pad" maxLength={5} />
          <Input style={{ flex: 1 }} value={manual.carbs} onChangeText={setM('carbs')} placeholder="Carb" keyboardType="decimal-pad" maxLength={5} />
          <Input style={{ flex: 1 }} value={manual.fat} onChangeText={setM('fat')} placeholder="Grasa" keyboardType="decimal-pad" maxLength={5} />
        </View>
        <Button label={`Registrar en ${meal}`} icon={Plus} variant="soft" onPress={addManual} />
      </Card>

      <AddFoodSheet food={selected} initialMeal={meal} onClose={() => setSelected(null)} onConfirm={confirm} />
    </Screen>
  );
}
