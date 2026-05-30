import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { router } from 'expo-router';
import { historicoDescartes, recolherLixo, subscreverAtualizacoes } from '../data';

export default function ColetorScreen() {
  const [_, setTick] = useState(0);

  useEffect(() => {
    const unsub = subscreverAtualizacoes(() => setTick(t => t + 1));
    return () => unsub();
  }, []);

  const pontosPendentes = historicoDescartes.filter(d => !d.coletado);

  const executarColeta = (id: string) => {
    recolherLixo(id);
    Alert.alert('Sucesso', 'Recolha efetuada com sucesso!');
  };

  const handleLogout = () => {
    router.dismissAll();
    router.replace('/');
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Mapa de Coletas 🗺️</Text>
      
      <View style={styles.mapContainer}>
        <View style={[styles.mapNode, pontosPendentes.some(p => p.ap === 'Apto 402') ? styles.nodeAlert : styles.nodeClean]}>
          <Text style={styles.nodeText}>Apto 402</Text>
          <Text style={styles.nodeSubText}>{pontosPendentes.some(p => p.ap === 'Apto 402') ? '⚠️ Pendente' : '✅ Limpo'}</Text>
        </View>
      </View>

      <FlatList
        data={pontosPendentes}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.ap}>{item.ap}</Text>
            <Text>Carga: {item.peso} kg ({item.tipo})</Text>
            <TouchableOpacity style={styles.btn} onPress={() => executarColeta(item.id)}>
              <Text style={styles.btnText}>Confirmar Recolhimento</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.btnText}>Desconectar</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6F6', padding: 20, paddingTop: 40 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
  mapContainer: { flexDirection: 'row', backgroundColor: '#EAEDED', padding: 15, borderRadius: 12, marginBottom: 20 },
  mapNode: { padding: 15, borderRadius: 10, alignItems: 'center', borderWidth: 2 },
  nodeClean: { backgroundColor: '#D4EFDF', borderColor: '#27AE60' },
  nodeAlert: { backgroundColor: '#FADBD8', borderColor: '#E74C3C' },
  nodeText: { fontWeight: 'bold' },
  nodeSubText: { fontSize: 11 },
  card: { backgroundColor: '#FFF', padding: 15, borderRadius: 10, marginBottom: 10 },
  ap: { fontSize: 16, fontWeight: 'bold' },
  btn: { backgroundColor: '#2980B9', padding: 8, borderRadius: 6, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#FFF', fontWeight: 'bold' },
  logoutBtn: { backgroundColor: '#E74C3C', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 10 }
});