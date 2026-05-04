import { create } from 'zustand';
import {
  mockProgress,
  mockActions,
  mockRisks,
  mockQuality,
  mockMeetings,
  mockDocuments,
  mockReports,
  mockTemplates,
} from '../data/mock';
import type {
  ProgressItem,
  ActionItem,
  RiskItem,
  QualityItem,
  MeetingMinutes,
  ProjectDocument,
  ReportEntry,
  ProcessTemplate,
} from '../types';

interface AppState {
  progress: ProgressItem[];
  actions: ActionItem[];
  risks: RiskItem[];
  quality: QualityItem[];
  meetings: MeetingMinutes[];
  documents: ProjectDocument[];
  reports: ReportEntry[];
  templates: ProcessTemplate[];

  addAction: (item: ActionItem) => void;
  updateAction: (id: string, updates: Partial<ActionItem>) => void;
  deleteAction: (id: string) => void;

  addRisk: (item: RiskItem) => void;
  updateRisk: (id: string, updates: Partial<RiskItem>) => void;
  deleteRisk: (id: string) => void;

  addQuality: (item: QualityItem) => void;
  updateQuality: (id: string, updates: Partial<QualityItem>) => void;

  addProgress: (item: ProgressItem) => void;
  updateProgress: (id: string, updates: Partial<ProgressItem>) => void;

  addMeeting: (item: MeetingMinutes) => void;

  addDocument: (item: ProjectDocument) => void;

  addTemplate: (item: ProcessTemplate) => void;
  updateTemplate: (id: string, updates: Partial<ProcessTemplate>) => void;
}

export const useAppStore = create<AppState>((set) => ({
  progress: mockProgress,
  actions: mockActions,
  risks: mockRisks,
  quality: mockQuality,
  meetings: mockMeetings,
  documents: mockDocuments,
  reports: mockReports,
  templates: mockTemplates,

  addAction: (item) => set((s) => ({ actions: [...s.actions, item] })),
  updateAction: (id, updates) =>
    set((s) => ({ actions: s.actions.map((a) => (a.id === id ? { ...a, ...updates } : a)) })),
  deleteAction: (id) => set((s) => ({ actions: s.actions.filter((a) => a.id !== id) })),

  addRisk: (item) => set((s) => ({ risks: [...s.risks, item] })),
  updateRisk: (id, updates) =>
    set((s) => ({ risks: s.risks.map((r) => (r.id === id ? { ...r, ...updates } : r)) })),
  deleteRisk: (id) => set((s) => ({ risks: s.risks.filter((r) => r.id !== id) })),

  addQuality: (item) => set((s) => ({ quality: [...s.quality, item] })),
  updateQuality: (id, updates) =>
    set((s) => ({ quality: s.quality.map((q) => (q.id === id ? { ...q, ...updates } : q)) })),

  addProgress: (item) => set((s) => ({ progress: [...s.progress, item] })),
  updateProgress: (id, updates) =>
    set((s) => ({ progress: s.progress.map((p) => (p.id === id ? { ...p, ...updates } : p)) })),

  addMeeting: (item) => set((s) => ({ meetings: [...s.meetings, item] })),

  addDocument: (item) => set((s) => ({ documents: [...s.documents, item] })),

  addTemplate: (item) => set((s) => ({ templates: [...s.templates, item] })),
  updateTemplate: (id, updates) =>
    set((s) => ({ templates: s.templates.map((t) => (t.id === id ? { ...t, ...updates } : t)) })),
}));
