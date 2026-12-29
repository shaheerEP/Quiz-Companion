"use client";

import { useState } from "react";
import { ArrowDownUp, Check, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { LETTER_PRESETS, findPresetByLetter, type LetterPreset } from "@/data/tajweedData";
import { labels, type FlowLanguage } from "./flowText";
import styles from "./Studio.module.css";

const alphabet = Array.from("ءبتثجحخدذرزسشصضطظعغفقكلمنهوي", char => findPresetByLetter(char)!);

export function useLetterOrder(startWithAlphabet = false) {
  const [byAlphabet, setAlphabet] = useState(startWithAlphabet);
  return { letters: byAlphabet ? alphabet : LETTER_PRESETS, byAlphabet, setAlphabet };
}

type LetterOrder = ReturnType<typeof useLetterOrder>;

interface LetterSelection {
  order: LetterOrder;
  letter: LetterPreset;
  selectLetter: (letter: LetterPreset) => void;
  lang: FlowLanguage;
}

export function LetterArrows({ letter, selectLetter, lang, order }: LetterSelection) {
  const index = order.letters.indexOf(letter);
  const move = (offset: number) => {
    const count = order.letters.length;
    selectLetter(order.letters[(index + offset + count) % count]);
  };
  const prev = { en: "Previous letter", ar: "الحرف السابق", ml: "മുമ്പത്തെ അക്ഷരം" }[lang];
  const next = { en: "Next letter", ar: "الحرف التالي", ml: "അടുത്ത അക്ഷരം" }[lang];
  return (
    <div className={styles.arrows}>
      <button type="button" aria-label={prev} title={prev} onClick={() => move(-1)}><ChevronLeft size={17} /></button>
      <button type="button" aria-label={next} title={next} onClick={() => move(1)}><ChevronRight size={17} /></button>
    </div>
  );
}

export function MobileLetterPicker(props: LetterSelection) {
  const { letter, lang, selectLetter, order } = props;
  return (
    <div className={styles.mobileLetters}>
      <label>
        <b className="arabic-font text-2xl">{letter.letter}</b>
        {letter[lang]?.title ?? letter.en.title}<ChevronDown size={15} />
        <select value={letter.id} aria-label={labels.letters[lang]} onChange={e => {
          const match = LETTER_PRESETS.find(item => item.id === e.target.value);
          if (match) selectLetter(match);
        }}>
          {order.letters.map(item => <option key={item.id} value={item.id}>{item[lang]?.title ?? item.en.title}</option>)}
        </select>
      </label>
      <LetterArrows {...props} />
    </div>
  );
}

export function LetterPicker({ letter, selectLetter, lang, masteredIds, flow, order }: LetterSelection & {
  masteredIds?: string[]; flow?: boolean;
}) {
  const { byAlphabet, setAlphabet, letters } = order;
  const orderLabel = { en: "Letter order", ar: "ترتيب الحروف", ml: "അക്ഷരക്രമം" }[lang];
  return (
    <section className={styles.card}>
      <div className={styles.sectionHead}>
        <h2>{labels.letters[lang]}</h2>
        <label className={styles.sort}>
          <ArrowDownUp size={14} />
          <select aria-label={orderLabel} value={byAlphabet ? "alphabet" : "place"} onChange={e => setAlphabet(e.target.value === "alphabet")}>
            <option value="place">{{ en: "By makhraj", ar: "حسب المخرج", ml: "മഖ്റജ് ക്രമം" }[lang]}</option>
            <option value="alphabet">{{ en: "Alphabetical", ar: "أبجديًا", ml: "അക്ഷരക്രമം" }[lang]}</option>
          </select>
          <ChevronDown size={14} />
        </label>
      </div>
      <div className={styles.letters} dir="rtl">
        {letters.map(item => (
          <button type="button" key={item.id} title={item[lang]?.title ?? item.en.title}
            aria-pressed={item.id === letter.id} onClick={() => selectLetter(item)}>
            <span className="arabic-font text-2xl">{flow ? item.sukoonText : item.letter}</span>
            {masteredIds?.includes(item.id) && <Check size={11} strokeWidth={3} />}
          </button>
        ))}
      </div>
    </section>
  );
}
