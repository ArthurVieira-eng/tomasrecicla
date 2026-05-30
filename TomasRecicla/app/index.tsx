import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { usuariosSimulados } from './data';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  const handleLogin = () => {
    const encontrado = usuariosSimulados.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.senha === senha
    );

    if (encontrado) {
      if (encontrado.tipo === 'morador') {
        router.replace('/(tabs)');
      } else {
        router.replace('/(coletor)');
      }
    } else {
      Alert.alert('Erro', 'Dados incorretos. Use morador@predio.com ou coletor@recicla.com');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>EcoCondomínio 🌿</Text>
      <TextInput style={styles.input} placeholder="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" />
      <TextInput style={styles.input} placeholder="Senha" value={senha} onChangeText={setSenha} secureTextEntry />
      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Entrar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8F9F9', padding: 30 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#2C3E50', marginBottom: 30 },
  input: { width: '100%', backgroundColor: '#FFF', padding: 15, borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: '#BDC3C7' },
  button: { width: '100%', backgroundColor: '#2ECC71', padding: 15, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 }
});