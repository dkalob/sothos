"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";

export type PassoTutorial =
  | "ANALISAR"
  | "CRIAR_GRUPO"
  | "GERAR_MENSAGEM"
  | "CRIAR_CAMPANHA"
  | "DISPARAR";

export type DadosTutorial = {
  produtoId?: string;
  produtoNome?: string;
  produtoImagem?: string | null;
  grupoId?: string;
  grupoNome?: string;
  mensagemId?: string;
};

export type Notificacao = {
  id: string;
  texto: string;
  imagem?: string | null;
  rota?: string;
  passo?: PassoTutorial;
  video?: string;
  lida: boolean;
};

type Estado = {
  passo: PassoTutorial | null;
  dados: DadosTutorial;
  notificacoes: Notificacao[];
};

type TutorialContextType = Estado & {
  notificar: (n: Omit<Notificacao, "id" | "lida">) => void;
  guardar: (d: Partial<DadosTutorial>) => void;
  ir: (passo: PassoTutorial | null) => void;
  iniciar: (id: string) => void;
  marcarLida: (id: string) => void;
  limpar: () => void;
};

const CHAVE = "sothos:tutorial";
const ESTADO_INICIAL: Estado = { passo: null, dados: {}, notificacoes: [] };

const FLAG_NOVO_USUARIO = "sothos:novo-usuario";
// URL de EMBED do YouTube (vídeo "não listado" serve): https://www.youtube.com/embed/ID_DO_VIDEO
const VIDEO_BOAS_VINDAS = "https://www.youtube.com/embed/kyrB542BQR4";

const TutorialContext = createContext<TutorialContextType | null>(null);

export function TutorialProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [estado, setEstado] = useState<Estado>(ESTADO_INICIAL);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    let inicial: Estado = ESTADO_INICIAL;
    try {
      const salvo = localStorage.getItem(CHAVE);
      if (salvo) inicial = { ...ESTADO_INICIAL, ...JSON.parse(salvo) };

      const ehNovo = localStorage.getItem(FLAG_NOVO_USUARIO);
      const jaTem = inicial.notificacoes.some((n) => n.id === "boas-vindas");
      if (ehNovo && !jaTem) {
        inicial = {
          ...inicial,
          notificacoes: [
            {
              id: "boas-vindas",
              texto:
                "Seja bem-vindo! Para começar, é preciso importar seus dados de clientes, produtos e pedidos. Assista a este vídeo para saber como.",
              video: VIDEO_BOAS_VINDAS,
              lida: false,
            },
            ...inicial.notificacoes,
          ],
        };
      }
    } catch {}
    setEstado(inicial);
    setCarregado(true);
  }, []);

  // remove a flag só depois de tudo carregado (seguro no Strict Mode)
  useEffect(() => {
    if (!carregado) return;
    try {
      localStorage.removeItem(FLAG_NOVO_USUARIO);
    } catch {}
  }, [carregado]);

  const notificar = useCallback((n: Omit<Notificacao, "id" | "lida">) => {
    setEstado((atual) => ({
      ...atual,
      notificacoes: [
        { ...n, id: crypto.randomUUID(), lida: false },
        ...atual.notificacoes,
      ],
    }));
  }, []);

  const guardar = useCallback((d: Partial<DadosTutorial>) => {
    setEstado((atual) => ({ ...atual, dados: { ...atual.dados, ...d } }));
  }, []);

  const ir = useCallback((passo: PassoTutorial | null) => {
    setEstado((atual) => ({ ...atual, passo }));
  }, []);

  const marcarLida = useCallback((id: string) => {
    setEstado((atual) => ({
      ...atual,
      notificacoes: atual.notificacoes.map((n) =>
        n.id === id ? { ...n, lida: true } : n,
      ),
    }));
  }, []);

  const iniciar = useCallback(
    (id: string) => {
      const notificacao = estado.notificacoes.find((n) => n.id === id);
      if (!notificacao || !notificacao.rota || !notificacao.passo) return;

      const { rota, passo } = notificacao;

      setEstado((atual) => ({
        ...atual,
        passo,
        notificacoes: atual.notificacoes.map((n) =>
          n.id === id ? { ...n, lida: true } : n,
        ),
      }));
      router.push(rota);
    },
    [estado.notificacoes, router],
  );

  const limpar = useCallback(() => setEstado(ESTADO_INICIAL), []);

  return (
    <TutorialContext.Provider
      value={{ ...estado, notificar, guardar, ir, iniciar, marcarLida, limpar }}
    >
      {children}
    </TutorialContext.Provider>
  );
}

export function useTutorial() {
  const contexto = useContext(TutorialContext);
  if (!contexto)
    throw new Error("useTutorial deve ser usado dentro do TutorialProvider");
  return contexto;
}
