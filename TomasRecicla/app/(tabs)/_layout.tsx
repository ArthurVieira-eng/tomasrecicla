import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { usuarioLogado } from '../data'; // Corrigido aqui (apenas um "../")

export default function TabLayout() {
  const isMorador = usuarioLogado?.tipo === 'morador';
  const isColetor = usuarioLogado?.tipo === 'coletor';

  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: '#2ECC71' }}>
      {/* 1. Painel do Morador */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Meu Painel',
          href: isMorador ? '/(tabs)' : null,
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={24} color={color} />
          ),
        }}
      />

      {/* 2. Aba do Mapa */}
      <Tabs.Screen
        name="Maps"
        options={{
          title: 'Mapa Coleta',
          href: usuarioLogado ? '/(tabs)/Maps' : null,
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'map' : 'map-outline'} size={24} color={color} />
          ),
        }}
      />

      {/* 3. Painel do Coletor */}
      <Tabs.Screen
        name="coletor"
        options={{
          title: 'Ordens',
          href: isColetor ? '/(tabs)/coletor' : null,
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'list' : 'list-outline'} size={24} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}