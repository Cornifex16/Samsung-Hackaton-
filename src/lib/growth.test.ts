import assert from 'node:assert/strict';
import test from 'node:test';
import { SYNTHETIC_COMPANIES, SYNTHETIC_TALENTS } from '../data/synthetic';
import { buildPreparation } from './preparation';
import { suggestSkills } from './discover';
import { simulateSkill } from './opportunitySimulator';

const talent = SYNTHETIC_TALENTS.find((item) => item.id === 'tal-desde-cero')!;
const company = SYNTHETIC_COMPANIES.find((item) => item.id === 'pyme-datawise')!;

test('preparation offers practice for an actual missing requirement and always permits conversation', () => {
  const actions = buildPreparation(company, talent);
  assert.ok(actions.some((action) => action.kind === 'practice'));
  assert.equal(actions.at(-1)?.kind, 'conversation');
  assert.ok(actions.length <= 3);
});

test('preparation does not invent a skill gap when no skills are required', () => {
  const actions = buildPreparation({ ...company, requiredSkills: [], customSkills: [], needDescription: 'Apoyar al equipo durante el día.' }, talent);
  assert.ok(actions.every((action) => action.kind !== 'practice'));
  assert.ok(actions.some((action) => action.kind === 'conversation'));
});

test('discovery suggests unique skills only for selected activities', () => {
  assert.deepEqual(suggestSkills([]), []);
  assert.deepEqual(suggestSkills(['organizar', 'organizar', 'atender']), ['inventario', 'admin', 'atencion']);
});

test('simulation calculates from a copy and rejects unknown skills', () => {
  const before = JSON.stringify(talent);
  const result = simulateSkill(company, talent, 'python');
  assert.ok(result);
  assert.ok(result.simulated >= result.current);
  assert.equal(JSON.stringify(talent), before);
  assert.equal(simulateSkill(company, talent, 'unknown'), null);
});
