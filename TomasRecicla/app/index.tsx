import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { lerUsuarios, setUsuarioLogado, geocodeEndereco } from './data';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [endereco, setEndereco] = useState('');

  const isFormMorador = email.toLowerCase().includes('morador') || email === '';

  const handleLogin = () => {
    const usuarios = lerUsuarios();
    const encontrado = usuarios.find(
      u => u.email.toLowerCase() === email.toLowerCase().trim() && u.senha === senha
    );

    if (encontrado) {
      if (encontrado.tipo === 'morador') {
        if (!endereco.trim()) {
          Alert.alert('Erro', 'Moradores precisam informar o endereço atual.');
          return;
        }
        const coords = geocodeEndereco(endereco);
        encontrado.endereco = endereco;
        encontrado.latitude = coords.latitude;
        encontrado.longitude = coords.longitude;
      }

      setUsuarioLogado(encontrado);
      router.replace(encontrado.tipo === 'morador' ? '/(tabs)' : '/(tabs)/coletor');
    } else {
      Alert.alert('Erro', 'Usuário ou senha inválidos.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>EcoCondomínio 🌿</Text>
      
      <TextInput style={styles.input} placeholder="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <TextInput style={styles.input} placeholder="Senha" value={senha} onChangeText={setSenha} secureTextEntry />
      
      {isFormMorador && (
        <TextInput style={[styles.input, styles.inputEndereco]} placeholder="Seu Endereço (Rua, Número, Bloco)" value={endereco} onChangeText={setEndereco} />
      )}

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Entrar</Text>
      </TouchableOpacity>

      {/* Botão de cadastro restaurado aqui */}
      <TouchableOpacity style={styles.btnCadastro} onPress={() => router.push('/cadastro')}>
        <Text style={styles.btnCadastroText}>Não tem conta? Cadastre-se</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8F9F9', padding: 30 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#2C3E50', marginBottom: 30 },
  input: { width: '100%', backgroundColor: '#FFF', padding: 15, borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: '#BDC3C7' },
  inputEndereco: { borderColor: '#2ECC71', borderWidth: 1.5 },
  button: { width: '100%', backgroundColor: '#2ECC71', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  btnCadastro: { marginTop: 20, padding: 10 },
  btnCadastroText: { color: '#2980B9', fontWeight: '600', fontSize: 14 }
});