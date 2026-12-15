import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { claim, quiz, defaultMessages, other, type QuizQuestion, type Role } from './content';
export type Value = Record<string, unknown>;
export type Clock = { started: number | null; elapsed: number; running: boolean };
export type Settings = {
  messages: string[];
  durations: { scavenger: number; music: number; drawing: number; trivia: number };
  quiz?: unknown;
  trivia?: unknown;
  seaTrivia?: unknown;
};
export type Snapshot = {
  id: string;
  stage: number;
  unlocked: number;
  revision: number;
  createdAt: string;
  completedAt?: string;
  settings: Settings;
  clocks: Record<string, Clock>;
  cursors: Record<string, number>;
  fragments: string[];
  submissions: Record<Role, Record<string, unknown>>;
  ready: Record<Role, string[]>;
  members: Role[];
  invite?: string;
  clockOffset?: number;
};
export type Action = {
  type: 'stage' | 'submit' | 'clock' | 'fragment' | 'settings' | 'reset' | 'replay' | 'cursor';
  key?: string;
  value?: unknown;
};
export const defaultSettings: Settings = {
  messages: defaultMessages,
  durations: { scavenger: 30, music: 60, drawing: 120, trivia: 0 },
};
export function initial(id: string): Snapshot {
  return {
    id,
    stage: 0,
    unlocked: 0,
    revision: 0,
    createdAt: new Date().toISOString(),
    settings: structuredClone(defaultSettings),
    clocks: {},
    cursors: {},
    fragments: [],
    submissions: { chirayu: {}, chavi: {} },
    ready: { chirayu: [], chavi: [] },
    members: ['chirayu'],
  };
}
export function visible(raw: Snapshot, role: Role): Snapshot {
  const s = structuredClone(raw);
  for (const k of Object.keys(s.submissions[other(role)])) {
    if (!s.ready[role].includes(k) && !k.startsWith('riddle:') && !k.startsWith('bingo:'))
      delete s.submissions[other(role)][k];
  }
  if (role !== 'chirayu') {
    delete s.invite;
    if (s.stage < 8) s.settings.messages = [];
  }
  return s;
}
export function clockMs(c: Clock | undefined, now = Date.now()) {
  return c ? c.elapsed + (c.running && c.started ? Math.max(0, now - c.started) : 0) : 0;
}
export function reduce(raw: Snapshot, role: Role, a: Action): Snapshot {
  const s = structuredClone(raw);
  const host = role === 'chirayu';
  if (a.type !== 'submit' && !host) throw Error('Only Chipku can steer the quest.');
  switch (a.type) {
    case 'submit': {
      if (!a.key) throw Error('Missing submission key');
      const k = a.key;
      const expected =
        k === 'claim'
          ? 1
          : k === 'character'
            ? 2
            : k === 'bingo:0'
              ? 3
              : k.startsWith('trivia:')
                ? 4
                : ['scavenger', 'music', 'drawing', 'hearts'].includes(k) || k.startsWith('riddle:')
                  ? 5
                  : k === 'bingo:1' || k.startsWith('seaTrivia:')
                    ? 7
                    : -1;
      if (s.stage !== expected)
        throw Error(
          'This activity is not open in the shared quest. Host previews are for exploring.',
        );
      if (s.ready[role].includes(k) && !k.startsWith('bingo:') && !k.startsWith('riddle:'))
        throw Error('Your answer is already sealed. Use host settings to replay.');
      s.submissions[role][a.key] =
        a.key === 'claim'
          ? {
              answers: a.value,
              parent: claim(a.value as number[], (s.settings.quiz || quiz) as QuizQuestion[]).name,
            }
          : a.value;
      if (!s.ready[role].includes(a.key)) s.ready[role].push(a.key);
      break;
    }
    case 'stage': {
      const n = Number(a.value);
      if (n < 0 || n > 9) throw Error('Unknown chapter');
      s.stage = n;
      s.unlocked = Math.max(s.unlocked, n);
      if (n === 9 && !s.completedAt) s.completedAt = new Date().toISOString();
      break;
    }
    case 'clock': {
      const k = a.key!;
      const c = s.clocks[k] || { elapsed: 0, started: null, running: false };
      if (a.value === 'reset') {
        s.clocks[k] = { elapsed: 0, started: null, running: false };
      } else if (a.value === 'start') {
        s.clocks[k] = { ...c, started: Date.now() + 5000, running: true };
      } else if (a.value === 'pause') {
        s.clocks[k] = { elapsed: clockMs(c), started: null, running: false };
      } else if (a.value === 'resume') {
        s.clocks[k] = { ...c, started: Date.now(), running: true };
      }
      break;
    }
    case 'cursor': {
      const index = s.cursors[a.key!] || 0;
      const key = a.key + ':' + index;
      if (!s.ready.chirayu.includes(key) || !s.ready.chavi.includes(key))
        throw Error('Wait for both answers.');
      s.cursors[a.key!] = Number(a.value);
      break;
    }
    case 'fragment':
      if (a.key && !s.fragments.includes(a.key)) s.fragments.push(a.key);
      break;
    case 'settings':
      s.settings = a.value as Settings;
      break;
    case 'replay': {
      const prefix = a.key!;
      if (['trivia:', 'seaTrivia:'].includes(prefix)) s.cursors[prefix.slice(0, -1)] = 0;
      const fragments: Record<string, string> = {
        scavenger: 'poseidon',
        'riddle:': 'athena',
        music: 'apollo',
        drawing: 'zeus',
        hearts: 'aphrodite',
      };
      if (fragments[prefix]) s.fragments = s.fragments.filter((f) => f !== fragments[prefix]);
      for (const r of ['chirayu', 'chavi'] as Role[]) {
        for (const k of Object.keys(s.submissions[r]))
          if (k.startsWith(prefix)) delete s.submissions[r][k];
        s.ready[r] = Object.keys(s.submissions[r]);
      }
      break;
    }
    case 'reset': {
      const next = initial(s.id);
      next.invite = s.invite;
      next.members = s.members;
      next.settings = s.settings;
      next.revision = s.revision + 1;
      return next;
    }
  }
  s.revision++;
  return s;
}
const prefix = 'olympus-demo-';
export class QuestClient {
  supabase: SupabaseClient | null = null;
  mode: 'demo' | 'live';
  role: Role;
  id: string;
  onChange: ((s: Snapshot) => void) | null = null;
  channel: BroadcastChannel | null = null;
  cleanup: (() => void) | null = null;
  constructor(mode: 'demo' | 'live', role: Role, id: string, url?: string, key?: string) {
    this.mode = mode;
    this.role = role;
    this.id = id;
    if (mode === 'live') {
      if (!url || !key)
        throw Error('Add a Supabase project in Connection settings to create a private room.');
      this.supabase = createClient(url, key);
    }
  }
  async connect(invite?: string) {
    if (this.mode === 'demo') {
      if (!localStorage.getItem(prefix + this.id))
        localStorage.setItem(prefix + this.id, JSON.stringify(initial(this.id)));
      if (this.role === 'chavi') {
        const raw = this.raw();
        if (!raw.members.includes('chavi')) {
          raw.members.push('chavi');
          localStorage.setItem(prefix + this.id, JSON.stringify(raw));
        }
      }
      this.channel = new BroadcastChannel(prefix + this.id);
      this.channel.onmessage = () => this.refresh();
      const listener = (e: StorageEvent) => {
        if (e.key === prefix + this.id) this.refresh();
      };
      window.addEventListener('storage', listener);
      this.cleanup = () => window.removeEventListener('storage', listener);
      return this.refresh();
    }
    const {
      data: { session },
    } = await this.supabase!.auth.getSession();
    if (!session) {
      const { error } = await this.supabase!.auth.signInAnonymously();
      if (error) throw error;
    }
    if (this.id === 'new') {
      const { data, error } = await this.supabase!.rpc('quest_create');
      if (error) throw error;
      this.id = data.id;
      invite = data.invite;
      sessionStorage.setItem('olympus-invite-' + this.id, invite!);
    } else if (invite && this.role === 'chavi') {
      const { error } = await this.supabase!.rpc('quest_join', {
        p_room: this.id,
        p_invite: invite,
      });
      if (error) throw error;
    }
    const ch = this.supabase!.channel('quest-' + this.id)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'quest_updates', filter: `id=eq.${this.id}` },
        () => {
          void this.refresh().catch(() => {});
        },
      )
      .subscribe();
    this.cleanup = () => {
      this.supabase!.removeChannel(ch);
    };
    return this.refresh();
  }
  raw(): Snapshot {
    return JSON.parse(localStorage.getItem(prefix + this.id)!);
  }
  async refresh() {
    let s: Snapshot;
    if (this.mode === 'demo') s = visible(this.raw(), this.role);
    else {
      const { data, error } = await this.supabase!.rpc('quest_state', { p_room: this.id });
      if (error) throw error;
      s = data;
      s.clockOffset = data.serverNow ? data.serverNow - Date.now() : 0;
      this.role = data.role;
      s.invite = data.invite || sessionStorage.getItem('olympus-invite-' + this.id) || undefined;
    }
    const epochKey = 'olympus-epoch-' + this.id;
    const oldEpoch = localStorage.getItem(epochKey);
    if (oldEpoch && oldEpoch !== s.createdAt) {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith('olympus-draft-' + this.id + '-')) localStorage.removeItem(key);
      }
    }
    localStorage.setItem(epochKey, s.createdAt);
    s.members = s.members || [];
    this.onChange?.(s);
    return s;
  }
  async act(a: Action) {
    if (this.mode === 'demo') {
      // Web Locks serialise writes from the two demo tabs.
      const save = () => {
        const s = reduce(this.raw(), this.role, a);
        localStorage.setItem(prefix + this.id, JSON.stringify(s));
        this.channel?.postMessage('update');
      };
      if (navigator.locks) await navigator.locks.request(prefix + this.id, save);
      else save();
      return this.refresh();
    }
    const { error } = await this.supabase!.rpc('quest_act', { p_room: this.id, p_action: a });
    if (error) throw error;
    return this.refresh();
  }
  close() {
    this.channel?.close();
    this.cleanup?.();
  }
}
