import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllMasteryIds, getLetterMasteryData } from "@/data/masteryData";
import LearnLetterClient from "@/components/learn/LearnLetterClient";

interface LearnPageProps {
  params: Promise<{ letter: string }>;
}

export async function generateStaticParams() {
  return getAllMasteryIds().map((letter) => ({ letter }));
}

export async function generateMetadata({ params }: LearnPageProps): Promise<Metadata> {
  const { letter } = await params;
  const data = getLetterMasteryData(letter);

  if (!data) {
    return {
      title: "Letter Not Found — 3D Tajweed Studio",
    };
  }

  return {
    title: `Learn ${data.tag} — 4-Stage Tajweed Mastery`,
    description: `Master the Makhraj and Sifat of Arabic letter ${data.tag} with interactive sorting, 3D vocal-tract matching, ear training, Quranic word hunt, and voice self-check.`,
  };
}

export default async function LearnLetterPage({ params }: LearnPageProps) {
  const { letter } = await params;
  const data = getLetterMasteryData(letter);

  if (!data) {
    notFound();
  }

  return <LearnLetterClient data={data} />;
}
