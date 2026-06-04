export const FATORES_CO2 = { plastico: 1.5, papel: 0.9, vidro: 0.5, metal: 2.1, oleo: 2.5 };
export type TipoUsuario = 'morador' | 'coletor';
export type TipoResiduo = keyof typeof FATORES_CO2;

export interface Usuario {
  id: string;
  email: string;
  senha: string;
  tipo: TipoUsuario;
  nome: string;
  detalhe?: string; 
  endereco?: string;
  latitude?: number;
  longitude?: number;
}

export interface Descarte {
  id: string;
  tipo: TipoResiduo;
  peso: number;
  data: string;
  ap: string;
  coletado: boolean;
  latitude: number;
  longitude: number;
  dataColeta?: number;
  observacao?: string; // Permitir que o descarte guarde as notas do mapa
}

export let usuarioLogado: Usuario | null = null;
export const setUsuarioLogado = (usuario: Usuario | null) => { usuarioLogado = usuario; };

export let listaUsuarios: Usuario[] = [
  { id: '1', email: 'morador@predio.com', senha: '123', tipo: 'morador', nome: 'Alex Santos', detalhe: 'Apto 402', latitude: -8.05428, longitude: -34.8813 },
  { id: '2', email: 'coletor@recicla.com', senha: '123', tipo: 'coletor', nome: 'Carlos', detalhe: 'Caminhão 02' }
];

export const criarUsuario = (novo: Omit<Usuario, 'id'>) => {
  const usuario: Usuario = { id: String(Date.now()), ...novo };
  listaUsuarios.push(usuario);
  return usuario;
};

export const lerUsuarios = () => listaUsuarios;

export const geocodeEndereco = (endereco: string) => {
  const numeros = endereco.match(/\d+/g);
  const num = numeros ? parseInt(numeros.join('')) : 1;
  return {
    latitude: -8.05428 + ((num % 5) * 0.0001),
    longitude: -34.8813 + ((num % 3) * 0.0001)
  };
};

export let historicoDescartes: Descarte[] = [
  { id: '1', tipo: 'plastico', peso: 5, data: '28/05', ap: 'Apto 402', coletado: false, latitude: -8.05428, longitude: -34.8813, observacao: 'Sacolas na lixeira central' }
];

export const obterHistoricoDescartes = () => historicoDescartes;

let listeners: Function[] = [];
export const subscreverAtualizacoes = (callback: Function) => {
  listeners.push(callback);
  return () => { listeners = listeners.filter(l => l !== callback); };
};
const notificarAba = () => listeners.forEach(l => l());

export const obterDescartesAtivos = () => {
  const agora = Date.now();
  return historicoDescartes.filter(d => !d.coletado || (d.dataColeta && agora - d.dataColeta < 24 * 60 * 60 * 1000));
};

export const recolherLixo = (id: string) => {
  historicoDescartes = historicoDescartes.map(d => d.id === id ? { ...d, coletado: true, dataColeta: Date.now() } : d);
  notificarAba();
};

export const removerDescarte = (id: string) => {
  historicoDescartes = historicoDescartes.filter(d => d.id !== id);
  notificarAba();
};

export const adicionarDescarte = (tipo: TipoResiduo, peso: number, ap: string, lat?: number, lng?: number, observacao?: string) => {
  const latitude = lat ?? usuarioLogado?.latitude ?? -8.05428;
  const longitude = lng ?? usuarioLogado?.longitude ?? -34.8813;

  const novo: Descarte = {
    id: String(Date.now()),
    tipo,
    peso,
    data: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
    ap,
    coletado: false,
    latitude,
    longitude,
    observacao: observacao || ''
  };
  historicoDescartes.unshift(novo);
  notificarAba();
};

export default function IgnoreRoute() { return null; }