import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, SafeAreaView, Alert } from 'react-native';
import { router } from 'expo-router';
import { FATORES_CO2, historicoDescartes, adicionarDescarte, subscreverAtualizacoes } from '../data';

type TipoResiduo = keyof typeof FATORES_CO2;

export default function MoradorScreen() {
  const [_, setTick] = useState(0);
  const [tipo, setTipo] = useState<TipoResiduo>('plastico');
  const [peso, setPeso] = useState('');

  useEffect(() => {
    const unsub = subscreverAtualizacoes(() => setTick(t => t + 1));
    return () => unsub();
  }, []);

  const meusDescartes = historicoDescartes.filter(d => d.ap === 'Apto 402');
  const co2Total = meusDescartes.reduce((acc, curr) => acc + (curr.peso * FATORES_CO2[curr.tipo]), 0).toFixed(1);

  const salvarDescarte = () => {
    const valorPeso = parseFloat(peso);
    if (isNaN(valorPeso) || valorPeso <= 0) {
      Alert.alert('Erro', 'Selecione um tamanho ou digite o peso.');
      return;
    }
    adicionarDescarte(tipo, valorPeso, 'Apto 402');
    setPeso('');
    Alert.alert('Sucesso', 'Descarte enviado!');
  };

  const handleLogout = () => {
    router.dismissAll();
    router.replace('/');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.welcome}>Painel do Morador 👋</Text>
        <View style={styles.impactCard}>
          <Text style={styles.impactTitle}>CO₂ Evitado</Text>
          <Text style={styles.impactValue}>{co2Total} kg</Text>
        </View>

        <Text style={styles.section}>Novo Descarte</Text>
        <View style={styles.form}>
          <View style={styles.pickerRow}>
            {(Object.keys(FATORES_CO2) as TipoResiduo[]).map(t => (
              <TouchableOpacity key={t} style={[styles.chip, tipo === t && styles.chipActive]} onPress={() => setTipo(t)}>
                <Text style={[styles.chipText, tipo === t && styles.chipTextActive]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.pickerRow}>
            <TouchableOpacity style={styles.volumeBtn} onPress={() => setPeso('0.5')}><Text style={styles.volumeText}>P (0.5kg)</Text></TouchableOpacity>
            <TouchableOpacity style={styles.volumeBtn} onPress={() => setPeso('2.0')}><Text style={styles.volumeText}>M (2kg)</Text></TouchableOpacity>
            <TouchableOpacity style={styles.volumeBtn} onPress={() => setPeso('5.0')}><Text style={styles.volumeText}>G (5kg)</Text></TouchableOpacity>
          </View>
          <TextInput style={styles.input} placeholder="Peso em kg" keyboardType="numeric" value={peso} onChangeText={setPeso} />
          <TouchableOpacity style={styles.btnSalvar} onPress={salvarDescarte}>
            <Text style={styles.btnText}>Notificar Coletor</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logout} onPress={handleLogout}>
          <Text style={styles.logoutText}>Sair do Aplicativo</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9F9', padding: 20 },
  welcome: { fontSize: 14, color: '#7F8C8D', marginTop: 30 },
  impactCard: { backgroundColor: '#2ECC71', padding: 20, borderRadius: 12, marginVertical: 10 },
  impactTitle: { color: '#FFF' },
  impactValue: { color: '#FFF', fontSize: 32, fontWeight: 'bold' },
  section: { fontSize: 16, fontWeight: 'bold', marginVertical: 10 },
  form: { backgroundColor: '#FFF', padding: 15, borderRadius: 12 },
  pickerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  chip: { backgroundColor: '#EAEDED', padding: 8, borderRadius: 20 },
  chipActive: { backgroundColor: '#2ECC71' },
  chipText: { color: '#7F8C8D' },
  chipTextActive: { color: '#FFF', fontWeight: 'bold' },
  volumeBtn: { backgroundColor: '#EBF5FB', padding: 8, borderRadius: 8 },
  volumeText: { color: '#2980B9' },
  input: { backgroundColor: '#F8F9F9', padding: 12, borderRadius: 8, marginBottom: 10 },
  btnSalvar: { backgroundColor: '#2ECC71', padding: 12, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: 'bold' },
  logout: { marginTop: 30, alignItems: 'center' },
  logoutText: { color: '#E74C3C', fontWeight: 'bold' }
});