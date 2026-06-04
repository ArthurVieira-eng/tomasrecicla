import { Redirect } from 'expo-router';
import { usuarioLogado } from './data';

export default function IndexRoute() {
  // Se o usuário já estiver logado (ex: sessão salva), manda para a área dele
  if (usuarioLogado) {
    if (usuarioLogado.tipo === 'morador') {
      return <Redirect href="/home" />;
    } else if (usuarioLogado.tipo === 'coletor') {
      return <Redirect href="/coletor" />;
    }
  }

  // 🚀 Se não houver ninguém logado (comportamento padrão), joga para a tela de login
  return <Redirect href="/login" />;
}