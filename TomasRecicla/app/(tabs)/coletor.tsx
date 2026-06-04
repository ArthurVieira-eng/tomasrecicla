import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { 
  obterDescartesAtivos, 
  recolherLixo, 
  subscreverAtualizacoes, 
  usuarioLogado, 
  setUsuarioLogado 
} from '../data';

// Mapeamento idêntico ao do morador para manter a consistência visual do app
const DetalhesTipos = {
  plastico: { label: '🥤 Plástico', cor: '#3498DB' },
  papel: { label: '📦 Papel / Org', cor: '#E67E22' },
  vidro: { label: '🍾 Vidro', cor: '#9B59B6' },
  metal: { label: '🥫 Metal', cor: '#E74C3C' },
  oleo: { label: '🛢️ Óleo Usado', cor: '#F1C40F' },
};

export default function ColetorScreen() {
  const [_, setTick] = useState(0);

  useEffect(() => {
    // Validação de acesso rápida para garantir que o usuário é coletor
    if (!usuarioLogado || usuarioLogado.tipo !== 'coletor') {
  Alert.alert('Acesso Negado', 'Área restrita para equipe de coletores.');
  router.replace('/login'); // 👈 Alterado de '/' para '/login'
  return;
}

    // Subscreve para escutar novos descartes em tempo real criados pelos moradores
    const unsub = subscreverAtualizacoes(() => setTick(t => t + 1));
    return () => unsub();
  }, [usuarioLogado]);

  // Bloqueio de segurança para evitar renderização sem login
  if (!usuarioLogado || usuarioLogado.tipo !== 'coletor') return null;

  // Blindagem do TypeScript criando uma constante local estável
  const usuario = usuarioLogado;

  // Puxa os descartes pendentes de forma dinâmica e funcional através da função do data.ts
  const pontosPendentes = obterDescartesAtivos().filter(d => !d.coletado);

  const executarColeta = (id: string, ap: string) => {
    Alert.alert(
      'Confirmar Recolhimento',
      `Você confirma que recolheu os resíduos do ${ap}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sim, Recolhido',
          onPress: () => {
            recolherLixo(id); // Altera o estado global e notifica todas as abas
            Alert.alert('Sucesso ✓', 'Recolhimento confirmado e computado no sistema!');
          }
        }
      ]
    );
  };

 const handleLogout = () => {
  setUsuarioLogado(null);
  router.replace('/login'); // 👈 Alterado de '/' para '/login'
};

  return (
    <SafeAreaView style={styles.container}>
      
      {/* CABEÇALHO DO OPERADOR */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Painel Operacional 🗺️</Text>
          <Text style={styles.sub}>Coletor: {usuario.nome} {usuario.detalhe ? `| ${usuario.detalhe}` : ''}</Text>
        </View>
        <TouchableOpacity style={styles.logoutMiniBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* LISTA DINÂMICA DE COLETAS PENDENTES */}
      <FlatList
        data={pontosPendentes}
        keyExtractor={item => item.id}
        style={{ marginTop: 10 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={(
          <View style={styles.containerVazio}>
            <Ionicons name="checkmark-circle-outline" size={60} color="#2ECC71" />
            <Text style={styles.textoVazio}>Condomínio 100% Limpo!</Text>
            <Text style={styles.subTextoVazio}>Não há nenhum descarte aguardando coleta no momento.</Text>
          </View>
        )}
        renderItem={({ item }) => {
          const configItem = DetalhesTipos[item.tipo] || { label: item.tipo.toUpperCase(), cor: '#7F8C8D' };
          
          return (
            <View style={styles.card}>
              <View style={styles.cardInfo}>
                <View>
                  <Text style={styles.ap}>📍 Local: {item.ap}</Text>
                  <Text style={styles.info}>Carga estimada: <Text style={{ fontWeight: 'bold', color: '#2C3E50' }}>{item.peso} kg</Text></Text>
                </View>
                <View style={[styles.badgeTipo, { backgroundColor: configItem.cor }]}>
                  <Text style={styles.badgeTexto}>{configItem.label}</Text>
                </View>
              </View>

              {item.observacao ? (
                <Text style={styles.observacaoText}>Nota: "{item.observacao}"</Text>
              ) : null}

              <TouchableOpacity style={styles.btn} onPress={() => executarColeta(item.id, item.ap)}>
                <Ionicons name="checkbox-outline" size={18} color="#FFF" style={{ marginRight: 6 }} />
                <Text style={styles.btnText}>CONFIRMAR RECOLHIMENTO</Text>
              </TouchableOpacity>
            </View>
          );
        }}
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9F9', padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 25, marginBottom: 15 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#2C3E50' },
  sub: { fontSize: 13, color: '#7F8C8D', marginTop: 2 },
  
  logoutMiniBtn: { backgroundColor: '#E74C3C', padding: 10, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  
  card: { backgroundColor: '#FFF', padding: 16, borderRadius: 14, marginBottom: 12, borderWidth: 1, borderColor: '#E2E8F0', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  cardInfo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  ap: { fontSize: 16, fontWeight: 'bold', color: '#2C3E50' },
  info: { color: '#7F8C8D', fontSize: 13, marginTop: 4 },
  
  badgeTipo: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  badgeTexto: { color: '#FFF', fontSize: 11, fontWeight: 'bold' },
  
  observacaoText: { fontStyle: 'italic', color: '#95A5A6', fontSize: 12, backgroundColor: '#F8F9F9', padding: 8, borderRadius: 6, marginTop: 8 },
  
  btn: { flexDirection: 'row', backgroundColor: '#2980B9', padding: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  btnText: { color: '#FFF', fontWeight: '900', fontSize: 13, letterSpacing: 0.5 },

  containerVazio: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 80, paddingHorizontal: 30 },
  textoVazio: { fontSize: 18, fontWeight: 'bold', color: '#2C3E50', marginTop: 15 },
  subTextoVazio: { fontSize: 13, color: '#7F8C8D', textAlign: 'center', marginTop: 6, lineHeight: 18 }
});