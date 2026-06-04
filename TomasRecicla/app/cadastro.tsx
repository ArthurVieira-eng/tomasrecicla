import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { criarUsuario, TipoUsuario } from './data';

export default function CadastroScreen() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [tipo, setTipo] = useState<TipoUsuario>('morador');
  const [detalhe, setDetalhe] = useState('');

  const handleCadastro = () => {
    if (!nome.trim() || !email.trim() || !senha.trim() || !detalhe.trim()) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos.');
      return;
    }

    criarUsuario({
      nome,
      email: email.toLowerCase().trim(),
      senha,
      tipo,
      detalhe
    });

    Alert.alert('Sucesso', 'Cadastro realizado com sucesso!', [
      { text: 'OK', onPress: () => router.replace('/login') } // Aponta explicitamente para a tela de login
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Criar Conta 📝</Text>

      <TextInput style={styles.input} placeholder="Nome Completo" value={nome} onChangeText={setNome} />
      <TextInput style={styles.input} placeholder="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <TextInput style={styles.input} placeholder="Senha" value={senha} onChangeText={setSenha} secureTextEntry />

      <Text style={styles.label}>Selecione seu perfil:</Text>
      <View style={styles.row}>
        <TouchableOpacity style={[styles.radio, tipo === 'morador' && styles.radioActive]} onPress={() => setTipo('morador')}>
          <Text style={[styles.radioText, tipo === 'morador' && styles.radioTextActive]}>Morador</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.radio, tipo === 'coletor' && styles.radioActive]} onPress={() => setTipo('coletor')}>
          <Text style={[styles.radioText, tipo === 'coletor' && styles.radioTextActive]}>Coletor</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>
        {tipo === 'morador' ? 'Endereço Residencial:' : 'Identificação do Veículo:'}
      </Text>
      <TextInput 
        style={[styles.input, tipo === 'morador' && styles.inputEndereco]} 
        placeholder={tipo === 'morador' ? 'Ex: Rua das Flores, 123 - Bloco B' : 'Ex: Placa do caminhão / Caminhão de Plástico'} 
        value={detalhe} 
        onChangeText={setDetalhe} 
      />

      <TouchableOpacity style={styles.button} onPress={handleCadastro}>
        <Text style={styles.buttonText}>Cadastrar</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.link} onPress={() => router.push('/login')}>
        <Text style={styles.linkText}>Já tem uma conta? Faça login</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8F9F9', padding: 30 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#2C3E50', marginBottom: 25 },
  label: { alignSelf: 'flex-start', fontSize: 13, color: '#7F8C8D', marginBottom: 6, fontWeight: '700', textTransform: 'uppercase' },
  input: { width: '100%', backgroundColor: '#FFF', padding: 15, borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: '#BDC3C7' },
  inputEndereco: { borderColor: '#2ECC71', borderWidth: 1 },
  row: { flexDirection: 'row', gap: 10, marginBottom: 15, width: '100%' },
  radio: { flex: 1, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#BDC3C7', alignItems: 'center', backgroundColor: '#FFF' },
  radioActive: { backgroundColor: '#2ECC71', borderColor: '#2ECC71' },
  radioText: { color: '#7F8C8D', fontWeight: 'bold' },
  radioTextActive: { color: '#FFF' },
  button: { width: '100%', backgroundColor: '#2ECC71', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  link: { marginTop: 20 },
  linkText: { color: '#2980B9', fontWeight: '600' }
});