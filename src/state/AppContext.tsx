import React, { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { SYNTHETIC_COMPANIES, SYNTHETIC_TALENTS } from '../data/synthetic';
import type { CompanyProfile, Connection, ContactPayload, TalentProfile } from '../types';

const STORAGE_KEY = 'primerpega:state:v1';

interface PersistentState {
  talentProfile: TalentProfile | null;
  companyProfile: CompanyProfile | null;
  connections: Connection[];
}

interface AppContextValue extends PersistentState {
  hydrated: boolean;
  saveTalentProfile: (profile: TalentProfile) => void;
  saveCompanyProfile: (profile: CompanyProfile) => void;
  contactCompany: (company: CompanyProfile, payload: ContactPayload & { score: number }) => void;
  contactCandidate: (company: CompanyProfile, candidate: TalentProfile, payload: ContactPayload & { score: number }) => void;
  resetAll: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

function newId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function normalizeTalent(raw: TalentProfile): TalentProfile {
  return {
    ...raw,
    whatsapp: typeof raw.whatsapp === 'string' ? raw.whatsapp : '',
    email: typeof raw.email === 'string' ? raw.email : '',
    customSkills: raw.customSkills ?? [],
    achievements: raw.achievements ?? [],
  };
}

function normalizeCompany(raw: CompanyProfile): CompanyProfile {
  return {
    ...raw,
    whatsapp: typeof raw.whatsapp === 'string' ? raw.whatsapp : '',
    email: typeof raw.email === 'string' ? raw.email : '',
    customSkills: raw.customSkills ?? [],
    offers: raw.offers ?? [],
  };
}

function normalizeConnection(raw: unknown): Connection | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<Connection>;
  if (candidate.channel !== 'WhatsApp' && candidate.channel !== 'Correo') return null;
  if (!candidate.id || !candidate.companyId || !candidate.candidateId) return null;
  if (candidate.initiatedBy !== 'talento' && candidate.initiatedBy !== 'empresa') return null;
  return {
    id: candidate.id,
    companyId: candidate.companyId,
    companyName: candidate.companyName ?? '',
    roleTitle: candidate.roleTitle ?? '',
    candidateId: candidate.candidateId,
    candidateName: candidate.candidateName ?? '',
    initiatedBy: candidate.initiatedBy,
    lastContactBy: candidate.lastContactBy ?? candidate.initiatedBy,
    channel: candidate.channel,
    contactValue: candidate.contactValue ?? '',
    message: candidate.message ?? '',
    score: typeof candidate.score === 'number' ? candidate.score : 0,
    createdAt: candidate.createdAt ?? new Date().toISOString(),
  };
}

function upsertConnection(previous: Connection[], next: Connection): Connection[] {
  const index = previous.findIndex(
    (connection) => connection.companyId === next.companyId && connection.candidateId === next.candidateId,
  );
  if (index === -1) return [next, ...previous];
  const updated = {
    ...next,
    id: previous[index].id,
    initiatedBy: previous[index].initiatedBy,
    lastContactBy: next.lastContactBy,
  };
  const copy = [...previous];
  copy[index] = updated;
  return copy;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [talentProfile, setTalentProfile] = useState<TalentProfile | null>(null);
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile | null>(null);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && active) {
          const parsed = JSON.parse(raw) as Partial<PersistentState>;
          if (parsed.talentProfile) setTalentProfile(normalizeTalent(parsed.talentProfile));
          if (parsed.companyProfile) setCompanyProfile(normalizeCompany(parsed.companyProfile));
          if (Array.isArray(parsed.connections)) {
            setConnections(parsed.connections.map(normalizeConnection).filter((item): item is Connection => item !== null));
          }
        }
      } catch {
        // Si el almacenamiento local falla, la demo sigue funcionando en memoria.
      } finally {
        if (active) setHydrated(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const payload: PersistentState = { talentProfile, companyProfile, connections };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload)).catch(() => {
      // Sin persistencia disponible: seguimos en memoria.
    });
  }, [hydrated, talentProfile, companyProfile, connections]);

  const saveTalentProfile = useCallback((profile: TalentProfile) => {
    setTalentProfile(profile);
  }, []);

  const saveCompanyProfile = useCallback((profile: CompanyProfile) => {
    setCompanyProfile(profile);
  }, []);

  const contactCompany = useCallback(
    (company: CompanyProfile, payload: ContactPayload & { score: number }) => {
      if (!talentProfile) return;
      const contactValue = payload.channel === 'WhatsApp' ? company.whatsapp : company.email;
      const connection: Connection = {
        id: newId('conn'),
        companyId: company.id,
        companyName: company.name,
        roleTitle: company.roleTitle,
        candidateId: talentProfile.id,
        candidateName: talentProfile.name,
        initiatedBy: 'talento',
        lastContactBy: 'talento',
        channel: payload.channel,
        contactValue,
        message: payload.message,
        score: payload.score,
        createdAt: new Date().toISOString(),
      };
      setConnections((previous) => upsertConnection(previous, connection));
    },
    [talentProfile],
  );

  const contactCandidate = useCallback(
    (company: CompanyProfile, candidate: TalentProfile, payload: ContactPayload & { score: number }) => {
      const contactValue = payload.channel === 'WhatsApp' ? candidate.whatsapp : candidate.email;
      const connection: Connection = {
        id: newId('conn'),
        companyId: company.id,
        companyName: company.name,
        roleTitle: company.roleTitle,
        candidateId: candidate.id,
        candidateName: candidate.name,
        initiatedBy: 'empresa',
        lastContactBy: 'empresa',
        channel: payload.channel,
        contactValue,
        message: payload.message,
        score: payload.score,
        createdAt: new Date().toISOString(),
      };
      setConnections((previous) => upsertConnection(previous, connection));
    },
    [],
  );

  const resetAll = useCallback(async () => {
    setTalentProfile(null);
    setCompanyProfile(null);
    setConnections([]);
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch {
      // Sin persistencia disponible.
    }
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      hydrated,
      talentProfile,
      companyProfile,
      connections,
      saveTalentProfile,
      saveCompanyProfile,
      contactCompany,
      contactCandidate,
      resetAll,
    }),
    [
      hydrated,
      talentProfile,
      companyProfile,
      connections,
      saveTalentProfile,
      saveCompanyProfile,
      contactCompany,
      contactCandidate,
      resetAll,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp debe usarse dentro de AppProvider');
  return context;
}

/** PYMES visibles para el talento: las sintéticas + la publicada localmente (reemplaza si comparte id). */
export function getCompaniesForTalent(companyProfile: CompanyProfile | null): CompanyProfile[] {
  const base = SYNTHETIC_COMPANIES.filter((company) => company.id !== companyProfile?.id);
  return companyProfile ? [companyProfile, ...base] : base;
}

/** Candidatos visibles para una PYME: los sintéticos + el perfil local (reemplaza si comparte id). */
export function getCandidatesForCompany(talentProfile: TalentProfile | null): TalentProfile[] {
  const base = SYNTHETIC_TALENTS.filter((talent) => talent.id !== talentProfile?.id);
  return talentProfile ? [talentProfile, ...base] : base;
}
