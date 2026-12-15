import React, { useEffect, useRef, useState } from 'react';
import { ScrollView } from 'react-native';

import { colors } from '../theme';
import { useApp } from '../state/AppContext';
import type { View as AppView } from '../types';
import { Footer } from '../components/Footer';
import { CompanyResults } from './company/CompanyResults';
import { CompanyForm } from './company/CompanyForm';

export function CompanyScreen({ onNavigate }: { onNavigate: (view: AppView) => void }) {
  const { companyProfile } = useApp();
  const [editing, setEditing] = useState(false);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const showForm = !companyProfile || editing;

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [showForm]);

  return (
    <ScrollView
      ref={scrollRef}
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ flexGrow: 1, paddingBottom: 0 }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {showForm ? (
        <CompanyForm
          initialProfile={companyProfile}
          onSaved={() => setEditing(false)}
          onCancel={companyProfile ? () => setEditing(false) : undefined}
          onStepChange={() => scrollRef.current?.scrollTo({ y: 0, animated: true })}
        />
      ) : (
        <CompanyResults onEdit={() => setEditing(true)} onNavigateTalent={() => onNavigate('talent')} />
      )}
      <Footer onNavigate={onNavigate} />
    </ScrollView>
  );
}
