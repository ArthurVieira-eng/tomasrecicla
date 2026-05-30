export const FATORES_CO2 = {
  plastico: 1.5,
  papel: 0.9,
  vidro: 0.5,
  metal: 2.1,
  oleo: 2.5
};

type TipoResiduo = keyof typeof FATORES_CO2;

interface Descarte {
  id: string;
  tipo: TipoResiduo;
  peso: number;
  data: string;
  ap: string;
  coletado: boolean;
}

// CRUD de Usuários na Memória
export let usuariosSimulados = [
  { id: '1', email: 'morador@predio.com', senha: '123', tipo: 'morador', nome: 'Alex Santos', ap: 'Apto 402' },
  { id: '2', email: 'coletor@recicla.com', senha: '123', tipo: 'coletor', nome: 'Carlos', veiculo: 'Caminhão 02' }
];

export const criarUsuario = (usuario: any) => {
  usuariosSimulados.push(usuario);
};

export const lerUsuarios = () => usuariosSimulados;

export const atualizarUsuario = (id: string, novosDados: any) => {
  usuariosSimulados = usuariosSimulados.map(u => u.id === id ? { ...u, ...novosDados } : u);
};

export const deletarUsuario = (id: string) => {
  usuariosSimulados = usuariosSimulados.filter(u => u.id !== id);
};

// Estado dinâmico dos descartes tipado explicitamente
export let historicoDescartes: Descarte[] = [
  { id: '1', tipo: 'plastico', peso: 5, data: '28/05', ap: 'Apto 402', coletado: false },
  { id: '2', tipo: 'papel', peso: 8, data: '29/05', ap: 'Apto 101', coletado: false }
];

let listeners: Function[] = [];

export const subscreverAtualizacoes = (callback: Function) => {
  listeners.push(callback);
  return () => { listeners = listeners.filter(l => l !== callback); };
};

const notificarAba = () => listeners.forEach(l => l());

export const adicionarDescarte = (tipo: TipoResiduo, peso: number, ap: string) => {
  const novo: Descarte = {
    id: String(Date.now()),
    tipo,
    peso,
    data: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
    ap,
    coletado: false
  };
  historicoDescartes.unshift(novo);
  notificarAba();
};

export const recolherLixo = (id: string) => {
  historicoDescartes = historicoDescartes.map(d => d.id === id ? { ...d, coletado: true } : d);
  notificarAba();
};