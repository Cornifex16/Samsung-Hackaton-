import assert from 'node:assert/strict';
import test from 'node:test';
import { SYNTHETIC_COMPANIES, SYNTHETIC_TALENTS } from '../data/synthetic';
import { computeMatch, rankCompaniesForTalent } from './matching';

test('a profile from zero receives finite results without changing its arrays', () => {
  const talent = SYNTHETIC_TALENTS.find((item) => item.id === 'tal-desde-cero');
  assert.ok(talent);
  const before = JSON.stringify(talent);
  const ranked = rankCompaniesForTalent(talent, SYNTHETIC_COMPANIES);
  assert.equal(ranked.length, SYNTHETIC_COMPANIES.length);
  ranked.forEach(({ match }) => {
    assert.ok(Number.isFinite(match.score));
    assert.ok(match.score >= 0 && match.score <= 100);
    assert.equal(match.breakdown.evidence, 0);
  });
  assert.equal(JSON.stringify(talent), before);
});

test('matching is deterministic for an existing pair', () => {
  const talent = SYNTHETIC_TALENTS.find((item) => item.id === 'tal-camila');
  const company = SYNTHETIC_COMPANIES.find((item) => item.id === 'pyme-datawise');
  assert.ok(talent && company);
  assert.deepEqual(computeMatch(company, talent), computeMatch(company, talent));
});

test('a company with no skill requirements uses a neutral skill component', () => {
  const talent = SYNTHETIC_TALENTS.find((item) => item.id === 'tal-desde-cero')!;
  const company = {
    ...SYNTHETIC_COMPANIES[0], requiredSkills: [], customSkills: [],
    needDescription: 'Se requiere apoyo general en las tareas del puesto.',
  };
  const result = computeMatch(company, talent);
  assert.equal(result.breakdown.skills, 50);
  assert.equal(result.matchedSkills.length, 0);
  assert.equal(result.missingSkills.length, 0);
  assert.match(result.narrative.talent.gaps[0], /Requisitos por definir/);
});
