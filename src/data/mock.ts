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

export const mockProgress: ProgressItem[] = [
  { id: 'p1', discipline: 'Civil', activity: 'Foundation works – Area A', plannedPct: 80, actualPct: 72, week: 'W18', updatedBy: 'A. Morgan', updatedAt: '2026-05-01' },
  { id: 'p2', discipline: 'Civil', activity: 'Earthworks – Area B', plannedPct: 95, actualPct: 95, week: 'W18', updatedBy: 'A. Morgan', updatedAt: '2026-05-01' },
  { id: 'p3', discipline: 'Structural', activity: 'Steel erection – Module 1', plannedPct: 60, actualPct: 48, week: 'W18', updatedBy: 'S. Taylor', updatedAt: '2026-05-01' },
  { id: 'p4', discipline: 'Structural', activity: 'Bolting & alignment', plannedPct: 40, actualPct: 35, week: 'W18', updatedBy: 'S. Taylor', updatedAt: '2026-05-01' },
  { id: 'p5', discipline: 'Mechanical', activity: 'Equipment installation', plannedPct: 30, actualPct: 22, week: 'W18', updatedBy: 'C. Reed', updatedAt: '2026-05-01' },
  { id: 'p6', discipline: 'Electrical', activity: 'Cable tray installation', plannedPct: 50, actualPct: 52, week: 'W18', updatedBy: 'J. Lee', updatedAt: '2026-05-02' },
  { id: 'p7', discipline: 'Piping', activity: 'Underground piping – Zone 1', plannedPct: 70, actualPct: 65, week: 'W18', updatedBy: 'M. Chen', updatedAt: '2026-05-02' },
  { id: 'p8', discipline: 'Instrumentation', activity: 'Instrument loops – Phase 1', plannedPct: 25, actualPct: 18, week: 'W18', updatedBy: 'R. Park', updatedAt: '2026-05-02' },
  { id: 'p9', discipline: 'HSE', activity: 'Safety barrier installation', plannedPct: 90, actualPct: 90, week: 'W18', updatedBy: 'C. Quinn', updatedAt: '2026-05-03' },
  { id: 'p10', discipline: 'QA/QC', activity: 'Weld inspection – Batch 3', plannedPct: 55, actualPct: 50, week: 'W18', updatedBy: 'D. Wilson', updatedAt: '2026-05-03' },
];

export const weeklyProgressTrend = [
  { week: 'W14', planned: 20, actual: 18 },
  { week: 'W15', planned: 32, actual: 28 },
  { week: 'W16', planned: 45, actual: 40 },
  { week: 'W17', planned: 58, actual: 52 },
  { week: 'W18', planned: 68, actual: 60 },
];

export const mockActions: ActionItem[] = [
  { id: 'a1', title: 'Update steel erection methodology', description: 'Review and update lifting plan for Module 2 before work starts.', discipline: 'Structural', owner: 'S. Taylor', dueDate: '2026-05-10', status: 'Open', priority: 'High', source: 'Meeting', createdAt: '2026-04-28' },
  { id: 'a2', title: 'Submit weld procedure qualification records', description: 'WPS/PQR records to be submitted to QA/QC by Friday.', discipline: 'QA/QC', owner: 'D. Wilson', dueDate: '2026-05-06', status: 'In Progress', priority: 'Critical', source: 'Inspection', createdAt: '2026-04-29' },
  { id: 'a3', title: 'Resolve cable routing conflict – Drawing Rev C', description: 'Electrical and piping routing clash at Elev +4.5m.', discipline: 'Electrical', owner: 'J. Lee', dueDate: '2026-05-08', status: 'Open', priority: 'High', source: 'Report', createdAt: '2026-04-30' },
  { id: 'a4', title: 'Deliver updated progress S-curve', description: 'Planning team to issue updated baseline S-curve.', discipline: 'Civil', owner: 'A. Morgan', dueDate: '2026-05-05', status: 'Closed', priority: 'Medium', source: 'Meeting', closedAt: '2026-05-04', createdAt: '2026-04-28' },
  { id: 'a5', title: 'Conduct toolbox talk – working at height', description: 'HSE to organise toolbox for crane team before lift ops.', discipline: 'HSE', owner: 'C. Quinn', dueDate: '2026-05-07', status: 'In Progress', priority: 'High', source: 'Meeting', createdAt: '2026-05-01' },
  { id: 'a6', title: 'Verify instrument loop calibration sheets', description: 'Calibration records for FT-101 to FT-115 to be verified.', discipline: 'Instrumentation', owner: 'R. Park', dueDate: '2026-05-12', status: 'Open', priority: 'Medium', source: 'Manual', createdAt: '2026-05-02' },
  { id: 'a7', title: 'Close out punch list item PL-042', description: 'Surface coating touchup required at column base plate.', discipline: 'Structural', owner: 'S. Taylor', dueDate: '2026-05-09', status: 'Open', priority: 'Low', source: 'Inspection', createdAt: '2026-05-03' },
  { id: 'a8', title: 'Issue hydrostatic test pack for Line 200-P', description: 'Test pack to be compiled and issued for approval.', discipline: 'Piping', owner: 'M. Chen', dueDate: '2026-05-14', status: 'Open', priority: 'Medium', source: 'Report', createdAt: '2026-05-03' },
];

export const mockRisks: RiskItem[] = [
  { id: 'r1', title: 'Delayed material delivery', description: 'Supplier lead time may push Module 2 erection by 2 weeks.', discipline: 'Structural', category: 'Schedule', probability: 4, impact: 4, riskScore: 16, riskLevel: 'Extreme', mitigation: 'Identify alternative supplier; escalate to procurement.', owner: 'S. Taylor', status: 'Active', createdAt: '2026-04-20', reviewDate: '2026-05-10' },
  { id: 'r2', title: 'Crane access restrictions – weather', description: 'Wind speed limit may halt crane lifts in upcoming week.', discipline: 'Structural', category: 'HSE', probability: 3, impact: 3, riskScore: 9, riskLevel: 'High', mitigation: 'Monitor forecast, reschedule non-critical lifts.', owner: 'C. Quinn', status: 'Active', createdAt: '2026-04-22', reviewDate: '2026-05-07' },
  { id: 'r3', title: 'Instrument vendor documentation late', description: 'Vendor data books not received – affects loop testing.', discipline: 'Instrumentation', category: 'Schedule', probability: 3, impact: 4, riskScore: 12, riskLevel: 'High', mitigation: 'Weekly expediting calls with vendor.', owner: 'R. Park', status: 'Active', createdAt: '2026-04-25', reviewDate: '2026-05-12' },
  { id: 'r4', title: 'Soil contamination – Area C', description: 'Potential contaminated soil layer discovered during excavation.', discipline: 'Civil', category: 'Environmental', probability: 2, impact: 5, riskScore: 10, riskLevel: 'High', mitigation: 'Environmental assessment commissioned; hold on excavation.', owner: 'A. Morgan', status: 'Active', createdAt: '2026-04-28', reviewDate: '2026-05-08' },
  { id: 'r5', title: 'Electrical drawing revision conflict', description: 'Rev B drawings issued without change notice – rework risk.', discipline: 'Electrical', category: 'Technical', probability: 2, impact: 3, riskScore: 6, riskLevel: 'Medium', mitigation: 'Freeze drawing register; issue change notice process.', owner: 'J. Lee', status: 'Mitigated', createdAt: '2026-04-15', reviewDate: '2026-05-15' },
  { id: 'r6', title: 'Subcontractor performance – piping crew', description: 'Welding productivity 15% below plan.', discipline: 'Piping', category: 'Schedule', probability: 3, impact: 3, riskScore: 9, riskLevel: 'High', mitigation: 'Performance improvement plan issued to subcontractor.', owner: 'M. Chen', status: 'Active', createdAt: '2026-05-01', reviewDate: '2026-05-14' },
];

export const mockQuality: QualityItem[] = [
  { id: 'q1', type: 'NCR', title: 'Incorrect weld prep on beam flange', description: 'Bevel angle does not match WPS-003.', discipline: 'Structural', location: 'Grid D4, Elev 0.0', raisedBy: 'D. Wilson', assignedTo: 'S. Taylor', dueDate: '2026-05-07', status: 'Open', severity: 'Major', createdAt: '2026-05-02' },
  { id: 'q2', type: 'Punch', title: 'Missing bolt at base plate BP-12', description: 'One bolt missing on anchor bolt pattern.', discipline: 'Structural', location: 'Grid C3', raisedBy: 'D. Wilson', assignedTo: 'S. Taylor', dueDate: '2026-05-05', status: 'Closed', severity: 'Minor', createdAt: '2026-04-30', closedAt: '2026-05-03' },
  { id: 'q3', type: 'Inspection', title: 'Hydrostatic test – Line 100-P', description: 'Pre-inspection checklist completed. Test pressure 15 barg.', discipline: 'Piping', location: 'Line 100-P', raisedBy: 'M. Chen', assignedTo: 'D. Wilson', dueDate: '2026-05-09', status: 'In Progress', severity: 'Major', createdAt: '2026-05-01' },
  { id: 'q4', type: 'NCR', title: 'Cable gland size mismatch', description: 'Installed gland IP66 not per design requirement IP68.', discipline: 'Electrical', location: 'JB-201, MCC Room', raisedBy: 'J. Lee', assignedTo: 'J. Lee', dueDate: '2026-05-08', status: 'Open', severity: 'Major', createdAt: '2026-05-03' },
  { id: 'q5', type: 'Observation', title: 'Housekeeping – Area B laydown', description: 'Scrap material accumulation in laydown area.', discipline: 'HSE', location: 'Area B laydown', raisedBy: 'C. Quinn', assignedTo: 'A. Morgan', dueDate: '2026-05-06', status: 'Closed', severity: 'Minor', createdAt: '2026-04-29', closedAt: '2026-05-04' },
  { id: 'q6', type: 'NCR', title: 'Instrument tag labelling non-conformance', description: 'Tags FT-108 to FT-112 installed without protective sleeve.', discipline: 'Instrumentation', location: 'Rack Room 2', raisedBy: 'R. Park', assignedTo: 'R. Park', dueDate: '2026-05-12', status: 'Open', severity: 'Minor', createdAt: '2026-05-03' },
];

export const mockMeetings: MeetingMinutes[] = [
  {
    id: 'm1',
    title: 'Weekly Progress Meeting – W18',
    date: '2026-05-04',
    location: 'Site Office – Meeting Room 1',
    attendees: ['A. Morgan', 'S. Taylor', 'J. Lee', 'M. Chen', 'C. Quinn', 'D. Wilson'],
    agenda: ['Progress review per discipline', 'Action items follow-up', 'Upcoming lifts plan', 'HSE update'],
    minutes: 'Progress overall at 60% vs 68% planned. Structural behind due to awaited material delivery. HSE: zero LTIs, 1 near-miss reported and investigated. Actions agreed and logged.',
    actionItemIds: ['a1', 'a2', 'a5'],
    createdBy: 'A. Morgan',
    createdAt: '2026-05-04',
  },
  {
    id: 'm2',
    title: 'QA/QC Coordination Meeting – W18',
    date: '2026-05-03',
    location: 'Site Office – Meeting Room 2',
    attendees: ['D. Wilson', 'S. Taylor', 'J. Lee', 'M. Chen'],
    agenda: ['NCR review', 'Inspection schedule', 'Weld documentation status'],
    minutes: 'NCR-001 reviewed: root cause identified, corrective action plan issued. Inspection schedule updated for next week. WPS/PQR documents to be submitted by end of week.',
    actionItemIds: ['a2', 'a7'],
    createdBy: 'D. Wilson',
    createdAt: '2026-05-03',
  },
];

export const mockDocuments: ProjectDocument[] = [
  { id: 'd1', name: 'Civil Foundation Drawing Rev C', discipline: 'Civil', type: 'Drawing', version: 'Rev C', uploadedBy: 'A. Morgan', uploadedAt: '2026-04-28', size: '2.4 MB', tags: ['foundation', 'area-a'] },
  { id: 'd2', name: 'Steel Erection Procedure SEP-001', discipline: 'Structural', type: 'Procedure', version: 'Rev 1', uploadedBy: 'S. Taylor', uploadedAt: '2026-04-25', size: '540 KB', tags: ['erection', 'lifting'] },
  { id: 'd3', name: 'Cable Schedule Rev B', discipline: 'Electrical', type: 'Drawing', version: 'Rev B', uploadedBy: 'J. Lee', uploadedAt: '2026-04-30', size: '1.1 MB', tags: ['cable', 'routing'] },
  { id: 'd4', name: 'Piping Isometric Line 100-P', discipline: 'Piping', type: 'Drawing', version: 'Rev A', uploadedBy: 'M. Chen', uploadedAt: '2026-05-01', size: '380 KB', tags: ['isometric', 'line-100p'] },
  { id: 'd5', name: 'HSE Plan Rev 2', discipline: 'HSE', type: 'Spec', version: 'Rev 2', uploadedBy: 'C. Quinn', uploadedAt: '2026-04-20', size: '1.8 MB', tags: ['safety', 'plan'] },
  { id: 'd6', name: 'QA/QC Inspection Test Plan', discipline: 'QA/QC', type: 'Procedure', version: 'Rev 1', uploadedBy: 'D. Wilson', uploadedAt: '2026-04-22', size: '720 KB', tags: ['inspection', 'itp'] },
  { id: 'd7', name: 'Instrument Loop Diagram – FT-101', discipline: 'Instrumentation', type: 'Drawing', version: 'Rev A', uploadedBy: 'R. Park', uploadedAt: '2026-05-02', size: '210 KB', tags: ['loop', 'ft-101'] },
];

export const mockReports: ReportEntry[] = [
  { id: 'rep1', period: 'W18 (28 Apr – 4 May 2026)', type: 'Weekly', discipline: 'Civil', progressSummary: 'Foundation Area A 72% complete vs 80% planned. Earthworks Area B complete.', issuesRaised: 1, issuesClosed: 1, plannedPct: 80, actualPct: 72, generatedBy: 'A. Morgan', generatedAt: '2026-05-04' },
  { id: 'rep2', period: 'W18 (28 Apr – 4 May 2026)', type: 'Weekly', discipline: 'Structural', progressSummary: 'Steel erection 48% vs 60% planned. Material delivery delay is primary cause.', issuesRaised: 2, issuesClosed: 0, plannedPct: 60, actualPct: 48, generatedBy: 'S. Taylor', generatedAt: '2026-05-04' },
  { id: 'rep3', period: 'April 2026', type: 'Monthly', discipline: 'Civil', progressSummary: 'Monthly cumulative 65% vs 70% planned. Earthworks completed ahead of schedule.', issuesRaised: 3, issuesClosed: 3, plannedPct: 70, actualPct: 65, generatedBy: 'A. Morgan', generatedAt: '2026-05-01' },
];

export const mockTemplates: ProcessTemplate[] = [
  { id: 't1', name: 'Weekly Progress Report Template', category: 'Report Template', discipline: 'All', version: 'v2.1', content: '# Weekly Progress Report\n\n**Period:** [WEEK]\n**Prepared by:** [NAME]\n**Date:** [DATE]\n\n## 1. Executive Summary\n[Summary text]\n\n## 2. Progress by Discipline\n| Discipline | Planned % | Actual % | Variance |\n|---|---|---|---|\n\n## 3. Issues & Actions\n[List]\n\n## 4. Look-Ahead (Next 2 Weeks)\n[Activities]', lastUpdatedBy: 'Project Coordinator', lastUpdatedAt: '2026-04-15' },
  { id: 't2', name: 'NCR Report Form', category: 'Form', discipline: 'QA/QC', version: 'v1.3', content: '# Non-Conformance Report\n\n**NCR No:** [AUTO]\n**Date:** [DATE]\n**Raised By:** [NAME]\n\n## Description of Non-Conformance\n[Description]\n\n## Applicable Documents\n[References]\n\n## Corrective Action Required\n[Action]\n\n## Target Close Date\n[DATE]', lastUpdatedBy: 'QA/QC Lead', lastUpdatedAt: '2026-04-20' },
  { id: 't3', name: 'Toolbox Talk Checklist', category: 'Checklist', discipline: 'HSE', version: 'v1.0', content: '# Toolbox Talk Checklist\n\n- [ ] Attendance sheet signed\n- [ ] Topic presented clearly\n- [ ] Questions addressed\n- [ ] Relevant permits reviewed\n- [ ] Emergency contacts confirmed\n- [ ] Sign-off by HSE Lead', lastUpdatedBy: 'HSE Lead', lastUpdatedAt: '2026-04-18' },
  { id: 't4', name: 'Data Quality Validation SOP', category: 'SOP', discipline: 'All', version: 'v1.0', content: '# SOP: Data Quality Validation\n\n## Purpose\nEnsure all reporting data is accurate, complete, and consistent.\n\n## Validation Steps\n1. Check all required fields are populated\n2. Verify numerical ranges are within expected bounds\n3. Cross-check dates for logical consistency\n4. Confirm discipline owner has signed off\n5. Validate against previous period for continuity', lastUpdatedBy: 'Project Coordinator', lastUpdatedAt: '2026-05-01' },
];
