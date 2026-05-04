export type Discipline =
  | 'Civil'
  | 'Structural'
  | 'Mechanical'
  | 'Electrical'
  | 'Instrumentation'
  | 'Piping'
  | 'HSE'
  | 'QA/QC';

export type Status = 'Open' | 'In Progress' | 'Closed' | 'On Hold';
export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';
export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Extreme';

// Progress Tracker
export interface ProgressItem {
  id: string;
  discipline: Discipline;
  activity: string;
  plannedPct: number;
  actualPct: number;
  week: string; // ISO week label e.g. "W18"
  updatedBy: string;
  updatedAt: string;
}

// Action Items
export interface ActionItem {
  id: string;
  title: string;
  description: string;
  discipline: Discipline;
  owner: string;
  dueDate: string;
  status: Status;
  priority: Priority;
  source: 'Meeting' | 'Inspection' | 'Report' | 'Manual';
  meetingId?: string;
  closedAt?: string;
  createdAt: string;
}

// Risk Register
export interface RiskItem {
  id: string;
  title: string;
  description: string;
  discipline: Discipline;
  category: 'Technical' | 'Schedule' | 'Cost' | 'HSE' | 'Contractual' | 'Environmental';
  probability: 1 | 2 | 3 | 4 | 5;
  impact: 1 | 2 | 3 | 4 | 5;
  riskScore: number;
  riskLevel: RiskLevel;
  mitigation: string;
  owner: string;
  status: 'Active' | 'Mitigated' | 'Closed' | 'Accepted';
  createdAt: string;
  reviewDate: string;
}

// Quality / NCR
export interface QualityItem {
  id: string;
  type: 'NCR' | 'Punch' | 'Inspection' | 'Observation';
  title: string;
  description: string;
  discipline: Discipline;
  location: string;
  raisedBy: string;
  assignedTo: string;
  dueDate: string;
  status: Status;
  severity: 'Minor' | 'Major' | 'Critical';
  createdAt: string;
  closedAt?: string;
}

// Meeting Minutes
export interface MeetingMinutes {
  id: string;
  title: string;
  date: string;
  location: string;
  attendees: string[];
  agenda: string[];
  minutes: string;
  actionItemIds: string[];
  createdBy: string;
  createdAt: string;
}

// Document
export interface ProjectDocument {
  id: string;
  name: string;
  discipline: Discipline;
  type: 'Drawing' | 'Spec' | 'Report' | 'Procedure' | 'Certificate';
  version: string;
  uploadedBy: string;
  uploadedAt: string;
  size: string;
  tags: string[];
}

// Report
export interface ReportEntry {
  id: string;
  period: string;
  type: 'Weekly' | 'Monthly';
  discipline: Discipline;
  progressSummary: string;
  issuesRaised: number;
  issuesClosed: number;
  plannedPct: number;
  actualPct: number;
  generatedBy: string;
  generatedAt: string;
}

// Process Template
export interface ProcessTemplate {
  id: string;
  name: string;
  category: 'Report Template' | 'Checklist' | 'SOP' | 'Form';
  discipline: Discipline | 'All';
  version: string;
  content: string;
  lastUpdatedBy: string;
  lastUpdatedAt: string;
}
