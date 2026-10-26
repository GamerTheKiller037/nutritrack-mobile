import React, { useMemo, useState } from 'react';
import { Alert, FlatList, Linking, Platform, Share, Text, View } from 'react-native';
import * as Contacts from 'expo-contacts/legacy';
import { Search, Share2, UserPlus, Users } from 'lucide-react-native';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Avatar from '../../components/Avatar';
import EmptyState from '../../components/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { useNutrition } from '../../context/NutritionContext';
import { cleanText } from '../../utils/validators';
import { round1 } from '../../utils/nutrition';
import { styles as s } from './ContactsScreen.styles';

export default function ContactsScreen() {
  const { user } = useAuth();
  const { needs, totals, steps } = useNutrition();
  const [contacts, setContacts] = useState([]);
  const [granted, setGranted] = useState(false);
  const [query, setQuery] = useState('');

  const message =
    `NutriTrack - ${user.name}\n` +
    `Hoy: ${Math.round(totals.kcal)} / ${needs.target} kcal\n` +
    `Proteína ${round1(totals.protein)} g · Carbs ${round1(totals.carbs)} g · Grasa ${round1(totals.fat)} g\n` +
    `Pasos: ${steps}`;

  const load = async () => {
    try {
      const { status } = await Contacts.requestPermissionsAsync();
      if (status !== 'granted') return Alert.alert('Permiso de contactos denegado');
      setGranted(true);
      const { data } = await Contacts.getContactsAsync({ fields: [Contacts.Fields.PhoneNumbers], pageSize: 500 });
      setContacts(data.filter((c) => c.name));
    } catch (e) {
      Alert.alert('No se pudieron cargar los contactos');
    }
  };

  const invite = (c) => {
    const phone = String(c.phoneNumbers?.[0]?.number || '').replace(/[^0-9+]/g, '');
    if (!phone) return Alert.alert('Este contacto no tiene teléfono');
    const body = encodeURIComponent(`Te invito a probar NutriTrack para cuidar tu alimentación.\n\n${message}`);
    Linking.openURL(`sms:${phone}${Platform.OS === 'ios' ? '&' : '?'}body=${body}`).catch(() => Alert.alert('No se pudo abrir Mensajes'));
  };

  const filtered = useMemo(() => {
    const q = cleanText(query, 40).toLowerCase();
    return contacts.filter((c) => c.name.toLowerCase().includes(q));
  }, [contacts, query]);

  return (
    <Screen scroll={false} contentStyle={{ paddingBottom: 0 }}>
      <ScreenHeader title="Contactos" subtitle="Invita y comparte tu avance." />
      <Card>
        <Text style={s.summary}>{message}</Text>
        <Button label="Compartir estadísticas" icon={Share2} onPress={() => Share.share({ message })} />
        {!granted ? <Button label="Cargar mis contactos" icon={Users} variant="soft" onPress={load} style={{ marginTop: 8 }} /> : null}
      </Card>
      {granted ? <Input icon={Search} value={query} onChangeText={setQuery} placeholder="Buscar contacto" maxLength={40} /> : null}
      <FlatList
        data={filtered}
        keyExtractor={(c, i) => String(c.id ?? i)}
        contentContainerStyle={s.list}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <View style={s.row}>
            <Avatar name={item.name} />
            <View style={{ flex: 1 }}>
              <Text style={s.name} numberOfLines={1}>{item.name}</Text>
              <Text style={s.phone}>{item.phoneNumbers?.[0]?.number || 'Sin teléfono'}</Text>
            </View>
            <Button label="Invitar" icon={UserPlus} size="sm" variant="soft" onPress={() => invite(item)} />
          </View>
        )}
        ListEmptyComponent={granted ? <EmptyState icon={Users} title="Sin contactos" text="No encontramos coincidencias." /> : null}
      />
    </Screen>
  );
}
