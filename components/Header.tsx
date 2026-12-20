"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { GUARDIAN_AGE } from "@/lib/legal";
import headerLogo from "../public/ods-quiz-wordmark-transparent.png";
import { OdsBand } from "./OdsBand";
import { type SessionEnd, useSession } from "./SessionProvider";
import {
  eyebrow,
  focusRing,
  loadIn,
  primaryButton,
  secondaryButton,
  surface,
} from "./styles";
import { ThemeToggle } from "./ThemeToggle";
import { UserIcon } from "./UserIcon";

const navItems = [
  { label: "Início", href: "/" },
  { label: "Quiz", href: "/quiz" },
  { label: "Iniciativas", href: "/initiatives" },
];

const iconButton = `grid size-10 shrink-0 place-items-center rounded-[var(--size-theme-toggle-radius)] border border-[var(--color-header-border)] bg-[var(--color-theme-toggle-background)] transition hover:border-[var(--color-link-hover)] hover:bg-[var(--color-theme-toggle-hover)] ${focusRing}`;

const barLink = `relative py-2 text-[length:var(--size-header-link-text)] font-semibold transition hover:text-[var(--color-link-hover)] after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-current aria-[current=page]:after:scale-x-100 motion-safe:after:transition-transform motion-safe:after:duration-300 ${focusRing}`;

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className: "size-4.5",
  "aria-hidden": true,
} as const;

const menuItemMotion =
  "motion-safe:animate-[slide_300ms_cubic-bezier(0.2,0.8,0.2,1)_both]";

function isCurrent(pathname: string, href: string) {
  return href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const menuButton = useRef<HTMLButtonElement>(null);
  // Tied to the pathname so any navigation closes the menu, including back/forward.
  const [menuPathname, setMenuPathname] = useState<string | null>(null);

  if (menuPathname !== null && menuPathname !== pathname) {
    setMenuPathname(null);
  }

  const isMenuOpen = menuPathname === pathname;
  const closeMenu = () => setMenuPathname(null);

  return (
    <header className="fixed inset-x-[var(--size-header-padding-x)] top-[var(--size-header-offset)] z-20 mx-auto max-w-[var(--size-header-nav-max-width)]">
      <nav
        aria-label="Principal"
        onKeyDown={(event) => {
          if (event.key === "Escape" && isMenuOpen) {
            closeMenu();
            menuButton.current?.focus();
          }
        }}
        className="relative flex max-h-[calc(100dvh-2*var(--size-header-offset))] flex-col overflow-hidden rounded-[var(--size-header-nav-radius)] border border-[var(--color-header-border)] bg-[var(--color-header-background)] px-[var(--size-header-nav-padding-x)] text-[var(--color-app-foreground)]"
      >
        <OdsBand className="absolute inset-x-0 top-0 h-1" />

        <div className="flex min-h-[var(--size-header-nav-height)] shrink-0 items-center justify-between gap-3 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-6">
          <Link
            href="/"
            aria-label="ODS Quiz, página inicial"
            onClick={closeMenu}
            className={`flex min-w-0 items-center justify-self-start rounded-sm ${focusRing}`}
          >
            <Logo />
          </Link>

          <ul className="hidden items-center gap-5 md:flex lg:gap-[var(--size-header-link-gap)]">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
                  className={barLink}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex shrink-0 items-center gap-2 justify-self-end">
            <AdminLink />
            <ProfileLink pathname={pathname} onNavigate={closeMenu} />
            <div className="hidden md:flex">
              <AuthArea pathname={pathname} />
            </div>
            <ThemeToggle className={iconButton} />
            <button
              ref={menuButton}
              type="button"
              aria-label={isMenuOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMenuPathname(isMenuOpen ? null : pathname)}
              className={`${iconButton} md:hidden`}
            >
              <span className="flex h-4 w-5 flex-col justify-between" aria-hidden="true">
                <span
                  className={`h-0.5 w-full rounded-full bg-current motion-safe:transition ${
                    isMenuOpen ? "translate-y-[0.44rem] rotate-45" : ""
                  }`}
                />
                <span
                  className={`h-0.5 w-full rounded-full bg-current motion-safe:transition ${
                    isMenuOpen ? "opacity-0" : ""
                  }`}
                />
                <span
                  className={`h-0.5 w-full rounded-full bg-current motion-safe:transition ${
                    isMenuOpen ? "-translate-y-[0.44rem] -rotate-45" : ""
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* The extra padding keeps focus rings inside the scroll area. */}
        <div
          id="mobile-navigation"
          hidden={!isMenuOpen}
          className="-mx-1 -mt-1 overflow-x-hidden overflow-y-auto overscroll-contain px-1 pt-1 pb-4 md:hidden"
        >
          <ul className="border-t border-[var(--color-header-border)]">
            {navItems.map((item, index) => {
              const current = isCurrent(pathname, item.href);

              return (
                <li
                  key={item.href}
                  className={`border-b border-[var(--color-header-border)] ${menuItemMotion}`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <Link
                    href={item.href}
                    onClick={closeMenu}
                    aria-current={current ? "page" : undefined}
                    className={`grid grid-cols-[2rem_1fr] items-baseline-last py-4 transition hover:text-[var(--color-link-hover)] ${focusRing}`}
                  >
                    <span
                      aria-hidden="true"
                      className="font-display text-sm font-extrabold tabular-nums text-[var(--color-muted)]"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>
                      {current ? (
                        <span aria-hidden="true" className={`mb-1.5 block ${eyebrow}`}>
                          Você está aqui
                        </span>
                      ) : null}
                      <span className="block font-display text-3xl font-extrabold leading-none tracking-[-0.01em] [font-stretch:85%]">
                        {item.label}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div
            className={`mt-4 grid gap-4 ${menuItemMotion}`}
            style={{ animationDelay: `${navItems.length * 50}ms` }}
          >
            <AdminLink onNavigate={closeMenu} inMenu />
            <AuthArea pathname={pathname} onNavigate={closeMenu} inMenu />
          </div>
        </div>
      </nav>

      <SessionEndedNotice />
    </header>
  );
}

function AuthArea({
  inMenu = false,
  onNavigate,
  pathname,
}: {
  inMenu?: boolean;
  onNavigate?: () => void;
  pathname: string;
}) {
  const { status, user, signOut } = useSession();

  if (status === "loading") {
    return null;
  }

  if (!user) {
    return (
      <Link
        href="/login"
        onClick={onNavigate}
        aria-current={pathname === "/login" ? "page" : undefined}
        className={inMenu ? `w-full ${primaryButton}` : barLink}
      >
        Faça seu login
      </Link>
    );
  }

  return (
    <div className="flex items-center justify-between gap-2">
      <span
        title={user.name}
        className="min-w-0 truncate text-[length:var(--size-header-link-text)] font-semibold md:max-lg:hidden lg:max-w-[11rem]"
      >
        Olá, {user.name}!
      </span>

      <button
        type="button"
        onClick={() => {
          signOut();
          onNavigate?.();
        }}
        aria-label="Sair da conta"
        title="Sair da conta"
        className={iconButton}
      >
        <svg {...iconProps}>
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>
    </div>
  );
}

function DashboardIcon() {
  return (
    <svg {...iconProps}>
      <rect width="7" height="9" x="3" y="3" rx="1" />
      <rect width="7" height="5" x="14" y="3" rx="1" />
      <rect width="7" height="9" x="14" y="12" rx="1" />
      <rect width="7" height="5" x="3" y="16" rx="1" />
    </svg>
  );
}

function AdminLink({
  inMenu = false,
  onNavigate,
}: {
  inMenu?: boolean;
  onNavigate?: () => void;
}) {
  const { user } = useSession();

  if (user?.role !== "admin") {
    return null;
  }

  return inMenu ? (
    <Link href="/admin" onClick={onNavigate} className={`w-full gap-3 ${secondaryButton}`}>
      <DashboardIcon />
      Painel administrativo
    </Link>
  ) : (
    // The open menu shows the full link on small screens.
    <div className="hidden md:flex">
      <Link
        href="/admin"
        aria-label="Painel administrativo"
        title="Painel administrativo"
        className={iconButton}
      >
        <DashboardIcon />
      </Link>
    </div>
  );
}

function showOnMount(dialog: HTMLDialogElement | null) {
  if (dialog && !dialog.open) {
    dialog.showModal();
  }
}

const sessionEndNotices: Record<SessionEnd, { title: string; text: string }> = {
  account_suspended: {
    title: "Sua conta foi suspensa",
    text: "A moderação do ODS Quiz suspendeu sua conta, por isso encerramos sua sessão. Enquanto a suspensão durar, não é possível entrar, enviar respostas do quiz nem cadastrar iniciativas.",
  },
  guardian_pending: {
    title: "Sua conta espera uma aprovação",
    text: "Sua conta só volta a funcionar depois que sua mãe, seu pai ou responsável legal aprovar, por isso encerramos sua sessão. Peça para essa pessoa entrar no ODS Quiz e aprovar sua conta no perfil dela.",
  },
  guardian_required: {
    title: "Sua conta precisa de um responsável",
    text: `Sua conta não está mais ligada a um responsável, por isso encerramos sua sessão. Quem tem menos de ${GUARDIAN_AGE} anos só usa o ODS Quiz com a aprovação da mãe, do pai ou responsável legal. Ao tentar entrar de novo, você pode indicar quem vai aprovar.`,
  },
};

function SessionEndedNotice() {
  const { ended, dismissEnded } = useSession();

  if (!ended) {
    return null;
  }

  const notice = sessionEndNotices[ended];

  return (
    <dialog
      ref={showOnMount}
      aria-labelledby="session-ended-title"
      aria-describedby="session-ended-description"
      onClose={dismissEnded}
      className={`m-auto w-[calc(100%-2rem)] max-w-md overflow-y-auto p-0 text-[var(--color-app-foreground)] backdrop:bg-black/70 ${surface} ${loadIn}`}
    >
      <OdsBand className="h-1.5" />
      <div className="p-6 sm:p-8">
        <h2 id="session-ended-title" className="text-2xl font-extrabold [font-stretch:85%]">
          {notice.title}
        </h2>
        <p id="session-ended-description" className="mt-2 text-[var(--color-muted)]">
          {notice.text}
        </p>
        <form method="dialog">
          <button type="submit" className={`mt-6 w-full ${primaryButton}`}>
            Entendi
          </button>
        </form>
      </div>
    </dialog>
  );
}

function ProfileLink({
  onNavigate,
  pathname,
}: {
  onNavigate: () => void;
  pathname: string;
}) {
  const { user } = useSession();

  if (!user) {
    return null;
  }

  return (
    <Link
      href="/profile"
      onClick={onNavigate}
      aria-current={isCurrent(pathname, "/profile") ? "page" : undefined}
      aria-label="Seu perfil"
      title="Seu perfil"
      className={`${iconButton} aria-[current=page]:border-[var(--color-link-hover)] aria-[current=page]:text-[var(--color-link-hover)]`}
    >
      <UserIcon className="size-4.5" />
    </Link>
  );
}

function Logo() {
  return (
    <Image
      src={headerLogo}
      alt="ODS Quiz"
      preload
      sizes="96px"
      className="h-[var(--size-header-logo-height)] w-[var(--size-header-logo-width)] object-contain [filter:var(--filter-header-logo)]"
    />
  );
}
