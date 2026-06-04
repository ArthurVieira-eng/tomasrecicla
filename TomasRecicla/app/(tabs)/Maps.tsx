import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  StyleSheet, 
  TouchableOpacity, 
  Text, 
  Alert, 
  ActivityIndicator, 
  Modal, 
  SafeAreaView, 
  ScrollView 
} from 'react-native';
import MapView, { Marker, Callout } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { 
  adicionarDescarte, 
  obterDescartesAtivos, 
  subscreverAtualizacoes, 
  usuarioLogado,
  recolherLixo,
  removerDescarte,
  TipoResiduo
} from '../data';

interface Regiao {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

export default function MapsScreen() {
  const mapRef = useRef<MapView>(null);
  const [descartes, setDescartes] = useState(obterDescartesAtivos());
  const [location, setLocation] = useState<Regiao | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [filtroAtivo, setFiltroAtivo] = useState<'todos' | TipoResiduo>('todos');

  // Controle do marcador temporário que o usuário cria ao clicar no mapa
  const [marcadorTemporario, setMarcadorTemporario] = useState<{ latitude: number; longitude: number } | null>(null);

  // Estados do Modal do Formulário Rápido
  const [modalVisivel, setModalVisivel] = useState(false);
  const [tipoLixoSelecionado, setTipoLixoSelecionado] = useState<TipoResiduo>('plastico');
  const [pesoSelecionado, setPesoSelecionado] = useState<number>(1);

  // Sincronização em tempo real
  useEffect(() => {
    const unsub = subscreverAtualizacoes(() => {
      setDescartes(obterDescartesAtivos());
    });
    return () => unsub();
  }, []);

  // Captura e centralização forçada do GPS nativo no Expo Go
  useEffect(() => {
    async function obterLocalizacao() {
      let { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Aviso', 'Permissão de localização negada. Usando localização padrão do condomínio.');
        configurarLocalizacaoPadrao();
        return;
      }

      try {
        let locationData = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

        const minhaRegiao = {
          latitude: locationData.coords.latitude,
          longitude: locationData.coords.longitude,
          latitudeDelta: 0.004,
          longitudeDelta: 0.004,
        };

        setLocation(minhaRegiao);
        setMarcadorTemporario({ latitude: minhaRegiao.latitude, longitude: minhaRegiao.longitude });

        if (mapRef.current) {
          mapRef.current.animateToRegion(minhaRegiao, 1000);
        }
      } catch (error) {
        // Fallback rápido usando última posição do sistema operacional
        try {
          let lastLocation = await Location.getLastKnownPositionAsync({});
          if (lastLocation) {
            const ultimaRegiao = {
              latitude: lastLocation.coords.latitude,
              longitude: lastLocation.coords.longitude,
              latitudeDelta: 0.004,
              longitudeDelta: 0.004,
            };
            setLocation(ultimaRegiao);
            setMarcadorTemporario({ latitude: ultimaRegiao.latitude, longitude: ultimaRegiao.longitude });
            if (mapRef.current) mapRef.current.animateToRegion(ultimaRegiao, 1000);
            return;
          }
        } catch (e) {}
        configurarLocalizacaoPadrao();
      } finally {
        setLoading(false);
      }
    }

    obterLocalizacao();
  }, []);

  const configurarLocalizacaoPadrao = () => {
    const padrao = {
      latitude: usuarioLogado?.latitude || -8.05428,
      longitude: usuarioLogado?.longitude || -34.8813,
      latitudeDelta: 0.004,
      longitudeDelta: 0.004,
    };
    setLocation(padrao);
    setMarcadorTemporario({ latitude: padrao.latitude, longitude: padrao.longitude });
    setLoading(false);
  };

  // Move o rascunho do pin azul ao segurar o dedo em algum ponto do mapa
  const handleMapaLongPress = (event: any) => {
    if (usuarioLogado?.tipo !== 'morador') return;
    const { coordinate } = event.nativeEvent;
    setMarcadorTemporario(coordinate);
  };

  const abrirFormularioDescarte = () => {
    if (!marcadorTemporario) {
      Alert.alert('Erro', 'Por favor, selecione ou aguarde a marcação de um ponto no mapa.');
      return;
    }
    setModalVisivel(true);
  };

  const salvarDescarteBotoes = () => {
    if (!marcadorTemporario) return;

    adicionarDescarte(
      tipoLixoSelecionado,
      pesoSelecionado,
      usuarioLogado?.detalhe || 'Geral',
      marcadorTemporario.latitude,
      marcadorTemporario.longitude,
      `Lote rápido de ${tipoLixoSelecionado}`
    );

    setModalVisivel(false);
    Alert.alert('Sucesso 🎉', 'O ponto de reciclagem foi publicado no condomínio!');
  };

  const tratarAcaoMarker = (id: string, tipo: string) => {
    const ehColetor = usuarioLogado?.tipo === 'coletor';
    const textoAcao = ehColetor ? 'Recolher' : 'Remover';
    
    Alert.alert(
      `${textoAcao} Descarte`,
      `Confirmar ação para este lote de ${tipo}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: textoAcao, 
          style: ehColetor ? 'default' : 'destructive', 
          onPress: () => {
            if (ehColetor) {
              recolherLixo(id); 
            } else {
              removerDescarte(id); 
            }
            Alert.alert('Sucesso', 'Mapa atualizado.');
          } 
        }
      ]
    );
  };

  const descartesFiltrados = descartes.filter(d => filtroAtivo === 'todos' || d.tipo === filtroAtivo);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2ECC71" />
        <Text style={styles.loadingText}>Conectando aos satélites do condomínio...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={location ?? undefined}
        showsUserLocation={true}
        showsMyLocationButton={true}
        onLongPress={handleMapaLongPress}
      >
        {/* Pin temporário de ajuste (Apenas para Moradores criarem pontos) */}
        {usuarioLogado?.tipo === 'morador' && marcadorTemporario && (
          <Marker 
            coordinate={marcadorTemporario} 
            pinColor="blue" 
            title="Seu Novo Ponto" 
            description="Segure o dedo em outro local para mudar" 
          />
        )}

        {/* Renderização dos marcadores ativos */}
        {descartesFiltrados.map((d) => (
          <Marker
            key={d.id}
            coordinate={{ latitude: d.latitude, longitude: d.longitude }}
            pinColor={d.tipo === 'plastico' ? '#3498DB' : d.tipo === 'metal' ? '#E74C3C' : '#E67E22'}
          >
            <Callout tooltip onPress={() => tratarAcaoMarker(d.id, d.tipo)}>
              <View style={styles.calloutContainer}>
                <Text style={styles.calloutTitle}>📍 Ponto de Descarte</Text>
                <Text style={styles.calloutBadge}>
                  {d.tipo.toUpperCase()}
                </Text>
                <Text style={styles.calloutDesc}>
                  <Text style={{ fontWeight: 'bold', color: '#FFF' }}>Origem:</Text> {d.ap}{'\n'}
                  <Text style={{ fontWeight: 'bold', color: '#FFF' }}>Peso:</Text> {d.peso} kg
                </Text>
                <View style={styles.calloutAvisoAcao}>
                  <Text style={[styles.textoAvisoAcao, { color: usuarioLogado?.tipo === 'coletor' ? '#2ECC71' : '#E74C3C' }]}>
                    {usuarioLogado?.tipo === 'coletor' ? 'Clique para Coletar' : 'Clique para Cancelar'}
                  </Text>
                </View>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

      {/* FILTROS FLUTUANTES SUPERIORES */}
      <View style={styles.filtroContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          <TouchableOpacity style={[styles.botaoFiltro, filtroAtivo === 'todos' && styles.botaoFiltroAtivo]} onPress={() => setFiltroAtivo('todos')}>
            <Text style={[styles.textoFiltro, filtroAtivo === 'todos' && { color: '#FFF' }]}>Todos</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.botaoFiltro, filtroAtivo === 'plastico' && styles.botaoFiltroAtivo]} onPress={() => setFiltroAtivo('plastico')}>
            <Text style={[styles.textoFiltro, filtroAtivo === 'plastico' && { color: '#FFF' }]}>Plástico</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.botaoFiltro, filtroAtivo === 'papel' && styles.botaoFiltroAtivo]} onPress={() => setFiltroAtivo('papel')}>
            <Text style={[styles.textoFiltro, filtroAtivo === 'papel' && { color: '#FFF' }]}>Papel / Orgânico</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.botaoFiltro, filtroAtivo === 'metal' && styles.botaoFiltroAtivo]} onPress={() => setFiltroAtivo('metal')}>
            <Text style={[styles.textoFiltro, filtroAtivo === 'metal' && { color: '#FFF' }]}>Metal</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* BOTÃO INFERIOR INTELIGENTE (Apenas Morador) */}
      {usuarioLogado?.tipo === 'morador' && (
        <TouchableOpacity style={styles.btnRegistrarFlutuante} onPress={abrirFormularioDescarte}>
          <Text style={styles.btnRegistrarTexto}>📍 REGISTRAR LIXO AQUI</Text>
        </TouchableOpacity>
      )}

      {/* MODAL DO FORMULÁRIO 100% EM BOTÕES (RÁPIDO E INTACTO) */}
      <Modal animationType="slide" transparent={false} visible={modalVisivel}>
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitulo}>Detalhes do Descarte ♻️</Text>
            <TouchableOpacity onPress={() => setModalVisivel(false)}>
              <Ionicons name="close-circle" size={28} color="#7F8C8D" />
            </TouchableOpacity>
          </View>

          <ScrollView style={{ flex: 1, padding: 20 }}>
            {/* SELEÇÃO DO TIPO DE LIXO */}
            <Text style={styles.labelSecao}>Qual o tipo do material?</Text>
            <View style={styles.gridBotoes}>
              {(['plastico', 'papel', 'vidro', 'metal', 'oleo'] as TipoResiduo[]).map((tipo) => (
                <TouchableOpacity 
                  key={tipo}
                  style={[styles.botaoOpcao, tipoLixoSelecionado === tipo && styles.botaoOpcaoAtivo]}
                  onPress={() => setTipoLixoSelecionado(tipo)}
                >
                  <Text style={[styles.textoOpcao, tipoLixoSelecionado === tipo && styles.textoOpcaoAtivo]}>
                    {tipo === 'plastico' ? '🥤 Plástico' :
                     tipo === 'papel' ? '📦 Papel / Org' :
                     tipo === 'vidro' ? '🍾 Vidro' :
                     tipo === 'metal' ? '🥫 Metal' : '🛢️ Óleo'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* SELEÇÃO DA QUANTIDADE / PESO */}
            <Text style={styles.labelSecao}>Quantidade aproximada (Peso):</Text>
            <View style={styles.gridBotoes}>
              {[0.5, 1, 2, 5, 10, 15].map((peso) => (
                <TouchableOpacity 
                  key={peso}
                  style={[styles.botaoOpcao, pesoSelecionado === peso && styles.botaoOpcaoAtivo, { width: '30%' }]}
                  onPress={() => setPesoSelecionado(peso)}
                >
                  <Text style={[styles.textoOpcao, pesoSelecionado === peso && styles.textoOpcaoAtivo]}>
                    {peso} kg
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* CONFIRMAÇÃO FINAL */}
            <TouchableOpacity style={styles.btnSalvarFinal} onPress={salvarDescarteBotoes}>
              <Text style={styles.btnSalvarFinalTexto}>CONFIRMAR E PUBLICAR</Text>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9F9' },
  map: { width: '100%', height: '100%' },
  loadingContainer: { flex: 1, backgroundColor: '#F8F9F9', justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#2C3E50', marginTop: 12, fontSize: 14, fontWeight: '600' },
  
  filtroContainer: {
    position: 'absolute',
    top: 50,
    left: 15,
    right: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 8,
    borderRadius: 25,
    zIndex: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 4
  },
  botaoFiltro: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFF'
  },
  botaoFiltroAtivo: {
    backgroundColor: '#2C3E50',
    borderColor: '#2C3E50'
  },
  textoFiltro: { color: '#64748B', fontSize: 12, fontWeight: 'bold' },

  btnRegistrarFlutuante: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    backgroundColor: '#2ECC71',
    paddingHorizontal: 24,
    paddingVertical: 15,
    borderRadius: 30,
    elevation: 6,
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 4
  },
  btnRegistrarTexto: { color: '#FFF', fontWeight: '900', fontSize: 15, letterSpacing: 0.5 },

  calloutContainer: { backgroundColor: '#2C3E50', padding: 12, borderRadius: 12, width: 200 },
  calloutTitle: { color: '#FFF', fontSize: 13, fontWeight: 'bold' },
  calloutBadge: { color: '#2ECC71', fontSize: 11, fontWeight: '900', marginVertical: 4 },
  calloutDesc: { color: '#BDC3C7', fontSize: 12 },
  calloutAvisoAcao: { marginTop: 8, borderTopWidth: 1, borderTopColor: '#34495E', paddingTop: 4, alignItems: 'center' },
  textoAvisoAcao: { fontSize: 10, fontWeight: 'bold' },

  // Estilos do Modal de Botões Rápidos
  modalContainer: { flex: 1, backgroundColor: '#F8F9F9' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#E2E8F0', backgroundColor: '#FFF' },
  modalTitulo: { color: '#2C3E50', fontSize: 18, fontWeight: 'bold' },
  labelSecao: { color: '#34495E', fontSize: 14, fontWeight: '700', marginTop: 20, marginBottom: 10 },
  gridBotoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 15 },
  botaoOpcao: { width: '47%', backgroundColor: '#FFF', padding: 15, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: '#BDC3C7' },
  botaoOpcaoAtivo: { backgroundColor: '#2C3E50', borderColor: '#2C3E50' },
  textoOpcao: { color: '#7F8C8D', fontWeight: 'bold', fontSize: 14 },
  textoOpcaoAtivo: { color: '#FFF' },
  btnSalvarFinal: { backgroundColor: '#2ECC71', padding: 16, borderRadius: 10, alignItems: 'center', marginTop: 35, marginBottom: 40 },
  btnSalvarFinalTexto: { color: '#FFF', fontWeight: '900', fontSize: 15, letterSpacing: 1 }
});