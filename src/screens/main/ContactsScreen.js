import React, { useMemo, useState } from 'react';
import { FlatList, Linking, Platform, Share, Text, View } from 'react-native';
import * as Contacts from 'expo-contacts/legacy';
import * as SMS from 'expo-sms';
import { MessageSquare, Phone, Search, Share2, Users } from 'lucide-react-native';
import { notify } from '../../utils/dialog';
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
      if (status !== 'granted') return notify('Permiso de contactos denegado');
      setGranted(true);
      const { data } = await Contacts.getContactsAsync({ fields: [Contacts.Fields.PhoneNumbers], pageSize: 500 });
      setContacts(data.filter((c) => c.name));
    } catch (e) {
      notify('No se pudieron cargar los contactos');
    }
  };

  // Solo dígitos y "+": el número se valida antes de pasarlo a otra app.
  const phoneOf = (c) => {
    const phone = String(c.phoneNumbers?.[0]?.number || '').replace(/[^0-9+]/g, '').slice(0, 20);
    return /^\+?[0-9]{7,15}$/.test(phone) ? phone : null;
  };

  // SMS: compositor nativo con expo-sms (el usuario confirma el envío). Respaldo: intent sms:
  const invite = async (c) => {
    const phone = phoneOf(c);
    if (!phone) return notify('Este contacto no tiene un teléfono válido');
    const text = `Te invito a probar NutriTrack para cuidar tu alimentación.\n\n${message}`;
    try {
      if (await SMS.isAvailableAsync()) {
        await SMS.sendSMSAsync([phone], text);
        return;
      }
    } catch (e) {}
    const body = encodeURIComponent(text);
    Linking.openURL(`sms:${phone}${Platform.OS === 'ios' ? '&' : '?'}body=${body}`).catch(() => notify('No se pudo abrir Mensajes'));
  };

  // Llamadas: intent tel: abre el marcador con el número; el usuario confirma la llamada (sin CALL_PHONE).
  const call = (c) => {
    const phone = phoneOf(c);
    if (!phone) return notify('Este contacto no tiene un teléfono válido');
    Linking.openURL(`tel:${phone}`).catch(() => notify('No se pudo abrir el marcador'));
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
            <Button label="SMS" icon={MessageSquare} size="sm" variant="soft" onPress={() => invite(item)} />
            <Button label="Llamar" icon={Phone} size="sm" variant="soft" onPress={() => call(item)} />
          </View>
        )}
        ListEmptyComponent={granted ? <EmptyState icon={Users} title="Sin contactos" text="No encontramos coincidencias." /> : null}
      />
    </Screen>
  );
}
