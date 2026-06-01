import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, SafeAreaView, Alert } from 'react-native';
import { router, useNavigationContainerRef, useFocusEffect } from 'expo-router';
import { FATORES_CO2, obterHistoricoDescartes, adicionarDescarte, subscreverAtualizacoes, usuarioLogado, setUsuarioLogado } from '../data';

type TipoResiduo = keyof typeof FATORES_CO2;

export default function MoradorScreen() {
  const [_, setTick] = useState(0);
  const [tipo, setTipo] = useState<TipoResiduo>('plastico');
  const [peso, setPeso] = useState('');
  const rootNavigationRef = useNavigationContainerRef();

  // NOVO: Força a atualização do CO2 sempre que o usuário voltar para esta tela
  useFocusEffect(
    useCallback(() => {
      setTick(t => t + 1);
    }, [])
  );

  useEffect(() => {
    const checarAcesso = () => {
      if (!usuarioLogado || usuarioLogado.tipo !== 'morador') {
        router.replace('/');
      }
    };

    if (rootNavigationRef?.isReady()) {
      checarAcesso();
    } else {
      const listener = rootNavigationRef?.addListener('state', () => {
        checarAcesso();
      });
      return () => rootNavigationRef?.removeListener('state', listener);
    }

    const unsub = subscreverAtualizacoes(() => setTick(t => t + 1));
    return () => unsub();
  }, [usuarioLogado]);

  if (!usuarioLogado || usuarioLogado.tipo !== 'morador') return null;

  const identificacaoAp = usuarioLogado.detalhe || 'Geral';
  
  const meusDescartes = obterHistoricoDescartes().filter(d => d.ap === identificacaoAp);
  const co2Total = meusDescartes.reduce((acc, curr) => acc + (curr.peso * FATORES_CO2[curr.tipo]), 0).toFixed(1);

  const salvarDescarte = () => {
    const valorPeso = parseFloat(peso);
    if (isNaN(valorPeso) || valorPeso <= 0) {
      Alert.alert('Erro', 'Insira um peso válido.');
      return;
    }
    
    adicionarDescarte(tipo, valorPeso, identificacaoAp);
    setPeso('');
    Alert.alert('Sucesso', 'Coleta notificada no seu endereço!');
  };

  const handleLogout = () => {
    setUsuarioLogado(null);
    router.replace('/'); 
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.welcome}>Olá, {usuarioLogado.nome} ({identificacaoAp}) 👋</Text>
        {usuarioLogado.endereco && (
          <Text style={styles.enderecoText}>📍 {usuarioLogado.endereco}</Text>
        )}

        <View style={styles.impactCard}>
          <Text style={styles.impactTitle}>CO₂ Evitado por Você</Text>
          <Text style={styles.impactValue}>{co2Total} kg</Text>
        </View>

        <Text style={styles.section}>Registrar Descarte</Text>
        <View style={styles.form}>
          <View style={styles.pickerRow}>
            {(Object.keys(FATORES_CO2) as TipoResiduo[]).map(t => (
              <TouchableOpacity key={t} style={[styles.chip, tipo === t && styles.chipActive]} onPress={() => setTipo(t)}>
                <Text style={[styles.chipText, tipo === t && styles.chipTextActive]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput style={styles.input} placeholder="Peso em kg" keyboardType="numeric" value={peso} onChangeText={setPeso} />
          <TouchableOpacity style={styles.btnSalvar} onPress={salvarDescarte}>
            <Text style={styles.btnText}>Notificar Coletor</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logout} onPress={handleLogout}>
          <Text style={styles.logoutText}>Sair da Conta</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9F9', padding: 20 },
  welcome: { fontSize: 16, color: '#2C3E50', fontWeight: '600', marginTop: 30 },
  enderecoText: { fontSize: 13, color: '#7F8C8D', fontStyle: 'italic', marginBottom: 5 },
  impactCard: { backgroundColor: '#2ECC71', padding: 20, borderRadius: 12, marginVertical: 10 },
  impactTitle: { color: '#FFF' },
  impactValue: { color: '#FFF', fontSize: 32, fontWeight: 'bold' },
  section: { fontSize: 16, fontWeight: 'bold', marginVertical: 10 },
  form: { backgroundColor: '#FFF', padding: 15, borderRadius: 12 },
  pickerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 15 },
  chip: { backgroundColor: '#EAEDED', padding: 8, borderRadius: 20 },
  chipActive: { backgroundColor: '#2ECC71' },
  chipText: { color: '#7F8C8D' },
  chipTextActive: { color: '#FFF', fontWeight: 'bold' },
  input: { backgroundColor: '#F8F9F9', padding: 12, borderRadius: 8, marginBottom: 10, borderWidth: 1, borderColor: '#EAEDED' },
  btnSalvar: { backgroundColor: '#2ECC71', padding: 12, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: 'bold' },
  logout: { marginTop: 40, alignItems: 'center', paddingVertical: 10 },
  logoutText: { color: '#E74C3C', fontWeight: 'bold' }
});