import type { CompanyProfile } from '../types';

export type OpeningInfo = {
  acceptsNoExperience: boolean;
  declaresLearning: boolean;
};

export function openingInfo(company: CompanyProfile): OpeningInfo {
  return {
    acceptsNoExperience: company.experience === 'Sin experiencia previa',
    declaresLearning: company.offers.includes('Aprendizaje'),
  };
}

export function openToBeginners<T extends { company: CompanyProfile }>(ranked: T[]): T[] {
  return ranked.filter((item) => openingInfo(item.company).acceptsNoExperience);
}
