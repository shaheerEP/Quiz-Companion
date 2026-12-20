"use client";

import React, { createContext, useContext, useCallback, useSyncExternalStore } from "react";

interface TeacherModeContextValue {
  teacherMode: boolean;
  setTeacherMode: (next: boolean) => void;
  toggleTeacherMode: () => void;
}

const TEACHER_MODE_KEY = "tajweed_teacher_mode";
const listeners = new Set<() => void>();
let cachedSnapshot = false;
let initialized = false;

function readTeacherMode(): boolean {
  if (typeof window === "undefined") return false;
  if (!initialized) {
    initialized = true;
    try {
      cachedSnapshot = window.localStorage.getItem(TEACHER_MODE_KEY) === "1";
    } catch {
      cachedSnapshot = false;
    }
  }
  return cachedSnapshot;
}

function subscribeTeacherMode(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function getServerSnapshot(): boolean {
  return false;
}

function writeTeacherMode(next: boolean): void {
  cachedSnapshot = next;
  initialized = true;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(TEACHER_MODE_KEY, next ? "1" : "0");
    } catch {}
  }
  listeners.forEach((cb) => cb());
}

const TeacherModeContext = createContext<TeacherModeContextValue>({
  teacherMode: false,
  setTeacherMode: () => {},
  toggleTeacherMode: () => {},
});

export function TeacherModeProvider({ children }: { children: React.ReactNode }) {
  const teacherMode = useSyncExternalStore(
    subscribeTeacherMode,
    readTeacherMode,
    getServerSnapshot
  );

  const setTeacherMode = useCallback((next: boolean) => {
    writeTeacherMode(next);
  }, []);

  const toggleTeacherMode = useCallback(() => {
    writeTeacherMode(!readTeacherMode());
  }, []);

  return (
    <TeacherModeContext.Provider value={{ teacherMode, setTeacherMode, toggleTeacherMode }}>
      {children}
    </TeacherModeContext.Provider>
  );
}

export function useTeacherMode() {
  return useContext(TeacherModeContext);
}
