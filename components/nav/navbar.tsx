"use client";
import { useUsuario } from "@/hooks/use-usuario";
import { ArrowRight, Bell, Settings2 } from "lucide-react";
import { SearchIcon } from "lucide-react";
import { Avatar, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Field } from "../ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "../ui/input-group";
import { SidebarTrigger } from "../ui/sidebar";
import Link from "next/link";
import { useTutorial } from "@/components/tutorial/TutorialContext";
import { useState } from "react";
import { Play } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";

const Navbar = () => {
  const { usuario, sair } = useUsuario();
  const { notificacoes, iniciar, limpar, marcarLida } = useTutorial();
  const naoLidas = notificacoes.filter((n) => !n.lida).length;
  const [videoAberto, setVideoAberto] = useState<string | null>(null);

  function abrirNotificacao(n: (typeof notificacoes)[number]) {
    if (n.video) {
      marcarLida(n.id);
      setVideoAberto(n.video);
      return;
    }
    iniciar(n.id);
  }

  return (
    <header className="flex h-16 w-full items-center gap-2 px-3 sm:px-4">
      {/* BOTÃO DE FECHAR/ABRIR A SIDEBAR*/}
      <SidebarTrigger className="shrink-0" />

      {/* INPUT */}
      <div className="flex-1 min-w-0">
        <Field className="w-full">
          <InputGroup className="bg-gray-100">
            <InputGroupInput
              placeholder="Pesquise um cliente, um produto ou uma campanha..."
              className="text-xs sm:text-sm"
            />
            <InputGroupAddon align="inline-start">
              <SearchIcon className="text-muted-foreground" />
            </InputGroupAddon>
          </InputGroup>
        </Field>
      </div>

      {/* SINO + NOME + AVATAR */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        {/* SINO */}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="icon" className="relative shrink-0">
                <Bell className="h-5 w-5 text-gray-500" />
                {naoLidas > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {naoLidas}
                  </span>
                )}
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="w-80">
            <div className="flex items-center justify-between px-2 py-1.5">
              <span className="text-sm font-semibold">Notificações</span>
              {notificacoes.length > 0 && (
                <button
                  onClick={limpar}
                  className="text-xs text-muted-foreground hover:underline"
                >
                  Limpar
                </button>
              )}
            </div>
            <DropdownMenuSeparator />

            {notificacoes.length === 0 ? (
              <p className="px-2 py-6 text-center text-xs text-muted-foreground">
                Nenhuma notificação por enquanto.
              </p>
            ) : (
              notificacoes.map((n) => (
                <DropdownMenuItem
                  key={n.id}
                  onClick={() => abrirNotificacao(n)}
                  className={`items-start gap-3 py-3 ${n.lida ? "opacity-60" : ""}`}
                >
                  {n.imagem && (
                    <img
                      src={n.imagem}
                      alt=""
                      className="size-10 shrink-0 rounded-md object-cover"
                    />
                  )}
                  <p className="flex-1 text-xs leading-snug">{n.texto}</p>
                  {n.video ? (
                    <Play className="mt-1 size-4 shrink-0" />
                  ) : (
                    <ArrowRight className="mt-1 size-4 shrink-0" />
                  )}
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* NOME */}
        <div className="hidden flex-col items-end sm:flex">
          <span className="max-w-32 truncate text-sm font-bold select-none">
            {usuario?.nome ?? "—"}
          </span>
          <span className="self-end text-xs text-gray-600 select-none">
            {usuario?.papel === "ADMIN" ? "Administrador" : "Operador"}
          </span>
        </div>

        {/* AVATAR */}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="icon" className="rounded-full">
                <Avatar>
                  <AvatarImage
                    src="https://github.com/shadcn.png"
                    alt="shadcn"
                  />
                </Avatar>
              </Button>
            }
          />
          <DropdownMenuContent className="w-36">
            <DropdownMenuGroup>
              <DropdownMenuItem className="focus:bg-secondary focus:text-primary not-data-[variant=destructive]:focus:**:text-primary">
                <Link
                  href="/configuracoes"
                  className="flex w-full items-center gap-2"
                >
                  <Settings2 />
                  <span>Configurações</span>
                </Link>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem variant="destructive" onClick={sair}>
                Sair
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <Dialog
        open={!!videoAberto}
        onOpenChange={(o) => !o && setVideoAberto(null)}
      >
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Como importar seus dados</DialogTitle>
          </DialogHeader>
          {videoAberto && (
            <div className="aspect-video w-full overflow-hidden rounded-md">
              <iframe
                src={videoAberto}
                title="Vídeo de boas-vindas"
                className="h-full w-full"
                allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </header>
  );
};

export default Navbar;
