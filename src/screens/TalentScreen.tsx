import React, { useEffect, useRef, useState } from 'react';
import { ScrollView } from 'react-native';

import { colors } from '../theme';
import { useApp } from '../state/AppContext';
import type { View as AppView } from '../types';
import { Footer } from '../components/Footer';
import { TalentForm } from './talent/TalentForm';
import { TalentResults } from './talent/TalentResults';

export function TalentScreen({ onNavigate }: { onNavigate: (view: AppView) => void }) {
  const { talentProfile } = useApp();
  const [editing, setEditing] = useState(false);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const showForm = !talentProfile || editing;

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
        <TalentForm
          initialProfile={talentProfile}
          onSaved={() => setEditing(false)}
          onCancel={talentProfile ? () => setEditing(false) : undefined}
          onStepChange={() => scrollRef.current?.scrollTo({ y: 0, animated: true })}
        />
      ) : (
        <TalentResults onEdit={() => setEditing(true)} onNavigateCompany={() => onNavigate('company')} />
      )}
      <Footer onNavigate={onNavigate} />
    </ScrollView>
  );
}
