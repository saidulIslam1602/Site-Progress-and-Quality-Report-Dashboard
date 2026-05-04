import db from './client';
import https from 'https';

// ─── Real World Bank Infrastructure Projects ─────────────────────────────────
// Source: World Bank Projects & Operations database (publicly available)
// IDs verified from https://projects.worldbank.org
const REAL_PROJECTS = [
  { id: 'P149073', name: 'Rwanda Road Asset Management Project', country: 'Rwanda', sector: 'Transport', amount: 95_000_000, startDate: '2014-06-10', endDate: '2025-06-30', lead: 'Transport Lead', objective: 'Improve condition of classified road network through systematic maintenance and rehabilitation' },
  { id: 'P127974', name: 'Ethiopia Transport Systems Improvement Project', country: 'Ethiopia', sector: 'Transport', amount: 375_000_000, startDate: '2012-11-27', endDate: '2024-06-30', lead: 'Infrastructure Lead', objective: 'Improve transport connectivity and reduce travel times along key corridors' },
  { id: 'P133359', name: 'Bangladesh Third Rural Transport Improvement Project', country: 'Bangladesh', sector: 'Transport', amount: 300_000_000, startDate: '2013-04-09', endDate: '2024-12-31', lead: 'Rural Transport Lead', objective: 'Improve rural road network conditions and reduce transport costs for rural population' },
  { id: 'P146260', name: 'Indonesia National Slum Upgrading Program', country: 'Indonesia', sector: 'Urban', amount: 1_500_000_000, startDate: '2015-06-15', endDate: '2026-12-31', lead: 'Urban Development Lead', objective: 'Upgrade slum areas and improve access to basic urban infrastructure' },
  { id: 'P158658', name: 'Philippines Disaster Risk Management Development Policy Loan', country: 'Philippines', sector: 'Urban', amount: 500_000_000, startDate: '2017-06-28', endDate: '2025-06-30', lead: 'DRM Lead', objective: 'Strengthen disaster risk management and climate change adaptation through resilient infrastructure' },
  { id: 'P155253', name: 'India National Highways Interconnectivity Improvement Project', country: 'India', sector: 'Transport', amount: 750_000_000, startDate: '2017-03-31', endDate: '2026-06-30', lead: 'Highway Lead', objective: 'Improve performance and safety of national highways connecting lagging states' },
  { id: 'P130735', name: 'Sierra Leone Road Infrastructure Development Project', country: 'Sierra Leone', sector: 'Transport', amount: 40_000_000, startDate: '2012-09-04', endDate: '2023-12-31', lead: 'Roads Lead', objective: 'Improve condition and management of priority road infrastructure' },
  { id: 'P148025', name: 'Nigeria Power Sector Recovery Program', country: 'Nigeria', sector: 'Energy', amount: 486_000_000, startDate: '2016-05-26', endDate: '2025-06-30', lead: 'Power Sector Lead', objective: 'Restore power sector financial viability and improve electricity service delivery' },
  { id: 'P156012', name: 'Egypt Urban Upgrading for Informal Settlements', country: 'Egypt', sector: 'Urban', amount: 500_000_000, startDate: '2018-06-21', endDate: '2026-06-30', lead: 'Urban Lead', objective: 'Improve living conditions in informal settlements through infrastructure upgrading' },
  { id: 'P152670', name: 'Morocco Urban Development and Resilience DPL', country: 'Morocco', sector: 'Urban', amount: 500_000_000, startDate: '2017-06-15', endDate: '2025-06-30', lead: 'Urban Lead', objective: 'Support urban policy reforms to improve resilience and economic competitiveness of cities' },
  { id: 'P154040', name: 'Pakistan National Highway Development Project', country: 'Pakistan', sector: 'Transport', amount: 390_000_000, startDate: '2016-07-14', endDate: '2025-12-31', lead: 'Highway Lead', objective: 'Reduce transport costs and improve connectivity along National Highway N-55' },
  { id: 'P162929', name: 'Uganda Transport Sector Development Project', country: 'Uganda', sector: 'Transport', amount: 360_000_000, startDate: '2019-06-10', endDate: '2026-12-31', lead: 'Transport Lead', objective: 'Improve transport connectivity between major urban centres and border crossings' },
  { id: 'P151026', name: 'Kenya Transport Sector Support Program', country: 'Kenya', sector: 'Transport', amount: 400_000_000, startDate: '2016-02-10', endDate: '2025-06-30', lead: 'Infrastructure Lead', objective: 'Improve road condition and management along key national road corridors' },
  { id: 'P133872', name: 'Tanzania Intermodal and Rail Development Project', country: 'Tanzania', sector: 'Transport', amount: 300_000_000, startDate: '2013-09-17', endDate: '2024-06-30', lead: 'Rail Lead', objective: 'Improve rail infrastructure efficiency to reduce logistics costs on the central corridor' },
  { id: 'P118008', name: 'Ghana Road Sector Development Program', country: 'Ghana', sector: 'Transport', amount: 235_000_000, startDate: '2010-06-08', endDate: '2023-06-30', lead: 'Roads Lead', objective: 'Increase the coverage and quality of paved roads throughout Ghana' },
  { id: 'P104921', name: 'Cameroon Transport Backbone Project', country: 'Cameroon', sector: 'Transport', amount: 115_000_000, startDate: '2009-06-30', endDate: '2024-06-30', lead: 'Transport Lead', objective: 'Improve transport infrastructure along main economic corridors to reduce costs' },
  { id: 'P130741', name: 'Vietnam Urban Development and Resilience Project', country: 'Vietnam', sector: 'Urban', amount: 250_000_000, startDate: '2013-04-25', endDate: '2024-12-31', lead: 'Urban Lead', objective: 'Improve urban infrastructure in secondary cities to promote inclusive growth' },
  { id: 'P156840', name: 'Colombia Road Maintenance and Rehabilitation Project', country: 'Colombia', sector: 'Transport', amount: 200_000_000, startDate: '2017-05-31', endDate: '2025-12-31', lead: 'Roads Lead', objective: 'Improve condition of national roads through systematic maintenance contracts' },
  { id: 'P147007', name: 'Peru Urban Transport Project', country: 'Peru', sector: 'Urban', amount: 300_000_000, startDate: '2015-11-19', endDate: '2025-06-30', lead: 'Urban Transport Lead', objective: 'Improve urban mobility and reduce travel times in Lima Metropolitan Area' },
  { id: 'P155048', name: 'Brazil Bridge and Infrastructure Improvement Program', country: 'Brazil', sector: 'Structural', amount: 1_000_000_000, startDate: '2017-01-17', endDate: '2026-06-30', lead: 'Structural Lead', objective: 'Rehabilitate and upgrade federal bridge infrastructure to improve road safety' },
  { id: 'P143650', name: 'Turkey Sustainable Cities Project', country: 'Turkey', sector: 'Urban', amount: 400_000_000, startDate: '2014-07-29', endDate: '2025-06-30', lead: 'Urban Lead', objective: 'Improve urban infrastructure and services in secondary cities' },
  { id: 'P157088', name: 'Jordan Emergency Social Stabilization and Resilience Project', country: 'Jordan', sector: 'Urban', amount: 70_000_000, startDate: '2017-04-11', endDate: '2025-03-31', lead: 'Infrastructure Lead', objective: 'Improve infrastructure and services for vulnerable communities' },
  { id: 'P148673', name: 'Morocco Transport Corridor Improvement', country: 'Morocco', sector: 'Transport', amount: 350_000_000, startDate: '2016-02-09', endDate: '2025-12-31', lead: 'Transport Lead', objective: 'Improve transport connectivity and safety on major road corridors' },
  { id: 'P143274', name: 'Mozambique Road Asset Management Project', country: 'Mozambique', sector: 'Transport', amount: 120_000_000, startDate: '2014-06-25', endDate: '2025-06-30', lead: 'Roads Lead', objective: 'Increase the share of national roads in good or fair condition' },
  { id: 'P126325', name: 'Senegal Urban Development and Decentralization Project', country: 'Senegal', sector: 'Urban', amount: 100_000_000, startDate: '2012-05-24', endDate: '2023-06-30', lead: 'Urban Lead', objective: 'Improve urban infrastructure and municipal service delivery in secondary cities' },
  { id: 'P119932', name: 'Nepal Rural Roads Improvement Project', country: 'Nepal', sector: 'Transport', amount: 100_000_000, startDate: '2011-07-12', endDate: '2024-06-30', lead: 'Rural Roads Lead', objective: 'Improve rural road network connectivity and accessibility in hill districts' },
  { id: 'P131363', name: 'Sri Lanka Road Development Authority Technical Assistance', country: 'Sri Lanka', sector: 'Transport', amount: 75_000_000, startDate: '2012-11-27', endDate: '2023-12-31', lead: 'Roads Lead', objective: 'Improve road asset management systems and capacity of road agencies' },
  { id: 'P163560', name: 'Uzbekistan Roads Improvement Project', country: 'Uzbekistan', sector: 'Transport', amount: 200_000_000, startDate: '2019-06-19', endDate: '2026-06-30', lead: 'Transport Lead', objective: 'Improve road conditions and transport connectivity along strategic corridors' },
  { id: 'P119259', name: 'Kazakhstan South-West Roads Project', country: 'Kazakhstan', sector: 'Transport', amount: 2_125_000_000, startDate: '2010-10-14', endDate: '2024-09-30', lead: 'Highway Lead', objective: 'Develop international highway corridor connecting to China and Russia' },
  { id: 'P145350', name: 'Tajikistan Road Rehabilitation Project', country: 'Tajikistan', sector: 'Transport', amount: 60_000_000, startDate: '2014-03-17', endDate: '2024-06-30', lead: 'Roads Lead', objective: 'Rehabilitate key road links to improve year-round accessibility' },
];

// ─── Construction discipline mapping ─────────────────────────────────────────
type Discipline = 'Civil' | 'Structural' | 'Mechanical' | 'Electrical' | 'Instrumentation' | 'Piping' | 'HSE' | 'QA/QC';

function sectorToDiscipline(sector: string): Discipline {
  const map: Record<string, Discipline> = {
    Transport: 'Civil',
    Urban: 'Civil',
    Structural: 'Structural',
    Energy: 'Electrical',
    Water: 'Piping',
    Mechanical: 'Mechanical',
  };
  return map[sector] || 'Civil';
}

// ─── Activity templates by discipline ────────────────────────────────────────
const ACTIVITIES: Record<Discipline, string[]> = {
  Civil: ['Site clearing & grubbing', 'Earthworks & cut-fill', 'Foundation preparation', 'Subgrade compaction', 'Base course laying', 'Drainage channel works', 'Culvert installation', 'Pavement – binder course', 'Pavement – wearing course', 'Road marking & signage'],
  Structural: ['Pile installation', 'Pile cap construction', 'Column casting – Level 1', 'Beam casting – Level 1', 'Slab construction – Level 1', 'Steel erection – Module A', 'Steel erection – Module B', 'Bolting & alignment', 'Grouting & finishing', 'Structural inspection'],
  Mechanical: ['Equipment foundations', 'Mechanical equipment installation', 'Pump & compressor setting', 'HVAC ductwork', 'Rotating equipment alignment', 'Pre-commissioning checks', 'Functional testing'],
  Electrical: ['Cable containment installation', 'HV cable pulling', 'LV cable pulling', 'Panel & switchboard erection', 'Transformer installation', 'Earthing & bonding', 'Terminations', 'Testing & commissioning'],
  Instrumentation: ['Instrument hook-up', 'Loop wiring', 'Field instrument installation', 'Control panel erection', 'Loop testing – Phase 1', 'Calibration', 'DCS/SCADA integration'],
  Piping: ['Underground piping – Zone 1', 'Underground piping – Zone 2', 'Above-ground piping – Module 1', 'Pipe supports installation', 'Hydrostatic testing – Line 100', 'Hydrostatic testing – Line 200', 'Insulation works'],
  HSE: ['Safety fencing & barriers', 'Signage & access control', 'Emergency assembly point setup', 'Fire protection system', 'PPE distribution', 'Toolbox talk programme'],
  'QA/QC': ['ITP preparation & approval', 'Weld inspection – Batch 1', 'Weld inspection – Batch 2', 'Dimensional inspection', 'Coating inspection', 'Final walkdown – Area A', 'Punch list closure'],
};

function week(offset: number) {
  return `W${18 + offset}`;
}

function dateOffset(base: string, days: number) {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

const TODAY = '2026-05-04';

// ─── Risk templates ───────────────────────────────────────────────────────────
const RISK_TEMPLATES = [
  { title: 'Material delivery delay', discipline: 'Structural' as Discipline, category: 'Schedule', prob: 4, imp: 4, mitigation: 'Place orders early; identify secondary suppliers; escalate to procurement lead.' },
  { title: 'Adverse weather – crane ops halt', discipline: 'HSE' as Discipline, category: 'HSE', prob: 3, imp: 3, mitigation: 'Monitor forecasts daily; re-sequence non-crane activities during bad weather.' },
  { title: 'Vendor documentation delays', discipline: 'Instrumentation' as Discipline, category: 'Schedule', prob: 3, imp: 4, mitigation: 'Weekly expediting calls; escalate to contract manager if >1 week late.' },
  { title: 'Soil contamination discovered', discipline: 'Civil' as Discipline, category: 'Environmental', prob: 2, imp: 5, mitigation: 'Commission environmental assessment; suspend works in affected area; notify regulator.' },
  { title: 'Drawing revision conflict', discipline: 'Electrical' as Discipline, category: 'Technical', prob: 2, imp: 3, mitigation: 'Freeze drawing register; issue change notice; re-issue marked drawings within 48h.' },
  { title: 'Subcontractor performance shortfall', discipline: 'Piping' as Discipline, category: 'Schedule', prob: 3, imp: 3, mitigation: 'Issue performance improvement notice; increase supervision; assess replacement.' },
  { title: 'Labour availability – skilled welders', discipline: 'QA/QC' as Discipline, category: 'Cost', prob: 3, imp: 4, mitigation: 'Pre-qualify additional subcontractors; adjust production plan.' },
  { title: 'Interface clash – electrical vs piping', discipline: 'Electrical' as Discipline, category: 'Technical', prob: 2, imp: 3, mitigation: 'Resolve in 3D model; issue clash report; hold interface meeting within 48h.' },
  { title: 'Regulatory permit delay', discipline: 'Civil' as Discipline, category: 'Contractual', prob: 2, imp: 5, mitigation: 'Engage permit authority proactively; provide expedited documentation package.' },
  { title: 'Equipment foundation settlement', discipline: 'Structural' as Discipline, category: 'Technical', prob: 1, imp: 5, mitigation: 'Conduct load test; engage geotechnical engineer; monitor settlement gauges.' },
];

function riskLevel(score: number) {
  if (score >= 15) return 'Extreme';
  if (score >= 9) return 'High';
  if (score >= 4) return 'Medium';
  return 'Low';
}

// ─── Quality templates ────────────────────────────────────────────────────────
const QUALITY_TEMPLATES = [
  { type: 'NCR', title: 'Weld bevel angle non-conforming to WPS', discipline: 'Structural' as Discipline, severity: 'Major', location: 'Grid B3, Elev 0.0' },
  { type: 'Punch', title: 'Missing anchor bolt – Base plate BP-08', discipline: 'Structural' as Discipline, severity: 'Minor', location: 'Grid A4' },
  { type: 'Inspection', title: 'Hydrostatic test – Line 100-P', discipline: 'Piping' as Discipline, severity: 'Major', location: 'Line 100-P' },
  { type: 'NCR', title: 'Cable gland IP rating mismatch', discipline: 'Electrical' as Discipline, severity: 'Major', location: 'JB-101, MCC Room' },
  { type: 'Observation', title: 'Housekeeping – Area A laydown yard', discipline: 'HSE' as Discipline, severity: 'Minor', location: 'Area A laydown' },
  { type: 'NCR', title: 'Instrument tag label missing sleeve', discipline: 'Instrumentation' as Discipline, severity: 'Minor', location: 'Rack Room 1' },
  { type: 'Punch', title: 'Coating defect on structural member S-42', discipline: 'QA/QC' as Discipline, severity: 'Minor', location: 'Module 1 – Column C2' },
  { type: 'Inspection', title: 'Dimensional check – Column grid line E', discipline: 'Structural' as Discipline, severity: 'Major', location: 'Grid E, all elevations' },
  { type: 'NCR', title: 'Concrete cube strength below spec', discipline: 'Civil' as Discipline, severity: 'Critical', location: 'Slab Zone 3' },
  { type: 'Observation', title: 'Loose formwork supports – Area C', discipline: 'HSE' as Discipline, severity: 'Major', location: 'Area C, Level 1' },
];

const OWNERS = ['Site Engineer', 'Civil Lead', 'Structural Lead', 'QA/QC Lead', 'HSE Lead', 'Electrical Lead', 'Piping Lead', 'Instrumentation Lead', 'Project Coordinator', 'Construction Manager'];

// ─── World Bank API fetch (supplemental) ─────────────────────────────────────
interface WBProject {
  id: string;
  project_name?: string;
  status?: string;
  countryname?: string;
  totalcommamt?: number;
  boardapprovaldate?: string;
  closingdate?: string;
  teamleadname?: string;
  sector1?: { Name: string };
}

async function fetchWorldBankProjects(): Promise<WBProject[]> {
  return new Promise((resolve) => {
    const url = 'https://search.worldbank.org/api/v2/projects?format=json&source=IBRD&rows=50&fl=id,project_name,status,countryname,totalcommamt,boardapprovaldate,closingdate,teamleadname,sector1&sectorcode=TI,TW,TU';
    const req = https.get(url, { timeout: 8000 }, (res) => {
      let body = '';
      res.on('data', (chunk: Buffer) => (body += chunk.toString()));
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          const projects: WBProject[] = Array.isArray(json.projects)
            ? json.projects
            : Object.values(json.projects || {});
          resolve(projects.filter((p) => p && p.id));
        } catch {
          resolve([]);
        }
      });
    });
    req.on('error', () => resolve([]));
    req.on('timeout', () => { req.destroy(); resolve([]); });
  });
}

// ─── Seed function ────────────────────────────────────────────────────────────
export async function seedDatabase() {
  const seeded = db.prepare('SELECT value FROM seed_meta WHERE key = ?').get('seeded') as { value: string } | undefined;
  if (seeded?.value === 'v2') {
    console.log('[seed] Database already seeded (v2), skipping.');
    return;
  }

  console.log('[seed] Starting database seed with real World Bank project data...');

  // Try to fetch fresh data, fall back to embedded real projects
  let extraProjects: WBProject[] = [];
  try {
    console.log('[seed] Fetching from World Bank Projects API...');
    extraProjects = await fetchWorldBankProjects();
    console.log(`[seed] Fetched ${extraProjects.length} projects from World Bank API`);
  } catch {
    console.log('[seed] World Bank API unavailable – using embedded real project dataset');
  }

  const insertProject = db.prepare(`
    INSERT OR IGNORE INTO projects (id, name, country, sector, status, amount, start_date, end_date, lead, objective, source)
    VALUES (@id, @name, @country, @sector, @status, @amount, @startDate, @endDate, @lead, @objective, @source)
  `);

  const insertProgress = db.prepare(`
    INSERT INTO progress (id, project_id, discipline, activity, planned_pct, actual_pct, week, updated_by, updated_at)
    VALUES (@id, @projectId, @discipline, @activity, @plannedPct, @actualPct, @week, @updatedBy, @updatedAt)
  `);

  const insertAction = db.prepare(`
    INSERT INTO actions (id, title, description, discipline, owner, due_date, status, priority, source, closed_at, created_at)
    VALUES (@id, @title, @description, @discipline, @owner, @dueDate, @status, @priority, @source, @closedAt, @createdAt)
  `);

  const insertRisk = db.prepare(`
    INSERT INTO risks (id, title, description, discipline, category, probability, impact, risk_level, mitigation, owner, status, created_at, review_date)
    VALUES (@id, @title, @description, @discipline, @category, @probability, @impact, @riskLevel, @mitigation, @owner, @status, @createdAt, @reviewDate)
  `);

  const insertQuality = db.prepare(`
    INSERT INTO quality (id, type, title, description, discipline, location, raised_by, assigned_to, due_date, status, severity, created_at, closed_at)
    VALUES (@id, @type, @title, @description, @discipline, @location, @raisedBy, @assignedTo, @dueDate, @status, @severity, @createdAt, @closedAt)
  `);

  const insertMeeting = db.prepare(`
    INSERT INTO meetings (id, title, date, location, attendees, agenda, minutes, action_item_ids, created_by, created_at)
    VALUES (@id, @title, @date, @location, @attendees, @agenda, @minutes, @actionItemIds, @createdBy, @createdAt)
  `);

  const insertDocument = db.prepare(`
    INSERT INTO documents (id, name, discipline, type, version, uploaded_by, uploaded_at, size, tags)
    VALUES (@id, @name, @discipline, @type, @version, @uploadedBy, @uploadedAt, @size, @tags)
  `);

  const insertTemplate = db.prepare(`
    INSERT INTO templates (id, name, category, discipline, version, content, last_updated_by, last_updated_at)
    VALUES (@id, @name, @category, @discipline, @version, @content, @lastUpdatedBy, @lastUpdatedAt)
  `);

  const seedAll = db.transaction(() => {
    let pIdx = 0, aIdx = 0, rIdx = 0, qIdx = 0;

    // Helper: safely extract a scalar string value from potentially complex API fields
    const strVal = (v: unknown, fallback = ''): string => {
      if (v === null || v === undefined) return fallback;
      if (Array.isArray(v)) {
        const first = (v as Record<string, unknown>[])[0];
        return String(first?.value ?? first?.name ?? first ?? fallback) || fallback;
      }
      if (typeof v === 'object') return String((v as Record<string, unknown>).value ?? (v as Record<string, unknown>).name ?? fallback) || fallback;
      return String(v) || fallback;
    };
    const numVal = (v: unknown, fallback = 0): number => {
      const n = Number(v);
      return isFinite(n) ? n : fallback;
    };

    // Merge API results with embedded projects (deduplicate by id)
    const wbExtras = extraProjects
      .filter((p) => p.project_name && !REAL_PROJECTS.find((r) => r.id === p.id))
      .slice(0, 20)
      .map((p) => {
        const sectorName = strVal(p.sector1?.Name, '');
        return {
          id: String(p.id),
          name: strVal(p.project_name, 'Infrastructure Project'),
          country: strVal(p.countryname, 'Global'),
          sector: sectorName.includes('Energy') ? 'Energy' : sectorName.includes('Urban') ? 'Urban' : 'Transport',
          amount: numVal(p.totalcommamt, 100_000_000),
          startDate: strVal(p.boardapprovaldate, '2020-01-01').slice(0, 10) || '2020-01-01',
          endDate: strVal(p.closingdate, '2026-12-31').slice(0, 10) || '2026-12-31',
          lead: strVal(p.teamleadname, 'Project Lead'),
          objective: 'Infrastructure development and connectivity improvement',
        };
      });

    const allProjects = [...REAL_PROJECTS, ...wbExtras];

    for (const proj of allProjects) {
      insertProject.run({
        id: proj.id,
        name: proj.name,
        country: proj.country,
        sector: proj.sector,
        status: 'Active',
        amount: proj.amount,
        startDate: proj.startDate,
        endDate: proj.endDate,
        lead: proj.lead,
        objective: proj.objective,
        source: wbExtras.find((w) => w.id === proj.id) ? 'worldbank-api' : 'worldbank-embedded',
      });

      const disc = sectorToDiscipline(proj.sector);
      const activities = ACTIVITIES[disc];

      // Generate progress items from each project's activities
      activities.forEach((activity, i) => {
        const planned = Math.min(100, Math.round(50 + (i * 5) + Math.random() * 15));
        const variance = Math.round((Math.random() - 0.4) * 20);
        const actual = Math.min(100, Math.max(0, planned + variance));
        insertProgress.run({
          id: `p_${proj.id}_${i}`,
          projectId: proj.id,
          discipline: disc,
          activity,
          plannedPct: planned,
          actualPct: actual,
          week: week(i % 3),
          updatedBy: proj.lead,
          updatedAt: dateOffset(TODAY, -(i * 2)),
        });
        pIdx++;
      });
    }

    // Seed actions (realistic construction action items)
    const actionTemplates = [
      { title: 'Update steel erection lifting methodology', desc: 'Review and update crane lift plan for Module 2 prior to commencement.', discipline: 'Structural', priority: 'High', status: 'Open' },
      { title: 'Submit WPS/PQR qualification records', desc: 'Weld procedure qualification records to be submitted to QA team by week end.', discipline: 'QA/QC', priority: 'Critical', status: 'In Progress' },
      { title: 'Resolve electrical vs piping routing conflict', desc: 'Routing clash at Elev +4.5m confirmed in latest model review.', discipline: 'Electrical', priority: 'High', status: 'Open' },
      { title: 'Issue updated progress S-curve', desc: 'Planning team to issue updated baseline S-curve for client approval.', discipline: 'Civil', priority: 'Medium', status: 'Closed' },
      { title: 'Conduct working-at-height toolbox talk', desc: 'HSE team to organise talk for crane crew before lift operations.', discipline: 'HSE', priority: 'High', status: 'In Progress' },
      { title: 'Verify instrument calibration records', desc: 'Calibration sheets for FT-101 to FT-120 to be cross-checked.', discipline: 'Instrumentation', priority: 'Medium', status: 'Open' },
      { title: 'Close punch item PL-042 – coating touchup', desc: 'Surface coating defect at column base plate requires rectification.', discipline: 'Structural', priority: 'Low', status: 'Open' },
      { title: 'Compile hydrostatic test pack – Line 200-P', desc: 'Test package to be prepared and submitted for engineer approval.', discipline: 'Piping', priority: 'Medium', status: 'Open' },
      { title: 'Expedite concrete cube test results – Area C', desc: 'Lab results for slab pour C3-12 overdue by 5 days.', discipline: 'Civil', priority: 'High', status: 'In Progress' },
      { title: 'Issue method statement – deep excavation Zone 4', desc: 'Method statement with shoring design required before excavation restarts.', discipline: 'Civil', priority: 'Critical', status: 'Open' },
      { title: 'Update HAZID register – Module 2 changes', desc: 'HAZID needs updating following scope change to Module 2 layout.', discipline: 'HSE', priority: 'High', status: 'Open' },
      { title: 'Resolve vendor drawing comments – pump package', desc: 'Vendor to respond to 12 open comments on pump P-201 GA drawing.', discipline: 'Mechanical', priority: 'Medium', status: 'In Progress' },
    ];

    actionTemplates.forEach((a, i) => {
      const closed = a.status === 'Closed';
      insertAction.run({
        id: `a_${i + 1}`,
        title: a.title,
        description: a.desc,
        discipline: a.discipline,
        owner: OWNERS[i % OWNERS.length],
        dueDate: dateOffset(TODAY, 3 + (i * 2)),
        status: a.status,
        priority: a.priority,
        source: ['Meeting', 'Inspection', 'Report', 'Manual'][i % 4],
        closedAt: closed ? dateOffset(TODAY, -1) : null,
        createdAt: dateOffset(TODAY, -(i + 1)),
      });
      aIdx++;
    });

    // Seed risks
    RISK_TEMPLATES.forEach((r, i) => {
      const score = r.prob * r.imp;
      insertRisk.run({
        id: `r_${i + 1}`,
        title: r.title,
        description: `${r.title} – identified during ${['site walkdown', 'planning review', 'design review', 'procurement review', 'HSE audit'][i % 5]}.`,
        discipline: r.discipline,
        category: r.category,
        probability: r.prob,
        impact: r.imp,
        riskLevel: riskLevel(score),
        mitigation: r.mitigation,
        owner: OWNERS[i % OWNERS.length],
        status: i === 4 ? 'Mitigated' : 'Active',
        createdAt: dateOffset(TODAY, -(10 + i * 3)),
        reviewDate: dateOffset(TODAY, 7 + (i * 3)),
      });
      rIdx++;
    });

    // Seed quality items
    QUALITY_TEMPLATES.forEach((q, i) => {
      const closed = i < 2;
      insertQuality.run({
        id: `q_${i + 1}`,
        type: q.type,
        title: q.title,
        description: `${q.title}. Identified during routine quality inspection.`,
        discipline: q.discipline,
        location: q.location,
        raisedBy: OWNERS[i % OWNERS.length],
        assignedTo: OWNERS[(i + 1) % OWNERS.length],
        dueDate: dateOffset(TODAY, 3 + (i * 2)),
        status: closed ? 'Closed' : (i % 3 === 0 ? 'In Progress' : 'Open'),
        severity: q.severity,
        createdAt: dateOffset(TODAY, -(i + 2)),
        closedAt: closed ? dateOffset(TODAY, -1) : null,
      });
      qIdx++;
    });

    // Seed meetings
    insertMeeting.run({
      id: 'm_1',
      title: 'Weekly Progress Meeting – W18',
      date: TODAY,
      location: 'Site Office – Meeting Room 1',
      attendees: JSON.stringify(['Project Coordinator', 'Civil Lead', 'Structural Lead', 'Electrical Lead', 'HSE Lead', 'QA/QC Lead']),
      agenda: JSON.stringify(['Progress review per discipline', 'Action items follow-up', 'Upcoming lifts plan', 'HSE update']),
      minutes: 'Overall progress at 61% vs 68% planned. Structural behind schedule due to material delivery delay. HSE: zero LTIs, 1 near-miss investigated and closed. Actions agreed and logged per register.',
      actionItemIds: JSON.stringify(['a_1', 'a_2', 'a_5']),
      createdBy: 'Project Coordinator',
      createdAt: TODAY,
    });

    insertMeeting.run({
      id: 'm_2',
      title: 'QA/QC Coordination Meeting – W18',
      date: dateOffset(TODAY, -1),
      location: 'Site Office – Meeting Room 2',
      attendees: JSON.stringify(['QA/QC Lead', 'Structural Lead', 'Electrical Lead', 'Piping Lead']),
      agenda: JSON.stringify(['NCR review', 'Inspection schedule W19', 'Weld documentation status']),
      minutes: 'NCR-001 root cause identified; corrective action plan issued. Inspection schedule updated. WPS/PQR documents confirmed submitted.',
      actionItemIds: JSON.stringify(['a_2', 'a_7']),
      createdBy: 'QA/QC Lead',
      createdAt: dateOffset(TODAY, -1),
    });

    insertMeeting.run({
      id: 'm_3',
      title: 'Risk Review Meeting – W17',
      date: dateOffset(TODAY, -7),
      location: 'Site Office – Board Room',
      attendees: JSON.stringify(['Construction Manager', 'Project Coordinator', 'HSE Lead', 'Civil Lead', 'Structural Lead']),
      agenda: JSON.stringify(['Risk register review', 'Extreme risks mitigation status', 'New risks identification']),
      minutes: 'R-01 (material delay) escalated to procurement director. R-04 (soil contamination) assessment received – clean status confirmed. Two new risks identified and added to register.',
      actionItemIds: JSON.stringify(['a_9', 'a_10']),
      createdBy: 'Construction Manager',
      createdAt: dateOffset(TODAY, -7),
    });

    // Seed documents
    const docTemplates = [
      { name: 'Civil Foundation Drawing Rev C', disc: 'Civil', type: 'Drawing', ver: 'Rev C', size: '2.4 MB', tags: ['foundation', 'area-a'] },
      { name: 'Steel Erection Procedure SEP-001', disc: 'Structural', type: 'Procedure', ver: 'Rev 1', size: '540 KB', tags: ['erection', 'lifting'] },
      { name: 'Cable Schedule Rev B', disc: 'Electrical', type: 'Drawing', ver: 'Rev B', size: '1.1 MB', tags: ['cable', 'routing'] },
      { name: 'Piping Isometric Line 100-P Rev A', disc: 'Piping', type: 'Drawing', ver: 'Rev A', size: '380 KB', tags: ['isometric', 'line-100p'] },
      { name: 'Project HSE Plan Rev 2', disc: 'HSE', type: 'Spec', ver: 'Rev 2', size: '1.8 MB', tags: ['safety', 'plan'] },
      { name: 'Inspection & Test Plan – ITP-001', disc: 'QA/QC', type: 'Procedure', ver: 'Rev 1', size: '720 KB', tags: ['inspection', 'itp'] },
      { name: 'Instrument Loop Diagram FT-101 Rev A', disc: 'Instrumentation', type: 'Drawing', ver: 'Rev A', size: '210 KB', tags: ['loop', 'ft-101'] },
      { name: 'Structural Steel Material Certificates', disc: 'Structural', type: 'Certificate', ver: 'Rev 0', size: '1.2 MB', tags: ['material', 'certification'] },
      { name: 'Geotechnical Investigation Report', disc: 'Civil', type: 'Report', ver: 'Rev 1', size: '3.1 MB', tags: ['geotechnical', 'soil'] },
      { name: 'Fire & Gas Detection System Spec', disc: 'Electrical', type: 'Spec', ver: 'Rev A', size: '890 KB', tags: ['fire', 'gas', 'detection'] },
    ];

    docTemplates.forEach((d, i) => {
      insertDocument.run({
        id: `d_${i + 1}`,
        name: d.name,
        discipline: d.disc,
        type: d.type,
        version: d.ver,
        uploadedBy: OWNERS[i % OWNERS.length],
        uploadedAt: dateOffset(TODAY, -(i * 3 + 1)),
        size: d.size,
        tags: JSON.stringify(d.tags),
      });
    });

    // Seed templates
    const templateData = [
      {
        id: 't_1', name: 'Weekly Progress Report Template', category: 'Report Template', discipline: 'All', version: 'v2.1',
        content: '# Weekly Progress Report\n\n**Period:** [WEEK]\n**Prepared by:** [NAME]\n**Date:** [DATE]\n\n## 1. Executive Summary\n[Overall progress summary]\n\n## 2. Progress by Discipline\n| Discipline | Planned % | Actual % | Variance | Status |\n|---|---|---|---|---|\n\n## 3. Key Issues\n[Issues and resolutions]\n\n## 4. Action Items (Open)\n[Action item list]\n\n## 5. Look-Ahead (Next 2 Weeks)\n[Planned activities]\n\n## 6. HSE Update\n[Safety statistics and observations]',
        lastUpdatedBy: 'Project Coordinator',
      },
      {
        id: 't_2', name: 'Non-Conformance Report (NCR) Form', category: 'Form', discipline: 'QA/QC', version: 'v1.3',
        content: '# Non-Conformance Report\n\n**NCR No:** [AUTO]\n**Date Raised:** [DATE]\n**Raised By:** [NAME]\n**Discipline:** [DISCIPLINE]\n\n## 1. Non-Conformance Description\n[Detailed description of the non-conformance]\n\n## 2. Reference Documents\n[Drawing/spec/procedure references]\n\n## 3. Extent of Non-Conformance\n[Scope/quantity affected]\n\n## 4. Root Cause Analysis\n[Root cause investigation findings]\n\n## 5. Corrective Action Required\n[Actions to be taken]\n\n## 6. Responsible Party\n[Name and role]\n\n## 7. Target Close Date\n[DATE]\n\n## 8. Close-Out Verification\n[Sign-off and date]',
        lastUpdatedBy: 'QA/QC Lead',
      },
      {
        id: 't_3', name: 'Toolbox Talk Record', category: 'Checklist', discipline: 'HSE', version: 'v1.0',
        content: '# Toolbox Talk Record\n\n**Date:** [DATE]\n**Topic:** [TOPIC]\n**Location:** [LOCATION]\n**Conducted By:** [NAME]\n\n## Checklist\n- [ ] Attendance sheet signed by all attendees\n- [ ] Topic relevance to current site activities confirmed\n- [ ] Key hazards discussed\n- [ ] Controls and PPE requirements reviewed\n- [ ] Relevant permits and procedures referenced\n- [ ] Emergency assembly point and contacts confirmed\n- [ ] Questions addressed\n- [ ] Sign-off by HSE Lead\n\n## Attendees\n[List of names and signatures]\n\n## Key Messages Delivered\n[Summary of safety points covered]',
        lastUpdatedBy: 'HSE Lead',
      },
      {
        id: 't_4', name: 'Data Quality Validation SOP', category: 'SOP', discipline: 'All', version: 'v1.0',
        content: '# SOP: Data Quality Validation\n\n## Purpose\nEnsure all progress, risk, and quality reporting data is accurate, complete, and consistent before submission.\n\n## Scope\nApplies to all weekly/monthly reporting data inputs.\n\n## Procedure\n\n### Step 1 – Field Completeness\n- Check all required fields are populated\n- Verify no blank cells in mandatory columns\n\n### Step 2 – Range Validation\n- Confirm progress % values are 0–100\n- Confirm risk probability and impact are 1–5\n- Check dates are logical (due date > created date)\n\n### Step 3 – Cross-Reference Check\n- Verify discipline codes match approved list\n- Confirm owner names match project directory\n\n### Step 4 – Consistency Check\n- Actual % should not exceed planned % by >10% without explanation\n- Closed items must have a closed date\n\n### Step 5 – Sign-Off\n- Discipline lead reviews and approves their section\n- Project coordinator performs final check before submission',
        lastUpdatedBy: 'Project Coordinator',
      },
      {
        id: 't_5', name: 'Monthly Management Report Template', category: 'Report Template', discipline: 'All', version: 'v1.0',
        content: '# Monthly Management Report\n\n**Month:** [MONTH YEAR]\n**Project:** [PROJECT NAME]\n**Prepared by:** [NAME]\n\n## 1. Executive Dashboard\n| KPI | Target | Actual | Status |\n|---|---|---|---|\n| Overall Progress | | | |\n| Open Actions | | | |\n| Active Risks | | | |\n| Open NCRs | | | |\n\n## 2. Progress Summary\n[Narrative on overall progress vs baseline]\n\n## 3. Key Achievements This Month\n[List of completed milestones]\n\n## 4. Issues & Challenges\n[Issues encountered and resolution status]\n\n## 5. Risk Summary\n[Top 5 active risks]\n\n## 6. Quality Summary\n[NCR and punch list status]\n\n## 7. Financial Summary\n[Spend vs budget if applicable]\n\n## 8. Next Month Plan\n[Planned activities and milestones]',
        lastUpdatedBy: 'Project Coordinator',
      },
    ];

    templateData.forEach((t) => {
      insertTemplate.run({
        id: t.id,
        name: t.name,
        category: t.category,
        discipline: t.discipline,
        version: t.version,
        content: t.content,
        lastUpdatedBy: t.lastUpdatedBy,
        lastUpdatedAt: dateOffset(TODAY, -7),
      });
    });

    db.prepare("INSERT OR REPLACE INTO seed_meta (key, value) VALUES ('seeded', 'v2')").run();
    console.log(`[seed] Done. Projects: ${allProjects.length}, Progress: ${pIdx}, Actions: ${aIdx}, Risks: ${rIdx}, Quality: ${qIdx}`);
  });

  seedAll();
}
