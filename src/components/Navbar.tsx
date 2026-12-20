"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Sun,
  Moon,
  Monitor,
  Check,
  GraduationCap,
  Volume2,
  Sparkles,
  BookOpen,
} from "lucide-react";
import { useTheme, ThemeMode } from "@/context/ThemeContext";
import { useTeacherMode } from "@/context/TeacherModeContext";

export default function Navbar() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { teacherMode, toggleTeacherMode } = useTeacherMode();
  const pathname = usePathname();
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const themeMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target as Node)) {
        setIsThemeMenuOpen(false);
      }
    };
    if (isThemeMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isThemeMenuOpen]);

  const themeOptions: { mode: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { mode: "light", label: "Light", icon: <Sun className="w-4 h-4 text-amber-500" /> },
    { mode: "dark", label: "Dark", icon: <Moon className="w-4 h-4 text-indigo-400" /> },
    { mode: "system", label: "System", icon: <Monitor className="w-4 h-4 text-slate-500 dark:text-slate-400" /> },
  ];

  const currentThemeIcon =
    theme === "light" ? <Sun className="w-4 h-4 text-amber-500" /> :
    theme === "dark" ? <Moon className="w-4 h-4 text-indigo-400" /> :
    resolvedTheme === "dark" ? <Moon className="w-4 h-4 text-indigo-400" /> :
    <Sun className="w-4 h-4 text-amber-500" />;

  const isRules = pathname.startsWith("/rules");
  const isSifat = pathname.startsWith("/sifat");
  const isMakhraj = !isRules && !isSifat;

  const navTabs = [
    {
      href: "/",
      label: "Makhraj",
      active: isMakhraj,
      icon: Volume2,
    },
    {
      href: "/sifat",
      label: "Sifat",
      active: isSifat,
      icon: Sparkles,
    },
    {
      href: "/rules",
      label: "Tajweed Rules",
      active: isRules,
      icon: BookOpen,
    },
  ];

  return (
    <nav className="bg-white/95 dark:bg-gray-950/95 border-b border-slate-200/80 dark:border-gray-800 text-slate-800 dark:text-white backdrop-blur-md relative z-50">
      <div className="max-w-[1500px] mx-auto px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="bg-white dark:bg-slate-100 px-1.5 py-1 rounded-xl shadow-xs border border-slate-200/80 dark:border-white/15 group-hover:scale-105 transition-transform flex items-center justify-center">
            <Image
              src="/logo.png"
              alt="Tajweed Studio Logo"
              width={32}
              height={24}
              className="w-7 h-5 object-contain"
              priority
            />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
              Tajweed Studio
            </span>
          </div>
        </Link>

        {/* 3 Clear Top-Level Tabs */}
        <div
          role="navigation"
          aria-label="Primary sections"
          className="order-3 md:order-2 w-full md:w-auto flex items-center justify-center"
        >
          <div className="w-full md:w-auto flex md:inline-flex items-center p-1 bg-slate-100/90 dark:bg-gray-900 rounded-2xl border border-slate-200/80 dark:border-gray-800 text-[11px] sm:text-xs font-bold gap-1">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  aria-current={tab.active ? "page" : undefined}
                  className={`flex-1 md:flex-none px-2.5 sm:px-4 py-2 rounded-xl transition-all flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap ${
                    tab.active
                      ? "bg-white dark:bg-gray-800 text-emerald-700 dark:text-emerald-300 shadow-xs border border-slate-200/60 dark:border-gray-700 font-black"
                      : "text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right Controls: Teacher Mode + Theme */}
        <div className="order-2 md:order-3 flex items-center gap-2 shrink-0">
          <button
            type="button"
            role="switch"
            aria-checked={teacherMode}
            onClick={toggleTeacherMode}
            title="Teacher Mode lets you jump to any stage, rule, or practice widget"
            className={`px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer select-none ${
              teacherMode
                ? "bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 shadow-xs"
                : "bg-slate-100/80 dark:bg-gray-800/80 border-slate-200/70 dark:border-gray-700 text-slate-600 dark:text-gray-300 hover:bg-slate-200/70 dark:hover:bg-gray-800"
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Teacher</span>
            <span
              className={`w-6 h-3.5 rounded-full p-0.5 transition-colors flex items-center ${
                teacherMode
                  ? "bg-indigo-600 justify-end"
                  : "bg-slate-300 dark:bg-gray-600 justify-start"
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-white shadow-xs" />
            </span>
          </button>

          <div className="relative" ref={themeMenuRef}>
            <button
              type="button"
              onClick={() => setIsThemeMenuOpen(!isThemeMenuOpen)}
              title={`Theme: ${theme}`}
              aria-label="Toggle theme selection"
              className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-gray-800/80 hover:bg-slate-200 dark:hover:bg-gray-700 text-slate-600 dark:text-gray-300 flex items-center justify-center border border-slate-200/60 dark:border-gray-700 transition-all active:scale-95"
            >
              {currentThemeIcon}
            </button>

            {isThemeMenuOpen && (
              <div className="absolute right-0 mt-2 w-36 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-slate-200 dark:border-gray-800 py-1.5 z-50">
                {themeOptions.map((opt) => (
                  <button
                    key={opt.mode}
                    type="button"
                    onClick={() => {
                      setTheme(opt.mode);
                      setIsThemeMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-bold transition-colors ${
                      theme === opt.mode
                        ? "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40"
                        : "text-slate-700 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-800"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {opt.icon}
                      <span>{opt.label}</span>
                    </div>
                    {theme === opt.mode && (
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 stroke-[3]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
