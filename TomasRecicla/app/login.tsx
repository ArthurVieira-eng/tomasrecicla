import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { lerUsuarios, setUsuarioLogado, geocodeEndereco } from './data';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  const handleLogin = () => {
    if (!email.trim() || !senha.trim()) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos.');
      return;
    }

    const usuarios = lerUsuarios();
    const encontrado = usuarios.find(
      u => u.email.toLowerCase() === email.toLowerCase().trim() && u.senha === senha
    );

    if (encontrado) {
      // Se for morador, valida e processa o endereço que já veio do cadastro (guardado em detalhe)
      if (encontrado.tipo === 'morador') {
        const enderecoSalvo = encontrado.detalhe || encontrado.endereco;
        
        if (!enderecoSalvo) {
          Alert.alert('Erro', 'Cadastro inconsistente: Endereço não encontrado.');
          return;
        }

        // Executa o geocode usando o endereço pré-existente
        const coords = geocodeEndereco(enderecoSalvo);
        encontrado.endereco = enderecoSalvo;
        encontrado.latitude = coords.latitude;
        encontrado.longitude = coords.longitude;
      }

      // Salva o usuário autenticado no estado global do data.ts
      setUsuarioLogado(encontrado);
      
      // Redirecionamento limpo com base no perfil corrigido para usar 'encontrado'
      if (encontrado.tipo === 'morador') {
        router.replace('/home'); 
      } else if (encontrado.tipo === 'coletor') {
        router.replace('/coletor'); 
      }
    } else {
      Alert.alert('Erro de Acesso', 'E-mail ou senha incorretos.');
    }
  }; // 👈 Chave de fechamento da função handleLogin corrigida!

  return (
    <View style={styles.container}>
      <Text style={styles.title}>EcoCondomínio 🌿</Text>
      
      <TextInput 
        style={styles.input} 
        placeholder="E-mail" 
        value={email} 
        onChangeText={setEmail} 
        autoCapitalize="none" 
        keyboardType="email-address" 
      />
      
      <TextInput 
        style={styles.input} 
        placeholder="Senha" 
        value={senha} 
        onChangeText={setSenha} 
        secureTextEntry 
      />

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Entrar</Text>
      </TouchableOpacity>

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
  button: { width: '100%', backgroundColor: '#2ECC71', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  btnCadastro: { marginTop: 20, padding: 10 },
  btnCadastroText: { color: '#2980B9', fontWeight: '600', fontSize: 14 }
});