import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { router, useNavigationContainerRef } from 'expo-router';
import { historicoDescartes, recolherLixo, subscreverAtualizacoes, usuarioLogado, setUsuarioLogado } from '../data';

export default function ColetorScreen() {
  const [_, setTick] = useState(0);
  const rootNavigationRef = useNavigationContainerRef();

useEffect(() => {
  const timer = setTimeout(() => {
    if (!usuarioLogado || usuarioLogado.tipo !== 'coletor') {
      Alert.alert('Acesso Negado', 'Área restrita para equipe de coletores.');
      router.replace('/');
    }
  }, 100);

  const unsub = subscreverAtualizacoes(() => setTick(t => t + 1));
  
  return () => {
    clearTimeout(timer);
    unsub();
  };
}, [usuarioLogado]);
  if (!usuarioLogado || usuarioLogado.tipo !== 'coletor') return null;

  const pontosPendentes = historicoDescartes.filter(d => !d.coletado);

  const executarColeta = (id: string) => {
    recolherLixo(id);
    Alert.alert('Sucesso', 'Recolhimento confirmado!');
  };

  const handleLogout = () => {
    setUsuarioLogado(null);
    router.dismissAll();
    router.replace('/');
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Painel Operacional 🗺️</Text>
      <Text style={styles.sub}>Operador: {usuarioLogado.nome} | {usuarioLogado.detalhe}</Text>
      
      <FlatList
        data={pontosPendentes}
        keyExtractor={item => item.id}
        style={{ marginTop: 15 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.ap}>{item.ap}</Text>
            <Text style={styles.info}>Carga: {item.peso} kg de {item.tipo.toUpperCase()}</Text>
            <TouchableOpacity style={styles.btn} onPress={() => executarColeta(item.id)}>
              <Text style={styles.btnText}>Confirmar Coleta</Text>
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
  title: { fontSize: 22, fontWeight: 'bold', color: '#2C3E50' },
  sub: { fontSize: 13, color: '#7F8C8D', marginBottom: 10 },
  card: { backgroundColor: '#FFF', padding: 15, borderRadius: 10, marginBottom: 10, borderWidth: 1, borderColor: '#EAEDED' },
  ap: { fontSize: 16, fontWeight: 'bold', color: '#2C3E50' },
  info: { color: '#7F8C8D', marginVertical: 4 },
  btn: { backgroundColor: '#2980B9', padding: 10, borderRadius: 6, alignItems: 'center', marginTop: 8 },
  btnText: { color: '#FFF', fontWeight: 'bold' },
  logoutBtn: { backgroundColor: '#E74C3C', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 15 }
});