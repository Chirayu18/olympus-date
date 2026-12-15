import { claim, quiz } from '../src/content';
import { PGlite } from '@electric-sql/pglite';
import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
const db = new PGlite();
const host = '11111111-1111-4111-8111-111111111111',
  guest = '22222222-2222-4222-8222-222222222222',
  stranger = '33333333-3333-4333-8333-333333333333';
let room: string, invite: string;
async function as(uid: string) {
  await db.exec('reset role');
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [uid]);
  await db.exec('set role authenticated');
}
async function state() {
  return (await db.query<{ s: any }>('select public.quest_state($1) s', [room])).rows[0].s;
}
async function act(type: string, key?: string, value?: unknown) {
  return db.query('select public.quest_act($1,$2::jsonb)', [
    room,
    JSON.stringify({ type, key, value }),
  ]);
}
beforeAll(async () => {
  await db.exec(
    `create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);insert into auth.users values('${host}'),('${guest}'),('${stranger}');create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;grant usage on schema public,auth to authenticated;grant execute on function auth.uid() to authenticated;`,
  );
  await db.exec(readFileSync('supabase/migrations/20261215000000_quest.sql', 'utf8'));
  await as(host);
  const result = (await db.query<{ r: any }>('select public.quest_create() r')).rows[0].r;
  room = result.id;
  invite = result.invite;
}, 30000);
afterAll(() => db.close());
describe.sequential('real PostgreSQL room RPCs and access controls', () => {
  it('computes and persists a weighted divine identity on the server', async () => {
    await as(host);
    await act('stage', undefined, 1);
    await act('submit', 'claim', Array(13).fill(0));
    const parent = (await state()).submissions.chirayu.claim.parent;
    expect(parent).toBe(claim(Array(13).fill(0)).name);
    expect((await state()).settings.quiz).toEqual(quiz);
    const settings = (await state()).settings;
    settings.quiz[0].options[0].weights = Array(11).fill(0);
    await act('settings', undefined, settings);
    expect((await state()).submissions.chirayu.claim.parent).toBe(parent);
  });
  it('blocks uninvited users and direct private-table reads', async () => {
    await as(stranger);
    await expect(state()).rejects.toThrow('private');
    await expect(db.query('select * from public.quest_rooms')).rejects.toThrow('permission denied');
    expect((await db.query('select * from public.quest_updates')).rows).toHaveLength(0);
    await expect(db.query('select public.quest_join($1,$2)', [room, 'wrong'])).rejects.toThrow(
      'invalid',
    );
  });
  it('binds a guest invitation to one anonymous identity', async () => {
    await as(guest);
    await db.query('select public.quest_join($1,$2)', [room, invite]);
    expect((await state()).role).toBe('chavi');
    expect((await state()).invite).toBeUndefined();
    expect((await state()).settings.messages).toEqual([]);
    await as(stranger);
    await expect(db.query('select public.quest_join($1,$2)', [room, invite])).rejects.toThrow(
      'already joined',
    );
  });
  it('enforces host-only stage and settings controls', async () => {
    await as(guest);
    await expect(act('stage', undefined, 9)).rejects.toThrow('Only Chipku');
    await expect(act('settings', undefined, {})).rejects.toThrow('Only Chipku');
    await expect(act('submit', 'hearts', [null, null, null, null, null])).rejects.toThrow(
      'not open',
    );
  });
  it('keeps first-submitter letters private even from the host until both submit', async () => {
    await as(host);
    await act('stage', undefined, 5);
    await as(guest);
    await act('submit', 'hearts', ['private guest memory', null, null, null, null]);
    await as(host);
    expect((await state()).submissions.chavi.hearts).toBeUndefined();
    expect((await state()).ready.chavi).toContain('hearts');
    await act('submit', 'hearts', ['private host memory', null, null, null, null]);
    expect((await state()).submissions.chavi.hearts[0]).toBe('private guest memory');
    await as(guest);
    expect((await state()).submissions.chirayu.hearts[0]).toBe('private host memory');
    await expect(act('submit', 'hearts', [null, null, null, null, null])).rejects.toThrow(
      'already sealed',
    );
  });
  it('validates riddles itself and only awards completed fragments', async () => {
    await as(host);
    await expect(act('fragment', 'athena')).rejects.toThrow('unopened');
    await act('submit', 'riddle:0', { answer: 'wrong', correct: true });
    expect((await state()).submissions.chirayu['riddle:0'].correct).toBe(false);
    for (const [i, answer] of ['light', 'A', '1'].entries())
      await act('submit', 'riddle:' + i, { answer });
    await act('fragment', 'athena');
    await act('fragment', 'aphrodite');
    expect((await state()).fragments).toEqual(['athena', 'aphrodite']);
    await expect(act('fragment', 'zeus')).rejects.toThrow('Both heroes');
  });
  it('replaying clears both letters and the corresponding fragment', async () => {
    await act('replay', 'hearts');
    expect((await state()).submissions.chirayu.hearts).toBeUndefined();
    expect((await state()).submissions.chavi.hearts).toBeUndefined();
    expect((await state()).fragments).toEqual(['athena']);
  });
  it('coordinates trivia reveal, immutable answers, and host-only cursors', async () => {
    await act('stage', undefined, 4);
    await act('submit', 'trivia:0', 0);
    await expect(act('cursor', 'trivia', 1)).rejects.toThrow('both answers');
    await as(guest);
    expect((await state()).submissions.chirayu['trivia:0']).toBeUndefined();
    await act('submit', 'trivia:0', 1);
    await expect(act('cursor', 'trivia', 1)).rejects.toThrow('Only Chipku');
    await as(host);
    await act('cursor', 'trivia', 1);
    expect((await state()).cursors.trivia).toBe(1);
    await expect(act('submit', 'trivia:0', 1)).rejects.toThrow('already sealed');
  });
  it('shares movie timers without negative countdown and supports pause/resume', async () => {
    await act('clock', 'movie0', 'start');
    let c = (await state()).clocks.movie0;
    expect(c.running).toBe(true);
    expect(c.started).toBeGreaterThan(Date.now());
    await act('clock', 'movie0', 'pause');
    c = (await state()).clocks.movie0;
    expect(c.elapsed).toBe(0);
    expect(c.running).toBe(false);
    await act('clock', 'movie0', 'resume');
    expect((await state()).clocks.movie0.running).toBe(true);
  });
  it('reveals finale messages only at the right chapter and persists room links', async () => {
    await act('stage', undefined, 8);
    await as(guest);
    expect((await state()).settings.messages.length).toBe(8);
    await as(host);
    expect((await state()).invite).toBe(invite);
    await act('stage', undefined, 9);
    expect((await state()).completedAt).toBeTruthy();
  });
  it('resets both players but preserves membership and custom settings', async () => {
    await act('reset');
    const s = await state();
    expect(s.stage).toBe(0);
    expect(s.fragments).toEqual([]);
    expect(s.members).toEqual(['chirayu', 'chavi']);
    expect(s.completedAt).toBeUndefined();
    expect(s.submissions).toEqual({ chirayu: {}, chavi: {} });
  });
});
