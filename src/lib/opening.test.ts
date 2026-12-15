import assert from 'node:assert/strict';
import test from 'node:test';
import { openingInfo, openToBeginners } from './opening';
import type { CompanyProfile } from '../types';

const base = {
  id: 'a', name: 'A', experience: 'Sin experiencia previa', offers: [],
} as unknown as CompanyProfile;

test('opening depends only on declared experience and learning', () => {
  assert.deepEqual(openingInfo(base), { acceptsNoExperience: true, declaresLearning: false });
  assert.deepEqual(openingInfo({ ...base, offers: ['Aprendizaje'] }), { acceptsNoExperience: true, declaresLearning: true });
  assert.deepEqual(openingInfo({ ...base, experience: 'Proyectos o autoaprendizaje', offers: ['Aprendizaje'] }), { acceptsNoExperience: false, declaresLearning: true });
});

test('beginner opportunities include low score matches without changing order', () => {
  const ranked: { company: CompanyProfile; match: { score: number } }[] = [
    { company: { ...base, id: 'closed', experience: 'Proyectos o autoaprendizaje' }, match: { score: 90 } },
    { company: { ...base, id: 'open' }, match: { score: 10 } },
  ];
  assert.deepEqual(openToBeginners(ranked).map((item) => item.company.id), ['open']);
  assert.equal(ranked.length, 2);
});
