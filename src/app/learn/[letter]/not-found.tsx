import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";

export default function LearnLetterNotFound() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-950 text-slate-800 dark:text-gray-100 flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-3xl p-6 text-center shadow-sm flex flex-col items-center gap-4">
          <span className="arabic-font text-5xl font-bold text-slate-400">؟</span>
          <h1 className="text-xl font-black text-slate-900 dark:text-white">
            Letter Lesson Not Found
          </h1>
          <p className="text-sm text-slate-600 dark:text-gray-300">
            Please choose one of the 28 Arabic letters from the main Tajweed Studio grid.
          </p>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center gap-2 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Letters</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
