import React from 'react';
import { Text, View } from 'react-native';
import { Plus, Trash2 } from 'lucide-react-native';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import Card from '../../components/Card';
import Button from '../../components/Button';
import FadeIn from '../../components/FadeIn';
import ProgressRing from '../../components/ProgressRing';
import ProgressBar from '../../components/ProgressBar';
import AnimatedNumber from '../../components/AnimatedNumber';
import WeekChart from '../../components/WeekChart';
import PressableScale from '../../components/PressableScale';
import { useToast } from '../../components/Toast';
import { useAuth } from '../../context/AuthContext';
import { useNutrition } from '../../context/NutritionContext';
import { MEALS, KCAL_PER_STEP } from '../../constants/options';
import { sumEntries, round1 } from '../../utils/nutrition';
import { formatLongDate } from '../../utils/date';
import { toMessage } from '../../utils/errors';
import { colors } from '../../theme';
import { styles as s } from './DiaryScreen.styles';

export default function DiaryScreen({ navigation }) {
  const { user } = useAuth();
  const { profile, needs, totals, entries, week, steps, remove, restore } = useNutrition();
  const toast = useToast();

  const burned = Math.round(steps * KCAL_PER_STEP);
  const budget = needs.target + burned;
  const remaining = Math.round(budget - totals.kcal);
  const over = remaining < 0;

  const handleDelete = async (entry) => {
    try {
      await remove(entry.id);
      toast.show(`${entry.name} eliminado`, { actionLabel: 'Deshacer', onAction: () => restore(entry).catch(() => {}) });
    } catch (e) {
      toast.show(toMessage(e), { type: 'error' });
    }
  };

  const macros = [
    ['Proteína', totals.protein, needs.protein, colors.protein],
    ['Carbohidratos', totals.carbs, needs.carbs, colors.carbs],
    ['Grasas', totals.fat, needs.fat, colors.fat],
  ];

  return (
    <Screen>
      <ScreenHeader title={`Hola, ${user.name.split(' ')[0]}`} subtitle={formatLongDate()} />

      {!profile.completed ? (
        <FadeIn>
          <Card style={s.banner}>
            <Text style={s.bannerTitle}>Personaliza tu meta diaria</Text>
            <Text style={s.bannerText}>Ingresa tu peso, estatura y objetivo para calcular tus calorías reales.</Text>
            <Button label="Completar perfil" size="sm" onPress={() => navigation.navigate('Profile')} />
          </Card>
        </FadeIn>
      ) : null}

      <FadeIn delay={40}>
        <Card>
          <View style={s.ringRow}>
            <ProgressRing size={150} stroke={14} progress={budget > 0 ? totals.kcal / budget : 0} color={over ? colors.danger : colors.primary}>
              <AnimatedNumber value={Math.abs(remaining)} style={[s.ringValue, over && { color: colors.danger }]} />
              <Text style={s.ringLabel}>{over ? 'kcal de más' : 'kcal restantes'}</Text>
            </ProgressRing>
            <View style={s.stats}>
              {[
                ['Meta', needs.target],
                ['Consumidas', Math.round(totals.kcal)],
                ['Por pasos', `+${burned}`],
              ].map(([label, value]) => (
                <View key={label}>
                  <Text style={s.statLabel}>{label}</Text>
                  <Text style={s.statValue}>{value} kcal</Text>
                </View>
              ))}
            </View>
          </View>
        </Card>
      </FadeIn>

      <FadeIn delay={100}>
        <Card>
          {macros.map(([name, value, goal, color]) => (
            <View key={name} style={s.macroRow}>
              <View style={s.macroHead}>
                <Text style={s.macroName}>{name}</Text>
                <Text style={s.macroValue}>{round1(value)} / {goal} g</Text>
              </View>
              <ProgressBar value={value} max={goal} color={color} />
            </View>
          ))}
        </Card>
      </FadeIn>

      {MEALS.map(({ key, icon: Icon }, i) => {
        const list = entries.filter((e) => e.meal === key);
        return (
          <FadeIn key={key} delay={140 + i * 40}>
            <Card>
              <View style={s.mealHead}>
                <View style={s.mealIcon}><Icon size={18} color={colors.primary} /></View>
                <Text style={s.mealName}>{key}</Text>
                <Text style={s.mealKcal}>{Math.round(sumEntries(list).kcal)} kcal</Text>
                <PressableScale style={s.addBtn} onPress={() => navigation.navigate('Foods', { meal: key })}>
                  <Plus size={18} color="#fff" strokeWidth={2.6} />
                </PressableScale>
              </View>
              {list.length === 0 ? <Text style={s.emptyMeal}>Aún no registras nada.</Text> : null}
              {list.map((e) => (
                <View key={e.id} style={s.entry}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.entryName}>{e.name}</Text>
                    <Text style={s.entryMeta}>
                      {e.grams > 0 ? `${e.grams} g · ` : ''}{Math.round(e.kcal)} kcal · P {round1(e.protein)} · C {round1(e.carbs)} · G {round1(e.fat)}
                    </Text>
                  </View>
                  <PressableScale style={s.delBtn} onPress={() => handleDelete(e)} haptic={false}>
                    <Trash2 size={18} color={colors.muted} />
                  </PressableScale>
                </View>
              ))}
            </Card>
          </FadeIn>
        );
      })}

      <FadeIn delay={320}>
        <Card>
          <Text style={s.sectionTitle}>Últimos 7 días</Text>
          <WeekChart data={week} target={needs.target} />
        </Card>
      </FadeIn>
    </Screen>
  );
}
