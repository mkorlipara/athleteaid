import React, { createContext, useContext, useMemo, useState } from "react";
import type { BodyRegion, SymptomIntake, TriageReport } from "@athleteaid/shared";
import type { BodySelection } from "../components/BodyMapPicker";

type TriageState = {
  sessionId: string | null;
  region: BodyRegion | null;
  bodySelection: BodySelection | null;
  side: SymptomIntake["selected_side"] | null;
  symptoms: Partial<SymptomIntake>;
  photoUri: string | null;
  photoMime: string | null;
  imageMetadata: Record<string, unknown> | null;
  report: TriageReport | null;
  hasUrgentRedFlags: boolean;
};

type TriageContextValue = TriageState & {
  setSessionId: (id: string) => void;
  setBodySelection: (sel: BodySelection) => void;
  setRegion: (r: BodyRegion) => void;
  setSide: (s: SymptomIntake["selected_side"]) => void;
  updateSymptoms: (s: Partial<SymptomIntake>) => void;
  setPhoto: (uri: string | null, mime?: string) => void;
  setImageMetadata: (m: Record<string, unknown> | null) => void;
  setReport: (report: TriageReport, urgent: boolean) => void;
  reset: () => void;
};

const initial: TriageState = {
  sessionId: null,
  region: null,
  bodySelection: null,
  side: null,
  symptoms: {},
  photoUri: null,
  photoMime: null,
  imageMetadata: null,
  report: null,
  hasUrgentRedFlags: false,
};

const TriageContext = createContext<TriageContextValue | null>(null);

export function TriageProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<TriageState>(initial);

  const value = useMemo<TriageContextValue>(
    () => ({
      ...state,
      setSessionId: (id) => setState((s) => ({ ...s, sessionId: id })),
      setBodySelection: (bodySelection) =>
        setState((s) => ({
          ...s,
          bodySelection,
          region: bodySelection.region,
          symptoms: {
            ...s.symptoms,
            selected_region: bodySelection.region,
            sub_region: bodySelection.subRegion,
          },
        })),
      setRegion: (region) => setState((s) => ({ ...s, region })),
      setSide: (side) => setState((s) => ({ ...s, side })),
      updateSymptoms: (symptoms) =>
        setState((s) => ({ ...s, symptoms: { ...s.symptoms, ...symptoms } })),
      setPhoto: (photoUri, photoMime) =>
        setState((s) => ({ ...s, photoUri, photoMime: photoMime ?? null })),
      setImageMetadata: (imageMetadata) => setState((s) => ({ ...s, imageMetadata })),
      setReport: (report, hasUrgentRedFlags) =>
        setState((s) => ({ ...s, report, hasUrgentRedFlags })),
      reset: () => setState(initial),
    }),
    [state]
  );

  return <TriageContext.Provider value={value}>{children}</TriageContext.Provider>;
}

export function useTriage() {
  const ctx = useContext(TriageContext);
  if (!ctx) throw new Error("useTriage must be used within TriageProvider");
  return ctx;
}
