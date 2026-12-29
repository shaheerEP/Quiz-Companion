"use client";

import { useState, useRef, useEffect, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Sun, Moon, Monitor, Check, GraduationCap, AudioLines, BookOpen, Box } from "lucide-react";
import { useTheme, type ThemeMode } from "@/context/ThemeContext";
import { useTeacherMode } from "@/context/TeacherModeContext";
import styles from "./Navbar.module.css";

const sections = [
  { href: "/", label: "Makhraj", icon: Box },
  { href: "/sifat", label: "Sifat", icon: AudioLines },
  { href: "/rules", label: "Tajweed Rules", icon: BookOpen },
];
const themeOptions = [
  { mode: "light", label: "Light", icon: Sun },
  { mode: "dark", label: "Dark", icon: Moon },
  { mode: "system", label: "System", icon: Monitor },
] as const;

export default function Navbar({ children }: { children?: ReactNode }) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { teacherMode, toggleTeacherMode } = useTeacherMode();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (e: Event) => {
      if (!menu.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const applyTheme = (mode: ThemeMode) => {
    setTheme(mode);
    setOpen(false);
    trigger.current?.focus();
  };

  return (
    <header className={styles.header} dir="ltr">
      <div className={styles.inner}>
        <Link href="/" className={styles.brand}>
          <Image src="/logo.png" alt="" width={45} height={34} priority />
          <span>Tajweed <b>Studio</b></span>
        </Link>
        <nav aria-label="Primary sections" className={styles.sections}>
          {sections.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href}
              aria-current={pathname === href || (href === "/" && pathname.startsWith("/learn/")) ? "page" : undefined}>
              <Icon size={17} />{label}
            </Link>
          ))}
        </nav>
        <div className={styles.actions}>
          <button type="button" role="switch" aria-checked={teacherMode} aria-label="Teacher mode"
            onClick={toggleTeacherMode} title="Teacher mode unlocks all practice stages" className={styles.teacher}>
            <GraduationCap size={18} /><span>Teacher</span><i />
          </button>
          {children}
          <div className="relative" ref={menu}>
            <button type="button" ref={trigger} aria-expanded={open} onClick={() => setOpen(!open)}
              title={`Theme: ${theme}`} aria-label="Toggle theme selection" className={styles.theme}>
              {resolvedTheme === "dark" ? <Moon size={18} /> : <Sun size={19} />}
            </button>
            {open && (
              <div className={styles.menu}>
                {themeOptions.map(({ mode, label, icon: Icon }) => (
                  <button key={mode} type="button" aria-pressed={mode === theme} onClick={() => applyTheme(mode)}>
                    <Icon size={16} />{label}{mode === theme && <Check size={15} className="ml-auto" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
