import { expect, test } from 'vitest';
import { bacaArgumen } from '@/bersama/pesan-model';

test('argumen dibaca sebagai JSON, dan teks kosong berarti tanpa argumen', () => {
  expect(bacaArgumen('{"a":1}')).toEqual({ a: 1 });
  expect(bacaArgumen('')).toEqual({});
});

test('argumen yang terpotong melempar galat', () => {
  expect(() => bacaArgumen('{"a":')).toThrow(SyntaxError);
});
