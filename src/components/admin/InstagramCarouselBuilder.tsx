import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Layers,
  Plus,
  Copy,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Download,
  Check,
  Sparkles,
  Lightbulb,
  Palette,
  Image as ImageIcon,
  Upload,
  FileText,
  BarChart3,
  ArrowUpRight,
  Package,
  Square,
  RectangleVertical,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { useDirectory } from '../../context/DirectoryContext';
import { formatBRL } from '../../utils/planPricing';

import residentsShoppingImg from '../../assets/images/creative_residents_shopping_1794870463267.jpg';
import storeOwnerImg from '../../assets/images/creative_store_owner_1794870463106.jpg';
import mobileWhatsappImg from '../../assets/images/creative_mobile_whatsapp_1794870463342.jpg';

export type CarouselFormat = 'portrait' | 'square';
export type CarouselTheme = 'cobalt-orange' | 'clean-editorial' | 'slate-gold' | 'orange-energy';
export type CarouselSlideType = 'cover' | 'fact' | 'content' | 'cta';
export type CarouselFocus = 'vantagens' | 'alagoinhas';
export type ScrimLevel = 'light' | 'medium' | 'strong';

export interface CarouselSlide {
  id: string;
  slideType: CarouselSlideType;
  kicker: string;
  statHighlight?: string;
  title: string;
  body: string;
  bullets: string[];
  sourceNote: string;
  ctaLabel?: string;
  bgMode: 'solid' | 'image';
  bgImage?: string;
  scrim: ScrimLevel;
}

interface CarouselTemplate {
  id: string;
  focus: CarouselFocus;
  label: string;
  angle: string;
  description: string;
  theme: CarouselTheme;
  defaultFormat: CarouselFormat;
  slides: CarouselSlide[];
  caption: string;
}

interface QuickIdeaPrompt {
  id: string;
  focus: CarouselFocus;
  title: string;
  hook: string;
  researchTip?: string;
  suggestedSlides: string[];
  theme: CarouselTheme;
}

const CAROUSEL_BACKGROUNDS = [
  { id: 'residents', label: 'Compras na Cidade', url: residentsShoppingImg },
  { id: 'store', label: 'Lojista Conectado', url: storeOwnerImg },
  { id: 'mobile', label: 'App no Celular', url: mobileWhatsappImg },
];

const SLIDE_TYPE_LABELS: Record<CarouselSlideType, string> = {
  cover: 'Capa (Gancho)',
  fact: 'Fato / Dado Local',
  content: 'Vantagem / Conteúdo',
  cta: 'Chamada Final (CTA)',
};

function makeSlideId(prefix: string, idx: number): string {
  return `${prefix}-${idx}-${Math.random().toString(36).slice(2, 6)}`;
}

function buildCarouselTemplates(params: {
  cityFullName: string;
  cityShortName: string;
  founderPriceLabel: string;
  founderLimit: number;
  freeLimit: number;
  siteHost: string;
}): CarouselTemplate[] {
  const { cityFullName, cityShortName, founderPriceLabel, founderLimit, freeLimit, siteHost } = params;

  return [
    // =========================================================================
    // VANTAGENS DO APP
    // =========================================================================
    {
      id: 'vantagens-lojistas-visibilidade',
      focus: 'vantagens',
      label: 'Por que sua loja precisa estar no achenacidade?',
      angle: 'Para Lojistas · Visibilidade 24h & Zero Comissão',
      description: 'Carrossel de 5 slides mostrando como sair da dependência do algoritmo e receber clientes direto no WhatsApp.',
      theme: 'cobalt-orange',
      defaultFormat: 'portrait',
      slides: [
        {
          id: 'vl-1',
          slideType: 'cover',
          kicker: `PARA LOJISTAS DE ${cityShortName.toUpperCase()}`,
          title: `Por que sua loja em ${cityShortName} precisa estar no achenacidade?`,
          body: 'Postar todo dia nas redes ajuda, mas quem quer comprar AGORA pesquisa onde encontra rápido.',
          bullets: [],
          sourceNote: `@achenacidade · Guia Comercial de ${cityFullName}`,
          ctaLabel: 'Arraste para ver os 4 motivos',
          bgMode: 'image',
          bgImage: storeOwnerImg,
          scrim: 'medium',
        },
        {
          id: 'vl-2',
          slideType: 'content',
          kicker: '01 · O PROBLEMA DO ALGORITMO',
          title: 'No feed, seu post some em poucas horas',
          body: 'Mesmo quem já segue sua loja nem sempre vê suas ofertas. Quando o morador precisa do seu produto na terça-feira à tarde, ele não vai rolar o feed até achar um post antigo.',
          bullets: [
            'Alcance orgânico oscila toda semana',
            'Story expira em 24 horas',
            'Cliente novo não sabe seu bairro nem horário',
          ],
          sourceNote: 'Presença pesquisável muda o jogo',
          bgMode: 'solid',
          scrim: 'medium',
        },
        {
          id: 'vl-3',
          slideType: 'content',
          kicker: '02 · VITRINE ORGANIZADA 24H',
          title: 'Encontrado por bairro, categoria e produto',
          body: `No achenacidade, sua empresa aparece exatamente para quem está buscando em ${cityShortName}, com catálogo de produtos, endereço e link próprio da loja.`,
          bullets: [
            'Link exclusivo com cidade + nome da empresa',
            'Horário de funcionamento e localização claros',
            'Catálogo de produtos e serviços sempre acessível',
          ],
          sourceNote: `${siteHost}`,
          bgMode: 'solid',
          scrim: 'medium',
        },
        {
          id: 'vl-4',
          slideType: 'fact',
          kicker: '03 · ZERO INTERMEDIÁRIOS',
          statHighlight: '0% de comissão',
          title: 'O cliente clica e chama direto no seu WhatsApp',
          body: 'Sem taxas por pedido, sem reter seu pagamento e sem esconder o telefone da sua loja. O relacionamento e o lucro ficam 100% com você.',
          bullets: [
            'Botão direto para WhatsApp e Instagram',
            `Plano Gratuito com até ${freeLimit} produtos/serviços`,
            'Opção Sócio Fundador Vitalício sem mensalidade',
          ],
          sourceNote: 'Benefício real para comércio local',
          bgMode: 'image',
          bgImage: mobileWhatsappImg,
          scrim: 'strong',
        },
        {
          id: 'vl-5',
          slideType: 'cta',
          kicker: 'CADASTRE OU REIVINDIQUE SUA EMPRESA',
          title: `Coloque sua empresa na vitrine oficial de ${cityShortName}`,
          body: 'Comece no Plano Gratuito sem cartão ou garanta sua vaga como Sócio Fundador Vitalício.',
          bullets: [
            'Cadastro em menos de 2 minutos',
            'Se sua loja já estiver listada, reivindique o perfil',
          ],
          sourceNote: `@achenacidade · ${siteHost}`,
          ctaLabel: 'Acesse o link na bio agora',
          bgMode: 'image',
          bgImage: residentsShoppingImg,
          scrim: 'medium',
        },
      ],
      caption: `📲 Lojista e prestador de serviço de ${cityFullName}: você ainda depende só do algoritmo para vender na cidade?\n\nArraste o carrossel e veja por que estar no achenacidade coloca sua marca na frente de quem já está procurando para comprar hoje:\n\n1️⃣ Sua loja encontrada por nome, produto, categoria ou bairro\n2️⃣ Link direto com a cidade e o nome da sua empresa para divulgar no WhatsApp\n3️⃣ 0% de comissão — o cliente fala direto no seu WhatsApp\n4️⃣ Comece no Plano Gratuito (até ${freeLimit} itens) ou seja Sócio Fundador Vitalício\n\n👉 Clique no link da bio para cadastrar ou reivindicar sua empresa!\n\n#${cityShortName.replace(/\s+/g, '')} #ComercioLocal #Achenacidade #Empreendedores #MarketingLocal`,
    },
    {
      id: 'vantagens-moradores-guia',
      focus: 'vantagens',
      label: `3 Formas de Comprar Mais Rápido em ${cityShortName}`,
      angle: 'Para Moradores · Praticidade, Bairros & Contato Direto',
      description: 'Carrossel educativo mostrando ao consumidor como encontrar lojas abertas, produtos e serviços locais em segundos.',
      theme: 'clean-editorial',
      defaultFormat: 'portrait',
      slides: [
        {
          id: 'vm-1',
          slideType: 'cover',
          kicker: `GUIA INTELIGENTE · ${cityShortName.toUpperCase()}`,
          title: `3 formas de achar tudo mais rápido em ${cityShortName}`,
          body: 'Pare de perder tempo perguntando em vários grupos quem entrega ou onde tem aberto agora.',
          bullets: [],
          sourceNote: `@achenacidade · ${cityFullName}`,
          ctaLabel: 'Deslize e salve este guia',
          bgMode: 'image',
          bgImage: residentsShoppingImg,
          scrim: 'medium',
        },
        {
          id: 'vm-2',
          slideType: 'content',
          kicker: 'JEITO 1 · BUSCA POR PRODUTO OU BAIRRO',
          title: 'Filtre pelo que você precisa perto de você',
          body: 'Digite o produto, serviço ou selecione seu bairro para descobrir lojas que atendem na sua região sem atravessar a cidade sem necessidade.',
          bullets: [
            'Mercados, farmácias, oficinas e serviços',
            'Filtro rápido por categoria e bairro',
          ],
          sourceNote: 'Busca local organizada',
          bgMode: 'solid',
          scrim: 'light',
        },
        {
          id: 'vm-3',
          slideType: 'content',
          kicker: 'JEITO 2 · WHATSAPP E HORÁRIO EM 1 TOQUE',
          title: 'Confira se está aberto e chame direto no WhatsApp',
          body: 'Veja o endereço, rotas no mapa, fotos e mande mensagem direto para o balcão da loja em um único clique.',
          bullets: [
            'Sem cadastro obrigatório para pesquisar',
            'Atendimento humano direto com o lojista',
          ],
          sourceNote: 'Mais agilidade no dia a dia',
          bgMode: 'solid',
          scrim: 'light',
        },
        {
          id: 'vm-4',
          slideType: 'content',
          kicker: 'JEITO 3 · COMPARTILHE O LINK DA LOJA',
          title: 'Recomendou uma loja para um amigo? Mande o link pronto',
          body: `Cada empresa tem um link próprio com ${cityShortName} e o nome do negócio. Fácil de abrir e compartilhar no WhatsApp da família.`,
          bullets: [
            'Links limpos por cidade e empresa',
            'Vitrine atualizada direto pelos donos',
          ],
          sourceNote: 'Fortaleça o comércio do seu bairro',
          bgMode: 'image',
          bgImage: mobileWhatsappImg,
          scrim: 'medium',
        },
        {
          id: 'vm-5',
          slideType: 'cta',
          kicker: 'SALVE NOS FAVORITOS DO CELULAR',
          title: `Tudo o que ${cityShortName} oferece na palma da sua mão`,
          body: `Acesse ${siteHost} e descubra comércios, profissionais autônomos e novidades perto de você.`,
          bullets: [
            '100% gratuito para moradores pesquisarem',
            'Compartilhe este post com alguém da cidade',
          ],
          sourceNote: `@achenacidade · ${cityFullName}`,
          ctaLabel: 'Acessar o Guia Agora',
          bgMode: 'image',
          bgImage: residentsShoppingImg,
          scrim: 'strong',
        },
      ],
      caption: `🛍️ Precisando de um serviço, loja aberta ou produto específico em ${cityFullName}?\n\nSalve esse carrossel para nunca mais perder tempo procurando em dezenas de perfis!\n\n✅ Pesquise por categoria, produto ou bairro\n✅ Fale direto no WhatsApp da loja sem taxas\n✅ Compartilhe links oficiais das empresas da cidade com amigos\n\n👉 Acesse agora pelo link da bio: ${siteHost}\n\n#Alagoinhas #Achenacidade #ComprasLocais #GuiaDaCidade`,
    },
    {
      id: 'vantagens-gratis-vs-fundador',
      focus: 'vantagens',
      label: 'Plano Grátis vs. Sócio Fundador Vitalício',
      angle: 'Conversão de Lojistas · Comparativo Direto',
      description: 'Carrossel estratégico quebrando objeções entre entrar no Plano Gratuito ou garantir o acesso Vitalício.',
      theme: 'slate-gold',
      defaultFormat: 'portrait',
      slides: [
        {
          id: 'vg-1',
          slideType: 'cover',
          kicker: 'PARA EMPREENDEDORES LOCAIS',
          title: 'Plano Grátis ou Sócio Fundador Vitalício: qual escolher?',
          body: 'Entenda em 4 slides a diferença entre começar sem custo ou travar benefícios VIP para sempre.',
          bullets: [],
          sourceNote: `@achenacidade · ${cityFullName}`,
          ctaLabel: 'Compare os dois modelos',
          bgMode: 'image',
          bgImage: storeOwnerImg,
          scrim: 'strong',
        },
        {
          id: 'vg-2',
          slideType: 'content',
          kicker: 'OPÇÃO 1 · PLANO GRATUITO (R$ 0/MÊS)',
          title: 'Ideal para colocar sua empresa no mapa hoje',
          body: 'Sem mensalidade, sem cartão de crédito e sem burocracia. Você cria sua página oficial e já recebe contatos no WhatsApp.',
          bullets: [
            `Até ${freeLimit} produtos ou serviços na vitrine`,
            'Link próprio da loja + botão WhatsApp',
            'Ideal para testar e validar presença local',
          ],
          sourceNote: 'R$ 0,00 para sempre no plano base',
          bgMode: 'solid',
          scrim: 'strong',
        },
        {
          id: 'vg-3',
          slideType: 'fact',
          kicker: 'OPÇÃO 2 · SÓCIO FUNDADOR VITALÍCIO',
          statHighlight: `${founderPriceLabel} único`,
          title: 'Pague 1 única vez e nunca mais pague mensalidade',
          body: 'Projetado para empresas que querem catálogo amplo, destaque máximo nas buscas e selo permanente de autoridade na cidade.',
          bullets: [
            `Até ${founderLimit} produtos ou serviços cadastrados`,
            'Selo exclusivo Sócio Fundador + Topo das Buscas',
            'Banners rotativos sem cobrança recorrente',
          ],
          sourceNote: 'Vagas limitadas por lote na cidade',
          bgMode: 'solid',
          scrim: 'strong',
        },
        {
          id: 'vg-4',
          slideType: 'content',
          kicker: 'FAÇA AS CONTAS DO SEU NEGÓCIO',
          title: 'Quanto custa perder 1 cliente por semana por não ser achado?',
          body: 'Muitas vezes uma única venda já paga o investimento vitalício. E enquanto mensalidades pesam todo ano, o plano Sócio Fundador fica quitado de uma vez.',
          bullets: [
            'Presença contínua o ano inteiro',
            'Link fácil para compartilhar nas redes sociais',
          ],
          sourceNote: 'Estratégia inteligente para comércio local',
          bgMode: 'solid',
          scrim: 'strong',
        },
        {
          id: 'vg-5',
          slideType: 'cta',
          kicker: 'COMECE DO SEU JEITO',
          title: 'Ative seu cadastro gratuito ou garanta sua vaga vitalícia',
          body: `Acesse ${siteHost}/socio-fundador ou entre pelo link da bio para escolher o plano ideal para sua empresa.`,
          bullets: [
            'Suporte humanizado direto no WhatsApp',
            'Acesso ao painel para editar a qualquer hora',
          ],
          sourceNote: `@achenacidade · ${siteHost}/socio-fundador`,
          ctaLabel: 'Ver Vagas de Sócio Fundador',
          bgMode: 'image',
          bgImage: mobileWhatsappImg,
          scrim: 'strong',
        },
      ],
      caption: `👑 Empreendedor de ${cityFullName}: você prefere começar no Plano Gratuito ou garantir o acesso Vitalício pagando uma única vez?\n\nArraste para comparar:\n\n🟢 PLANO GRATUITO: R$ 0/mês, até ${freeLimit} produtos/serviços e link direto para seu WhatsApp.\n👑 SÓCIO FUNDADOR VITALÍCIO: Pagamento único de ${founderPriceLabel}, até ${founderLimit} itens, destaque VIP nas buscas e zero mensalidade para sempre!\n\n👉 Confira os detalhes no link da bio ou acesse: ${siteHost}/socio-fundador\n\n#SocioFundador #PlanoVitalicio #Empreendedorismo #Achenacidade`,
    },

    // =========================================================================
    // FATOS & NEGÓCIOS DE ALAGOINHAS - BA (COM CAMPOS EDITÁVEIS PARA PESQUISA)
    // =========================================================================
    {
      id: 'alagoinhas-forca-comercio',
      focus: 'alagoinhas',
      label: 'Alagoinhas em Foco: A Força do Comércio Local',
      angle: 'Fatos de Alagoinhas · Dados Editáveis (IBGE / Sebrae / CDL)',
      description: 'Roteiro pronto sobre a importância econômica de Alagoinhas com espaços destacados para você inserir os números após pesquisar.',
      theme: 'cobalt-orange',
      defaultFormat: 'portrait',
      slides: [
        {
          id: 'af-1',
          slideType: 'cover',
          kicker: 'ALAGOINHAS - BA EM NÚMEROS & FATOS',
          title: 'Por que Alagoinhas é um dos polos comerciais mais fortes da Bahia?',
          body: 'Fatos e oportunidades para quem empreende e consome na Capital da Água.',
          bullets: [],
          sourceNote: '@achenacidade · Edite os dados após sua pesquisa',
          ctaLabel: 'Arraste para conferir os fatos',
          bgMode: 'image',
          bgImage: residentsShoppingImg,
          scrim: 'medium',
        },
        {
          id: 'af-2',
          slideType: 'fact',
          kicker: 'FATO 01 · POLO REGIONAL DE COMPRAS',
          statHighlight: '[Inserir nº de cidades atendidas / população]',
          title: 'Cidade-polo que atrai consumidores de toda a região',
          body: 'Alagoinhas concentra comércio, serviços médicos, educação e atacado para municípios vizinhos do Litoral Norte e Agreste Baiano.',
          bullets: [
            'Fluxo diário de compradores da microrregião',
            'Forte presença no eixo da BR-101 e Centro',
            'Pesquise: população estimada IBGE + região de influência',
          ],
          sourceNote: 'Fonte sugerida: IBGE Cidades (preencher dado exato)',
          bgMode: 'solid',
          scrim: 'medium',
        },
        {
          id: 'af-3',
          slideType: 'fact',
          kicker: 'FATO 02 · EMPREENDEDORISMO LOCAL',
          statHighlight: '[Inserir nº de CNPJs / MEIs ativos]',
          title: 'Milhares de negócios movimentam a economia da cidade',
          body: 'De lojas tradicionais no Centro a prestadores de serviço e MEIs nos bairros, o varejo e os serviços sustentam grande parte da renda local.',
          bullets: [
            'Pesquise: total de empresas ativas e novos MEIs/ano',
            'Setores de destaque: comércio, alimentação, saúde e serviços',
          ],
          sourceNote: 'Fonte sugerida: Sebrae / Mapa de Empresas (preencher)',
          bgMode: 'solid',
          scrim: 'medium',
        },
        {
          id: 'af-4',
          slideType: 'fact',
          kicker: 'FATO 03 · O DESAFIO DA VISIBILIDADE DIGITAL',
          statHighlight: '[Inserir % ou fato local pesquisado]',
          title: 'Quem não aparece na busca do celular perde vendas locais',
          body: 'Grande parte dos clientes já pesquisa preço, horário e WhatsApp antes de sair de casa. Ter apenas endereço físico ou rede social desatualizada reduz as chances de contato.',
          bullets: [
            'Cliente decide rápido pelo celular',
            'Informação errada ou sem telefone afasta compras',
          ],
          sourceNote: 'Conectando o comércio físico de Alagoinhas ao digital',
          bgMode: 'image',
          bgImage: storeOwnerImg,
          scrim: 'strong',
        },
        {
          id: 'af-5',
          slideType: 'cta',
          kicker: 'VALORIZE O COMÉRCIO DE ALAGOINHAS',
          title: 'Faça seu negócio ser encontrado por quem compra na cidade',
          body: 'Cadastre sua loja grátis ou reivindique seu perfil no achenacidade e fortaleça a economia local.',
          bullets: [
            'Link exclusivo /alagoinhas-ba/sua-empresa',
            'Feito para conectar moradores e lojistas reais',
          ],
          sourceNote: `@achenacidade · ${siteHost}`,
          ctaLabel: 'Coloque sua loja no guia',
          bgMode: 'image',
          bgImage: mobileWhatsappImg,
          scrim: 'medium',
        },
      ],
      caption: `📍 Alagoinhas - BA é muito mais do que ponto de passagem: é um polo vibrante de comércio, serviços e empreendedorismo no Litoral Norte e Agreste Baiano!\n\nArraste o carrossel para conferir fatos sobre a força dos negócios locais e como a visibilidade digital ajuda lojistas e moradores a se conectarem mais rápido.\n\n💡 Dica para quem empreende na cidade: garanta que seu horário, endereço e WhatsApp sejam fáceis de achar por quem já está pronto para comprar.\n\n👉 Cadastre ou reivindique sua empresa gratuitamente no link da bio!\n\n#AlagoinhasBA #ComercioDeAlagoinhas #NegociosLocais #EmpreenderNaBahia #Achenacidade`,
    },
    {
      id: 'alagoinhas-bairros-centro',
      focus: 'alagoinhas',
      label: 'Dos Bairros ao Centro: Onde o Cliente Procura Você',
      angle: 'Fatos de Alagoinhas · Bairros Estratégicos & Busca Local',
      description: 'Destaca a geografia comercial real de Alagoinhas (Centro, Alagoinhas Velha, Jardim Petrolar, Kennedy, Santa Terezinha) e o valor da busca por bairro.',
      theme: 'orange-energy',
      defaultFormat: 'portrait',
      slides: [
        {
          id: 'ab-1',
          slideType: 'cover',
          kicker: 'MAPA DO COMÉRCIO · ALAGOINHAS - BA',
          title: 'Do Centro aos bairros: onde o cliente de Alagoinhas procura sua loja?',
          body: 'O comércio da cidade cresceu muito além das ruas centrais — e seu cliente busca praticidade perto de casa.',
          bullets: [],
          sourceNote: '@achenacidade · Alagoinhas - BA',
          ctaLabel: 'Deslize para ver o mapa comercial',
          bgMode: 'image',
          bgImage: residentsShoppingImg,
          scrim: 'strong',
        },
        {
          id: 'ab-2',
          slideType: 'fact',
          kicker: 'CORAÇÃO COMERCIAL · CENTRO & DANTAS BIÃO',
          statHighlight: 'Alto fluxo diário',
          title: 'Centro tradicional concentra compras, serviços e circulação',
          body: 'Ruas comerciais como a Dantas Bião e o entorno do Centro reúnem varejo variado, bancos, clínicas e consumidores vindos inclusive de cidades vizinhas.',
          bullets: [
            'Pesquise: nº aproximado de lojas ou fluxo no Centro (CDL)',
            'Quem vem de fora pesquisa endereço e estacionamento antes',
          ],
          sourceNote: 'Referência local: Centro / Rua Dantas Bião (editar se desejar)',
          bgMode: 'solid',
          scrim: 'medium',
        },
        {
          id: 'ab-3',
          slideType: 'fact',
          kicker: 'EXPANSÃO NOS BAIRROS',
          statHighlight: 'Consumo de vizinhança',
          title: 'Alagoinhas Velha, Jardim Petrolar, Kennedy e Santa Terezinha',
          body: 'Cada bairro tem sua própria força comercial: mercados, farmácias, salões, pet shops, oficinas e alimentação que atendem o morador a poucos minutos de casa.',
          bullets: [
            'Moradores preferem resolver perto de casa quando encontram',
            'Muitas lojas de bairro são invisíveis nas buscas gerais',
          ],
          sourceNote: 'Bairros fortes geram vendas recorrentes',
          bgMode: 'solid',
          scrim: 'medium',
        },
        {
          id: 'ab-4',
          slideType: 'content',
          kicker: 'COMO O ACHENACIDADE RESOLVE ISSO',
          title: 'Busca direta por bairro, categoria e produto',
          body: 'No achenacidade, uma loja de bairro compete em pé de igualdade com grandes lojas do centro quando o cliente filtra pela sua região.',
          bullets: [
            'Perfil com bairro, mapa e horário visíveis',
            'Link compartilhável direto nos grupos do bairro',
          ],
          sourceNote: 'Visibilidade justa para toda Alagoinhas',
          bgMode: 'image',
          bgImage: mobileWhatsappImg,
          scrim: 'strong',
        },
        {
          id: 'ab-5',
          slideType: 'cta',
          kicker: 'QUAL É O SEU BAIRRO EM ALAGOINHAS?',
          title: 'Comente seu bairro e coloque sua empresa no guia da cidade',
          body: 'Ajude mais moradores da sua região a descobrirem o seu negócio sem depender de panfleto.',
          bullets: [
            'Cadastro gratuito disponível agora',
            'Compartilhe nos grupos de moradores',
          ],
          sourceNote: `@achenacidade · ${siteHost}`,
          ctaLabel: 'Cadastrar Minha Loja Agora',
          bgMode: 'image',
          bgImage: storeOwnerImg,
          scrim: 'strong',
        },
      ],
      caption: `🗺️ Você já reparou como o comércio de Alagoinhas se espalhou com força pelos bairros?\n\nDo movimento intenso do Centro e da Rua Dantas Bião até comércios essenciais em Alagoinhas Velha, Jardim Petrolar, Kennedy, Santa Terezinha e tantos outros bairros — o cliente hoje quer achar o que precisa perto de casa ou saber exatamente onde ir!\n\n💬 Comenta aqui embaixo: de qual bairro de Alagoinhas você é e qual loja da sua rua todo mundo deveria conhecer?\n\n👉 Dono de negócio: cadastre sua empresa grátis pelo link da bio!\n\n#Alagoinhas #AlagoinhasVelha #JardimPetrolar #ComercioDeBairro #Achenacidade`,
    },
    {
      id: 'alagoinhas-curiosidades-oportunidades',
      focus: 'alagoinhas',
      label: 'Curiosidades & Oportunidades no Comércio de Alagoinhas',
      angle: 'Fatos de Alagoinhas · Identidade Local & Espaço p/ Dados',
      description: 'Carrossel de curiosidades econômicas sobre a "Capital da Água" e tendências de consumo com slots editáveis para seus dados.',
      theme: 'clean-editorial',
      defaultFormat: 'portrait',
      slides: [
        {
          id: 'ac-1',
          slideType: 'cover',
          kicker: 'CURIOSIDADES DE NEGÓCIOS · ALAGOINHAS',
          title: '4 fatos sobre empreender e vender em Alagoinhas - BA',
          body: 'O que torna o mercado da Capital da Água estratégico — e onde estão as maiores oportunidades hoje.',
          bullets: [],
          sourceNote: '@achenacidade · Alagoinhas - BA',
          ctaLabel: 'Arraste para descobrir',
          bgMode: 'image',
          bgImage: storeOwnerImg,
          scrim: 'medium',
        },
        {
          id: 'ac-2',
          slideType: 'fact',
          kicker: 'FATO 01 · CAPITAL DA ÁGUA & INDÚSTRIA',
          statHighlight: 'Água mineral & logística',
          title: 'Referência hídrica e logística atrai investimentos e serviços',
          body: 'Conhecida pela qualidade de suas águas subterrâneas e localização entroncada, Alagoinhas impulsiona cadeias de bebidas, transporte, manutenção e fornecedores locais.',
          bullets: [
            'Pesquise: dados do PIB municipal / participação de serviços e indústria',
            'Gera demanda constante por serviços B2B e comércio',
          ],
          sourceNote: 'Fonte sugerida: IBGE / SEI-BA (inserir dado pesquisado)',
          bgMode: 'solid',
          scrim: 'light',
        },
        {
          id: 'ac-3',
          slideType: 'fact',
          kicker: 'FATO 02 · POLO UNIVERSITÁRIO E DE SAÚDE',
          statHighlight: '[Inserir nº de estudantes / clínicas]',
          title: 'Estudantes e visitantes renovam o consumo o ano todo',
          body: 'Faculdades, escolas técnicas e clínicas trazem público jovem e famílias de toda a região, aumentando a procura por alimentação, moradia, papelaria e serviços.',
          bullets: [
            'Público novo que pesquisa tudo pelo Google e guias locais',
            'Alta demanda por delivery, saúde e conveniência',
          ],
          sourceNote: 'Público novo precisa descobrir sua loja rápido',
          bgMode: 'solid',
          scrim: 'light',
        },
        {
          id: 'ac-4',
          slideType: 'fact',
          kicker: 'FATO 03 · COMÉRCIO TRADICIONAL + WHATSAPP',
          statHighlight: 'Atendimento rápido vende mais',
          title: 'Em Alagoinhas, confiança e agilidade fecham negócios',
          body: 'O consumidor local valoriza conversar com quem resolve rápido no WhatsApp, confirmar disponibilidade na hora e retirar ou receber no mesmo dia.',
          bullets: [
            'Horário atualizado evita viagem perdida',
            'Fotos reais geram confiança imediata',
          ],
          sourceNote: 'Comércio próximo + praticidade digital',
          bgMode: 'solid',
          scrim: 'light',
        },
        {
          id: 'ac-5',
          slideType: 'cta',
          kicker: 'FATO 04 · SUA VITRINE NO ACHENACIDADE',
          title: 'Transforme a força da nossa cidade em clientes reais para você',
          body: `Cadastre sua empresa no achenacidade e compartilhe o link oficial da sua loja em Alagoinhas nas suas redes.`,
          bullets: [
            'Cadastro gratuito + opção Sócio Fundador Vitalício',
            'Feito especialmente para negócios da nossa cidade',
          ],
          sourceNote: `@achenacidade · ${siteHost}`,
          ctaLabel: 'Acessar Link na Bio',
          bgMode: 'image',
          bgImage: residentsShoppingImg,
          scrim: 'medium',
        },
      ],
      caption: `💧 Alagoinhas vai muito além da fama de "Capital da Água": nossa cidade é um verdadeiro motor de comércio, logística, educação e serviços!\n\nArraste o carrossel e veja 4 fatos que explicam por que os negócios locais têm tanto potencial — especialmente quando são fáceis de encontrar no celular.\n\n📌 Salve este post e marque um empreendedor de Alagoinhas que precisa ver isso!\n\n👉 Quer colocar sua empresa no guia oficial da cidade? Clique no link da bio!\n\n#AlagoinhasBA #CapitalDaAgua #EmpreendedorismoBaiano #ComercioLocal #Achenacidade`,
    },
  ];
}

function buildQuickIdeas(cityShortName: string): QuickIdeaPrompt[] {
  return [
    {
      id: 'idea-algoritmo-vs-guia',
      focus: 'vantagens',
      title: 'Instagram vs. Guia Local: por que um completa o outro',
      hook: 'No Instagram você gera desejo; no achenacidade o cliente te acha quando já quer comprar.',
      suggestedSlides: [
        'Capa: "Instagram bom não basta se o cliente não acha seu WhatsApp"',
        'Slide 2: O papel da rede social (inspirar e engajar no dia a dia)',
        'Slide 3: O papel do achenacidade (ser encontrado na hora da necessidade)',
        'Slide 4: Link único da loja + catálogo + horário + mapa',
        'Slide 5: CTA para colocar o link na bio e cadastrar grátis',
      ],
      theme: 'cobalt-orange',
    },
    {
      id: 'idea-reivindicar-perfil',
      focus: 'vantagens',
      title: 'Campanha "Essa Empresa é Sua? Assuma o Controle"',
      hook: 'Mostre aos lojistas que já aparecem no guia como assumir o perfil, atualizar fotos e cadastrar produtos.',
      suggestedSlides: [
        'Capa: "Sua empresa já aparece em Alagoinhas?"',
        'Slide 2: Passo 1 — Procure seu negócio no guia',
        'Slide 3: Passo 2 — Clique em "Essa empresa é sua?" e fale no WhatsApp',
        'Slide 4: Passo 3 — Receba seu acesso para editar fotos, horários e produtos',
        'Slide 5: CTA com benefício de perfil verificado',
      ],
      theme: 'clean-editorial',
    },
    {
      id: 'idea-zero-comissao',
      focus: 'vantagens',
      title: 'Quanto você economiza vendendo sem comissão de apps?',
      hook: 'Compare o custo de taxas por pedido com o atendimento direto no WhatsApp pelo guia.',
      suggestedSlides: [
        'Capa: "Pare de deixar parte do seu lucro em taxas por pedido"',
        'Slide 2: O peso das comissões no fim do mês',
        'Slide 3: No achenacidade a comissão é 0% — venda direta',
        'Slide 4: O cliente negocia direto com sua equipe no WhatsApp',
        'Slide 5: CTA Plano Grátis ou Sócio Fundador',
      ],
      theme: 'orange-energy',
    },
    {
      id: 'idea-link-compartilhavel',
      focus: 'vantagens',
      title: 'Cartão Digital com Cidade + Nome da Loja',
      hook: 'Apresente o novo link limpo /alagoinhas-ba/sua-loja para mandar em grupos e redes sociais.',
      suggestedSlides: [
        'Capa: "Seu endereço oficial na internet da cidade"',
        'Slide 2: Chega de mandar 5 prints diferentes pro cliente',
        'Slide 3: Um link só com fotos, catálogo, endereço e WhatsApp',
        'Slide 4: Compartilhe no status, grupos e bio do Instagram',
        'Slide 5: CTA para gerar o link da sua empresa',
      ],
      theme: 'cobalt-orange',
    },
    {
      id: 'idea-pesquisa-meis',
      focus: 'alagoinhas',
      title: `Quantos MEIs e pequenas empresas existem em ${cityShortName}?`,
      hook: 'Transforme dados oficiais do Mapa de Empresas/Sebrae em autoridade para atrair empreendedores.',
      researchTip: 'Pesquisar no Google: "Mapa de Empresas Alagoinhas BA" ou "Sebrae DataSebrae Alagoinhas MEI" para preencher o número exato no Slide 2.',
      suggestedSlides: [
        `Capa: "O tamanho do empreendedorismo em ${cityShortName} vai te surpreender"`,
        'Slide 2: Dado real (MEIs / empresas ativas — preencher após pesquisa)',
        'Slide 3: Setores que mais crescem na cidade (varejo, beleza, alimentação)',
        'Slide 4: Como se destacar entre tantos concorrentes locais',
        'Slide 5: CTA cadastre sua empresa no guia oficial',
      ],
      theme: 'slate-gold',
    },
    {
      id: 'idea-pesquisa-pib-servicos',
      focus: 'alagoinhas',
      title: `De onde vem a força econômica de ${cityShortName}? (PIB & Serviços)`,
      hook: 'Conteúdo educativo sobre Comércio, Serviços e Indústria que gera muitos salvamentos e compartilhamentos.',
      researchTip: 'Pesquisar no IBGE Cidades ("IBGE Alagoinhas PIB") a participação do setor de Serviços e Comércio no PIB municipal.',
      suggestedSlides: [
        `Capa: "O que movimenta a economia de ${cityShortName}?"`,
        'Slide 2: Fato 1 — Peso do setor de Serviços e Comércio (inserir % IBGE)',
        'Slide 3: Fato 2 — Papel da indústria de bebidas e logística na BR-101',
        'Slide 4: Oportunidade — Todo esse fluxo precisa encontrar fornecedores locais',
        'Slide 5: CTA para prestadores de serviço e lojistas',
      ],
      theme: 'cobalt-orange',
    },
    {
      id: 'idea-historia-ruas-comerciais',
      focus: 'alagoinhas',
      title: 'Curiosidades das Ruas e Feiras Comerciais de Alagoinhas',
      hook: 'Post nostálgico e local conectando a tradição do comércio da cidade com a praticidade moderna.',
      researchTip: 'Confirmar datas/histórico da Central de Abastecimento, Rua Dantas Bião e Calçadão da Rui Barbosa para enriquecer os slides.',
      suggestedSlides: [
        'Capa: "Onde o comércio de Alagoinhas pulsa mais forte"',
        'Slide 2: Tradição da Central de Abastecimento e feiras locais',
        'Slide 3: Movimento da Rua Dantas Bião e Centro comercial',
        'Slide 4: A nova vitrine agora também está no bolso do morador',
        'Slide 5: Pergunta interativa: qual loja tradicional você indica?',
      ],
      theme: 'clean-editorial',
    },
    {
      id: 'idea-cidades-vizinhas',
      focus: 'alagoinhas',
      title: 'Compradores de Cidades Vizinhas: Como Atrair Quem Vem à Cidade',
      hook: 'Mostre aos lojistas que moradores de Aramari, Araçás, Entre Rios, Catu e Inhambupe compram em Alagoinhas.',
      researchTip: 'Pesquisar população total da Região Geográfica Imediata de Alagoinhas (IBGE) para citar o potencial regional de consumidores.',
      suggestedSlides: [
        'Capa: "Você não vende só para quem mora no seu bairro"',
        'Slide 2: Alagoinhas como ponto de compra para cidades vizinhas',
        'Slide 3: Como o visitante de fora pesquisa onde comprar na cidade',
        'Slide 4: Endereço claro + horário + WhatsApp aceleram a visita',
        'Slide 5: CTA esteja visível para toda a microrregião',
      ],
      theme: 'orange-energy',
    },
  ];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

const THEME_PALETTE: Record<
  CarouselTheme,
  {
    bgPrimary: string;
    bgSecondary: string;
    cardBg: string;
    textPrimary: string;
    textSecondary: string;
    accent: string;
    accentText: string;
    kickerBg: string;
    kickerText: string;
    statBg: string;
    statBorder: string;
    statText: string;
    brandSecondary: string;
    isLight: boolean;
  }
> = {
  'cobalt-orange': {
    bgPrimary: '#0F172A',
    bgSecondary: '#1E3A8A',
    cardBg: 'rgba(15, 23, 42, 0.72)',
    textPrimary: '#FFFFFF',
    textSecondary: '#E2E8F0',
    accent: '#EA580C',
    accentText: '#FFFFFF',
    kickerBg: '#EA580C',
    kickerText: '#FFFFFF',
    statBg: 'rgba(234, 88, 12, 0.18)',
    statBorder: '#FB923C',
    statText: '#FED7AA',
    brandSecondary: '#F97316',
    isLight: false,
  },
  'clean-editorial': {
    bgPrimary: '#F8FAFC',
    bgSecondary: '#EFF6FF',
    cardBg: '#FFFFFF',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    accent: '#1D4ED8',
    accentText: '#FFFFFF',
    kickerBg: '#DBEAFE',
    kickerText: '#1E40AF',
    statBg: '#EFF6FF',
    statBorder: '#2563EB',
    statText: '#1D4ED8',
    brandSecondary: '#EA580C',
    isLight: true,
  },
  'slate-gold': {
    bgPrimary: '#0B1120',
    bgSecondary: '#1E293B',
    cardBg: 'rgba(15, 23, 42, 0.78)',
    textPrimary: '#FFFFFF',
    textSecondary: '#CBD5E1',
    accent: '#D97706',
    accentText: '#FFFFFF',
    kickerBg: '#F59E0B',
    kickerText: '#0F172A',
    statBg: 'rgba(245, 158, 11, 0.16)',
    statBorder: '#FBBF24',
    statText: '#FDE68A',
    brandSecondary: '#FBBF24',
    isLight: false,
  },
  'orange-energy': {
    bgPrimary: '#7C2D12',
    bgSecondary: '#EA580C',
    cardBg: 'rgba(15, 23, 42, 0.56)',
    textPrimary: '#FFFFFF',
    textSecondary: '#FFEDD5',
    accent: '#0F172A',
    accentText: '#FFFFFF',
    kickerBg: '#0F172A',
    kickerText: '#FFFFFF',
    statBg: 'rgba(15, 23, 42, 0.52)',
    statBorder: '#FDE047',
    statText: '#FEF08A',
    brandSecondary: '#FDE047',
    isLight: false,
  },
};

export const InstagramCarouselBuilder: React.FC = () => {
  const { selectedCity, plans } = useDirectory();

  const cityFullName = selectedCity?.name || 'Alagoinhas - BA';
  const cityShortName = cityFullName.split(' - ')[0].trim();

  const freePlan = plans.find((p) => p.id === 'plan-free' || p.priceMonthly === 0);
  const founderPlan = plans.find((p) => p.id === 'plan-founder' || p.vipTier === 'founder');
  const founderPriceLabel = formatBRL(Number(founderPlan?.priceOnce ?? 500));
  const founderLimit = Number(founderPlan?.productLimit ?? 150);
  const freeLimit = Number(freePlan?.productLimit ?? 5);
  const siteHost =
    typeof window !== 'undefined' ? window.location.host : 'achenacidade.com.br';

  const templates = useMemo(
    () =>
      buildCarouselTemplates({
        cityFullName,
        cityShortName,
        founderPriceLabel,
        founderLimit,
        freeLimit,
        siteHost,
      }),
    [cityFullName, cityShortName, founderPriceLabel, founderLimit, freeLimit, siteHost]
  );

  const quickIdeas = useMemo(() => buildQuickIdeas(cityShortName), [cityShortName]);

  const [ideaFilter, setIdeaFilter] = useState<'all' | CarouselFocus>('all');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(templates[0].id);
  const [carouselTitle, setCarouselTitle] = useState<string>(templates[0].label);
  const [format, setFormat] = useState<CarouselFormat>(templates[0].defaultFormat);
  const [theme, setTheme] = useState<CarouselTheme>(templates[0].theme);
  const [slides, setSlides] = useState<CarouselSlide[]>(templates[0].slides);
  const [activeSlideIdx, setActiveSlideIdx] = useState<number>(0);
  const [caption, setCaption] = useState<string>(templates[0].caption);

  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [copiedCaption, setCopiedCaption] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const editorRef = useRef<HTMLDivElement | null>(null);

  const safeSlideIdx = Math.min(activeSlideIdx, Math.max(0, slides.length - 1));
  const currentSlide = slides[safeSlideIdx] || slides[0];

  const getCachedImage = useCallback(async (src: string): Promise<HTMLImageElement | null> => {
    if (!src) return null;
    if (imageCacheRef.current.has(src)) {
      return imageCacheRef.current.get(src)!;
    }
    try {
      const img = await loadImage(src);
      imageCacheRef.current.set(src, img);
      return img;
    } catch {
      return null;
    }
  }, []);

  const applyTemplate = (tpl: CarouselTemplate) => {
    setSelectedTemplateId(tpl.id);
    setCarouselTitle(tpl.label);
    setFormat(tpl.defaultFormat);
    setTheme(tpl.theme);
    setSlides(tpl.slides.map((s) => ({ ...s, bullets: [...s.bullets] })));
    setActiveSlideIdx(0);
    setCaption(tpl.caption);
    editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const applyQuickIdea = (idea: QuickIdeaPrompt) => {
    const generatedSlides: CarouselSlide[] = idea.suggestedSlides.map((summary, idx) => {
      const isFirst = idx === 0;
      const isLast = idx === idea.suggestedSlides.length - 1;
      const slideType: CarouselSlideType = isFirst
        ? 'cover'
        : isLast
        ? 'cta'
        : idea.focus === 'alagoinhas' && idx === 1
        ? 'fact'
        : 'content';

      const cleanTitle = summary.replace(/^(Capa|Slide \d+):\s*/i, '').replace(/^"|"$/g, '');

      return {
        id: makeSlideId(idea.id, idx + 1),
        slideType,
        kicker: isFirst
          ? idea.focus === 'alagoinhas'
            ? `FATOS DE ${cityShortName.toUpperCase()}`
            : 'VANTAGENS DO APP'
          : isLast
          ? 'PRÓXIMO PASSO'
          : `PARTE 0${idx}`,
        statHighlight:
          slideType === 'fact' ? '[Inserir dado pesquisado]' : undefined,
        title: cleanTitle,
        body: isFirst
          ? idea.hook
          : isLast
          ? `Acesse ${siteHost} ou clique no link da bio para cadastrar sua empresa em ${cityFullName}.`
          : `Desenvolva este ponto com exemplos práticos de ${cityShortName}.${
              idea.researchTip && idx === 1 ? ` (${idea.researchTip})` : ''
            }`,
        bullets: isFirst ? [] : ['Ponto direto 1', 'Ponto direto 2'],
        sourceNote:
          idea.focus === 'alagoinhas' && idx === 1
            ? 'Fonte: Pesquisar IBGE / Sebrae / CDL (editar)'
            : `@achenacidade · ${cityFullName}`,
        ctaLabel: isFirst ? 'Deslize para conferir' : isLast ? 'Acessar Link na Bio' : undefined,
        bgMode: isFirst || isLast ? 'image' : 'solid',
        bgImage: isFirst ? storeOwnerImg : isLast ? residentsShoppingImg : undefined,
        scrim: 'medium',
      };
    });

    setSelectedTemplateId(idea.id);
    setCarouselTitle(idea.title);
    setTheme(idea.theme);
    setSlides(generatedSlides);
    setActiveSlideIdx(0);
    setCaption(
      `📌 ${idea.title}\n\n${idea.hook}\n\nArraste para ver todos os slides e conte nos comentários o que você acha!\n\n👉 Link na bio: ${siteHost}\n\n#${cityShortName.replace(/\s+/g, '')} #Achenacidade #ComercioLocal`
    );
    editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleNewBlankCarousel = () => {
    const blankSlides: CarouselSlide[] = [
      {
        id: makeSlideId('blank', 1),
        slideType: 'cover',
        kicker: `GUIA ${cityShortName.toUpperCase()}`,
        title: 'Título Chamativo da Capa do Seu Carrossel',
        body: 'Uma frase curta que desperte curiosidade para a pessoa deslizar até o final.',
        bullets: [],
        sourceNote: `@achenacidade · ${cityFullName}`,
        ctaLabel: 'Arraste para o lado',
        bgMode: 'image',
        bgImage: residentsShoppingImg,
        scrim: 'medium',
      },
      {
        id: makeSlideId('blank', 2),
        slideType: 'fact',
        kicker: 'FATO OU DADO LOCAL',
        statHighlight: '[Dado / Número a preencher]',
        title: 'Destaque um fato sobre os negócios da cidade',
        body: 'Explique em poucas linhas o contexto desse número e por que ele importa para quem compra ou vende em Alagoinhas.',
        bullets: ['Detalhe complementar 1', 'Detalhe complementar 2'],
        sourceNote: 'Fonte: Inserir após pesquisa (IBGE / Sebrae)',
        bgMode: 'solid',
        scrim: 'medium',
      },
      {
        id: makeSlideId('blank', 3),
        slideType: 'content',
        kicker: 'COMO O APP AJUDA',
        title: 'Mostre a solução prática pelo achenacidade',
        body: 'Conecte o problema ou dado anterior com uma vantagem real do app para lojistas ou moradores.',
        bullets: ['Busca por bairro e categoria', 'Botão direto no WhatsApp', 'Sem comissão'],
        sourceNote: `@achenacidade · ${siteHost}`,
        bgMode: 'solid',
        scrim: 'medium',
      },
      {
        id: makeSlideId('blank', 4),
        slideType: 'cta',
        kicker: 'CHAMADA PARA AÇÃO',
        title: 'Coloque sua empresa na vitrine da cidade hoje',
        body: `Acesse ${siteHost} e comece gratuitamente ou garanta o plano Sócio Fundador.`,
        bullets: ['Cadastro rápido pelo celular', 'Salve e compartilhe este post'],
        sourceNote: `@achenacidade · ${cityFullName}`,
        ctaLabel: 'Acesse o Link na Bio',
        bgMode: 'image',
        bgImage: mobileWhatsappImg,
        scrim: 'medium',
      },
    ];
    setSelectedTemplateId('carrossel-personalizado');
    setCarouselTitle('Carrossel Personalizado');
    setSlides(blankSlides);
    setActiveSlideIdx(0);
    setCaption(
      `✨ Confira este conteúdo especial para ${cityFullName}!\n\nArraste os slides e descubra como fortalecer negócios locais com o achenacidade.\n\n👉 ${siteHost}\n\n#Achenacidade #${cityShortName.replace(/\s+/g, '')}`
    );
  };

  const updateCurrentSlide = (patch: Partial<CarouselSlide>) => {
    setSlides((prev) =>
      prev.map((slide, idx) => (idx === safeSlideIdx ? { ...slide, ...patch } : slide))
    );
  };

  const handleAddSlide = () => {
    if (slides.length >= 10) return;
    const newSlide: CarouselSlide = {
      id: makeSlideId('slide', slides.length + 1),
      slideType: 'content',
      kicker: `SLIDE 0${slides.length + 1}`,
      title: 'Novo ponto de destaque do carrossel',
      body: 'Escreva um argumento objetivo de 2 a 3 linhas para facilitar a leitura rápida no celular.',
      bullets: ['Benefício ou detalhe 1', 'Benefício ou detalhe 2'],
      sourceNote: `@achenacidade · ${cityFullName}`,
      bgMode: 'solid',
      scrim: 'medium',
    };
    const insertAt = Math.max(1, slides.length - 1);
    const updated = [...slides.slice(0, insertAt), newSlide, ...slides.slice(insertAt)];
    setSlides(updated);
    setActiveSlideIdx(insertAt);
  };

  const handleDuplicateSlide = () => {
    if (slides.length >= 10 || !currentSlide) return;
    const copy: CarouselSlide = {
      ...currentSlide,
      id: makeSlideId('copy', slides.length + 1),
      bullets: [...currentSlide.bullets],
    };
    const updated = [
      ...slides.slice(0, safeSlideIdx + 1),
      copy,
      ...slides.slice(safeSlideIdx + 1),
    ];
    setSlides(updated);
    setActiveSlideIdx(safeSlideIdx + 1);
  };

  const handleMoveSlide = (direction: -1 | 1) => {
    const targetIdx = safeSlideIdx + direction;
    if (targetIdx < 0 || targetIdx >= slides.length) return;
    const updated = [...slides];
    const [moved] = updated.splice(safeSlideIdx, 1);
    updated.splice(targetIdx, 0, moved);
    setSlides(updated);
    setActiveSlideIdx(targetIdx);
  };

  const handleDeleteSlide = () => {
    if (slides.length <= 2) return;
    const updated = slides.filter((_, idx) => idx !== safeSlideIdx);
    setSlides(updated);
    setActiveSlideIdx(Math.max(0, safeSlideIdx - 1));
  };

  const handleSlidePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateCurrentSlide({ bgMode: 'image', bgImage: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const renderSlideToCanvas = useCallback(
    async (
      canvas: HTMLCanvasElement,
      slide: CarouselSlide,
      slideIndex: number,
      totalSlides: number,
      targetFormat: CarouselFormat,
      targetTheme: CarouselTheme
    ) => {
      const W = 1080;
      const H = targetFormat === 'portrait' ? 1350 : 1080;
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const palette = THEME_PALETTE[targetTheme];
      const isPortrait = targetFormat === 'portrait';
      const hasPhoto = slide.bgMode === 'image' && Boolean(slide.bgImage);
      const isLightSurface = !hasPhoto && palette.isLight;

      const [bgImg, primaryLogoImg] = await Promise.all([
        hasPhoto && slide.bgImage ? getCachedImage(slide.bgImage) : Promise.resolve(null),
        getCachedImage('/logo.png'),
      ]);
      const logoImg = primaryLogoImg || (await getCachedImage('/pwa-192x192.png'));

      // 1. Background Surface
      if (bgImg) {
        const imgAspect = bgImg.width / bgImg.height;
        const canvasAspect = W / H;
        let dw = W;
        let dh = H;
        let dx = 0;
        let dy = 0;
        if (imgAspect > canvasAspect) {
          dh = H;
          dw = H * imgAspect;
          dx = -(dw - W) / 2;
        } else {
          dw = W;
          dh = W / imgAspect;
          dy = -(dh - H) / 2;
        }
        ctx.drawImage(bgImg, dx, dy, dw, dh);

        // Editorial dark gradient scrim for contrast
        const scrimAlpha =
          slide.scrim === 'light' ? 0.62 : slide.scrim === 'medium' ? 0.78 : 0.9;
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        if (targetTheme === 'orange-energy') {
          grad.addColorStop(0, `rgba(124, 45, 18, ${scrimAlpha * 0.78})`);
          grad.addColorStop(0.5, `rgba(15, 23, 42, ${scrimAlpha * 0.85})`);
          grad.addColorStop(1, `rgba(15, 23, 42, ${Math.min(0.96, scrimAlpha + 0.08)})`);
        } else {
          grad.addColorStop(0, `rgba(15, 23, 42, ${scrimAlpha * 0.75})`);
          grad.addColorStop(0.45, `rgba(15, 23, 42, ${scrimAlpha * 0.88})`);
          grad.addColorStop(1, `rgba(15, 23, 42, ${Math.min(0.96, scrimAlpha + 0.08)})`);
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
      } else {
        const bgGrad = ctx.createLinearGradient(0, 0, W, H);
        bgGrad.addColorStop(0, palette.bgPrimary);
        bgGrad.addColorStop(1, palette.bgSecondary);
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // Subtle geometric corner accents (solid editorial architecture)
        ctx.save();
        ctx.strokeStyle = isLightSurface
          ? 'rgba(37, 99, 235, 0.08)'
          : 'rgba(255, 255, 255, 0.06)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(W - 80, 120, 260, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(90, H - 90, 220, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 2. Top Brand Accent Bar
      const topBarGrad = ctx.createLinearGradient(0, 0, W, 0);
      if (targetTheme === 'slate-gold') {
        topBarGrad.addColorStop(0, '#D97706');
        topBarGrad.addColorStop(1, '#FBBF24');
      } else {
        topBarGrad.addColorStop(0, '#1D4ED8');
        topBarGrad.addColorStop(0.55, '#EA580C');
        topBarGrad.addColorStop(1, '#F97316');
      }
      ctx.fillStyle = topBarGrad;
      ctx.fillRect(0, 0, W, 12);

      // Coordinates
      const padX = 76;
      const maxWidth = W - padX * 2;
      const topY = isPortrait ? 68 : 54;
      const bottomY = H - (isPortrait ? 64 : 52);

      // 3. Header Lockup (Brand + City + Slide Counter)
      const logoSize = 68;
      if (logoImg) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(padX + logoSize / 2, topY + logoSize / 2, logoSize / 2 + 4, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = isLightSurface ? 'rgba(15, 23, 42, 0.14)' : 'rgba(0, 0, 0, 0.28)';
        ctx.shadowBlur = 16;
        ctx.fill();
        if (isLightSurface) {
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = '#E2E8F0';
          ctx.stroke();
        }
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.arc(padX + logoSize / 2, topY + logoSize / 2, logoSize / 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(logoImg, padX, topY, logoSize, logoSize);
        ctx.restore();
      }

      const textStartX = padX + logoSize + 18;
      ctx.font = '800 32px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillStyle = isLightSurface ? '#0F172A' : '#FFFFFF';
      const wAchena = ctx.measureText('achena').width;
      ctx.fillText('achena', textStartX, topY + 22);
      ctx.fillStyle = isLightSurface ? '#EA580C' : palette.brandSecondary;
      ctx.fillText('cidade', textStartX + wAchena, topY + 22);

      ctx.font = '700 19px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
      ctx.fillStyle = isLightSurface ? '#475569' : '#CBD5E1';
      ctx.fillText(cityFullName, textStartX, topY + 50);

      // Top-right slide badge (e.g., 01 / 05)
      const counterText = `${String(slideIndex + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`;
      ctx.font = '800 21px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
      const cMetrics = ctx.measureText(counterText);
      const cW = cMetrics.width + 36;
      const cH = 44;
      const cX = W - padX - cW;
      const cY = topY + (logoSize - cH) / 2;

      ctx.save();
      drawRoundedRect(ctx, cX, cY, cW, cH, 12);
      ctx.fillStyle = isLightSurface ? '#0F172A' : 'rgba(255, 255, 255, 0.14)';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(counterText, cX + cW / 2, cY + cH / 2 + 1);
      ctx.restore();
      ctx.textAlign = 'left';

      // 4. Content Region
      let cursorY = topY + logoSize + (isPortrait ? 78 : 54);

      // Kicker Tag
      if (slide.kicker.trim()) {
        const kickerText = slide.kicker.trim().toUpperCase();
        ctx.font = '800 20px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
        const kW = Math.min(maxWidth, ctx.measureText(kickerText).width + 40);
        const kH = 44;
        ctx.save();
        drawRoundedRect(ctx, padX, cursorY, kW, kH, 10);
        ctx.fillStyle = hasPhoto ? '#EA580C' : palette.kickerBg;
        ctx.fill();
        ctx.fillStyle = hasPhoto ? '#FFFFFF' : palette.kickerText;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(kickerText, padX + 20, cursorY + kH / 2 + 1, kW - 40);
        ctx.restore();
        cursorY += kH + (isPortrait ? 34 : 24);
      }

      // Stat / Fact Callout Box (used for Alagoinhas facts & numbers)
      if (slide.statHighlight && slide.statHighlight.trim()) {
        const statText = slide.statHighlight.trim();
        ctx.font = `800 ${isPortrait ? 44 : 38}px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif`;
        const statLines = wrapLines(ctx, statText, maxWidth - 56).slice(0, 2);
        const lineH = isPortrait ? 52 : 46;
        const boxH = 36 + statLines.length * lineH;

        ctx.save();
        drawRoundedRect(ctx, padX, cursorY, maxWidth, boxH, 20);
        ctx.fillStyle = hasPhoto ? 'rgba(15, 23, 42, 0.82)' : palette.statBg;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = hasPhoto ? '#FB923C' : palette.statBorder;
        ctx.stroke();

        ctx.fillStyle = hasPhoto ? '#FED7AA' : palette.statText;
        ctx.textBaseline = 'top';
        statLines.forEach((line, idx) => {
          ctx.fillText(line, padX + 28, cursorY + 20 + idx * lineH);
        });
        ctx.restore();

        cursorY += boxH + (isPortrait ? 34 : 24);
      }

      // Main Title
      const titleFontSize =
        slide.slideType === 'cover'
          ? isPortrait
            ? 62
            : 52
          : isPortrait
          ? 52
          : 44;
      const titleLineHeight = Math.round(titleFontSize * 1.16);
      ctx.font = `800 ${titleFontSize}px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif`;
      const titleLines = wrapLines(ctx, slide.title || '', maxWidth).slice(0, 4);

      ctx.fillStyle = isLightSurface ? '#0F172A' : '#FFFFFF';
      ctx.textBaseline = 'top';
      titleLines.forEach((line, idx) => {
        ctx.fillText(line, padX, cursorY + idx * titleLineHeight);
      });
      cursorY += titleLines.length * titleLineHeight + (isPortrait ? 28 : 20);

      // Body Text
      if (slide.body.trim()) {
        const bodyFontSize = isPortrait ? 30 : 26;
        const bodyLineHeight = Math.round(bodyFontSize * 1.42);
        ctx.font = `500 ${bodyFontSize}px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif`;
        const bodyLines = wrapLines(ctx, slide.body.trim(), maxWidth).slice(0, 5);
        ctx.fillStyle = isLightSurface ? '#334155' : '#E2E8F0';
        bodyLines.forEach((line, idx) => {
          ctx.fillText(line, padX, cursorY + idx * bodyLineHeight);
        });
        cursorY += bodyLines.length * bodyLineHeight + (isPortrait ? 30 : 20);
      }

      // Bullets Card
      const validBullets = slide.bullets.map((b) => b.trim()).filter(Boolean).slice(0, 3);
      if (validBullets.length > 0 && cursorY < bottomY - 190) {
        const bulletFontSize = isPortrait ? 26 : 23;
        const bulletRowH = isPortrait ? 54 : 46;
        const boxPadY = 20;
        const boxH = boxPadY * 2 + validBullets.length * bulletRowH;

        if (cursorY + boxH < bottomY - 115) {
          ctx.save();
          drawRoundedRect(ctx, padX, cursorY, maxWidth, boxH, 22);
          ctx.fillStyle = isLightSurface
            ? '#FFFFFF'
            : hasPhoto
            ? 'rgba(15, 23, 42, 0.72)'
            : 'rgba(255, 255, 255, 0.08)';
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = isLightSurface
            ? '#E2E8F0'
            : 'rgba(255, 255, 255, 0.16)';
          ctx.stroke();

          ctx.font = `700 ${bulletFontSize}px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif`;
          ctx.textBaseline = 'middle';
          validBullets.forEach((bText, idx) => {
            const rowCenterY = cursorY + boxPadY + idx * bulletRowH + bulletRowH / 2;
            // Accent square marker
            ctx.fillStyle = isLightSurface ? palette.accent : '#FB923C';
            drawRoundedRect(ctx, padX + 24, rowCenterY - 8, 16, 16, 4);
            ctx.fill();

            ctx.fillStyle = isLightSurface ? '#0F172A' : '#F8FAFC';
            ctx.fillText(bText, padX + 54, rowCenterY, maxWidth - 78);
          });
          ctx.restore();
          cursorY += boxH + (isPortrait ? 28 : 18);
        }
      }

      // Optional CTA Button on Cover / CTA slides
      if (slide.ctaLabel && slide.ctaLabel.trim() && cursorY < bottomY - 120) {
        const ctaText = slide.ctaLabel.trim();
        ctx.font = `800 ${isPortrait ? 26 : 23}px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif`;
        const btnW = Math.min(maxWidth, ctx.measureText(ctaText).width + 86);
        const btnH = isPortrait ? 68 : 58;
        const btnY = Math.min(cursorY + 4, bottomY - btnH - 86);

        ctx.save();
        drawRoundedRect(ctx, padX, btnY, btnW, btnH, 18);
        ctx.fillStyle = hasPhoto ? '#EA580C' : palette.accent;
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${ctaText}  →`, padX + btnW / 2, btnY + btnH / 2 + 1);
        ctx.restore();
        ctx.textAlign = 'left';
      }

      // 5. Footer: Source / Handle + Carousel Swipe Progress Indicator
      const dividerY = bottomY - 52;
      ctx.save();
      ctx.strokeStyle = isLightSurface ? '#CBD5E1' : 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padX, dividerY);
      ctx.lineTo(W - padX, dividerY);
      ctx.stroke();

      // Footer left: Source or handle
      const footerLeft = slide.sourceNote.trim() || `@achenacidade · ${cityFullName}`;
      ctx.font = '700 20px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
      ctx.fillStyle = isLightSurface ? '#475569' : '#CBD5E1';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillText(footerLeft, padX, bottomY - 18, maxWidth * 0.58);

      // Footer right: Progress bars + Swipe label
      const swipeText = slideIndex < totalSlides - 1 ? 'Deslize →' : 'Salve e compartilhe';
      ctx.font = '800 20px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
      ctx.fillStyle = isLightSurface ? palette.accent : '#FB923C';
      ctx.textAlign = 'right';
      ctx.fillText(swipeText, W - padX, bottomY - 18);

      // Minimal progress segments centered/right above divider
      const segW = 24;
      const segGap = 8;
      const totalSegW = totalSlides * segW + (totalSlides - 1) * segGap;
      const startSegX = (W - totalSegW) / 2;
      const segY = dividerY - 26;
      for (let i = 0; i < totalSlides; i++) {
        drawRoundedRect(ctx, startSegX + i * (segW + segGap), segY, segW, 6, 3);
        ctx.fillStyle =
          i === slideIndex
            ? isLightSurface
              ? palette.accent
              : '#FB923C'
            : isLightSurface
            ? '#CBD5E1'
            : 'rgba(255,255,255,0.28)';
        ctx.fill();
      }
      ctx.restore();
    },
    [cityFullName, getCachedImage]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !currentSlide) return;
    renderSlideToCanvas(canvas, currentSlide, safeSlideIdx, slides.length, format, theme);
  }, [currentSlide, format, renderSlideToCanvas, safeSlideIdx, slides.length, theme]);

  const triggerDownload = (canvas: HTMLCanvasElement, filename: string) => {
    const dataUrl = canvas.toDataURL('image/png', 1.0);
    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadCurrentSlide = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !currentSlide) return;
    setIsExporting(true);
    await renderSlideToCanvas(canvas, currentSlide, safeSlideIdx, slides.length, format, theme);
    const num = String(safeSlideIdx + 1).padStart(2, '0');
    triggerDownload(canvas, `achenacidade-carrossel-${selectedTemplateId}-slide-${num}.png`);
    setIsExporting(false);
    setExportStatus(`Slide ${num}/${slides.length} baixado em PNG!`);
    setTimeout(() => setExportStatus(null), 3500);
  };

  const handleDownloadAllSlides = async () => {
    setIsExporting(true);
    const offscreen = document.createElement('canvas');
    for (let i = 0; i < slides.length; i++) {
      setExportStatus(`Gerando PNG ${i + 1} de ${slides.length}...`);
      await renderSlideToCanvas(offscreen, slides[i], i, slides.length, format, theme);
      const num = String(i + 1).padStart(2, '0');
      triggerDownload(offscreen, `achenacidade-carrossel-${selectedTemplateId}-slide-${num}.png`);
      await new Promise((r) => setTimeout(r, 320));
    }
    setIsExporting(false);
    setExportStatus(`Carrossel completo (${slides.length} PNGs) baixado!`);
    setTimeout(() => setExportStatus(null), 4500);
  };

  const handleCopyFullScriptAndCaption = () => {
    const scriptText = slides
      .map(
        (s, idx) =>
          `SLIDE ${idx + 1} (${SLIDE_TYPE_LABELS[s.slideType]}):\n` +
          `[${s.kicker}]${s.statHighlight ? ` | Destaque: ${s.statHighlight}` : ''}\n` +
          `${s.title}\n${s.body}${
            s.bullets.length ? `\n- ${s.bullets.join('\n- ')}` : ''
          }\nRodapé: ${s.sourceNote}`
      )
      .join('\n\n---\n\n');

    const fullPayload = `CARROSSEL: ${carouselTitle}\n\n${scriptText}\n\n================\nLEGENDA INSTAGRAM:\n${caption}`;
    navigator.clipboard.writeText(fullPayload);
    setCopiedCaption(true);
    setTimeout(() => setCopiedCaption(false), 2500);
  };

  const visibleTemplates = useMemo(
    () => (ideaFilter === 'all' ? templates : templates.filter((t) => t.focus === ideaFilter)),
    [ideaFilter, templates]
  );

  const visibleIdeas = useMemo(
    () => (ideaFilter === 'all' ? quickIdeas : quickIdeas.filter((i) => i.focus === ideaFilter)),
    [ideaFilter, quickIdeas]
  );

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-display">
                Carrosséis para Instagram & Banco de Ideias
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Roteiros prontos sobre as vantagens do app e fatos de negócios em {cityFullName} com edição de dados e exportação em PNG.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            {[
              { id: 'all', label: 'Tudo' },
              { id: 'vantagens', label: 'Vantagens do App' },
              { id: 'alagoinhas', label: `Fatos de ${cityShortName}` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setIdeaFilter(tab.id as 'all' | CarouselFocus)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  ideaFilter === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleNewBlankCarousel}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Novo Carrossel do Zero</span>
          </button>
        </div>
      </div>

      {exportStatus && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            {exportStatus}
          </span>
          <button
            type="button"
            onClick={() => setExportStatus(null)}
            className="underline cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Section 1: Ready Multi-Slide Templates */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-orange-500" />
            <span>Carrosséis Completos Prontos ({visibleTemplates.length} roteiros de 5 slides)</span>
          </h5>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {visibleTemplates.map((tpl) => {
            const isSelected = tpl.id === selectedTemplateId;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className={`p-4 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 ring-2 ring-blue-500/20'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                        tpl.focus === 'alagoinhas'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                          : 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                      }`}
                    >
                      {tpl.focus === 'alagoinhas' ? `Fatos · ${cityShortName}` : 'Vantagens do App'}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">
                      {tpl.slides.length} slides
                    </span>
                  </div>

                  <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {tpl.label}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {tpl.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] font-bold text-blue-600 dark:text-blue-400">
                  <span>{tpl.angle}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section 2: Ideas Bank & Research Prompts */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-amber-500" />
              <span>Banco de Ideias & Pautas para Pesquisar Depois</span>
            </h5>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Sugestões extras de pautas. Clique em qualquer ideia para gerar uma estrutura de 5 slides pronta para preencher e baixar.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {visibleIdeas.map((idea) => (
            <div
              key={idea.id}
              className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                      idea.focus === 'alagoinhas'
                        ? 'bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300'
                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    }`}
                  >
                    {idea.focus === 'alagoinhas' ? `Pauta Local · ${cityShortName}` : 'Ideia · Vantagem do App'}
                  </span>
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  {idea.title}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">{idea.hook}</p>

                {idea.researchTip && (
                  <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-[11px] text-amber-900 dark:text-amber-200">
                    <span className="font-bold">Onde pesquisar depois: </span>
                    {idea.researchTip}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => applyQuickIdea(idea)}
                className="w-full py-2 px-3 rounded-lg bg-slate-100 hover:bg-blue-600 text-slate-800 hover:text-white dark:bg-slate-800 dark:hover:bg-blue-600 dark:text-slate-200 text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Gerar Carrossel com Esta Ideia</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Section 3: Carousel Builder Workspace */}
      <div ref={editorRef} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pt-2">
        {/* LEFT: Slide Manager & Content Editor */}
        <div className="lg:col-span-6 space-y-5 bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
          {/* Format + Theme + Title */}
          <div className="space-y-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Editor do Carrossel
              </span>
              <span className="text-xs font-semibold text-slate-500 truncate max-w-[260px]">
                {carouselTitle}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  <RectangleVertical className="w-3.5 h-3.5 text-blue-600" />
                  <span>Proporção Instagram</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormat('portrait')}
                    className={`py-2 px-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                      format === 'portrait'
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <RectangleVertical className="w-3.5 h-3.5" />
                    <span>4:5 (1080×1350)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormat('square')}
                    className={`py-2 px-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                      format === 'square'
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>1:1 (1080×1080)</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  <Palette className="w-3.5 h-3.5 text-orange-600" />
                  <span>Identidade Visual dos Slides</span>
                </label>
                <select
                  value={theme}
                  onChange={(e) => setTheme(e.target.value as CarouselTheme)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-900 dark:text-white outline-none cursor-pointer"
                >
                  <option value="cobalt-orange">Azul Cobalto & Laranja</option>
                  <option value="clean-editorial">Editorial Claro & Azul</option>
                  <option value="slate-gold">Chumbo & Dourado VIP</option>
                  <option value="orange-energy">Laranja Energia & Marinho</option>
                </select>
              </div>
            </div>
          </div>

          {/* Slide Strip */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Slides do Carrossel ({slides.length}/10)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleMoveSlide(-1)}
                  disabled={safeSlideIdx === 0}
                  className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 cursor-pointer"
                  title="Mover slide para esquerda"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMoveSlide(1)}
                  disabled={safeSlideIdx >= slides.length - 1}
                  className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 cursor-pointer"
                  title="Mover slide para direita"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleDuplicateSlide}
                  disabled={slides.length >= 10}
                  className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                >
                  Duplicar
                </button>
                <button
                  type="button"
                  onClick={handleAddSlide}
                  disabled={slides.length >= 10}
                  className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Slide</span>
                </button>
                <button
                  type="button"
                  onClick={handleDeleteSlide}
                  disabled={slides.length <= 2}
                  className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900/60 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-30 cursor-pointer"
                  title="Excluir slide atual"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSlideIdx(idx)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    idx === safeSlideIdx
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                  }`}
                >
                  {idx + 1}. {s.slideType === 'cover' ? 'Capa' : s.slideType === 'fact' ? 'Fato' : s.slideType === 'cta' ? 'CTA' : 'Texto'}
                </button>
              ))}
            </div>
          </div>

          {/* Active Slide Form */}
          {currentSlide && (
            <div className="space-y-3.5 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Tipo do Slide {safeSlideIdx + 1}
                  </label>
                  <select
                    value={currentSlide.slideType}
                    onChange={(e) =>
                      updateCurrentSlide({ slideType: e.target.value as CarouselSlideType })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-900 dark:text-white outline-none cursor-pointer"
                  >
                    <option value="cover">Capa (Gancho)</option>
                    <option value="fact">Fato / Dado Local</option>
                    <option value="content">Vantagem / Conteúdo</option>
                    <option value="cta">Chamada Final (CTA)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Etiqueta Superior (Kicker)
                  </label>
                  <input
                    type="text"
                    value={currentSlide.kicker}
                    onChange={(e) => updateCurrentSlide({ kicker: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Fact / Stat Highlight Box */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-400">
                    <BarChart3 className="w-3.5 h-3.5 text-orange-500" />
                    <span>Dado / Número em Destaque (Opcional — ótimo para fatos locais)</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateCurrentSlide({
                        statHighlight: currentSlide.statHighlight
                          ? ''
                          : '[Dado a pesquisar]',
                      })
                    }
                    className="text-[11px] font-bold text-blue-600 hover:underline cursor-pointer"
                  >
                    {currentSlide.statHighlight ? 'Remover caixa de dado' : '+ Inserir caixa de dado'}
                  </button>
                </div>
                {currentSlide.statHighlight !== undefined && currentSlide.statHighlight !== '' && (
                  <input
                    type="text"
                    value={currentSlide.statHighlight}
                    onChange={(e) => updateCurrentSlide({ statHighlight: e.target.value })}
                    placeholder="Ex: +4.500 empresas ativas (IBGE) ou 0% de comissão"
                    className="w-full px-3 py-2 rounded-xl border border-orange-300 dark:border-orange-800 bg-orange-50/60 dark:bg-orange-950/20 text-xs font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500"
                  />
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Título do Slide
                </label>
                <input
                  type="text"
                  value={currentSlide.title}
                  onChange={(e) => updateCurrentSlide({ title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Texto de Apoio / Explicação
                </label>
                <textarea
                  rows={3}
                  value={currentSlide.body}
                  onChange={(e) => updateCurrentSlide({ body: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none resize-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Tópicos em Lista (até 3 itens, um por linha)
                </label>
                <textarea
                  rows={3}
                  value={currentSlide.bullets.join('\n')}
                  onChange={(e) =>
                    updateCurrentSlide({
                      bullets: e.target.value.split('\n').slice(0, 3),
                    })
                  }
                  placeholder="Ex: Busca rápida por bairro&#10;Contato direto no WhatsApp&#10;Zero comissão"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Fonte do Dado / Rodapé do Slide
                  </label>
                  <input
                    type="text"
                    value={currentSlide.sourceNote}
                    onChange={(e) => updateCurrentSlide({ sourceNote: e.target.value })}
                    placeholder="Ex: Fonte: IBGE / @achenacidade"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Botão CTA (Opcional)
                  </label>
                  <input
                    type="text"
                    value={currentSlide.ctaLabel || ''}
                    onChange={(e) => updateCurrentSlide({ ctaLabel: e.target.value })}
                    placeholder="Ex: Arraste para ver / Link na bio"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none"
                  />
                </div>
              </div>

              {/* Slide Background Selector */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                    <ImageIcon className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Fundo Deste Slide</span>
                  </span>

                  {currentSlide.bgMode === 'image' && (
                    <select
                      value={currentSlide.scrim}
                      onChange={(e) =>
                        updateCurrentSlide({ scrim: e.target.value as ScrimLevel })
                      }
                      className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px] font-semibold text-slate-800 dark:text-slate-200"
                    >
                      <option value="light">Contraste Suave</option>
                      <option value="medium">Contraste Médio</option>
                      <option value="strong">Contraste Forte</option>
                    </select>
                  )}
                </div>

                <div className="grid grid-cols-5 gap-2">
                  <button
                    type="button"
                    onClick={() => updateCurrentSlide({ bgMode: 'solid' })}
                    className={`rounded-xl border-2 aspect-square flex flex-col items-center justify-center p-1 text-[10px] font-bold transition cursor-pointer ${
                      currentSlide.bgMode === 'solid'
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Palette className="w-4 h-4 mb-0.5" />
                    <span>Cor Limpa</span>
                  </button>

                  {CAROUSEL_BACKGROUNDS.map((bg) => (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() =>
                        updateCurrentSlide({ bgMode: 'image', bgImage: bg.url })
                      }
                      className={`rounded-xl overflow-hidden border-2 aspect-square transition cursor-pointer ${
                        currentSlide.bgMode === 'image' && currentSlide.bgImage === bg.url
                          ? 'border-blue-600 ring-2 ring-blue-500/30'
                          : 'border-slate-200 dark:border-slate-700 opacity-80 hover:opacity-100'
                      }`}
                      title={bg.label}
                    >
                      <img
                        src={bg.url}
                        alt={bg.label}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => uploadInputRef.current?.click()}
                    className="rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 flex flex-col items-center justify-center p-1 text-[10px] font-bold text-slate-600 dark:text-slate-300 aspect-square cursor-pointer"
                    title="Enviar foto de Alagoinhas ou loja"
                  >
                    <Upload className="w-4 h-4 mb-0.5" />
                    <span>Foto</span>
                  </button>
                  <input
                    ref={uploadInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleSlidePhotoUpload}
                    className="hidden"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Instagram Caption */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                <FileText className="w-3.5 h-3.5 text-blue-600" />
                <span>Legenda do Carrossel</span>
              </span>

              <button
                type="button"
                onClick={handleCopyFullScriptAndCaption}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  copiedCaption
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 text-white'
                }`}
              >
                {copiedCaption ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedCaption ? 'Roteiro e Legenda Copiados!' : 'Copiar Roteiro + Legenda'}</span>
              </button>
            </div>

            <textarea
              rows={5}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 outline-none resize-y leading-relaxed"
            />
          </div>
        </div>

        {/* RIGHT: Live High-Res Carousel Preview & Multi-PNG Export */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white block">
                  Pré-Visualização · Slide {safeSlideIdx + 1} de {slides.length}
                </span>
                <span className="text-[11px] text-slate-500">
                  {format === 'portrait'
                    ? 'Instagram Carrossel Retrato (1080×1350 px)'
                    : 'Instagram Carrossel Quadrado (1080×1080 px)'}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveSlideIdx((prev) => Math.max(0, prev - 1))}
                  disabled={safeSlideIdx === 0}
                  className="p-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                  title="Slide anterior"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSlideIdx((prev) => Math.min(slides.length - 1, prev + 1))}
                  disabled={safeSlideIdx >= slides.length - 1}
                  className="p-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                  title="Próximo slide"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex justify-center bg-slate-100 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <div
                className={`relative overflow-hidden rounded-2xl shadow-xl border border-slate-300 dark:border-slate-700 ${
                  format === 'portrait'
                    ? 'w-full max-w-[380px] aspect-[4/5]'
                    : 'w-full max-w-[420px] aspect-square'
                }`}
              >
                <canvas ref={canvasRef} className="w-full h-full block" />
              </div>
            </div>

            {/* Quick Export Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleDownloadCurrentSlide}
                disabled={isExporting}
                className="py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>Baixar Slide {safeSlideIdx + 1} (PNG)</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadAllSlides}
                disabled={isExporting}
                className="py-3 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Package className="w-4 h-4 shrink-0" />
                <span>Baixar Todos ({slides.length} PNGs)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
