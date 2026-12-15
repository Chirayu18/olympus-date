import { describe, it, expect } from 'vitest';
import { bingoLines, claim, gods, quiz, seededCard, trivia, seaTrivia } from '../src/content';
import { clockMs, initial, reduce, visible } from '../src/engine';
describe('the demigod quest', () => {
  it('has meaningful weighted outcomes for every god', () => {
    for (let g = 0; g < gods.length; g++) {
      const answers = quiz.map((q) =>
        q.options.reduce((best, o, i) => (o.weights[g] > q.options[best].weights[g] ? i : best), 0),
      );
      expect(claim(answers).name).toBe(gods[g].name);
    }
  });
  it('keeps sealed romantic answers out of the other snapshot', () => {
    let s = initial('test');
    s = reduce(s, 'chirayu', { type: 'stage', value: 5 });
    s = reduce(s, 'chirayu', { type: 'submit', key: 'hearts', value: ['private'] });
    expect(visible(s, 'chavi').submissions.chirayu.hearts).toBeUndefined();
    s = reduce(s, 'chavi', { type: 'submit', key: 'hearts', value: [null] });
    expect(visible(s, 'chavi').submissions.chirayu.hearts).toEqual(['private']);
  });
  it('only lets the host advance and open trivia after both submissions', () => {
    let s = initial('test');
    expect(() => reduce(s, 'chavi', { type: 'stage', value: 9 })).toThrow();
    s = reduce(s, 'chirayu', { type: 'stage', value: 4 });
    expect(() => reduce(s, 'chirayu', { type: 'cursor', key: 'trivia', value: 1 })).toThrow();
    s = reduce(s, 'chirayu', { type: 'submit', key: 'trivia:0', value: 0 });
    s = reduce(s, 'chavi', { type: 'submit', key: 'trivia:0', value: 1 });
    expect(reduce(s, 'chirayu', { type: 'cursor', key: 'trivia', value: 1 }).cursors.trivia).toBe(
      1,
    );
  });
  it('does not count down negative elapsed time during the five-second start', () => {
    expect(clockMs({ started: 10000, running: true, elapsed: 0 }, 5000)).toBe(0);
    expect(clockMs({ started: 10000, running: true, elapsed: 2000 }, 13000)).toBe(5000);
  });
  it('shuffles reproducibly, with 16 unique squares and different partner cards', () => {
    const a = seededCard('room:0:chirayu');
    expect(a).toEqual(seededCard('room:0:chirayu'));
    expect(new Set(a).size).toBe(16);
    expect(a).not.toEqual(seededCard('room:0:chavi'));
    expect(bingoLines([0, 1, 2, 3])).toBe(1);
    expect(bingoLines(Array.from({ length: 16 }, (_, i) => i))).toBe(10);
  });
  it('has twelve first-film questions and a separate optional second-film round', () => {
    expect(trivia).toHaveLength(12);
    expect(seaTrivia).toHaveLength(4);
    for (const q of [...trivia, ...seaTrivia]) expect(q.options[q.answer]).toBeTruthy();
  });
  it('resets room progress and drafts while retaining host customisation', () => {
    let s = initial('test');
    s.settings.messages = ['custom'];
    s = reduce(s, 'chirayu', { type: 'stage', value: 9 });
    s = reduce(s, 'chirayu', { type: 'reset' });
    expect(s.stage).toBe(0);
    expect(s.completedAt).toBeUndefined();
    expect(s.settings.messages).toEqual(['custom']);
    expect(s.submissions.chirayu).toEqual({});
  });
});
