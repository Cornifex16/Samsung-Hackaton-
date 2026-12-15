import React, { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { SYNTHETIC_COMPANIES, SYNTHETIC_TALENTS } from '../data/synthetic';
import type { CompanyProfile, Connection, TalentProfile } from '../types';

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
  applyToCompany: (company: CompanyProfile, score: number) => void;
  inviteCandidate: (company: CompanyProfile, candidate: TalentProfile, score: number) => void;
  respondToApplication: (connectionId: string, accept: boolean) => void;
  respondToInvitation: (connectionId: string, accept: boolean) => void;
  resetAll: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

function newId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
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
          if (parsed.talentProfile) setTalentProfile(parsed.talentProfile);
          if (parsed.companyProfile) setCompanyProfile(parsed.companyProfile);
          if (Array.isArray(parsed.connections)) setConnections(parsed.connections);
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

  const applyToCompany = useCallback(
    (company: CompanyProfile, score: number) => {
      if (!talentProfile) return;
      setConnections((previous) => {
        const exists = previous.some(
          (connection) => connection.companyId === company.id && connection.candidateId === talentProfile.id,
        );
        if (exists) return previous;
        const connection: Connection = {
          id: newId('conn'),
          companyId: company.id,
          companyName: company.name,
          roleTitle: company.roleTitle,
          candidateId: talentProfile.id,
          candidateName: talentProfile.name,
          initiatedBy: 'talento',
          status: 'postulado',
          score,
          createdAt: new Date().toISOString(),
        };
        return [connection, ...previous];
      });
    },
    [talentProfile],
  );

  const inviteCandidate = useCallback(
    (company: CompanyProfile, candidate: TalentProfile, score: number) => {
      setConnections((previous) => {
        const exists = previous.some(
          (connection) => connection.companyId === company.id && connection.candidateId === candidate.id,
        );
        if (exists) return previous;
        const connection: Connection = {
          id: newId('conn'),
          companyId: company.id,
          companyName: company.name,
          roleTitle: company.roleTitle,
          candidateId: candidate.id,
          candidateName: candidate.name,
          initiatedBy: 'empresa',
          status: 'invitado',
          score,
          createdAt: new Date().toISOString(),
        };
        return [connection, ...previous];
      });
    },
    [],
  );

  const respondToApplication = useCallback((connectionId: string, accept: boolean) => {
    setConnections((previous) =>
      previous.map((connection) =>
        connection.id === connectionId && connection.status === 'postulado'
          ? { ...connection, status: accept ? 'match' : 'cerrado' }
          : connection,
      ),
    );
  }, []);

  const respondToInvitation = useCallback((connectionId: string, accept: boolean) => {
    setConnections((previous) =>
      previous.map((connection) =>
        connection.id === connectionId && connection.status === 'invitado'
          ? { ...connection, status: accept ? 'match' : 'cerrado' }
          : connection,
      ),
    );
  }, []);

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
      applyToCompany,
      inviteCandidate,
      respondToApplication,
      respondToInvitation,
      resetAll,
    }),
    [
      hydrated,
      talentProfile,
      companyProfile,
      connections,
      saveTalentProfile,
      saveCompanyProfile,
      applyToCompany,
      inviteCandidate,
      respondToApplication,
      respondToInvitation,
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
