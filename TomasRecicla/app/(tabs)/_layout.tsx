import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';
import { usuarioLogado } from '../data';

export default function TabLayout() {
  const ehColetor = usuarioLogado?.tipo === 'coletor';

  return (
    <Tabs
      screenOptions={{
        // Cores baseadas no perfil
        tabBarActiveTintColor: ehColetor ? '#2980B9' : '#2ECC71',
        tabBarInactiveTintColor: '#94A3B8',
        
        // Ajuste Fino da Barra de Abas
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E2E8F0',
          
          // 🚀 MELHORIA AQUI: Altura dinâmica para não ficar "preso" embaixo
          height: Platform.OS === 'ios' ? 110 : 110, 
          paddingBottom: Platform.OS === 'ios' ? 30 : 12, 
          paddingTop: 10,
          
          // Sombra suave para dar profundidade
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.05,
          shadowRadius: 10,
        },
        
        // Estilo do texto da aba
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginBottom: Platform.OS === 'ios' ? 0 : 5,
        },
        
        headerShown: false,
      }}
    >
      {/* ABA: HOME */}
      <Tabs.Screen
        name="home"
        options={{
          title: 'Início',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={24} color={color} />
          ),
          href: ehColetor ? null : '/home',
        }}
      />

      {/* ABA: MAPA */}
      <Tabs.Screen
        name="Maps" 
        options={{
          title: 'Mapa',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'map' : 'map-outline'} size={24} color={color} />
          ),
        }}
      />

      {/* ABA: COLETOR */}
      <Tabs.Screen
        name="coletor"
        options={{
          title: 'Coletas',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'checkbox' : 'checkbox-outline'} size={24} color={color} />
          ),
          href: ehColetor ? '/coletor' : null,
        }}
      />
    </Tabs>
  );
}