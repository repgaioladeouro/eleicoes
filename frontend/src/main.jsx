import React, { useEffect, useMemo, useState, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import {
  AlertTriangle,
  Bot,
  Calendar,
  CheckCircle2,
  Calculator,
  ClipboardList,
  Clock,
  Download,
  FileText,
  Filter,
  Flag,
  Layers,
  ListTodo,
  Map,
  Megaphone,
  MessageSquare,
  Plus,
  RotateCcw,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  Upload,
  Users,
  XCircle,
} from 'lucide-react';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || `${window.location.protocol}//${window.location.hostname}:3001`).replace(/\/$/, '');

async function backendFetch(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || 'Erro de comunicação com o backend.');
  }
  return data;
}

const STORAGE_VERSION = 'v5_estimativa_sisu_11273';
const STORAGE_KEYS = {
  caData: `ufop_integrar_caData_${STORAGE_VERSION}`,
  scenarioNotes: `ufop_integrar_scenarioNotes_${STORAGE_VERSION}`,
  tasks: `ufop_integrar_tasks_${STORAGE_VERSION}`,
  demands: `ufop_integrar_demands_${STORAGE_VERSION}`,
  aiBrief: `ufop_integrar_aiBrief_${STORAGE_VERSION}`,
};

const TARGET_TOTAL_STUDENTS = 11273;
const TARGET_EM_STUDENTS = 3228;

const ACADEMIC_UNITS = [
  { id: 'EEF', name: 'ESCOLA DE EDUCAÇÃO FÍSICA', courses: ['Educação Física'] },
  { id: 'EDTM', name: 'ESCOLA DE DIREITO, TURISMO E MUSEOLOGIA', courses: ['Direito', 'Turismo', 'Museologia'] },
  { id: 'EFAR', name: 'ESCOLA DE FARMÁCIA', courses: ['Farmácia'] },
  {
    id: 'EM',
    name: 'ESCOLA DE MINAS',
    courses: [
      'Arquitetura e Urbanismo',
      'Eng. Ambiental',
      'Eng. Civil',
      'Eng. de Controle e Automação',
      'Eng. de Minas',
      'Eng. de Produção',
      'Eng. Geológica',
      'Eng. Mecânica',
      'Eng. Metalúrgica',
      'Eng. Urbana',
    ],
  },
  { id: 'EMED', name: 'ESCOLA DE MEDICINA', courses: ['Medicina'] },
  { id: 'ENUT', name: 'ESCOLA DE NUTRIÇÃO', courses: ['Nutrição', 'Ciência e Tecnologia de Alimentos'] },
  {
    id: 'ICEB',
    name: 'INSTITUTO DE CIÊNCIAS EXATAS E BIOLÓGICAS',
    courses: ['Ciência da Computação', 'Ciências Biológicas', 'Estatística', 'Física', 'Matemática', 'Química', 'Química Industrial', 'Inteligência Artificial'],
  },
  { id: 'IFAC', name: 'INSTITUTO DE FILOSOFIA, ARTE E CULTURA', courses: ['Filosofia', 'Artes Cênicas', 'Música'] },
  {
    id: 'ICHS',
    name: 'INSTITUTO DE CIÊNCIAS HUMANAS E SOCIAIS',
    courses: ['História', 'Letras - Estudos Literários', 'Letras - Inglês', 'Letras - Português', 'Letras - Tradução', 'Pedagogia'],
  },
  { id: 'ICSA', name: 'INSTITUTO DE CIÊNCIAS SOCIAIS APLICADAS', courses: ['Jornalismo', 'Serviço Social', 'Administração', 'Ciências Econômicas'] },
  { id: 'ICEA', name: 'INSTITUTO DE CIÊNCIAS EXATAS E APLICADAS', courses: ['Engenharia de Produção', 'Engenharia Elétrica', 'Engenharia de Computação', 'Sistemas de Informação', 'Inteligência Artificial'] },
  { id: 'ISH', name: 'INSTITUTO DE SABERES HUMANOS', courses: ['Pedagogia - Ipatinga'] },
  { id: 'CEAD', name: 'CENTRO DE EDUCAÇÃO A DISTÂNCIA', courses: ['Administração Pública EaD', 'Geografia EaD', 'Matemática EaD', 'Pedagogia EaD'] },
];

const PLAN_CONTEXT = {
  identity: 'Mapeamento Político UFOP — Chapa Integrar, DCE UFOP 26-27',
  slogan: 'Nossa conexão, nossa força',
  principles: [
    'Defesa da universidade pública e dos valores democráticos.',
    'DCE como instrumento de organização, escuta, mobilização e defesa dos direitos estudantis.',
    'Atuação responsável, transparente, presente no cotidiano universitário e conectada à realidade concreta dos estudantes.',
    'Fortalecimento da participação coletiva, permanência estudantil, bem-estar e formação integral.',
    'Integração entre Ouro Preto, Mariana, João Monlevade e Ipatinga.',
  ],
  rulesForAI: [
    'Use apenas propostas e premissas presentes neste contexto do plano; quando faltar informação, diga que é necessário validar com a coordenação.',
    'Não ataque chapas concorrentes, pessoas ou grupos.',
    'Não invente apoios, números, promessas, decisões institucionais ou datas fora do cronograma.',
    'Escreva com linguagem jovem, direta, acolhedora e institucional.',
    'Priorize organização, escuta, prestação de contas, transparência, participação e entrega concreta.',
    'Quando gerar WhatsApp ou fala pública, convide ao diálogo e à participação, sem pressão individual ou manipulação.',
  ],
  axes: [
    {
      id: 'politico',
      name: 'Âmbito Político e Articulação com Entidades',
      area: 'Articulação com CA\'s (CDEB)',
      summary: 'Reconstruir a ponte entre DCE e entidades estudantis com comunicação previsível, rotina, presença, transparência e apoio prático, preservando a autonomia das entidades.',
      proposals: ['Reativar e fortalecer o CDEB', 'reuniões quinzenais ou mensais com pauta e registro', 'cadastro de entidades, responsáveis e contatos', 'registro de demandas com responsável e devolutiva', 'mediação de conflitos por agenda e espaços', 'apoio logístico, institucional e organizacional'],
      language: 'Falar de integração, organização, rotina, retorno, autonomia e apoio real às entidades.',
    },
    {
      id: 'violencias',
      name: 'Enfrentamento às Violências e Discriminações',
      area: 'Enfrentamento às Violências e Discriminações',
      summary: 'Construir uma universidade segura, inclusiva e acolhedora, com prevenção, acolhimento, responsabilização e suporte integral às vítimas.',
      proposals: ['canal digital de denúncia anônima via QR Code', 'resposta inicial em até 72 horas', 'sala do DCE como espaço inicial de acolhimento', 'sigilo e proteção de dados', 'encaminhamento jurídico, psicológico e social', 'formação de lideranças estudantis', 'ações educativas mensais', 'apoio específico a mães universitárias', 'parcerias com Defensoria Pública, centros de referência e projetos de extensão'],
      language: 'Falar de segurança, acolhimento, sigilo, direitos humanos, prevenção e ninguém ficar sozinho.',
    },
    {
      id: 'comunicacao',
      name: 'Comunicação e Transparência',
      area: 'Comunicação',
      summary: 'Transformar a comunicação em ponte ativa de mobilização, transparência, informação útil e acolhimento entre DCE e corpo discente.',
      proposals: ['reativar e reformar o site do DCE como hub central', 'calendário acadêmico e de eventos', 'guia de bolsas e auxílios', 'Integrar Alerta no WhatsApp/Telegram', 'Manual do Calouro em vídeo', 'pílulas sobre conselhos superiores', 'Projeto Vozes da UFOP', 'Vitrine Acadêmica e Cultural', 'prestação de contas mensal', 'linguagem sem juridiquês'],
      language: 'Falar de informação clara, acesso, proximidade, transparência radical e nenhum estudante deixado para trás.',
    },
    {
      id: 'cultural',
      name: 'Âmbito Cultural, Arte e Memória',
      area: 'Cultura, Arte e Memória',
      summary: 'Valorizar a produção artística estudantil, ocupar espaços da universidade, integrar cursos e campi e preservar a memória estudantil como patrimônio vivo.',
      proposals: ['banco de dados permanente de alunos artistas', 'catálogo cultural digital da UFOP', 'ocupação cultural frequente de concha acústica, pátios, gramados, centros de convivência e sedes estudantis', 'eventos gratuitos com artistas da UFOP', 'Festival de Cultura Universitária da UFOP com chamada pública'],
      language: 'Falar de pertencimento, criação, convivência, integração, memória, arte acessível e valorização dos talentos da UFOP.',
    },
    {
      id: 'educacional',
      name: 'Âmbito Educacional e Acadêmico',
      area: 'Educacional/Acadêmico',
      summary: 'Aproximar estudantes da estrutura acadêmica, administrativa e política da UFOP, traduzindo burocracias e fortalecendo direitos, ensino, pesquisa e extensão.',
      proposals: ['Projeto Integrado com a UFOP', 'atualização e divulgação do Manual do Aluno', 'série de posts e vídeos curtos', 'mapa dos canais de atendimento', 'material de direitos estudantis', 'divulgação unificada de editais, bolsas, eventos, monitorias, extensão, IC e estágios', 'Fórum Acadêmico Estudantil com relatórios periódicos'],
      language: 'Falar de direito à aprendizagem, informação acessível, participação, colegiados, conselhos, bolsas, estágios, pesquisa e extensão.',
    },
    {
      id: 'social',
      name: 'Âmbito Social, Saúde Mental e Bem-Estar',
      area: 'Saúde Mental e Bem-estar Estudantil',
      summary: 'Tratar saúde mental como prioridade de permanência estudantil, com acolhimento, prevenção, rede de apoio, protocolos de crise e comitê permanente.',
      proposals: ['diagnóstico institucional da saúde mental estudantil', 'ampliação da equipe de psicologia', 'sistema de acolhimento psicológico inicial', 'canais anônimos de manifestação', 'rede de apoio entre pares com escuta ativa', 'rodas de conversa', 'oficinas sobre estresse e ansiedade', 'protocolo de gestão de crises', 'flexibilização acadêmica em situações críticas', 'comitê permanente de saúde mental estudantil'],
      language: 'Falar de cuidado, acolhimento, prevenção, permanência, dignidade, rede de apoio e resposta humanizada.',
    },
    {
      id: 'assistencia',
      name: 'Assistência Estudantil, Moradia e RU',
      area: 'Assistência Estudantil',
      summary: 'Organizar diagnósticos, relatórios e cobranças sobre RU, moradias, mobiliário, segurança, obras civis e permanência estudantil.',
      proposals: ['relatório sobre realidade do RU', 'relatório modelo e definitivo sobre condições das moradias', 'mapeamento de infiltrações, mofo, fiação exposta e riscos estruturais', 'censo mobiliário para destravar vagas', 'reativação inteligente de guaritas', 'controle de acesso noturno e rondas', 'orçamento próprio para moradias'],
      language: 'Falar de permanência concreta, comida, teto, segurança, dados, relatórios, cobrança e orçamento.',
    },
    {
      id: 'pcd',
      name: 'Defesa dos Direitos PCDs e Acessibilidade',
      area: 'Defesa dos direitos PCDs',
      summary: 'Acessibilidade e permanência PcD como compromisso permanente, com mapeamento participativo, moradias acessíveis, educação para inclusão e melhorias estruturais.',
      proposals: ['banco de dados voluntário de demandas PcD', 'mapeamento de moradias com acessibilidade', 'levantamento participativo de barreiras físicas e comunicacionais', 'informação e educação sobre inclusão PcD', 'atenção a neurodivergência e hipersensibilidade sensorial', 'orientações sobre comunicação clara, autonomia e apoio adequado'],
      language: 'Falar de acessibilidade real, autonomia, permanência, escuta, inclusão e adaptação dos espaços.',
    },
    {
      id: 'economico',
      name: 'Âmbito Econômico e Orçamento',
      area: 'Coordenação Geral',
      summary: 'Enfrentar o cerco orçamentário e defender permanência com atuação em conselhos, comissões, LOA, RU, moradia e transporte intercampi.',
      proposals: ['debater orçamento da UFOP com transparência', 'atuação em comissões especiais de orçamento', 'participação na LOA', 'luta pela permanência', 'inclusão de transporte intercampi', 'elaboração de orçamento próprio para moradias', 'moradia digna e habitabilidade', 'transparência nos gastos de habitação', 'enfrentamento ao impacto do RU a R$ 7,50'],
      language: 'Falar de orçamento como permanência, transparência, RU, moradia, transporte e defesa da universidade pública.',
    },
    {
      id: 'socioambiental_esporte',
      name: 'Socioambiental, Esporte e Lazer',
      area: 'Socioambiental / Esporte e Lazer',
      summary: 'Articular esporte, lazer, saúde coletiva e debate socioambiental, com ações recorrentes, audiências e incentivo a pesquisas ambientais.',
      proposals: ['Pelada da UFOP uma vez por semana', 'ocupação de espaços comuns para transmissões e integração', 'campanha de incentivo a pesquisas científicas sobre questões ambientais', 'audiência pública sobre impactos ambientais e desenvolvimento não sustentável'],
      language: 'Falar de integração, lazer, saúde, pertencimento, ambiente e universidade conectada à sociedade.',
    },
  ],
  recurringActions: [
    { area: 'Articulação com CA\'s (CDEB)', title: 'Reunião do Conselho Deliberativo das Entidades de Base pelo menos 1 vez ao mês' },
    { area: 'Esporte e Lazer', title: 'Pelada da UFOP 1 vez por semana' },
    { area: 'Acolhimento jurídico/comunitário', title: 'Acolhimento pela AJC 1 vez por semana' },
    { area: 'Saúde Mental e Bem-estar Estudantil', title: 'Escuta ativa entre pares — atendimento' },
    { area: 'Comunicação', title: 'Transformar redes sociais do DCE em fonte recorrente de informações da UFOP' },
    { area: 'Educacional/Acadêmico', title: 'Implementação de Fórum Permanente pela Coordenadoria Acadêmica' },
    { area: 'Cultura, Arte e Memória', title: 'Promoção de ocupações culturais nos espaços da universidade' },
    { area: 'Defesa dos direitos PCDs', title: 'Mapeamento de moradias com acessibilidade para estudantes PCD' },
  ],
  timeline: [
    { month: 'Jul/2026', area: 'Articulação com CA\'s (CDEB)', title: 'Implementar canal transparente e efetivo de encaminhamento de demandas' },
    { month: 'Ago/2026', area: 'Assistência Estudantil', title: 'Concluir relatório sobre realidade do RU da UFOP com sugestões viáveis baseadas em dados' },
    { month: 'Set/2026', area: 'Assistência Estudantil', title: 'Concluir relatório modelo sobre condições de moradia — Conjunto II, campus Mariana (Catete)' },
    { month: 'Set/2026', area: 'Saúde Mental e Bem-estar Estudantil', title: 'Implementar fluxo institucional de encaminhamento' },
    { month: 'Set/2026', area: 'Educacional/Acadêmico', title: 'Elaborar e publicar amplamente o Manual do Calouro' },
    { month: 'Set/2026', area: 'Cultura, Arte e Memória', title: 'Inaugurar banco de dados permanente de arte e cultura universitária' },
    { month: 'Set/2026', area: 'Defesa dos direitos PCDs', title: 'Promover informação e educação à inclusão PcD' },
    { month: 'Out/2026', area: 'Defesa dos direitos PCDs', title: 'Criar banco de dados de mapeamento de moradias acessíveis para estudantes PcD' },
    { month: 'Nov/2026', area: 'Saúde Mental e Bem-estar Estudantil', title: 'Concluir relatório de diagnóstico institucional da saúde mental estudantil' },
    { month: 'Dez/2026', area: 'Enfrentamento às Violências e Discriminações', title: 'Realizar ação educativa sobre diversidade e direitos humanos' },
    { month: 'Jan/2027', area: 'Coordenação Geral', title: 'Participar do projeto de lei orçamentária com pauta de permanência, transporte intercampi e orçamento das moradias' },
    { month: 'Jan/2027', area: 'Comunicação', title: 'Revitalizar site do DCE como fonte confiável e recorrente de informações fundamentais' },
    { month: 'Jan/2027', area: 'Saúde Mental e Bem-estar Estudantil', title: 'Apresentar proposta de criação de comitê permanente de saúde mental estudantil' },
    { month: 'Jan/2027', area: 'Assistência Estudantil', title: 'Concluir relatório definitivo sobre condições das moradias' },
    { month: 'Fev/2027', area: 'Socioambiental', title: 'Realizar audiência pública sobre impactos ambientais e desenvolvimento não sustentável' },
    { month: 'Fev/2027', area: 'Enfrentamento às Violências e Discriminações', title: 'Mobilização a favor da minuta do assédio no CUNI' },
    { month: 'Fev/2027', area: 'Defesa dos direitos PCDs', title: 'Promover informação e educação à inclusão PcD' },
    { month: 'Mar/2027', area: 'Saúde Mental e Bem-estar Estudantil', title: 'Oficina sobre manejo do estresse e da ansiedade' },
    { month: 'Abr/2027', area: 'Defesa dos direitos PCDs', title: 'Promover informação e educação à inclusão PcD' },
    { month: 'Mai/2027', area: 'Cultura, Arte e Memória', title: 'Festival de Cultura Universitária da UFOP' },
    { month: 'Jun/2027', area: 'Coordenação Geral', title: 'Assembleia Geral Estudantil integrada com pedido de suspensão das atividades acadêmicas no dia' },
  ],
};

const SUPPORT_LEVELS = {
  'Apoio Forte': { icon: ShieldCheck, bg: 'bg-emerald-50', border: 'border-emerald-300', text: 'text-emerald-700', chip: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  'Neutro/Indeciso': { icon: ShieldQuestion, bg: 'bg-amber-50', border: 'border-amber-300', text: 'text-amber-700', chip: 'bg-amber-100 text-amber-800 border-amber-200' },
  Oposição: { icon: ShieldAlert, bg: 'bg-rose-50', border: 'border-rose-300', text: 'text-rose-700', chip: 'bg-rose-100 text-rose-800 border-rose-200' },
  'Sem Contato': { icon: Users, bg: 'bg-slate-50', border: 'border-slate-300', text: 'text-slate-600', chip: 'bg-slate-100 text-slate-700 border-slate-200' },
};

const STATUS_OPTIONS = ['Pendente', 'Em andamento', 'Aguardando retorno', 'Concluída'];
const PRIORITY_OPTIONS = ['Alta', 'Média', 'Baixa'];
const AREAS = PLAN_CONTEXT.axes.map((axis) => axis.area);

const ESTIMATION_METHOD = {
  document: 'Termo de Adesão SISU UFOP 2024',
  formula: 'estimativa bruta = vagas anuais ofertadas no SISU × (integralização em semestres ÷ 2)',
  adjustment: 'as estimativas brutas foram normalizadas para preservar a Bíblia de Dados: 11.273 graduandos no total e 3.228 na Escola de Minas',
  rawTotal: 12522,
  rawEM: 3420,
  rawNonEM: 9102,
  globalFillFactor: 11273 / 12522,
  emFillFactor: 3228 / 3420,
  nonEmFillFactor: 8045 / 9102,
  adjustedTotal: 11273,
  adjustedEM: 3228,
  adjustedNonEM: 8045,
};

const COURSE_ESTIMATE_BASIS = {
  'EEF-Educação Física': { annualVacancies: 80, rawEstimate: 320, adjustedStudents: 283, source: 'SISU 2024 — Educação Física bacharelado + licenciatura' },
  'EDTM-Direito': { annualVacancies: 100, rawEstimate: 500, adjustedStudents: 442, source: 'SISU 2024 — Direito matutino + noturno' },
  'EDTM-Turismo': { annualVacancies: 70, rawEstimate: 280, adjustedStudents: 247, source: 'SISU 2024 — Turismo vespertino + noturno' },
  'EDTM-Museologia': { annualVacancies: 40, rawEstimate: 160, adjustedStudents: 141, source: 'SISU 2024 — Museologia' },
  'EFAR-Farmácia': { annualVacancies: 100, rawEstimate: 500, adjustedStudents: 442, source: 'SISU 2024 — Farmácia' },
  'EM-Arquitetura e Urbanismo': { annualVacancies: 72, rawEstimate: 360, adjustedStudents: 340, source: 'SISU 2024 — Arquitetura e Urbanismo vespertino + noturno; ajuste pela âncora EM' },
  'EM-Eng. Ambiental': { annualVacancies: 36, rawEstimate: 180, adjustedStudents: 170, source: 'SISU 2024 — Engenharia Ambiental; ajuste pela âncora EM' },
  'EM-Eng. Civil': { annualVacancies: 72, rawEstimate: 360, adjustedStudents: 340, source: 'SISU 2024 — Engenharia Civil; ajuste pela âncora EM' },
  'EM-Eng. de Controle e Automação': { annualVacancies: 72, rawEstimate: 360, adjustedStudents: 340, source: 'SISU 2024 — Engenharia de Controle e Automação vespertino + noturno; ajuste pela âncora EM' },
  'EM-Eng. de Minas': { annualVacancies: 72, rawEstimate: 360, adjustedStudents: 340, source: 'SISU 2024 — Engenharia de Minas; ajuste pela âncora EM' },
  'EM-Eng. de Produção': { annualVacancies: 72, rawEstimate: 360, adjustedStudents: 340, source: 'SISU 2024 — Engenharia de Produção Ouro Preto vespertino + noturno; ajuste pela âncora EM' },
  'EM-Eng. Geológica': { annualVacancies: 72, rawEstimate: 360, adjustedStudents: 340, source: 'SISU 2024 — Engenharia Geológica; ajuste pela âncora EM' },
  'EM-Eng. Mecânica': { annualVacancies: 72, rawEstimate: 360, adjustedStudents: 340, source: 'SISU 2024 — Engenharia Mecânica vespertino + noturno; ajuste pela âncora EM' },
  'EM-Eng. Metalúrgica': { annualVacancies: 72, rawEstimate: 360, adjustedStudents: 339, source: 'SISU 2024 — Engenharia Metalúrgica; ajuste pela âncora EM' },
  'EM-Eng. Urbana': { annualVacancies: 72, rawEstimate: 360, adjustedStudents: 339, source: 'SISU 2024 — Engenharia Urbana; ajuste pela âncora EM' },
  'EMED-Medicina': { annualVacancies: 80, rawEstimate: 480, adjustedStudents: 424, source: 'SISU 2024 — Medicina' },
  'ENUT-Nutrição': { annualVacancies: 70, rawEstimate: 280, adjustedStudents: 247, source: 'SISU 2024 — Nutrição' },
  'ENUT-Ciência e Tecnologia de Alimentos': { annualVacancies: 70, rawEstimate: 280, adjustedStudents: 247, source: 'SISU 2024 — Ciência e Tecnologia de Alimentos' },
  'ICEB-Ciência da Computação': { annualVacancies: 80, rawEstimate: 320, adjustedStudents: 283, source: 'SISU 2024 — Ciência da Computação' },
  'ICEB-Ciências Biológicas': { annualVacancies: 60, rawEstimate: 240, adjustedStudents: 212, source: 'SISU 2024 — Ciências Biológicas bacharelado + licenciatura' },
  'ICEB-Estatística': { annualVacancies: 40, rawEstimate: 160, adjustedStudents: 141, source: 'SISU 2024 — Estatística' },
  'ICEB-Física': { annualVacancies: 50, rawEstimate: 200, adjustedStudents: 177, source: 'SISU 2024 — Física bacharelado + licenciatura' },
  'ICEB-Matemática': { annualVacancies: 40, rawEstimate: 160, adjustedStudents: 141, source: 'SISU 2024 — Matemática bacharelado + licenciatura' },
  'ICEB-Química': { annualVacancies: 40, rawEstimate: 160, adjustedStudents: 141, source: 'SISU 2024 — Química licenciatura' },
  'ICEB-Química Industrial': { annualVacancies: 40, rawEstimate: 160, adjustedStudents: 141, source: 'SISU 2024 — Química Industrial' },
  'ICEB-Inteligência Artificial': { annualVacancies: 0, rawEstimate: 0, adjustedStudents: 0, source: 'Sem dado específico no Termo SISU 2024; campo mantido editável para atualização manual' },
  'IFAC-Filosofia': { annualVacancies: 35, rawEstimate: 140, adjustedStudents: 124, source: 'SISU 2024 — Filosofia bacharelado + licenciatura' },
  'IFAC-Artes Cênicas': { annualVacancies: 45, rawEstimate: 180, adjustedStudents: 159, source: 'SISU 2024 — Artes Cênicas bacharelado + licenciatura' },
  'IFAC-Música': { annualVacancies: 25, rawEstimate: 100, adjustedStudents: 88, source: 'SISU 2024 — Música' },
  'ICHS-História': { annualVacancies: 100, rawEstimate: 400, adjustedStudents: 354, source: 'SISU 2024 — História bacharelado + licenciatura, matutino + noturno' },
  'ICHS-Letras - Estudos Literários': { annualVacancies: 12, rawEstimate: 48, adjustedStudents: 42, source: 'SISU 2024 — Letras Estudos Literários matutino + noturno' },
  'ICHS-Letras - Inglês': { annualVacancies: 24, rawEstimate: 108, adjustedStudents: 95, source: 'SISU 2024 — Letras Inglês matutino + noturno' },
  'ICHS-Letras - Português': { annualVacancies: 60, rawEstimate: 270, adjustedStudents: 239, source: 'SISU 2024 — Letras Português matutino + noturno' },
  'ICHS-Letras - Tradução': { annualVacancies: 14, rawEstimate: 56, adjustedStudents: 50, source: 'SISU 2024 — Letras Tradução matutino + noturno' },
  'ICHS-Pedagogia': { annualVacancies: 80, rawEstimate: 320, adjustedStudents: 283, source: 'SISU 2024 — Pedagogia Mariana vespertino + noturno' },
  'ICSA-Jornalismo': { annualVacancies: 100, rawEstimate: 400, adjustedStudents: 354, source: 'SISU 2024 — Jornalismo vespertino + noturno' },
  'ICSA-Serviço Social': { annualVacancies: 100, rawEstimate: 400, adjustedStudents: 354, source: 'SISU 2024 — Serviço Social vespertino + noturno' },
  'ICSA-Administração': { annualVacancies: 100, rawEstimate: 400, adjustedStudents: 354, source: 'SISU 2024 — Administração vespertino + noturno' },
  'ICSA-Ciências Econômicas': { annualVacancies: 100, rawEstimate: 400, adjustedStudents: 354, source: 'SISU 2024 — Ciências Econômicas vespertino + noturno' },
  'ICEA-Engenharia de Produção': { annualVacancies: 80, rawEstimate: 400, adjustedStudents: 354, source: 'SISU 2024 — Engenharia de Produção João Monlevade vespertino + noturno' },
  'ICEA-Engenharia Elétrica': { annualVacancies: 80, rawEstimate: 400, adjustedStudents: 354, source: 'SISU 2024 — Engenharia Elétrica vespertino + noturno' },
  'ICEA-Engenharia de Computação': { annualVacancies: 80, rawEstimate: 400, adjustedStudents: 354, source: 'SISU 2024 — Engenharia de Computação vespertino + noturno' },
  'ICEA-Sistemas de Informação': { annualVacancies: 80, rawEstimate: 320, adjustedStudents: 283, source: 'SISU 2024 — Sistemas de Informação vespertino + noturno' },
  'ICEA-Inteligência Artificial': { annualVacancies: 0, rawEstimate: 0, adjustedStudents: 0, source: 'Sem dado específico no Termo SISU 2024; campo mantido editável para atualização manual' },
  'ISH-Pedagogia - Ipatinga': { annualVacancies: 0, rawEstimate: 0, adjustedStudents: 0, source: 'Sem dado específico no Termo SISU 2024; campo mantido editável para atualização manual' },
  'CEAD-Administração Pública EaD': { annualVacancies: 40, rawEstimate: 160, adjustedStudents: 141, source: 'SISU 2024 — Administração Pública; revisar se corresponde ao registro CEAD/EaD' },
  'CEAD-Geografia EaD': { annualVacancies: 0, rawEstimate: 0, adjustedStudents: 0, source: 'Sem dado específico no Termo SISU 2024; campo mantido editável para atualização manual' },
  'CEAD-Matemática EaD': { annualVacancies: 0, rawEstimate: 0, adjustedStudents: 0, source: 'Sem dado específico no Termo SISU 2024; campo mantido editável para atualização manual' },
  'CEAD-Pedagogia EaD': { annualVacancies: 0, rawEstimate: 0, adjustedStudents: 0, source: 'Sem dado específico no Termo SISU 2024; campo mantido editável para atualização manual' },
};

function safeParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function clampNumber(value, min = 0, max = Number.MAX_SAFE_INTEGER) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return min;
  return Math.min(max, Math.max(min, Math.round(parsed)));
}

function makeId(prefix = 'id') {
  return `${prefix}-${globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2)}`;
}

function flattenCourses() {
  return ACADEMIC_UNITS.flatMap((unit) => unit.courses.map((course) => ({ unitId: unit.id, unitName: unit.name, course, id: `${unit.id}-${course}` })));
}

function buildOfficialBase() {
  const initial = {};
  ACADEMIC_UNITS.forEach((unit) => {
    unit.courses.forEach((course) => {
      const id = `${unit.id}-${course}`;
      const basis = COURSE_ESTIMATE_BASIS[id] || { annualVacancies: 0, rawEstimate: 0, adjustedStudents: 0, source: 'Sem base definida; preencher manualmente' };
      initial[id] = {
        support: 'Sem Contato',
        students: basis.adjustedStudents,
        officialEstimate: basis.adjustedStudents,
        rawSisuEstimate: basis.rawEstimate,
        annualVacancies: basis.annualVacancies,
        estimateSource: basis.source,
        estimateMethod: ESTIMATION_METHOD.formula,
        adhesion: 0,
        observations: '',
        contact: '',
        lastContact: '',
        nextAction: '',
        updatedAt: null,
      };
    });
  });
  return initial;
}

function normalizeCaData(raw) {
  const official = buildOfficialBase();
  const source = raw?.caData || raw || {};
  const normalized = { ...official };
  Object.keys(official).forEach((id) => {
    const item = source[id];
    if (!item) return;
    normalized[id] = {
      ...official[id],
      ...item,
      support: SUPPORT_LEVELS[item.support] ? item.support : 'Sem Contato',
      students: clampNumber(item.students, 0),
      adhesion: clampNumber(item.adhesion, 0, 100),
      observations: String(item.observations || ''),
      officialEstimate: official[id].officialEstimate,
      rawSisuEstimate: official[id].rawSisuEstimate,
      annualVacancies: official[id].annualVacancies,
      estimateSource: official[id].estimateSource,
      estimateMethod: official[id].estimateMethod,
      contact: String(item.contact || ''),
      lastContact: String(item.lastContact || ''),
      nextAction: String(item.nextAction || ''),
      updatedAt: item.updatedAt || null,
    };
  });
  return normalized;
}


function isOverdue(date, status) {
  if (!date || status === 'Concluída') return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${date}T00:00:00`);
  return due < today;
}

function Card({ children, className = '' }) {
  return <div className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>{children}</div>;
}

function Toast({ message, tone = 'slate' }) {
  if (!message) return null;
  const tones = {
    slate: 'bg-slate-950 text-white border-slate-800',
    green: 'bg-emerald-700 text-white border-emerald-600',
    red: 'bg-rose-700 text-white border-rose-600',
    amber: 'bg-amber-600 text-white border-amber-500',
  };
  return (
    <div className={`fixed bottom-4 right-4 z-50 flex max-w-sm items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-black shadow-2xl ${tones[tone] || tones.slate}`}>
      {tone === 'red' ? <XCircle size={18} /> : <CheckCircle2 size={18} />}
      <span>{message}</span>
    </div>
  );
}

function StatCard({ label, value, detail, tone = 'slate', icon: Icon }) {
  const tones = {
    slate: 'border-slate-200 bg-white text-slate-900',
    indigo: 'border-indigo-200 bg-indigo-50 text-indigo-950',
    green: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    red: 'border-rose-200 bg-rose-50 text-rose-800',
    amber: 'border-amber-200 bg-amber-50 text-amber-800',
  };
  return (
    <Card className={`p-5 ${tones[tone] || tones.slate}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.18em] opacity-70">{label}</p>
          <p className="mt-2 text-3xl font-black leading-none">{value}</p>
          {detail && <p className="mt-2 text-xs font-bold opacity-70">{detail}</p>}
        </div>
        {Icon && <Icon size={24} className="opacity-70" />}
      </div>
    </Card>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('painel');
  const [toast, setToast] = useState(null);
  const [toastTone, setToastTone] = useState('slate');
  const [query, setQuery] = useState('');
  const [areaFilter, setAreaFilter] = useState('Todas');
  const [statusFilter, setStatusFilter] = useState('Todos');

  const [caData, setCaData] = useState(() => normalizeCaData(safeParse(localStorage.getItem(STORAGE_KEYS.caData), null)));
  const [scenarioNotes, setScenarioNotes] = useState(() => localStorage.getItem(STORAGE_KEYS.scenarioNotes) || '');
  const [tasks, setTasks] = useState(() => safeParse(localStorage.getItem(STORAGE_KEYS.tasks), []));
  const [demands, setDemands] = useState(() => safeParse(localStorage.getItem(STORAGE_KEYS.demands), []));
  const [aiBrief, setAiBrief] = useState(() => localStorage.getItem(STORAGE_KEYS.aiBrief) || '');

  const [newTask, setNewTask] = useState({ title: '', area: 'Articulação com CA\'s (CDEB)', deadline: '', status: 'Pendente', priority: 'Média' });
  const [newDemand, setNewDemand] = useState({ title: '', origin: '', area: 'Articulação com CA\'s (CDEB)', owner: '', dueDate: '', priority: 'Média', status: 'Pendente', notes: '' });
  const [scenarioOverrides, setScenarioOverrides] = useState({});
  const [scenarioSort, setScenarioSort] = useState('undecidedPotential');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState('');
  const [aiSelectedCourse, setAiSelectedCourse] = useState('');
  const [aiSelectedArea, setAiSelectedArea] = useState('Articulação com CA\'s (CDEB)');

  const courses = useMemo(() => flattenCourses(), []);

  const remoteHydratedRef = useRef(false);
  const saveTimerRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    async function loadRemoteState() {
      try {
        const remote = await backendFetch('/api/state');
        if (cancelled) return;

        setCaData(normalizeCaData(remote.caData || {}));
        setScenarioNotes(String(remote.scenarioNotes || ''));
        setTasks(Array.isArray(remote.tasks) ? remote.tasks : []);
        setDemands(Array.isArray(remote.demands) ? remote.demands : []);
        setAiBrief(String(remote.aiBrief || ''));
        showToast('Dados carregados do backend/db.json.', 'green');
      } catch (error) {
        if (!cancelled) {
          console.error(error);
          showToast('Backend indisponível. O app abriu com cache local até a API responder.', 'amber');
        }
      } finally {
        if (!cancelled) remoteHydratedRef.current = true;
      }
    }

    loadRemoteState();

    return () => {
      cancelled = true;
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  useEffect(() => localStorage.setItem(STORAGE_KEYS.caData, JSON.stringify(caData)), [caData]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.scenarioNotes, scenarioNotes), [scenarioNotes]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks)), [tasks]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.demands, JSON.stringify(demands)), [demands]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.aiBrief, aiBrief), [aiBrief]);

  useEffect(() => {
    if (!remoteHydratedRef.current) return undefined;

    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(async () => {
      try {
        await backendFetch('/api/state', {
          method: 'PUT',
          body: JSON.stringify({
            caData,
            scenarioNotes,
            tasks,
            demands,
            aiBrief,
          }),
        });
      } catch (error) {
        console.error(error);
        showToast('Não foi possível salvar no backend/db.json agora.', 'red');
      }
    }, 700);

    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [caData, scenarioNotes, tasks, demands, aiBrief]);

  const stats = useMemo(() => {
    let totalStudents = 0;
    let projectedVotes = 0;
    let emStudents = 0;
    const bySupport = Object.fromEntries(Object.keys(SUPPORT_LEVELS).map((key) => [key, 0]));

    Object.entries(caData).forEach(([id, data]) => {
      const students = clampNumber(data.students, 0);
      const adhesion = clampNumber(data.adhesion, 0, 100);
      totalStudents += students;
      projectedVotes += Math.floor(students * (adhesion / 100));
      bySupport[data.support] = (bySupport[data.support] || 0) + 1;
      if (id.startsWith('EM-')) emStudents += students;
    });

    const goal = Math.floor(totalStudents / 2) + 1;
    const officialGoal = Math.floor(TARGET_TOTAL_STUDENTS / 2) + 1;
    const remaining = Math.max(0, goal - projectedVotes);
    const progress = Math.min(100, Math.round((projectedVotes / Math.max(goal, 1)) * 100));

    return {
      totalStudents,
      projectedVotes,
      emStudents,
      goal,
      officialGoal,
      remaining,
      progress,
      bySupport,
      isTotalValid: totalStudents === TARGET_TOTAL_STUDENTS,
      isEmValid: emStudents === TARGET_EM_STUDENTS,
      totalDifference: totalStudents - TARGET_TOTAL_STUDENTS,
      emDifference: emStudents - TARGET_EM_STUDENTS,
    };
  }, [caData]);

  const courseRows = useMemo(() => courses.map((item) => {
    const data = caData[item.id];
    const students = clampNumber(data.students, 0);
    const adhesion = clampNumber(data.adhesion, 0, 100);
    const votes = Math.floor(students * (adhesion / 100));
    return { ...item, ...data, students, adhesion, votes, undecidedPotential: Math.max(0, students - votes) };
  }), [caData, courses]);

  const topPotential = useMemo(() => [...courseRows].sort((a, b) => b.undecidedPotential - a.undecidedPotential).slice(0, 8), [courseRows]);

  const scenarioRows = useMemo(() => {
    const rows = courseRows.map((row) => {
      const scenarioAdhesion = scenarioOverrides[row.id] ?? row.adhesion;
      const scenarioVotes = Math.floor(row.students * (scenarioAdhesion / 100));
      return { ...row, scenarioAdhesion, scenarioVotes, delta: scenarioVotes - row.votes };
    });
    return rows.sort((a, b) => {
      if (scenarioSort === 'students') return b.students - a.students;
      if (scenarioSort === 'currentVotes') return b.votes - a.votes;
      if (scenarioSort === 'delta') return b.delta - a.delta;
      if (scenarioSort === 'lowerAdhesion') return a.adhesion - b.adhesion;
      return b.undecidedPotential - a.undecidedPotential;
    });
  }, [courseRows, scenarioOverrides, scenarioSort]);

  const scenarioStats = useMemo(() => {
    const scenarioVotes = scenarioRows.reduce((sum, row) => sum + row.scenarioVotes, 0);
    return {
      scenarioVotes,
      delta: scenarioVotes - stats.projectedVotes,
      remaining: Math.max(0, stats.goal - scenarioVotes),
      progress: Math.min(100, Math.round((scenarioVotes / Math.max(stats.goal, 1)) * 100)),
    };
  }, [scenarioRows, stats.projectedVotes, stats.goal]);

  const filteredUnits = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return ACADEMIC_UNITS;
    return ACADEMIC_UNITS.map((unit) => ({
      ...unit,
      courses: unit.courses.filter((course) => `${unit.id} ${unit.name} ${course}`.toLowerCase().includes(search)),
    })).filter((unit) => unit.courses.length > 0);
  }, [query]);

  const filteredTasks = useMemo(() => tasks.filter((task) => {
    const areaMatch = areaFilter === 'Todas' || task.area === areaFilter;
    const statusMatch = statusFilter === 'Todos' || task.status === statusFilter;
    return areaMatch && statusMatch;
  }), [tasks, areaFilter, statusFilter]);

  const filteredDemands = useMemo(() => demands.filter((demand) => {
    const areaMatch = areaFilter === 'Todas' || demand.area === areaFilter;
    const statusMatch = statusFilter === 'Todos' || demand.status === statusFilter;
    return areaMatch && statusMatch;
  }), [demands, areaFilter, statusFilter]);

  const dashboardAlerts = useMemo(() => {
    const alerts = [];
    if (!stats.isTotalValid || !stats.isEmValid) alerts.push({ tone: 'red', title: 'Validar base de alunos', text: 'A soma atual não bate com a Bíblia de Dados. Use o alerta, revise cursos alterados ou reinicie a base oficial.' });
    if (stats.remaining > 0) alerts.push({ tone: 'amber', title: 'Aprofundar mapa de indecisos', text: `A projeção ainda está a ${stats.remaining.toLocaleString('pt-BR')} votos da meta calculada. Comece pelos cursos com maior potencial não convertido.` });
    const overdueTasks = tasks.filter((task) => isOverdue(task.deadline, task.status)).length;
    const overdueDemands = demands.filter((demand) => isOverdue(demand.dueDate, demand.status)).length;
    if (overdueTasks) alerts.push({ tone: 'red', title: 'Tarefas atrasadas', text: `${overdueTasks} tarefa(s) passaram do prazo.` });
    if (overdueDemands) alerts.push({ tone: 'red', title: 'Demandas atrasadas', text: `${overdueDemands} demanda(s) precisam de retorno.` });
    if (!alerts.length) alerts.push({ tone: 'green', title: 'Painel sem alertas críticos', text: 'A base está validada e não há atrasos registrados no momento.' });
    return alerts;
  }, [stats, tasks, demands]);

  const unitScenarioRows = useMemo(() => {
    return ACADEMIC_UNITS.map((unit) => {
      const rows = courseRows.filter((row) => row.unitId === unit.id);
      const students = rows.reduce((sum, row) => sum + row.students, 0);
      const votes = rows.reduce((sum, row) => sum + row.votes, 0);
      const undecidedPotential = rows.reduce((sum, row) => sum + row.undecidedPotential, 0);
      const noContact = rows.filter((row) => row.support === 'Sem Contato').length;
      const strong = rows.filter((row) => row.support === 'Apoio Forte').length;
      const opposition = rows.filter((row) => row.support === 'Oposição').length;
      const avgAdhesion = students > 0 ? Math.round((votes / students) * 100) : 0;
      return {
        ...unit,
        students,
        votes,
        undecidedPotential,
        noContact,
        strong,
        opposition,
        avgAdhesion,
        coursesCount: rows.length,
      };
    }).sort((a, b) => b.students - a.students);
  }, [courseRows]);

  const commandCenterStats = useMemo(() => {
    const openTasks = tasks.filter((task) => task.status !== 'Concluída');
    const openDemands = demands.filter((demand) => demand.status !== 'Concluída');
    const overdueTasks = openTasks.filter((task) => isOverdue(task.deadline, task.status));
    const overdueDemands = openDemands.filter((demand) => isOverdue(demand.dueDate, demand.status));
    const contactedCourses = courseRows.filter((row) => row.support !== 'Sem Contato').length;
    const mappedCourses = courseRows.filter((row) => row.contact || row.observations || row.lastContact || row.nextAction || row.support !== 'Sem Contato' || row.adhesion > 0).length;
    const noContactCourses = courseRows.length - contactedCourses;
    const nextActions = courseRows.filter((row) => row.nextAction && row.support !== 'Apoio Forte').length;
    const supportVotes = courseRows.filter((row) => row.support === 'Apoio Forte').reduce((sum, row) => sum + row.votes, 0);
    const undecidedVotes = courseRows.filter((row) => row.support === 'Neutro/Indeciso' || row.support === 'Sem Contato').reduce((sum, row) => sum + row.undecidedPotential, 0);
    return {
      openTasks,
      openDemands,
      overdueTasks,
      overdueDemands,
      contactedCourses,
      mappedCourses,
      noContactCourses,
      nextActions,
      supportVotes,
      undecidedVotes,
      mappedPercent: Math.round((mappedCourses / Math.max(courseRows.length, 1)) * 100),
      contactedPercent: Math.round((contactedCourses / Math.max(courseRows.length, 1)) * 100),
    };
  }, [tasks, demands, courseRows]);

  function showToast(message, tone = 'slate') {
    setToast(message);
    setToastTone(tone);
    window.setTimeout(() => setToast(null), 3500);
  }

  function updateCA(id, field, value) {
    setCaData((previous) => ({
      ...previous,
      [id]: {
        ...previous[id],
        [field]: field === 'students' ? clampNumber(value, 0) : field === 'adhesion' ? clampNumber(value, 0, 100) : value,
        updatedAt: new Date().toISOString(),
      },
    }));
  }


  async function resetDatabase() {
    const confirmReset = window.confirm(
      'Tem certeza que deseja reiniciar o db.json? Essa ação vai apagar demandas, tarefas, anotações e mapeamentos salvos.'
    );

    if (!confirmReset) return;

    try {
      const response = await backendFetch('/api/state/reset', {
        method: 'POST',
      });

      const resetState = response?.state || {};

      setCaData(normalizeCaData(resetState.caData || {}));
      setScenarioNotes(String(resetState.scenarioNotes || ''));
      setTasks(Array.isArray(resetState.tasks) ? resetState.tasks : []);
      setDemands(Array.isArray(resetState.demands) ? resetState.demands : []);
      setAiBrief(String(resetState.aiBrief || ''));
      setScenarioOverrides({});

      localStorage.removeItem(STORAGE_KEYS.caData);
      localStorage.removeItem(STORAGE_KEYS.scenarioNotes);
      localStorage.removeItem(STORAGE_KEYS.tasks);
      localStorage.removeItem(STORAGE_KEYS.demands);
      localStorage.removeItem(STORAGE_KEYS.aiBrief);

      showToast('db.json reiniciado com sucesso.', 'green');
    } catch (error) {
      console.error(error);
      showToast('Erro ao reiniciar o db.json.', 'red');
    }
  }

  function applySisuEstimatesToCurrentMap() {
    setCaData((previous) => {
      const official = buildOfficialBase();
      const next = {};
      Object.keys(official).forEach((id) => {
        next[id] = {
          ...previous[id],
          ...official[id],
          support: previous[id]?.support || official[id].support,
          adhesion: previous[id]?.adhesion ?? official[id].adhesion,
          observations: previous[id]?.observations || official[id].observations,
          contact: previous[id]?.contact || official[id].contact,
          lastContact: previous[id]?.lastContact || official[id].lastContact,
          nextAction: previous[id]?.nextAction || official[id].nextAction,
          updatedAt: new Date().toISOString(),
        };
      });
      return next;
    });
    setScenarioOverrides({});
    showToast('Estimativas SISU ajustadas reaplicadas. Contatos, adesão e observações foram preservados.', 'green');
  }

  function addTask() {
    const title = newTask.title.trim();
    if (!title) return showToast('Digite uma tarefa antes de adicionar.', 'amber');
    setTasks((previous) => [...previous, { ...newTask, title, id: makeId('task'), createdAt: new Date().toISOString() }]);
    setNewTask({ title: '', area: newTask.area, deadline: '', status: 'Pendente', priority: 'Média' });
  }

  function addTimelineToTasks() {
    const existing = new Set(tasks.map((task) => `${task.area}|${task.title}`));
    const additions = PLAN_CONTEXT.timeline
      .filter((item) => !existing.has(`${item.area}|${item.title}`))
      .map((item) => ({ id: makeId('task'), title: `[${item.month}] ${item.title}`, area: item.area, deadline: '', status: 'Pendente', priority: 'Média', createdAt: new Date().toISOString() }));
    if (!additions.length) return showToast('O cronograma já está nas tarefas.', 'amber');
    setTasks((previous) => [...previous, ...additions]);
    showToast(`${additions.length} marcos do cronograma adicionados às tarefas.`, 'green');
  }

  function removeTask(id) {
    setTasks((previous) => previous.filter((task) => task.id !== id));
  }

  function updateTask(id, field, value) {
    setTasks((previous) => previous.map((task) => task.id === id ? { ...task, [field]: value } : task));
  }

  function addDemand() {
    const title = newDemand.title.trim();
    if (!title) return showToast('Digite a demanda antes de registrar.', 'amber');
    setDemands((previous) => [...previous, { ...newDemand, title, id: makeId('demand'), createdAt: new Date().toISOString() }]);
    setNewDemand({ title: '', origin: '', area: newDemand.area, owner: '', dueDate: '', priority: 'Média', status: 'Pendente', notes: '' });
  }

  function removeDemand(id) {
    setDemands((previous) => previous.filter((demand) => demand.id !== id));
  }

  function updateDemand(id, field, value) {
    setDemands((previous) => previous.map((demand) => demand.id === id ? { ...demand, [field]: value } : demand));
  }

  function applyScenarioToMap() {
    if (!Object.keys(scenarioOverrides).length) return showToast('Nenhuma simulação foi alterada.', 'amber');
    setCaData((previous) => {
      const next = { ...previous };
      Object.entries(scenarioOverrides).forEach(([id, adhesion]) => {
        if (!next[id]) return;
        next[id] = { ...next[id], adhesion: clampNumber(adhesion, 0, 100), updatedAt: new Date().toISOString() };
      });
      return next;
    });
    setScenarioOverrides({});
    showToast('Simulação aplicada ao mapa principal.', 'green');
  }

  function aiBaseContext() {
    const selectedAxis = PLAN_CONTEXT.axes.find((axis) => axis.area === aiSelectedArea) || PLAN_CONTEXT.axes[0];
    const openDemandSummary = demands.filter((d) => d.status !== 'Concluída').slice(0, 12).map((d) => `${d.area}: ${d.title} (${d.status}, prioridade ${d.priority})`);
    const pendingTaskSummary = tasks.filter((t) => t.status !== 'Concluída').slice(0, 12).map((t) => `${t.area}: ${t.title} (${t.status}, prioridade ${t.priority})`);
    return `Você é a IA Integrar, assistente interno de organização e comunicação institucional da Chapa Integrar no DCE UFOP 26-27.

REGRAS OBRIGATÓRIAS:
${PLAN_CONTEXT.rulesForAI.map((rule) => `- ${rule}`).join('\n')}

IDENTIDADE:
- ${PLAN_CONTEXT.identity}
- Slogan: ${PLAN_CONTEXT.slogan}
- Princípios: ${PLAN_CONTEXT.principles.join(' | ')}

PLANO DE GESTÃO EMBUTIDO:
${PLAN_CONTEXT.axes.map((axis) => `## ${axis.name}
Resumo: ${axis.summary}
Propostas: ${axis.proposals.join('; ')}
Tom: ${axis.language}`).join('\n\n')}

CRONOGRAMA E RECORRÊNCIAS:
Recorrências: ${PLAN_CONTEXT.recurringActions.map((item) => `${item.area}: ${item.title}`).join(' | ')}
Marcos: ${PLAN_CONTEXT.timeline.map((item) => `${item.month} — ${item.area}: ${item.title}`).join(' | ')}

DADOS DO APP AGORA:
- Universo oficial: ${TARGET_TOTAL_STUDENTS}; total configurado: ${stats.totalStudents}; Escola de Minas configurada: ${stats.emStudents}.
- Meta calculada: ${stats.goal}; projeção atual: ${stats.projectedVotes}; faltam: ${stats.remaining}.
- Cursos com maior potencial não convertido: ${topPotential.map((c) => `${c.course}/${c.unitId}: ${c.undecidedPotential}`).join('; ')}.
- Demandas abertas: ${openDemandSummary.join(' | ') || 'nenhuma registrada'}.
- Tarefas pendentes: ${pendingTaskSummary.join(' | ') || 'nenhuma registrada'}.
- Área em foco: ${selectedAxis.name}.
- Complemento escrito pela equipe: ${aiBrief || 'nenhum complemento registrado.'}`;
  }

  async function handleAiAction(actionType) {
    if (actionType === 'whatsapp' && !aiSelectedCourse) return showToast('Selecione um curso para gerar a mensagem.', 'amber');
    setAiLoading(true);
    setAiResult('');

    const prompts = {
      relatorio: `${aiBaseContext()}

TAREFA: Gere um relatório estratégico interno, curto e prático. Estruture em: 1) leitura do cenário, 2) riscos de organização/dados, 3) ações prioritárias da semana, 4) como conectar essas ações ao Plano de Gestão. Não ataque adversários e não invente dados.`,
      whatsapp: `${aiBaseContext()}

TAREFA: Escreva uma mensagem de WhatsApp para convidar estudantes/lideranças do curso de ${aiSelectedCourse} para uma conversa aberta com a Chapa Integrar. Use tom humano, direto e institucional. Conecte ao âmbito "${aiSelectedArea}" sem inventar proposta específica do curso. Deve caber em uma tela de celular.`,
      pitch: `${aiBaseContext()}

TAREFA: Escreva um pitch público de até 2 minutos para apresentação da Chapa Integrar. Conecte os âmbitos político, cultural, educacional, social, econômico, PCD, assistência, comunicação e saúde mental. Linguagem firme, acessível e com ritmo de fala.`,
      pauta: `${aiBaseContext()}

TAREFA: Crie uma pauta objetiva para reunião com entidade de base ou roda de conversa. Inclua abertura, perguntas de escuta, pontos do plano que podem ser apresentados, encaminhamentos e registro de responsáveis.`,
      post: `${aiBaseContext()}

TAREFA: Crie um texto para post de Instagram sobre a área em foco, com título curto, legenda objetiva e chamada para participação. Não prometa o que não está no plano.`,
    };

    try {
      const data = await backendFetch('/api/ai/generate', {
        method: 'POST',
        body: JSON.stringify({
          prompt: prompts[actionType],
        }),
      });

      if (!data?.text) {
        setAiResult('A IA respondeu, mas não retornou texto.');
        return;
      }

      setAiResult(data.text);
    } catch (error) {
      console.error(error);
      setAiResult(error.message || 'Erro de conexão ao tentar consultar a IA pelo backend.');
    } finally {
      setAiLoading(false);
    }
  }

  const totalTone = stats.isTotalValid ? 'green' : 'red';
  const emTone = stats.isEmValid ? 'green' : 'red';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased">
      <Toast message={toast} tone={toastTone} />

      {(!stats.isTotalValid || !stats.isEmValid) && (
        <div className="sticky top-0 z-50 border-b border-rose-500 bg-rose-600 px-4 py-2 text-center text-sm font-black text-white shadow-lg">
          <span className="inline-flex items-center justify-center gap-2"><AlertTriangle size={18} /> ALERTA: total atual {stats.totalStudents} / oficial {TARGET_TOTAL_STUDENTS}; EM atual {stats.emStudents} / oficial {TARGET_EM_STUDENTS}.</span>
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-indigo-900/40 bg-indigo-950 text-white shadow-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="rounded-2xl bg-amber-400/15 p-2 text-amber-300 ring-1 ring-amber-300/20"><Flag size={30} /></div>
            <div>
              <h1 className="text-xl font-black uppercase tracking-wider">Mapeamento Político UFOP</h1>
              <p className="text-xs font-semibold text-indigo-200">Chapa Integrar • DCE UFOP 26-27 • diagnóstico, cenários, demandas e tarefas</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  onClick={resetDatabase}
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-700 px-3 py-2 text-[11px] font-black uppercase tracking-wide text-white transition hover:bg-rose-800"
                >
                  <RotateCcw size={14} /> Resetar Dados
                </button>
              </div>
            </div>
          </div>

          <nav className="flex flex-wrap justify-center gap-1 rounded-2xl bg-indigo-900/80 p-1 ring-1 ring-white/10">
            {[
              ['painel', Layers, 'Painel'],
              ['mapa', Map, 'Mapa'],
              ['cenarios', Target, 'Cenários'],
              ['demandas', ClipboardList, 'Demandas'],
              ['ia', Bot, 'IA'],
              ['tarefas', ListTodo, 'Tarefas'],
            ].map(([tab, Icon, label]) => (
              <button key={tab} onClick={() => setActiveTab(tab)} className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-black transition ${activeTab === tab ? 'bg-white text-indigo-950 shadow' : 'text-indigo-100 hover:bg-indigo-800 hover:text-white'}`}><Icon size={16} /> {label}</button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        <section className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-4">
          <StatCard label="Universo configurado" value={stats.totalStudents.toLocaleString('pt-BR')} detail={`Oficial: ${TARGET_TOTAL_STUDENTS.toLocaleString('pt-BR')}`} tone={totalTone} icon={Users} />
          <StatCard label="Escola de Minas" value={stats.emStudents.toLocaleString('pt-BR')} detail={`Âncora: ${TARGET_EM_STUDENTS.toLocaleString('pt-BR')}`} tone={emTone} icon={Map} />
          <StatCard label="Meta 50% + 1" value={stats.goal.toLocaleString('pt-BR')} detail={`Meta oficial: ${stats.officialGoal.toLocaleString('pt-BR')}`} tone="indigo" icon={Target} />
          <StatCard label="Projeção atual" value={stats.projectedVotes.toLocaleString('pt-BR')} detail={`Faltam ${stats.remaining.toLocaleString('pt-BR')}`} tone={stats.projectedVotes >= stats.goal ? 'green' : 'slate'} icon={TrendingUp} />
        </section>

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between gap-4"><p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">Projeção de vitória</p><p className="text-sm font-black text-indigo-900">{stats.progress}% da meta calculada</p></div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-200"><div className={`h-full rounded-full transition-all ${stats.projectedVotes >= stats.goal ? 'bg-emerald-500' : 'bg-indigo-600'}`} style={{ width: `${stats.progress}%` }} /></div>
        </section>

        {activeTab === 'painel' && (
          <section className="space-y-6">
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.15fr_0.85fr]">
              <Card className="overflow-hidden border-indigo-100 bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-950 text-white">
                <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-[240px_1fr] lg:items-center">
                  <div className="flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/5 p-6 text-center shadow-inner">
                    <div
                      className="flex h-40 w-40 items-center justify-center rounded-full shadow-2xl ring-1 ring-white/10"
                      style={{ background: `conic-gradient(#22c55e ${stats.progress * 3.6}deg, rgba(255,255,255,0.12) 0deg)` }}
                    >
                      <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-indigo-950 text-white shadow-inner">
                        <span className="text-4xl font-black leading-none">{stats.progress}%</span>
                        <span className="mt-1 text-[10px] font-black uppercase tracking-wider text-indigo-200">da meta</span>
                      </div>
                    </div>
                    <p className="mt-4 text-sm font-bold text-indigo-100">Projeção atual de vitória</p>
                  </div>

                  <div>
                    <p className="inline-flex items-center gap-2 rounded-full bg-amber-300/15 px-3 py-1 text-xs font-black uppercase tracking-wider text-amber-200 ring-1 ring-amber-200/20">
                      <Flag size={14} /> Hub central da campanha
                    </p>
                    <h2 className="mt-4 text-3xl font-black tracking-tight">Leitura rápida do cenário atual</h2>
                    <p className="mt-2 max-w-2xl text-sm font-medium leading-relaxed text-indigo-100">
                      Este painel concentra o que precisa ser visto primeiro: validação da base, distância da meta, cobertura do mapeamento, urgências operacionais e mapa por unidade acadêmica.
                    </p>

                    <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                      <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                        <p className="text-[10px] font-black uppercase tracking-wider text-indigo-200">Projetados</p>
                        <p className="mt-1 text-2xl font-black">{stats.projectedVotes.toLocaleString('pt-BR')}</p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                        <p className="text-[10px] font-black uppercase tracking-wider text-indigo-200">Faltam</p>
                        <p className="mt-1 text-2xl font-black">{stats.remaining.toLocaleString('pt-BR')}</p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                        <p className="text-[10px] font-black uppercase tracking-wider text-indigo-200">Cursos mapeados</p>
                        <p className="mt-1 text-2xl font-black">{commandCenterStats.mappedPercent}%</p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                        <p className="text-[10px] font-black uppercase tracking-wider text-indigo-200">Sem contato</p>
                        <p className="mt-1 text-2xl font-black">{commandCenterStats.noContactCourses}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Sparkles className="text-indigo-700" />
                  <h2 className="text-lg font-black text-indigo-950">Alertas executivos</h2>
                </div>
                <div className="space-y-3">
                  {dashboardAlerts.map((alert, index) => (
                    <div key={`${alert.title}-${index}`} className={`rounded-2xl border p-4 ${alert.tone === 'red' ? 'border-rose-200 bg-rose-50 text-rose-900' : alert.tone === 'amber' ? 'border-amber-200 bg-amber-50 text-amber-900' : 'border-emerald-200 bg-emerald-50 text-emerald-900'}`}>
                      <p className="font-black">{alert.title}</p>
                      <p className="mt-1 text-sm font-medium leading-relaxed opacity-80">{alert.text}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Card className="p-5">
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Base de dados</p>
                <div className="mt-4 space-y-3">
                  <div className="flex items-center justify-between gap-3"><span className="text-sm font-bold text-slate-600">UFOP</span><span className={`rounded-full px-3 py-1 text-xs font-black ${stats.isTotalValid ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>{stats.totalStudents}/{TARGET_TOTAL_STUDENTS}</span></div>
                  <div className="flex items-center justify-between gap-3"><span className="text-sm font-bold text-slate-600">Escola de Minas</span><span className={`rounded-full px-3 py-1 text-xs font-black ${stats.isEmValid ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>{stats.emStudents}/{TARGET_EM_STUDENTS}</span></div>
                </div>
              </Card>
              <Card className="p-5">
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Cobertura do mapa</p>
                <p className="mt-2 text-3xl font-black text-indigo-950">{commandCenterStats.contactedPercent}%</p>
                <p className="mt-1 text-xs font-bold text-slate-500">{commandCenterStats.contactedCourses} de {courseRows.length} cursos com status diferente de “Sem Contato”.</p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-indigo-600" style={{ width: `${commandCenterStats.contactedPercent}%` }} /></div>
              </Card>
              <Card className="p-5">
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Operação da campanha</p>
                <p className="mt-2 text-3xl font-black text-slate-950">{commandCenterStats.openTasks.length}</p>
                <p className="mt-1 text-xs font-bold text-slate-500">tarefas abertas • {commandCenterStats.overdueTasks.length} atrasadas</p>
                <p className="mt-3 rounded-xl bg-slate-50 p-2 text-xs font-bold text-slate-600">{commandCenterStats.nextActions} cursos têm próxima ação registrada.</p>
              </Card>
              <Card className="p-5">
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Potencial em disputa</p>
                <p className="mt-2 text-3xl font-black text-amber-700">{commandCenterStats.undecidedVotes.toLocaleString('pt-BR')}</p>
                <p className="mt-1 text-xs font-bold text-slate-500">potencial ainda não convertido em cursos neutros/sem contato.</p>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.25fr_0.75fr]">
              <Card className="overflow-hidden">
                <div className="flex flex-col gap-2 border-b border-slate-200 bg-slate-100 p-5 md:flex-row md:items-end md:justify-between">
                  <div>
                    <h2 className="flex items-center gap-2 text-lg font-black text-indigo-950"><Map /> Mapa do cenário por unidade</h2>
                    <p className="mt-1 text-sm font-medium text-slate-500">Visão por unidade acadêmica para identificar onde há força, lacuna de contato e potencial de crescimento.</p>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-600 shadow-sm">ordenado por tamanho da base</span>
                </div>
                <div className="grid max-h-[620px] grid-cols-1 gap-3 overflow-y-auto p-4 md:grid-cols-2 custom-scrollbar">
                  {unitScenarioRows.map((unit) => {
                    const width = Math.min(100, Math.round((unit.votes / Math.max(unit.students, 1)) * 100));
                    const contactGap = Math.round((unit.noContact / Math.max(unit.coursesCount, 1)) * 100);
                    return (
                      <div key={unit.id} className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-indigo-300 hover:shadow-sm">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-black text-slate-950">{unit.id}</p>
                            <p className="mt-1 line-clamp-2 text-[11px] font-bold uppercase tracking-wide text-slate-500">{unit.name}</p>
                          </div>
                          <span className="rounded-full bg-indigo-50 px-2 py-1 text-[11px] font-black text-indigo-700">{unit.coursesCount} cursos</span>
                        </div>
                        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                          <div className="rounded-xl bg-slate-50 p-2"><p className="text-[10px] font-black uppercase text-slate-400">Alunos</p><p className="font-black text-slate-900">{unit.students}</p></div>
                          <div className="rounded-xl bg-indigo-50 p-2"><p className="text-[10px] font-black uppercase text-indigo-400">Votos</p><p className="font-black text-indigo-900">{unit.votes}</p></div>
                          <div className="rounded-xl bg-amber-50 p-2"><p className="text-[10px] font-black uppercase text-amber-500">Potencial</p><p className="font-black text-amber-800">{unit.undecidedPotential}</p></div>
                        </div>
                        <div className="mt-4">
                          <div className="mb-1 flex justify-between text-[11px] font-black uppercase tracking-wider text-slate-500"><span>Adesão média</span><span>{unit.avgAdhesion}%</span></div>
                          <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-indigo-600" style={{ width: `${width}%` }} /></div>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-black">
                          <span className="rounded-full bg-emerald-100 px-2 py-1 text-emerald-800">{unit.strong} apoio forte</span>
                          <span className={`rounded-full px-2 py-1 ${contactGap > 50 ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'}`}>{unit.noContact} sem contato</span>
                          <span className="rounded-full bg-rose-100 px-2 py-1 text-rose-800">{unit.opposition} oposição</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>

              <div className="space-y-6">
                <Card className="p-5">
                  <div className="mb-4 flex items-center gap-2"><Users className="text-indigo-700" /><h2 className="text-lg font-black text-indigo-950">Funil de posicionamento</h2></div>
                  <div className="space-y-3">
                    {Object.entries(SUPPORT_LEVELS).map(([level, config]) => {
                      const value = stats.bySupport[level] || 0;
                      const percent = Math.round((value / Math.max(courseRows.length, 1)) * 100);
                      const Icon = config.icon;
                      return (
                        <div key={level}>
                          <div className="mb-1 flex items-center justify-between text-xs font-black text-slate-600"><span className="inline-flex items-center gap-1.5"><Icon size={14} className={config.text} /> {level}</span><span>{value} cursos</span></div>
                          <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className={`h-full rounded-full ${level === 'Apoio Forte' ? 'bg-emerald-500' : level === 'Neutro/Indeciso' ? 'bg-amber-500' : level === 'Oposição' ? 'bg-rose-500' : 'bg-slate-400'}`} style={{ width: `${percent}%` }} /></div>
                        </div>
                      );
                    })}
                  </div>
                </Card>

                <Card className="p-5">
                  <div className="mb-4 flex items-center gap-2"><Clock className="text-indigo-700" /><h2 className="text-lg font-black text-indigo-950">Próximos marcos</h2></div>
                  <div className="max-h-[330px] space-y-3 overflow-y-auto pr-2 custom-scrollbar">
                    {PLAN_CONTEXT.timeline.slice(0, 9).map((item) => (
                      <div key={`${item.month}-${item.title}`} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                        <p className="text-[11px] font-black uppercase tracking-wider text-indigo-700">{item.month} • {item.area}</p>
                        <p className="mt-1 text-sm font-bold text-slate-800">{item.title}</p>
                      </div>
                    ))}
                  </div>
                  <button onClick={addTimelineToTasks} className="mt-4 w-full rounded-xl bg-indigo-700 px-4 py-2 text-sm font-black text-white hover:bg-indigo-800">Adicionar cronograma às tarefas</button>
                </Card>
              </div>
            </div>

            <Card className="p-5">
              <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
                <div>
                  <h2 className="text-lg font-black text-indigo-950">Plano de Gestão carregado no cérebro da IA</h2>
                  <p className="text-sm font-medium text-slate-500">Resumo visual das frentes que orientam textos, pautas, tarefas e organização da campanha.</p>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-800">{PLAN_CONTEXT.axes.length} frentes integradas</span>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
                {PLAN_CONTEXT.axes.map((axis) => (
                  <div key={axis.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-[10px] font-black uppercase tracking-wider text-indigo-700">{axis.area}</p>
                    <h3 className="mt-1 font-black text-slate-900">{axis.name}</h3>
                    <p className="mt-2 line-clamp-4 text-xs font-medium leading-relaxed text-slate-600">{axis.summary}</p>
                  </div>
                ))}
              </div>
            </Card>
          </section>
        )}

        {activeTab === 'mapa' && (
          <section className="space-y-6">
            <Card className="p-4">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div><p className="text-sm font-black text-slate-900">Legenda de posicionamento</p><p className="mt-1 text-xs text-slate-500">Cada curso possui alunos, adesão, contato, próxima ação e observações salvas automaticamente.</p></div>
                <div className="flex flex-wrap gap-2">{Object.entries(SUPPORT_LEVELS).map(([level, config]) => { const Icon = config.icon; return <span key={level} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-black ${config.chip}`}><Icon size={14} /> {level}</span>; })}</div>
              </div>
              <div className="mt-4 flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2"><Search size={18} className="text-slate-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por unidade ou curso..." className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-slate-400" /></div>
            </Card>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
              {filteredUnits.map((unit) => {
                const unitStudents = unit.courses.reduce((sum, course) => sum + clampNumber(caData[`${unit.id}-${course}`]?.students, 0), 0);
                const isEmInvalid = unit.id === 'EM' && !stats.isEmValid;
                return (
                  <Card key={unit.id} className={`overflow-hidden ${isEmInvalid ? 'border-rose-400 ring-2 ring-rose-100' : ''}`}>
                    <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-slate-100 p-4"><div><h2 className="text-sm font-black uppercase tracking-wide text-slate-900">{unit.id}</h2><p className="mt-1 line-clamp-2 text-xs font-bold text-slate-500">{unit.name}</p></div><div className="text-right"><span className="rounded-full bg-white px-2 py-1 text-[11px] font-black text-slate-600 shadow-sm">{unit.courses.length} cursos</span><p className={`mt-2 text-xs font-black ${isEmInvalid ? 'text-rose-700' : 'text-slate-500'}`}>{unitStudents.toLocaleString('pt-BR')} alunos</p></div></div>
                    <div className="max-h-[650px] space-y-4 overflow-y-auto p-4 custom-scrollbar">
                      {unit.courses.map((course) => {
                        const id = `${unit.id}-${course}`;
                        const data = caData[id];
                        const config = SUPPORT_LEVELS[data.support] || SUPPORT_LEVELS['Sem Contato'];
                        const Icon = config.icon;
                        const votes = Math.floor(clampNumber(data.students, 0) * (clampNumber(data.adhesion, 0, 100) / 100));
                        return (
                          <div key={id} className={`rounded-2xl border-2 p-4 ${config.bg} ${config.border}`}>
                            <div className="mb-3 flex items-start justify-between gap-3"><div><h3 className="text-sm font-black leading-tight text-slate-950">{course}</h3><p className="mt-1 text-[11px] font-bold text-slate-500">{unit.id} • votos projetados: {votes}</p></div><Icon size={20} className={config.text} /></div>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><label><span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-500">Status</span><select value={data.support} onChange={(event) => updateCA(id, 'support', event.target.value)} className={`w-full rounded-xl border border-white bg-white px-3 py-2 text-xs font-black shadow-sm outline-none focus:ring-2 focus:ring-indigo-500 ${config.text}`}>{Object.keys(SUPPORT_LEVELS).map((level) => <option key={level} value={level}>{level}</option>)}</select></label><label><span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-500">Estimativa de alunos</span><input type="number" min="0" value={data.students} onChange={(event) => updateCA(id, 'students', event.target.value)} className="w-full rounded-xl border border-white bg-white px-3 py-2 text-xs font-black shadow-sm outline-none focus:ring-2 focus:ring-indigo-500" /><span className="mt-1 block text-[10px] font-bold text-slate-500">Base SISU ajustada: {data.officialEstimate ?? 0} • bruta: {data.rawSisuEstimate ?? 0}</span></label></div>
                            <div className="mt-3 rounded-2xl border border-white/80 bg-white/50 p-3"><div className="mb-2 flex items-center justify-between"><span className="text-[10px] font-black uppercase tracking-wider text-slate-500">Adesão / força política</span><span className="rounded-full bg-indigo-100 px-2 py-1 text-xs font-black text-indigo-800">{data.adhesion}%</span></div><input type="range" min="0" max="100" value={data.adhesion} onChange={(event) => updateCA(id, 'adhesion', event.target.value)} className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-indigo-600" /></div>
                            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2"><label><span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-500">Contato / liderança</span><input value={data.contact} onChange={(event) => updateCA(id, 'contact', event.target.value)} placeholder="Nome, CA, contato..." className="w-full rounded-xl border border-white/80 bg-white/70 px-3 py-2 text-xs font-medium outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500" /></label><label><span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-500">Último contato</span><input type="date" value={data.lastContact} onChange={(event) => updateCA(id, 'lastContact', event.target.value)} className="w-full rounded-xl border border-white/80 bg-white/70 px-3 py-2 text-xs font-medium outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500" /></label></div>
                            <label className="mt-3 block"><span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-500">Próxima ação</span><input value={data.nextAction} onChange={(event) => updateCA(id, 'nextAction', event.target.value)} placeholder="Ex.: marcar conversa, enviar pauta, confirmar reunião..." className="w-full rounded-xl border border-white/80 bg-white/70 px-3 py-2 text-xs font-medium outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500" /></label>
                            <label className="mt-3 block"><span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-500">Observações</span><textarea value={data.observations} onChange={(event) => updateCA(id, 'observations', event.target.value)} rows={3} placeholder="Demandas, histórico, pontos de atenção..." className="w-full resize-none rounded-xl border border-white/80 bg-white/70 p-3 text-xs font-medium shadow-inner outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500" /></label><details className="mt-3 rounded-xl border border-white/70 bg-white/40 p-2 text-[10px] font-bold text-slate-600"><summary className="cursor-pointer font-black text-slate-700">Base da estimativa</summary><p className="mt-1 leading-relaxed">{data.estimateSource}</p><p className="mt-1 leading-relaxed">Método: {data.estimateMethod}</p></details>
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>
        )}

        {activeTab === 'cenarios' && (
          <section className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3"><StatCard label="Projeção atual" value={stats.projectedVotes.toLocaleString('pt-BR')} detail={`${stats.progress}% da meta`} tone="slate" icon={TrendingUp} /><StatCard label="Cenário simulado" value={scenarioStats.scenarioVotes.toLocaleString('pt-BR')} detail={`Ganho: ${scenarioStats.delta >= 0 ? '+' : ''}${scenarioStats.delta}`} tone={scenarioStats.scenarioVotes >= stats.goal ? 'green' : 'indigo'} icon={Target} /><StatCard label="Faltariam no cenário" value={scenarioStats.remaining.toLocaleString('pt-BR')} detail={`${scenarioStats.progress}% da meta`} tone={scenarioStats.remaining === 0 ? 'green' : 'amber'} icon={AlertTriangle} /></div>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <Card className="p-5"><div className="mb-4 flex items-center gap-2"><Target className="text-indigo-700" /><h2 className="text-lg font-black text-indigo-950">Simulador</h2></div><p className="text-sm font-medium leading-relaxed text-slate-600">Altere a coluna “Simular %” para testar cenários. A simulação não altera o mapa até você aplicar.</p><div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${scenarioStats.progress}%` }} /></div><label className="mt-5 block"><span className="mb-1 block text-xs font-black uppercase tracking-wider text-slate-500">Ordenar por</span><select value={scenarioSort} onChange={(event) => setScenarioSort(event.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500"><option value="undecidedPotential">Maior potencial não convertido</option><option value="students">Maior número de alunos</option><option value="currentVotes">Maior projeção atual</option><option value="delta">Maior ganho simulado</option><option value="lowerAdhesion">Menor adesão atual</option></select></label><div className="mt-4 flex flex-wrap gap-2"><button onClick={() => setScenarioOverrides({})} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-black text-slate-700 hover:bg-slate-50">Zerar</button><button onClick={applyScenarioToMap} className="rounded-xl bg-indigo-700 px-3 py-2 text-xs font-black text-white hover:bg-indigo-800">Aplicar ao mapa</button></div><label className="mt-5 block"><span className="mb-1 block text-xs font-black uppercase tracking-wider text-slate-500">Notas de cenário</span><textarea value={scenarioNotes} onChange={(event) => setScenarioNotes(event.target.value)} rows={10} placeholder="Premissas, dúvidas e lógica do cenário..." className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500" /></label></Card>
              <Card className="overflow-hidden lg:col-span-2"><div className="border-b border-slate-200 bg-slate-100 p-4"><h2 className="text-lg font-black text-slate-900">Curva ABC — todos os cursos</h2><p className="mt-1 text-xs font-semibold text-slate-500">Lista completa, com rolagem interna e simulação individual.</p></div><div className="max-h-[700px] overflow-y-auto custom-scrollbar"><table className="w-full min-w-[820px] text-left text-sm"><thead className="sticky top-0 z-10 bg-slate-950 text-xs uppercase tracking-wider text-white"><tr><th className="px-4 py-3">#</th><th className="px-4 py-3">Curso</th><th className="px-4 py-3">Alunos</th><th className="px-4 py-3">Atual</th><th className="px-4 py-3">Simular %</th><th className="px-4 py-3">Votos sim.</th><th className="px-4 py-3">Ganho</th></tr></thead><tbody className="divide-y divide-slate-100">{scenarioRows.map((row, index) => <tr key={row.id} className="bg-white hover:bg-indigo-50/40"><td className="px-4 py-3 font-mono text-xs font-bold text-slate-400">#{index + 1}</td><td className="px-4 py-3"><p className="font-black text-slate-900">{row.course}</p><p className="text-[11px] font-bold text-slate-500">{row.unitId} • potencial: {row.undecidedPotential}</p></td><td className="px-4 py-3 font-black text-slate-700">{row.students}</td><td className="px-4 py-3"><p className="font-black text-slate-700">{row.adhesion}%</p><p className="text-[11px] font-bold text-slate-400">{row.votes} votos</p></td><td className="px-4 py-3"><div className="flex items-center gap-2"><input type="number" min="0" max="100" value={row.scenarioAdhesion} onChange={(event) => setScenarioOverrides((previous) => ({ ...previous, [row.id]: clampNumber(event.target.value, 0, 100) }))} className="w-20 rounded-xl border border-slate-300 px-3 py-2 text-sm font-black outline-none focus:ring-2 focus:ring-indigo-500" /><button onClick={() => setScenarioOverrides((previous) => ({ ...previous, [row.id]: 80 }))} className="rounded-lg bg-indigo-100 px-2 py-1 text-[11px] font-black text-indigo-800 hover:bg-indigo-200">80%</button><button onClick={() => setScenarioOverrides((previous) => ({ ...previous, [row.id]: row.adhesion }))} className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-black text-slate-700 hover:bg-slate-200">Atual</button></div></td><td className="px-4 py-3 font-black text-indigo-800">{row.scenarioVotes}</td><td className={`px-4 py-3 font-black ${row.delta > 0 ? 'text-emerald-700' : row.delta < 0 ? 'text-rose-700' : 'text-slate-400'}`}>{row.delta > 0 ? '+' : ''}{row.delta}</td></tr>)}</tbody></table></div></Card>
            </div>
          </section>
        )}

        {activeTab === 'demandas' && (
          <section className="space-y-6">
            <Card className="p-5"><h2 className="mb-4 flex items-center gap-2 text-xl font-black text-indigo-950"><ClipboardList /> Registrar demanda da campanha</h2><div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4"><label className="lg:col-span-2"><span className="mb-1 block text-xs font-black uppercase tracking-wider text-slate-500">Demanda</span><input value={newDemand.title} onChange={(e) => setNewDemand({ ...newDemand, title: e.target.value })} placeholder="Ex.: pedido de apoio, pauta de reunião, problema do curso..." className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500" /></label><label><span className="mb-1 block text-xs font-black uppercase tracking-wider text-slate-500">Origem</span><input value={newDemand.origin} onChange={(e) => setNewDemand({ ...newDemand, origin: e.target.value })} placeholder="CA, curso, campus..." className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500" /></label><label><span className="mb-1 block text-xs font-black uppercase tracking-wider text-slate-500">Responsável</span><input value={newDemand.owner} onChange={(e) => setNewDemand({ ...newDemand, owner: e.target.value })} placeholder="Quem acompanha?" className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500" /></label><label><span className="mb-1 block text-xs font-black uppercase tracking-wider text-slate-500">Área</span><select value={newDemand.area} onChange={(e) => setNewDemand({ ...newDemand, area: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500">{AREAS.map((area) => <option key={area} value={area}>{area}</option>)}</select></label><label><span className="mb-1 block text-xs font-black uppercase tracking-wider text-slate-500">Prazo</span><input type="date" value={newDemand.dueDate} onChange={(e) => setNewDemand({ ...newDemand, dueDate: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500" /></label><label><span className="mb-1 block text-xs font-black uppercase tracking-wider text-slate-500">Prioridade</span><select value={newDemand.priority} onChange={(e) => setNewDemand({ ...newDemand, priority: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500">{PRIORITY_OPTIONS.map((p) => <option key={p}>{p}</option>)}</select></label><label><span className="mb-1 block text-xs font-black uppercase tracking-wider text-slate-500">Status</span><select value={newDemand.status} onChange={(e) => setNewDemand({ ...newDemand, status: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500">{STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}</select></label><label className="md:col-span-2 lg:col-span-3"><span className="mb-1 block text-xs font-black uppercase tracking-wider text-slate-500">Notas</span><input value={newDemand.notes} onChange={(e) => setNewDemand({ ...newDemand, notes: e.target.value })} placeholder="Encaminhamento, retorno combinado, contexto..." className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500" /></label><button onClick={addDemand} className="rounded-xl bg-indigo-700 px-4 py-2 text-sm font-black text-white hover:bg-indigo-800 lg:self-end"><Plus className="inline" size={18} /> Registrar</button></div></Card>
            <Card className="p-4"><div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"><div className="flex items-center gap-2"><Filter size={18} className="text-indigo-700" /><p className="font-black text-slate-900">Filtros</p></div><div className="flex flex-wrap gap-2"><select value={areaFilter} onChange={(e) => setAreaFilter(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold"><option>Todas</option>{AREAS.map((a) => <option key={a}>{a}</option>)}</select><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold"><option>Todos</option>{STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}</select></div></div></Card>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">{filteredDemands.length === 0 ? <Card className="p-10 text-center text-sm font-bold text-slate-400 lg:col-span-2">Nenhuma demanda encontrada.</Card> : filteredDemands.map((d) => <Card key={d.id} className={`p-4 ${isOverdue(d.dueDate, d.status) ? 'border-rose-300 ring-2 ring-rose-100' : ''}`}><div className="flex items-start justify-between gap-3"><div><p className="text-[11px] font-black uppercase tracking-wider text-indigo-700">{d.area}</p><h3 className="mt-1 font-black text-slate-900">{d.title}</h3><p className="mt-1 text-xs font-bold text-slate-500">Origem: {d.origin || 'não informada'} • Responsável: {d.owner || 'não definido'}</p></div><button onClick={() => removeDemand(d.id)} className="rounded-xl p-2 text-slate-300 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={18} /></button></div><div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3"><select value={d.status} onChange={(e) => updateDemand(d.id, 'status', e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-black">{STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}</select><select value={d.priority} onChange={(e) => updateDemand(d.id, 'priority', e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-black">{PRIORITY_OPTIONS.map((p) => <option key={p}>{p}</option>)}</select><input type="date" value={d.dueDate} onChange={(e) => updateDemand(d.id, 'dueDate', e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-black" /></div>{d.notes && <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm font-medium text-slate-600">{d.notes}</p>}</Card>)}</div>
          </section>
        )}

        {activeTab === 'ia' && (
          <section className="space-y-6">
            <Card className="overflow-hidden"><div className="bg-gradient-to-r from-indigo-950 to-indigo-800 p-6 text-white"><h2 className="flex items-center gap-2 text-2xl font-black"><Bot /> IA Integrar</h2><p className="mt-2 max-w-3xl text-sm font-medium text-indigo-100">O Plano de Gestão já está embutido no código. Use o complemento apenas para contexto do dia, evento, curso ou demanda específica.</p></div><div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-3"><div className="space-y-4"><div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold leading-relaxed text-emerald-800">IA configurada pelo servidor. A chave fica protegida no arquivo .env do backend.</div><label><span className="mb-1 block text-xs font-black uppercase tracking-wider text-slate-500">Área em foco</span><select value={aiSelectedArea} onChange={(e) => setAiSelectedArea(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500">{AREAS.map((area) => <option key={area}>{area}</option>)}</select></label><div className="rounded-2xl border border-slate-200 bg-slate-50 p-4"><p className="font-black text-slate-900">Curso para WhatsApp</p><select value={aiSelectedCourse} onChange={(e) => setAiSelectedCourse(e.target.value)} className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500"><option value="">Selecione um curso...</option>{courses.map((c) => c.course).sort((a, b) => a.localeCompare(b, 'pt-BR')).map((course) => <option key={course}>{course}</option>)}</select></div><div className="grid grid-cols-1 gap-2"><button onClick={() => handleAiAction('relatorio')} disabled={aiLoading} className="rounded-xl bg-indigo-700 px-4 py-3 text-left text-sm font-black text-white hover:bg-indigo-800 disabled:opacity-50"><TrendingUp className="mr-2 inline" size={18} /> Relatório estratégico</button><button onClick={() => handleAiAction('whatsapp')} disabled={aiLoading || !aiSelectedCourse} className="rounded-xl bg-emerald-700 px-4 py-3 text-left text-sm font-black text-white hover:bg-emerald-800 disabled:opacity-50"><Send className="mr-2 inline" size={18} /> WhatsApp institucional</button><button onClick={() => handleAiAction('pitch')} disabled={aiLoading} className="rounded-xl bg-white px-4 py-3 text-left text-sm font-black text-indigo-900 ring-1 ring-indigo-200 hover:bg-indigo-50 disabled:opacity-50"><MessageSquare className="mr-2 inline" size={18} /> Pitch de campanha</button><button onClick={() => handleAiAction('pauta')} disabled={aiLoading} className="rounded-xl bg-white px-4 py-3 text-left text-sm font-black text-indigo-900 ring-1 ring-indigo-200 hover:bg-indigo-50 disabled:opacity-50"><ClipboardList className="mr-2 inline" size={18} /> Pauta de reunião</button><button onClick={() => handleAiAction('post')} disabled={aiLoading} className="rounded-xl bg-white px-4 py-3 text-left text-sm font-black text-indigo-900 ring-1 ring-indigo-200 hover:bg-indigo-50 disabled:opacity-50"><Megaphone className="mr-2 inline" size={18} /> Post/legenda</button></div></div><div className="space-y-4 lg:col-span-2"><label><span className="mb-1 block text-xs font-black uppercase tracking-wider text-slate-500">Complemento para a IA</span><textarea value={aiBrief} onChange={(e) => setAiBrief(e.target.value)} rows={6} placeholder="Ex.: hoje a reunião é com representantes da Escola de Minas; foco em moradia, RU e demandas acadêmicas..." className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm font-medium leading-relaxed outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500" /></label><Card className="min-h-[420px] p-5"><div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3"><h3 className="flex items-center gap-2 font-black text-slate-900"><FileText size={18} /> Resultado</h3>{aiLoading && <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-black text-indigo-700">Processando...</span>}</div><div className="min-h-[320px] rounded-2xl border border-slate-200 bg-slate-50 p-4">{aiLoading ? <div className="flex min-h-[280px] flex-col items-center justify-center text-indigo-500"><Bot size={42} className="mb-3 animate-bounce" /><p className="text-sm font-black">Consultando o plano, cenário e tarefas...</p></div> : aiResult ? <div className="whitespace-pre-wrap text-sm font-medium leading-relaxed text-slate-700">{aiResult}</div> : <div className="flex min-h-[280px] items-center justify-center px-8 text-center text-sm font-medium text-slate-400">Escolha uma ferramenta ao lado. A IA usará o Plano de Gestão embutido, dados do mapa, demandas e tarefas.</div>}</div></Card></div></div></Card>
          </section>
        )}

        {activeTab === 'tarefas' && (
          <section className="mx-auto max-w-5xl space-y-6">
            <Card className="p-6"><h2 className="flex items-center gap-2 text-xl font-black text-indigo-950"><ListTodo className="text-indigo-700" /> Nova tarefa</h2><div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5"><label className="lg:col-span-2"><span className="mb-1 block text-xs font-black uppercase tracking-wider text-slate-500">Tarefa</span><input type="text" value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} onKeyDown={(event) => event.key === 'Enter' && addTask()} placeholder="Ex.: consolidar demandas da reunião do CDEB..." className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500" /></label><label><span className="mb-1 block text-xs font-black uppercase tracking-wider text-slate-500">Área</span><select value={newTask.area} onChange={(e) => setNewTask({ ...newTask, area: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500">{AREAS.map((area) => <option key={area}>{area}</option>)}</select></label><label><span className="mb-1 block text-xs font-black uppercase tracking-wider text-slate-500">Prazo</span><input type="date" value={newTask.deadline} onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500" /></label><button onClick={addTask} className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-700 px-4 py-2 text-sm font-black text-white hover:bg-indigo-800 lg:self-end"><Plus size={18} /> Adicionar</button></div><button onClick={addTimelineToTasks} className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-black text-indigo-800 hover:bg-indigo-100">Adicionar cronograma do plano às tarefas</button></Card>
            <Card className="p-4"><div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"><div className="flex items-center gap-2"><Filter size={18} className="text-indigo-700" /><p className="font-black text-slate-900">Filtros</p></div><div className="flex flex-wrap gap-2"><select value={areaFilter} onChange={(e) => setAreaFilter(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold"><option>Todas</option>{AREAS.map((a) => <option key={a}>{a}</option>)}</select><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold"><option>Todos</option>{STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}</select></div></div></Card>
            <Card className="overflow-hidden"><div className="flex items-center justify-between border-b border-slate-200 bg-slate-100 p-4"><h3 className="font-black text-slate-900">Quadro de ações</h3><span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-black text-indigo-800">{tasks.filter((task) => task.status === 'Concluída').length} de {tasks.length} concluídas</span></div>{filteredTasks.length === 0 ? <div className="p-10 text-center text-sm font-bold text-slate-400">Nenhuma tarefa encontrada.</div> : <ul className="divide-y divide-slate-100">{filteredTasks.map((task) => { const overdue = isOverdue(task.deadline, task.status); return <li key={task.id} className={`grid grid-cols-1 gap-3 p-4 transition hover:bg-slate-50 lg:grid-cols-[1fr_190px_160px_120px_auto] lg:items-center ${overdue ? 'bg-rose-50/70' : 'bg-white'}`}><div><p className="font-black text-slate-900">{task.title}</p><p className="mt-1 text-xs font-bold text-slate-500">{task.area} • prioridade {task.priority}</p></div><select value={task.status} onChange={(e) => updateTask(task.id, 'status', e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-black">{STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}</select><input type="date" value={task.deadline} onChange={(e) => updateTask(task.id, 'deadline', e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-black" /><select value={task.priority} onChange={(e) => updateTask(task.id, 'priority', e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-black">{PRIORITY_OPTIONS.map((p) => <option key={p}>{p}</option>)}</select><button onClick={() => removeTask(task.id)} className="rounded-xl p-2 text-slate-300 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={18} /></button></li>; })}</ul>}</Card>
          </section>
        )}
      </main>

      <style dangerouslySetInnerHTML={{
        __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 8px; height: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #94a3b8; border-radius: 999px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #64748b; }
        .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .line-clamp-4 { display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
      ` }} />
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);