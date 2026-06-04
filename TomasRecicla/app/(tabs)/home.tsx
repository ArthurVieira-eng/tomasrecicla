import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Alert } from 'react-native';
import { router, useNavigationContainerRef, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { 
  FATORES_CO2, 
  obterHistoricoDescartes, 
  adicionarDescarte, 
  subscreverAtualizacoes, 
  usuarioLogado, 
  setUsuarioLogado,
  TipoResiduo 
} from '../data';

// Mapeamento cosmético para os chips ficarem profissionais
const DetalhesTipos = {
  plastico: { label: '🥤 Plástico', cor: '#3498DB' },
  papel: { label: '📦 Papel / Org', cor: '#E67E22' },
  vidro: { label: '🍾 Vidro', cor: '#9B59B6' },
  metal: { label: '🥫 Metal', cor: '#E74C3C' },
  oleo: { label: '🛢️ Óleo Usado', cor: '#F1C40F' },
};

export default function MoradorScreen() {
  const [_, setTick] = useState(0);
  const [tipo, setTipo] = useState<TipoResiduo>('plastico');
  const [pesoSelecionado, setPesoSelecionado] = useState<number>(1); // Padrão inicial: 1kg
  const rootNavigationRef = useNavigationContainerRef();

  // Força a atualização dos dados sempre que o morador volta para esta aba
  useFocusEffect(
    useCallback(() => {
      setTick(t => t + 1);
    }, [])
  );

  useEffect(() => {
    const checarAcesso = () => {
  if (!usuarioLogado || usuarioLogado.tipo !== 'morador') {
    router.replace('/login'); // 👈 Alterado de '/' para '/login'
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

  // Validação de segurança do ciclo de vida
  if (!usuarioLogado || usuarioLogado.tipo !== 'morador') return null;

  // Blindagem do TypeScript criando uma referência local constante e segura
  const usuario = usuarioLogado; 
  const identificacaoAp = usuario.detalhe || 'Geral';
  
  // Pegando a lista de descartes específicos deste morador
  const meusDescartes = obterHistoricoDescartes().filter(d => d.ap === identificacaoAp);
  
  // Cálculo de CO2 Evitado baseado nos fatores oficiais do data.ts
  const co2Total = meusDescartes
    .reduce((acc, curr) => acc + (curr.peso * FATORES_CO2[curr.tipo]), 0)
    .toFixed(1);

  const salvarDescarte = () => {
    // Registra usando o peso selecionado via botão e as coordenadas seguras do usuário instanciado
    adicionarDescarte(
      tipo, 
      pesoSelecionado, 
      identificacaoAp, 
      usuario.latitude, 
      usuario.longitude, 
      `Registrado via painel rápido`
    );
    Alert.alert('Sucesso 🎉', 'Coleta notificada para a equipe do condomínio!');
  };

  const handleLogout = () => {
  setUsuarioLogado(null);
  router.replace('/login'); // 👈 Alterado de '/' para '/login'
};

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
        
        {/* HEADER DE BOAS-VINDAS ATUALIZADO */}
        <View style={styles.header}>
          <View>
            <Text style={styles.welcome}>Bem-vindo ao Recicla Condomínio 👋</Text>
            <Text style={styles.subWelcome}>{usuario.nome} ({identificacaoAp})</Text>
          </View>
          <TouchableOpacity style={styles.btnLogoff} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={22} color="#E74C3C" />
          </TouchableOpacity>
        </View>

        {usuario.endereco && (
          <Text style={styles.enderecoText}>📍 {usuario.endereco}</Text>
        )}

        {/* CARD DE IMPACTO ECOLÓGICO */}
        <View style={styles.impactCard}>
          <Text style={styles.impactTitle}>Pegada de Carbono Evitada</Text>
          <Text style={styles.impactValue}>{co2Total} <Text style={{ fontSize: 18, fontWeight: 'normal' }}>kg CO₂</Text></Text>
          <Text style={styles.impactSub}>Obrigado por ajudar o planeta hoje!</Text>
        </View>

        {/* SEÇÃO DO FORMULÁRIO EXPRESS EM BOTÕES */}
        <Text style={styles.section}>Registrar Novo Descarte</Text>
        <View style={styles.formCard}>
          
          <Text style={styles.labelForm}>1. Selecione o Tipo de Material</Text>
          <View style={styles.gridBotoes}>
            {(Object.keys(FATORES_CO2) as TipoResiduo[]).map(t => {
              const ativo = tipo === t;
              return (
                <TouchableOpacity 
                  key={t} 
                  style={[styles.chip, ativo && { backgroundColor: DetalhesTipos[t].cor, borderColor: DetalhesTipos[t].cor }]} 
                  onPress={() => setTipo(t)}
                >
                  <Text style={[styles.chipText, ativo && styles.chipTextActive]}>
                    {DetalhesTipos[t].label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.labelForm}>2. Peso Estimado do Lote</Text>
          <View style={styles.gridBotoes}>
            {[0.5, 1, 2, 5, 10].map((peso) => {
              const ativo = pesoSelecionado === peso;
              return (
                <TouchableOpacity 
                  key={peso}
                  style={[styles.pesoBotao, ativo && styles.pesoBotaoAtivo]}
                  onPress={() => setPesoSelecionado(peso)}
                >
                  <Text style={[styles.pesoTexto, ativo && styles.pesoTextoAtivo]}>
                    {peso} kg
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity style={styles.btnSalvar} onPress={salvarDescarte}>
            <Text style={styles.btnText}>DISPONIBILIZAR PARA COLETA</Text>
          </TouchableOpacity>
        </View>

        {/* FEED DE HISTÓRICO RECENTE */}
        <Text style={styles.section}>Seus Descartes Recentes</Text>
        {meusDescartes.length === 0 ? (
          <View style={styles.historicoVazio}>
            <Text style={styles.textoVazio}>Nenhum descarte registrado ainda. Comece separando o seu lixo! ♻️</Text>
          </View>
        ) : (
          meusDescartes.slice(0, 5).map((item) => (
            <View key={item.id} style={styles.cardHistoricoItem}>
              <View style={styles.historicoInfoEsquerda}>
                <Text style={styles.historicoTipoTexto}>
                  {DetalhesTipos[item.tipo]?.label || item.tipo.toUpperCase()}
                </Text>
                <Text style={styles.historicoData}>{item.data} • {item.peso} kg</Text>
              </View>
              <View style={[styles.statusBadge, item.coletado ? styles.statusColetado : styles.statusPendente]}>
                <Text style={[styles.statusTexto, item.coletado ? { color: '#27AE60' } : { color: '#D35400' }]}>
                  {item.coletado ? 'Coletado' : 'Aguardando'}
                </Text>
              </View>
            </View>
          ))
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9F9' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginTop: 25 },
  welcome: { fontSize: 18, color: '#2C3E50', fontWeight: 'bold' },
  subWelcome: { fontSize: 14, color: '#7F8C8D', fontWeight: '500', marginTop: 2 },
  btnLogoff: { padding: 8, backgroundColor: '#FFF', borderRadius: 10, borderWidth: 1, borderColor: '#EAEDED' },
  
  enderecoText: { fontSize: 13, color: '#95A5A6', fontStyle: 'italic', paddingHorizontal: 20, marginTop: 4, marginBottom: 10 },
  
  impactCard: { backgroundColor: '#2ECC71', padding: 20, borderRadius: 16, marginHorizontal: 20, marginVertical: 10, shadowColor: '#2ECC71', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 5, elevation: 3 },
  impactTitle: { color: '#E8F8F5', fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  impactValue: { color: '#FFF', fontSize: 36, fontWeight: 'bold', marginVertical: 4 },
  impactSub: { color: '#E8F8F5', fontSize: 11, fontStyle: 'italic' },
  
  section: { fontSize: 16, fontWeight: 'bold', color: '#2C3E50', marginHorizontal: 20, marginTop: 22, marginBottom: 10 },
  
  formCard: { backgroundColor: '#FFF', padding: 18, borderRadius: 16, marginHorizontal: 20, borderWidth: 1, borderColor: '#E2E8F0' },
  labelForm: { color: '#7F8C8D', fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase', marginBottom: 10, letterSpacing: 0.3 },
  
  gridBotoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 },
  chip: { width: '48%', backgroundColor: '#F1F3F4', padding: 12, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' },
  chipText: { color: '#566573', fontWeight: '700', fontSize: 13 },
  chipTextActive: { color: '#FFF' },
  
  pesoBotao: { width: '18%', backgroundColor: '#F1F3F4', padding: 12, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' },
  pesoBotaoAtivo: { backgroundColor: '#2C3E50', borderColor: '#2C3E50' },
  pesoTexto: { color: '#566573', fontWeight: 'bold', fontSize: 12 },
  pesoTextoAtivo: { color: '#FFF' },
  
  btnSalvar: { backgroundColor: '#2ECC71', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#FFF', fontWeight: '900', fontSize: 13, letterSpacing: 0.5 },
  
  historicoVazio: { padding: 20, alignItems: 'center', marginHorizontal: 20, backgroundColor: '#FFF', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0' },
  textoVazio: { color: '#7F8C8D', fontSize: 13, textAlign: 'center', lineHeight: 18 },
  
  cardHistoricoItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FFF', padding: 15, borderRadius: 12, marginHorizontal: 20, marginBottom: 8, borderWidth: 1, borderColor: '#E2E8F0' },
  historicoInfoEsquerda: { flex: 1 },
  historicoTipoTexto: { fontSize: 14, fontWeight: 'bold', color: '#2C3E50' },
  historicoData: { fontSize: 12, color: '#95A5A6', marginTop: 3 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, borderWidth: 1 },
  statusPendente: { backgroundColor: '#FDF2E9', borderColor: '#F5CBA7' },
  statusColetado: { backgroundColor: '#EAFAF1', borderColor: '#A9DFBF' },
  statusTexto: { fontSize: 11, fontWeight: 'bold' }
});