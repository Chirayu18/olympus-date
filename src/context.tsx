import { createContext, useContext } from 'react';
import type { Action, QuestClient, Snapshot } from './engine';
import type { Role } from './content';
export type QuestContext = {
  s: Snapshot;
  role: Role;
  client: QuestClient;
  busy: boolean;
  act: (a: Action) => Promise<void>;
  notify: (message: string) => void;
};
export const Context = createContext<QuestContext | null>(null);
export function useQuest() {
  const c = useContext(Context);
  if (!c) throw Error('Quest not connected');
  return c;
}
