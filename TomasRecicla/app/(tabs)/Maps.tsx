import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Alert } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { adicionarDescarte, obterDescartesAtivos, subscreverAtualizacoes, usuarioLogado } from '../data';

export default function MapsScreen() {
  const [descartes, setDescartes] = useState(obterDescartesAtivos());
  const [coordenadaSelecionada, setCoordenadaSelecionada] = useState({
    latitude: usuarioLogado?.latitude || -8.05428,
    longitude: usuarioLogado?.longitude || -34.8813
  });

  useEffect(() => {
    // Atualiza o mapa em tempo real quando um lixo é adicionado ou recolhido
    const unsub = subscreverAtualizacoes(() => setDescartes(obterDescartesAtivos()));
    return () => unsub();
  }, []);

  const marcarPontoLixo = () => {
    if (usuarioLogado?.tipo !== 'morador') return;
    
    // Adiciona o lixo na coordenada clicada no mapa
    adicionarDescarte('plastico', 1, usuarioLogado.detalhe || 'Geral', coordenadaSelecionada.latitude, coordenadaSelecionada.longitude);
    Alert.alert('Sucesso', 'Ponto de lixo registrado no mapa!');
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: coordenadaSelecionada.latitude,
          longitude: coordenadaSelecionada.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        }}
        onPress={(e) => {
          if (usuarioLogado?.tipo === 'morador') {
            setCoordenadaSelecionada(e.nativeEvent.coordinate);
          }
        }}
      >
        {/* Mostra onde o morador clicou para marcar (Apenas Morador) */}
        {usuarioLogado?.tipo === 'morador' && (
          <Marker coordinate={coordenadaSelecionada} pinColor="blue" title="Novo Ponto" description="Toque no mapa para mover" />
        )}
        
        {/* Mostra todos os lixos ativos no condomínio */}
        {descartes.map(d => (
          <Marker 
            key={d.id} 
            coordinate={{ latitude: d.latitude, longitude: d.longitude }} 
            pinColor="orange" 
            title={`Lixo: ${d.tipo}`} 
            description={`${d.peso}kg - ${d.ap}`} 
          />
        ))}
      </MapView>
      
      {/* Botão para confirmar a marcação (Apenas Morador) */}
      {usuarioLogado?.tipo === 'morador' && (
        <TouchableOpacity style={styles.btn} onPress={marcarPontoLixo}>
          <Text style={styles.btnText}>📍 Registrar Lixo Aqui</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  btn: { 
    position: 'absolute', 
    bottom: 30, 
    alignSelf: 'center', 
    backgroundColor: '#2ECC71', 
    padding: 15, 
    borderRadius: 10,
    elevation: 5, // Sombra no Android
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 3 // Sombra no iOS
  },
  btnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 }
});