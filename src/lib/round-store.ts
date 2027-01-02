import mongoose from "mongoose";
import type { Round } from "./rounds";

export type Room = Pick<Round, "game" | "prompt" | "options" | "revealed" | "id"> & {
  _id: string;
  roster: string[];
  answers: Record<string, number>;
  correct: number;
  until: Date;
};

export function rooms() {
  return mongoose.connection.db!.collection<Room>("live_rounds");
}

export function visibleRound(room: Room, studentId?: string): Round {
  const { id, game, prompt, options, roster, answers, correct, revealed } = room;
  const answered = Object.keys(answers);
  return {
    id, game, prompt, options, total: roster.length, count: answered.length, revealed,
    ...(revealed && { correct }),
    ...(studentId ? { answer: answers[studentId] } : { roster, answered }),
  };
}

export async function currentRound(teacherId: string, studentId?: string) {
  const room = await rooms().findOne({ _id: teacherId, until: { $gt: new Date() } });
  if (!room || (studentId && !room.roster.includes(studentId))) return null;
  return visibleRound(room, studentId);
}
