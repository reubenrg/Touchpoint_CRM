import { useState, useMemo } from "react";

// ─── SEED DATA (from spreadsheet) ───────────────────────────────────────────

const OWNERS = [
  { id: "KP",      name: "Krishna Prasaad", role: "Founder – Sales & Strategic",            email: "krishnaprasaad@spigroup.in",  color: "#7C3AED" },
  { id: "RR",      name: "Reuben Richard",  role: "Performance Intelligence & Key Account", email: "reuben.g@spigroup.in",        color: "#0EA5E9" },
  { id: "SB",      name: "Shabana Banu",    role: "Performance Architecture",               email: "shabana.i@spigroup.in",       color: "#EC4899" },
  { id: "STG",     name: "Shane Thomas",    role: "Performance Activation & Coaching",      email: "shane.t@spigroup.in",         color: "#F59E0B" },
  { id: "SUB",     name: "Subramaniam",     role: "Product Manager",                        email: "subramaniam.v@spigroup.in",   color: "#10B981" },
  { id: "DATTA",   name: "Datta",           role: "Product Architect",                      email: "dattathreya.v@spigroup.in",   color: "#6366F1" },
  { id: "RESHMA",  name: "Reshma",          role: "Business Analyst",                       email: "reshma.n@spigroup.in",        color: "#EF4444" },
];

const LIFECYCLE_STAGES = [
  { id: 1, label: "Pre-Sales & Discovery" },
  { id: 2, label: "Contracting & Planning" },
  { id: 3, label: "Technical Setup" },
  { id: 4, label: "Onboarding & Activation" },
  { id: 5, label: "Execution & Reinforcement" },
  { id: 6, label: "Monitoring & Reporting" },
  { id: 7, label: "Value Realization & Growth" },
  { id: 8, label: "Continuous Improvement" },
];

const TOUCHPOINT_TYPES = ["Qualification","Solution Evaluation","Technical Scoping","Commercial","Legal & Compliance","Closing","Internal Alignment","Handoff","Client Comms","Delivery","Reporting","QBR","Renewal","Risk Escalation","Product Feedback","Discovery","Contracting","Referral"];
const CHANNELS = ["Email","Meeting","Video Call","WhatsApp","Call","Platform","eSignature","Contract Platform"];
const STATUSES = ["Not Started","Planned","In Progress","Waiting on Client","Waiting on Internal","Done","Blocked","Cancelled"];
const PRIORITIES = ["P0 - Critical","P1 - High","P2 - Medium","P3 - Low"];
const RISK_FLAGS = ["Green","Amber","Red"];
const IMPACT_TAGS = ["Value","Risk","Admin","Growth (Upsell)","Growth (Referral)"];

const TEMPLATES = [
  { id:"T1.1",  stage:1, type:"Qualification",        name:"Initial Discovery Call",                   owner:"KP",    sla:2,  channel:"Video Call",       artifacts:"Discovery checklist, CRM entry",              dod:"Pain points, budget, and workflows mapped; next steps scheduled" },
  { id:"T1.2",  stage:1, type:"Solution Evaluation",  name:"Tailored Product Demo",                    owner:"KP",    sla:5,  channel:"Video Call",       artifacts:"Custom demo, pre-call agenda",                 dod:"Solution fit confirmed; objections addressed" },
  { id:"T1.3",  stage:1, type:"Technical Scoping",    name:"Security & Architecture Review",           owner:"SUB",   sla:7,  channel:"Email",            artifacts:"SOC2 questionnaire, architecture diagrams",   dod:"IT & Security approval obtained" },
  { id:"T2.1",  stage:2, type:"Commercial",           name:"Proposal & Pricing Presentation",          owner:"KP",    sla:3,  channel:"Video Call",       artifacts:"Pricing proposal, ROI business case",          dod:"Verbal agreement on pricing and scope" },
  { id:"T2.2",  stage:2, type:"Legal & Compliance",   name:"MSA & Terms Negotiation",                  owner:"KP",    sla:10, channel:"Contract Platform",artifacts:"NDA, SLA",                                    dod:"Mutual agreement on all legal clauses" },
  { id:"T2.3",  stage:2, type:"Closing",              name:"Contract Execution",                       owner:"RR",    sla:2,  channel:"eSignature",       artifacts:"Signed NDA, Signed SLA",                      dod:"All contracts fully executed" },
  { id:"T2.4",  stage:2, type:"Internal Alignment",   name:"Sales → Perf. Team Handoff",               owner:"RR",    sla:3,  channel:"Meeting",          artifacts:"Handoff brief, implementation scope",          dod:"CS team accepts account; kickoff scheduled" },
  { id:"T3.1",  stage:3, type:"Handoff",              name:"Reuben→Subu: Org details + employee list", owner:"RR",    sla:1,  channel:"Email",            artifacts:"SLA, employee list, org context",              dod:"Subu acknowledges within 1 business day" },
  { id:"T3.2",  stage:3, type:"Handoff",              name:"Customer→Shabana: Curation + Approval",    owner:"SB",    sla:15, channel:"Meeting & Email",  artifacts:"Finalized habit programs",                    dod:"Programs approved and mapped" },
  { id:"T3.3",  stage:3, type:"Handoff",              name:"Shabana→Subu: Program pack + mapping",     owner:"SB",    sla:1,  channel:"Email",            artifacts:"Program docs, employee-program mapping",       dod:"Subu acknowledges within 1 business day" },
  { id:"T3.4",  stage:3, type:"Handoff",              name:"Subu→Datta/Reshma: Setup delegation",      owner:"SUB",   sla:1,  channel:"Email",            artifacts:"Setup instructions, QA checklist",             dod:"Executor confirms start within 1 business day" },
  { id:"T3.5",  stage:3, type:"Handoff",              name:"Datta/Reshma→Subu: Setup complete + QA",   owner:"DATTA", sla:1,  channel:"Email",            artifacts:"QA results, completion confirmation",          dod:"Same day as completion" },
  { id:"T3.6",  stage:3, type:"Handoff",              name:"Subu→Reuben: Platform ready",              owner:"SUB",   sla:1,  channel:"Email",            artifacts:"Ready confirmation, constraints",               dod:"Same day as validation" },
  { id:"T4.1",  stage:4, type:"Client Comms",         name:"Reuben→Org SPOC: Onboarding email",        owner:"RR",    sla:1,  channel:"Email",            artifacts:"Access instructions, user guides",             dod:"Owner acknowledges receipt" },
  { id:"T4.2",  stage:4, type:"Delivery",             name:"Shabana↔Shane: Design↔Activation loop",   owner:"SB",    sla:5,  channel:"Meeting",          artifacts:"Design feedback, change log",                  dod:"Monthly review complete" },
  { id:"T4.3",  stage:4, type:"Delivery",             name:"Shane: Activation prep",                   owner:"STG",   sla:7,  channel:"Meeting",          artifacts:"Coaching scripts, training materials",         dod:"Activation plan ready" },
  { id:"T4.4",  stage:4, type:"Delivery",             name:"Shane: Launch training session",           owner:"STG",   sla:1,  channel:"Meeting",          artifacts:"Training deck, exercises",                    dod:"Session delivered + feedback captured" },
  { id:"T5.1",  stage:5, type:"Delivery",             name:"Shane: Weekly coaching session",           owner:"STG",   sla:7,  channel:"Meeting",          artifacts:"Session notes, observations",                 dod:"Session delivered + notes to Reuben" },
  { id:"T5.2",  stage:5, type:"Delivery",             name:"Shane: Behavior quality audit",            owner:"STG",   sla:7,  channel:"Platform",         artifacts:"Quality review, feedback",                    dod:"Audit complete + trends noted" },
  { id:"T5.3",  stage:5, type:"Delivery",             name:"Reuben↔Shane: Weekly insights loop",      owner:"RR",    sla:7,  channel:"Meeting",          artifacts:"Analytics + field notes",                     dod:"Weekly sync complete" },
  { id:"T6.1",  stage:6, type:"Reporting",            name:"Shane: Weekly report to SPOC",             owner:"STG",   sla:7,  channel:"Email",            artifacts:"Engagement metrics, insights",                 dod:"Report sent + logged" },
  { id:"T6.2",  stage:6, type:"Reporting",            name:"Shane: Fortnightly report to SPOC",        owner:"STG",   sla:14, channel:"Email",            artifacts:"2-week trends, cohort analysis",               dod:"Report sent + logged" },
  { id:"T6.3",  stage:6, type:"Reporting",            name:"Shane: Monthly report to SPOC + Owner",    owner:"STG",   sla:30, channel:"Meeting & Email",  artifacts:"30-day analysis, ROI summary",                 dod:"Report sent + logged" },
  { id:"T6.4",  stage:6, type:"Risk Escalation",      name:"Reuben: Risk alert escalation",            owner:"RR",    sla:1,  channel:"Email",            artifacts:"Risk summary, recommended action",             dod:"Krishna acknowledges + action plan set" },
  { id:"T7.1",  stage:7, type:"QBR",                  name:"Krishna+Reuben: Quarterly Business Review",owner:"KP",    sla:90, channel:"Meeting",          artifacts:"QBR deck, performance data",                  dod:"QBR completed + action items logged" },
  { id:"T7.2",  stage:7, type:"Renewal",              name:"Reuben: Expansion signal review",          owner:"RR",    sla:30, channel:"Email",            artifacts:"Opportunity log, business case",               dod:"Monthly review complete" },
  { id:"T7.3",  stage:7, type:"Renewal",              name:"Reuben: Renewal prep (90 days)",           owner:"RR",    sla:90, channel:"Email",            artifacts:"Health score, value recap draft",              dod:"Prep complete" },
  { id:"T7.4",  stage:7, type:"Renewal",              name:"Reuben: Renewal prep (60 days)",           owner:"RR",    sla:60, channel:"Meeting",          artifacts:"Value recap presentation",                    dod:"Presentation delivered" },
  { id:"T7.5",  stage:7, type:"Renewal",              name:"Reuben: Renewal prep (45 days)",           owner:"RR",    sla:45, channel:"Meeting",          artifacts:"Renewal proposal",                            dod:"Discussion complete" },
  { id:"T7.6",  stage:7, type:"Renewal",              name:"Reuben: Renewal prep (30 days)",           owner:"RR",    sla:30, channel:"Email",            artifacts:"Renewal agreement",                           dod:"Contract executed" },
  { id:"T8.1",  stage:8, type:"Product Feedback",     name:"Field→Product: Monthly feedback",          owner:"RR",    sla:30, channel:"Meeting",          artifacts:"Insight notes, feature requests",              dod:"Feedback session complete" },
];

const INITIAL_CLIENTS = [
  { id:"CLI-001", name:"Sundaram Homes",     industry:"NBFC",                 orgOwner:"Ganapathi",  spoc:"Sriranga",  spocEmail:"sriranga@sundaramhome.in", startDate:"2026-02-01", endDate:"2026-03-31", renewalDate:"2026-03-16", status:"Active",   accountOwner:"RR", activationOwner:"SB",  archOwner:"SB",  founderSponsor:"KP", productPM:"SUB", notes:"Great engagement so far", stage:6, healthScore:82 },
  { id:"CLI-002", name:"DNC Theatres",       industry:"Entertainment",        orgOwner:"Girish Anand", spoc:"Kishore", spocEmail:"kishore@dnctheatres.in",   startDate:"2026-01-01", endDate:"2026-12-31", renewalDate:"2026-12-16", status:"Active",   accountOwner:"RR", activationOwner:"STG", archOwner:"SB",  founderSponsor:"KP", productPM:"SUB", notes:"", stage:5, healthScore:71 },
  { id:"CLI-003", name:"Gourmet Popcornica", industry:"Agri to Consumer",     orgOwner:"Richard",    spoc:"Kevin",    spocEmail:"",                         startDate:"2025-09-01", endDate:"2026-02-28", renewalDate:"2026-02-13", status:"At Risk",  accountOwner:"SB", activationOwner:"STG", archOwner:"SB",  founderSponsor:"KP", productPM:"SUB", notes:"", stage:7, healthScore:48 },
  { id:"CLI-004", name:"Printrove",          industry:"Printing on Demand",   orgOwner:"Madhur",     spoc:"Chandru",  spocEmail:"",                         startDate:"",           endDate:"",           renewalDate:"",           status:"Pre-Sales",accountOwner:"KP", activationOwner:"",    archOwner:"",   founderSponsor:"KP", productPM:"",    notes:"", stage:1, healthScore:0 },
  { id:"CLI-005", name:"S2M",               industry:"",                     orgOwner:"",           spoc:"",         spocEmail:"",                         startDate:"",           endDate:"",           renewalDate:"",           status:"Pre-Sales",accountOwner:"KP", activationOwner:"",    archOwner:"",   founderSponsor:"KP", productPM:"",    notes:"", stage:2, healthScore:0 },
];

const INITIAL_TOUCHPOINTS = [
  { id:"TP-001", clientId:"CLI-002", stageId:3, type:"Handoff",  name:"Reuben→Subu: Org details + employee list", trigger:"SLA signed + program approved", channel:"Email",   extStakeholder:"SPOC", owner:"RR",  support:"SB",  status:"Done",        priority:"P0 - Critical", dueDate:"2026-02-03", completedDate:"2026-02-03", nextAction:"Setup request sent and accepted", nextOwner:"SUB",  nextDue:"",           artifact:"",  notes:"Handoff complete",               risk:"Green", impactTag:"Admin" },
  { id:"TP-002", clientId:"CLI-002", stageId:4, type:"Client Comms", name:"Reuben→Org Owner: Onboarding email",  trigger:"Platform ready",               channel:"Email",   extStakeholder:"Owner",  owner:"RR",  support:"SUB", status:"Done",        priority:"P0 - Critical", dueDate:"2026-02-10", completedDate:"2026-02-10", nextAction:"Next: Shane launch training",  nextOwner:"STG", nextDue:"2026-02-17", artifact:"",  notes:"Owner acknowledged and logged in", risk:"Green", impactTag:"Value" },
  { id:"TP-003", clientId:"CLI-002", stageId:5, type:"Delivery",  name:"Shane: Weekly coaching session",          trigger:"Recurring weekly",             channel:"Meeting", extStakeholder:"Employee", owner:"STG", support:"SB",  status:"In Progress", priority:"P1 - High",     dueDate:"2026-04-07", completedDate:"",           nextAction:"Prepare session for reinforcement", nextOwner:"STG", nextDue:"2026-04-14",artifact:"",  notes:"Need to complete this week",     risk:"Amber", impactTag:"Value" },
  { id:"TP-004", clientId:"CLI-001", stageId:6, type:"Reporting", name:"Shane: Monthly report to SPOC + Owner",   trigger:"Monthly cadence",              channel:"Email",   extStakeholder:"SPOC",   owner:"STG", support:"RR",  status:"Not Started", priority:"P1 - High",     dueDate:"2026-04-10", completedDate:"",           nextAction:"Prepare 30-day analysis",   nextOwner:"STG", nextDue:"2026-04-10", artifact:"",  notes:"",                               risk:"Green", impactTag:"Value" },
  { id:"TP-005", clientId:"CLI-003", stageId:7, type:"Renewal",   name:"Reuben: Renewal prep (30 days)",          trigger:"Renewal due in 30 days",       channel:"Meeting", extStakeholder:"Owner",  owner:"RR",  support:"KP",  status:"In Progress", priority:"P0 - Critical", dueDate:"2026-04-05", completedDate:"",           nextAction:"Present renewal proposal",  nextOwner:"RR",  nextDue:"2026-04-12", artifact:"",  notes:"At risk – needs KP visibility",  risk:"Red",   impactTag:"Risk" },
];

const IDP_METRICS = [
  { section:"Performance Intelligence", metric:"Clarity and usefulness of insights produced",        dataPoint:"",  target:"≥ 3 structured reports/decks per key account/month",   comments:"" },
  { section:"Performance Intelligence", metric:"Early identification of performance risks",           dataPoint:"",  target:"At least 1 early risk per at-risk account",             comments:"" },
  { section:"Performance Intelligence", metric:"Adoption-to-performance correlation tracking",        dataPoint:"",  target:"100% of 3 revenue accounts",                            comments:"Gourmet Popcornica" },
  { section:"Account Performance",      metric:"Renewal continuity strength",                         dataPoint:"",  target:"All key accounts Green or improving",                   comments:"" },
  { section:"Account Performance",      metric:"Customer confidence & trust indicators",              dataPoint:"",  target:"Qualitative score ≥ 4 from key sponsor",                comments:"" },
  { section:"Account Performance",      metric:"Expansion opportunities identified",                  dataPoint:"",  target:"≥ 1 per growth-fit account per quarter",                comments:"" },
  { section:"Revenue (Non-Sales)",      metric:"Referrals initiated",                                 dataPoint:"",  target:"≥ 1 per quarter",                                       comments:"" },
  { section:"Revenue (Non-Sales)",      metric:"Additional user/group expansion",                     dataPoint:"",  target:"Positive net change in focus accounts",                  comments:"" },
  { section:"Protection",               metric:"Documentation completeness",                          dataPoint:"",  target:"100% of key decisions logged for key accounts",          comments:"" },
  { section:"Protection",               metric:"Receivable tracking consistency",                     dataPoint:"",  target:"No invoices > 30 days overdue",                         comments:"" },
  { section:"Behavioural Signals",      metric:"Pattern recognition and insight",                     dataPoint:"",  target:"≥ 2 concrete patterns per key account",                 comments:"" },
  { section:"Manager Enablement",       metric:"Insight-backed progress narratives",                  dataPoint:"",  target:"Monthly/quarterly review conversations supported",       comments:"" },
];

// ─── HELPERS ────────────────────────────────────────────────────────────────

const today = new Date("2026-04-07");
function daysDiff(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return Math.floor((today - d) / 86400000);
}
function isOverdue(tp) {
  if (!tp.dueDate || ["Done","Cancelled"].includes(tp.status)) return false;
  return daysDiff(tp.dueDate) > 0;
}
function getOwner(id) { return OWNERS.find(o => o.id === id) || { name: id, color: "#94A3B8" }; }
function getStage(id) { return LIFECYCLE_STAGES.find(s => s.id === id) || { label: "—" }; }
function getClient(clients, id) { return clients.find(c => c.id === id); }

const riskColor = { Green:"#10B981", Amber:"#F59E0B", Red:"#EF4444" };
const statusColor = {
  "Done":"#10B981","In Progress":"#3B82F6","Not Started":"#94A3B8",
  "Planned":"#8B5CF6","Waiting on Client":"#F59E0B","Waiting on Internal":"#F59E0B",
  "Blocked":"#EF4444","Cancelled":"#6B7280"
};
const priorityColor = { "P0 - Critical":"#EF4444","P1 - High":"#F59E0B","P2 - Medium":"#3B82F6","P3 - Low":"#10B981" };
const healthColor = (score) => score >= 70 ? "#10B981" : score >= 45 ? "#F59E0B" : "#EF4444";

// ─── MAIN APP ───────────────────────────────────────────────────────────────

export default function App() {
  const [view, setView] = useState("dashboard");
  const [clients, setClients] = useState(INITIAL_CLIENTS);
  const [touchpoints, setTouchpoints] = useState(INITIAL_TOUCHPOINTS);
  const [idpData, setIdpData] = useState(IDP_METRICS);
  const [selectedClient, setSelectedClient] = useState(null);
  const [modal, setModal] = useState(null); // { type, data }
  const [tpFilter, setTpFilter] = useState({ status:"", owner:"", risk:"", client:"" });
  const [search, setSearch] = useState("");

  // ── computed ──
  const overdueCount = touchpoints.filter(isOverdue).length;
  const openHighPriority = touchpoints.filter(t => !["Done","Cancelled"].includes(t.status) && t.priority === "P0 - Critical").length;
  const doneCount = touchpoints.filter(t => t.status === "Done").length;
  const pctDone = touchpoints.length ? Math.round(doneCount / touchpoints.length * 100) : 0;

  const filteredTPs = useMemo(() => {
    return touchpoints.filter(tp => {
      if (tpFilter.status && tp.status !== tpFilter.status) return false;
      if (tpFilter.owner && tp.owner !== tpFilter.owner) return false;
      if (tpFilter.risk && tp.risk !== tpFilter.risk) return false;
      if (tpFilter.client && tp.clientId !== tpFilter.client) return false;
      if (search) {
        const q = search.toLowerCase();
        const c = getClient(clients, tp.clientId);
        if (!tp.name.toLowerCase().includes(q) && !(c?.name||"").toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [touchpoints, tpFilter, search, clients]);

  // ── handlers ──
  function saveTP(tp) {
    if (tp.id) {
      setTouchpoints(prev => prev.map(t => t.id === tp.id ? tp : t));
    } else {
      const newId = "TP-" + String(touchpoints.length + 1).padStart(3,"0");
      setTouchpoints(prev => [...prev, { ...tp, id: newId }]);
    }
    setModal(null);
  }
  function saveClient(cl) {
    if (cl.id) {
      setClients(prev => prev.map(c => c.id === cl.id ? cl : c));
    } else {
      const newId = "CLI-" + String(clients.length + 1).padStart(3,"0");
      setClients(prev => [...prev, { ...cl, id: newId }]);
    }
    setModal(null);
  }
  function deleteTP(id) { setTouchpoints(prev => prev.filter(t => t.id !== id)); }

  return (
    <div style={S.app}>
      {/* Sidebar */}
      <aside style={S.sidebar}>
        <div style={S.logo}>
          <div style={S.logoMark}>A</div>
          <div>
            <div style={S.logoText}>Aspire</div>
            <div style={S.logoSub}>Client Success</div>
          </div>
        </div>
        <nav style={S.nav}>
          {[
            { id:"dashboard", icon:"◈", label:"Dashboard" },
            { id:"clients",   icon:"◉", label:"Clients" },
            { id:"touchpoints",icon:"◎",label:"Touchpoint Log" },
            { id:"templates", icon:"◧", label:"Templates" },
            { id:"idp",       icon:"◬", label:"IDP Tracker" },
            { id:"team",      icon:"◍", label:"Team" },
          ].map(item => (
            <button key={item.id} style={{ ...S.navItem, ...(view===item.id ? S.navActive : {}) }}
              onClick={() => { setView(item.id); setSelectedClient(null); }}>
              <span style={S.navIcon}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <div style={S.sidebarFooter}>
          <div style={{ fontSize:11, color:"#475569", marginBottom:4 }}>Today</div>
          <div style={{ fontSize:13, color:"#94A3B8", fontWeight:500 }}>7 Apr 2026</div>
        </div>
      </aside>

      {/* Main */}
      <main style={S.main}>
        {view === "dashboard" && <Dashboard clients={clients} touchpoints={touchpoints} overdueCount={overdueCount} openHighPriority={openHighPriority} pctDone={pctDone} doneCount={doneCount} onNavigate={setView} onSelectClient={(id) => { setSelectedClient(id); setView("clients"); }} />}
        {view === "clients"   && <ClientsView clients={clients} touchpoints={touchpoints} selected={selectedClient} onSelect={setSelectedClient} onAdd={() => setModal({ type:"client", data: null })} onEdit={(cl) => setModal({ type:"client", data: cl })} onAddTP={(cid) => setModal({ type:"touchpoint", data:{ clientId: cid } })} />}
        {view === "touchpoints" && <TouchpointLog touchpoints={filteredTPs} allTPs={touchpoints} clients={clients} filter={tpFilter} setFilter={setTpFilter} search={search} setSearch={setSearch} onEdit={(tp) => setModal({ type:"touchpoint", data: tp })} onDelete={deleteTP} onAdd={() => setModal({ type:"touchpoint", data: null })} onMarkDone={(tp) => saveTP({ ...tp, status:"Done", completedDate: today.toISOString().split("T")[0] })} />}
        {view === "templates" && <TemplatesView clients={clients} onUse={(tmpl, cid) => { setModal({ type:"touchpoint", data:{ clientId: cid, stageId: tmpl.stage, type: tmpl.type, name: tmpl.name, owner: tmpl.owner, channel: tmpl.channel, status:"Not Started", priority:"P1 - High", risk:"Green" } }); }} />}
        {view === "idp"       && <IDPView data={idpData} setData={setIdpData} />}
        {view === "team"      && <TeamView touchpoints={touchpoints} clients={clients} />}
      </main>

      {/* Modals */}
      {modal?.type === "touchpoint" && <TouchpointModal tp={modal.data} clients={clients} onSave={saveTP} onClose={() => setModal(null)} />}
      {modal?.type === "client"     && <ClientModal cl={modal.data} onSave={saveClient} onClose={() => setModal(null)} />}
    </div>
  );
}

// ─── DASHBOARD ──────────────────────────────────────────────────────────────

function Dashboard({ clients, touchpoints, overdueCount, openHighPriority, pctDone, doneCount, onNavigate, onSelectClient }) {
  const activeClients = clients.filter(c => c.status === "Active").length;
  const atRisk = clients.filter(c => c.status === "At Risk").length;
  const upcoming = touchpoints.filter(t => !["Done","Cancelled"].includes(t.status) && t.dueDate && daysDiff(t.dueDate) >= -7 && daysDiff(t.dueDate) <= 0);
  const overdue = touchpoints.filter(isOverdue);

  return (
    <div style={S.page}>
      <div style={S.pageHeader}>
        <div>
          <h1 style={S.h1}>Command Center</h1>
          <p style={S.subtitle}>Aspire Client Touchpoint Dashboard · Week of Apr 7, 2026</p>
        </div>
        <button style={S.btnPrimary} onClick={() => onNavigate("touchpoints")}>View All Touchpoints →</button>
      </div>

      {/* KPI cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(6,1fr)", gap:12, marginBottom:24 }}>
        {[
          { label:"Active Clients",   value: activeClients,     accent:"#3B82F6" },
          { label:"At Risk",          value: atRisk,            accent:"#EF4444" },
          { label:"Total TPs",        value: touchpoints.length,accent:"#8B5CF6" },
          { label:"Overdue",          value: overdueCount,      accent:"#F59E0B" },
          { label:"Done",             value: `${pctDone}%`,     accent:"#10B981" },
          { label:"Critical Open",    value: openHighPriority,  accent:"#EF4444" },
        ].map(k => (
          <div key={k.label} style={{ ...S.kpiCard, borderTop:`3px solid ${k.accent}` }}>
            <div style={{ fontSize:28, fontWeight:700, color:k.accent, fontFamily:"'DM Mono',monospace" }}>{k.value}</div>
            <div style={{ fontSize:11, color:"#64748B", textTransform:"uppercase", letterSpacing:1 }}>{k.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:16 }}>
        {/* Overdue */}
        <div style={S.card}>
          <div style={S.cardHeader}>
            <span style={{ color:"#EF4444", fontWeight:600 }}>⚠ Overdue Touchpoints</span>
            <span style={{ fontSize:11, color:"#64748B" }}>{overdue.length} items</span>
          </div>
          {overdue.length === 0 && <div style={S.empty}>All clear! No overdue touchpoints.</div>}
          {overdue.map(tp => {
            const cl = clients.find(c => c.id === tp.clientId);
            const days = daysDiff(tp.dueDate);
            return (
              <div key={tp.id} style={S.rowItem}>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:500, fontSize:13 }}>{cl?.name}</div>
                  <div style={{ fontSize:12, color:"#64748B" }}>{tp.name}</div>
                </div>
                <div style={{ display:"flex", gap:6, alignItems:"center" }}>
                  <span style={{ ...S.badge, background: "#FEF2F2", color:"#EF4444" }}>{days}d overdue</span>
                  <OwnerAvatar id={tp.owner} small />
                </div>
              </div>
            );
          })}
        </div>

        {/* Upcoming */}
        <div style={S.card}>
          <div style={S.cardHeader}>
            <span style={{ color:"#3B82F6", fontWeight:600 }}>📅 Due This Week</span>
            <span style={{ fontSize:11, color:"#64748B" }}>{upcoming.length} items</span>
          </div>
          {upcoming.length === 0 && <div style={S.empty}>No touchpoints due this week.</div>}
          {upcoming.map(tp => {
            const cl = clients.find(c => c.id === tp.clientId);
            return (
              <div key={tp.id} style={S.rowItem}>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:500, fontSize:13 }}>{cl?.name}</div>
                  <div style={{ fontSize:12, color:"#64748B" }}>{tp.name}</div>
                </div>
                <div style={{ display:"flex", gap:6, alignItems:"center" }}>
                  <span style={{ ...S.badge, background:"#EFF6FF", color:"#3B82F6" }}>{tp.dueDate}</span>
                  <OwnerAvatar id={tp.owner} small />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Client health */}
      <div style={S.card}>
        <div style={S.cardHeader}><span style={{ fontWeight:600 }}>Client Health Overview</span></div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))", gap:12 }}>
          {clients.filter(c => c.status === "Active" || c.status === "At Risk").map(cl => {
            const clTPs = touchpoints.filter(t => t.clientId === cl.id);
            const done = clTPs.filter(t => t.status === "Done").length;
            const od = clTPs.filter(isOverdue).length;
            const stage = LIFECYCLE_STAGES.find(s => s.id === cl.stage);
            return (
              <div key={cl.id} style={{ ...S.clientCard, cursor:"pointer" }} onClick={() => onSelectClient(cl.id)}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
                  <div style={{ fontWeight:600, fontSize:14 }}>{cl.name}</div>
                  <span style={{ fontSize:11, padding:"2px 8px", borderRadius:99, background: cl.status==="At Risk"?"#FEF2F2":"#F0FDF4", color: cl.status==="At Risk"?"#EF4444":"#10B981", fontWeight:500 }}>{cl.status}</span>
                </div>
                <div style={{ fontSize:11, color:"#64748B", marginBottom:10 }}>Stage {cl.stage}: {stage?.label}</div>
                <div style={{ height:6, background:"#F1F5F9", borderRadius:99, marginBottom:8, overflow:"hidden" }}>
                  <div style={{ height:"100%", width:`${cl.healthScore}%`, background: healthColor(cl.healthScore), borderRadius:99, transition:"width 0.5s" }} />
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:"#64748B" }}>
                  <span>Health {cl.healthScore}%</span>
                  <span>{done}/{clTPs.length} done {od > 0 ? <span style={{ color:"#EF4444" }}>· {od} overdue</span> : ""}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── CLIENTS VIEW ────────────────────────────────────────────────────────────

function ClientsView({ clients, touchpoints, selected, onSelect, onAdd, onEdit, onAddTP }) {
  const cl = selected ? clients.find(c => c.id === selected) : null;
  const clTPs = cl ? touchpoints.filter(t => t.clientId === cl.id) : [];

  if (cl) {
    const done = clTPs.filter(t => t.status === "Done").length;
    const od = clTPs.filter(isOverdue);
    return (
      <div style={S.page}>
        <div style={S.pageHeader}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <button style={S.btnBack} onClick={() => onSelect(null)}>← Back</button>
            <h1 style={S.h1}>{cl.name}</h1>
            <span style={{ ...S.badge, fontSize:12, padding:"3px 10px", background: cl.status==="At Risk"?"#FEF2F2": cl.status==="Active"?"#F0FDF4":"#F1F5F9", color: cl.status==="At Risk"?"#EF4444": cl.status==="Active"?"#10B981":"#64748B" }}>{cl.status}</span>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <button style={S.btnSecondary} onClick={() => onEdit(cl)}>Edit Client</button>
            <button style={S.btnPrimary} onClick={() => onAddTP(cl.id)}>+ Add Touchpoint</button>
          </div>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12, marginBottom:20 }}>
          <div style={S.card}>
            <div style={{ fontSize:11, color:"#64748B", textTransform:"uppercase", letterSpacing:1, marginBottom:12 }}>Account Details</div>
            {[
              ["Industry", cl.industry],
              ["Org Owner/DM", cl.orgOwner],
              ["SPOC", cl.spoc],
              ["SPOC Email", cl.spocEmail],
              ["Start Date", cl.startDate],
              ["End Date", cl.endDate],
              ["Renewal Date", cl.renewalDate],
            ].map(([k,v]) => v ? (
              <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"5px 0", borderBottom:"1px solid #F1F5F9", fontSize:13 }}>
                <span style={{ color:"#64748B" }}>{k}</span>
                <span style={{ fontWeight:500 }}>{v}</span>
              </div>
            ) : null)}
          </div>
          <div style={S.card}>
            <div style={{ fontSize:11, color:"#64748B", textTransform:"uppercase", letterSpacing:1, marginBottom:12 }}>Team</div>
            {[
              ["Account Owner", cl.accountOwner],
              ["Activation Owner", cl.activationOwner],
              ["Architecture Owner", cl.archOwner],
              ["Founder Sponsor", cl.founderSponsor],
              ["Product PM", cl.productPM],
            ].map(([k,v]) => v ? (
              <div key={k} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"5px 0", borderBottom:"1px solid #F1F5F9", fontSize:13 }}>
                <span style={{ color:"#64748B" }}>{k}</span>
                <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                  <OwnerAvatar id={v} small />
                  <span style={{ fontWeight:500 }}>{getOwner(v).name.split(" ")[0]}</span>
                </div>
              </div>
            ) : null)}
          </div>
          <div style={S.card}>
            <div style={{ fontSize:11, color:"#64748B", textTransform:"uppercase", letterSpacing:1, marginBottom:12 }}>Progress</div>
            <div style={{ textAlign:"center", marginBottom:12 }}>
              <div style={{ fontSize:36, fontWeight:700, color: healthColor(cl.healthScore), fontFamily:"'DM Mono',monospace" }}>{cl.healthScore}%</div>
              <div style={{ fontSize:12, color:"#64748B" }}>Health Score</div>
            </div>
            <div style={{ height:8, background:"#F1F5F9", borderRadius:99, marginBottom:12, overflow:"hidden" }}>
              <div style={{ height:"100%", width:`${cl.healthScore}%`, background: healthColor(cl.healthScore), borderRadius:99 }} />
            </div>
            <div style={{ display:"flex", justifyContent:"space-around", fontSize:12 }}>
              <div style={{ textAlign:"center" }}><div style={{ fontWeight:600, color:"#10B981" }}>{done}</div><div style={{ color:"#64748B" }}>Done</div></div>
              <div style={{ textAlign:"center" }}><div style={{ fontWeight:600, color:"#3B82F6" }}>{clTPs.length - done}</div><div style={{ color:"#64748B" }}>Open</div></div>
              <div style={{ textAlign:"center" }}><div style={{ fontWeight:600, color:"#EF4444" }}>{od.length}</div><div style={{ color:"#64748B" }}>Overdue</div></div>
            </div>
            {cl.notes && <div style={{ marginTop:12, padding:"8px 10px", background:"#F8FAFC", borderRadius:6, fontSize:12, color:"#475569" }}>{cl.notes}</div>}
          </div>
        </div>

        <div style={S.card}>
          <div style={S.cardHeader}><span style={{ fontWeight:600 }}>Touchpoint History</span></div>
          {clTPs.length === 0 ? <div style={S.empty}>No touchpoints yet. Add one above.</div> : (
            <table style={S.table}>
              <thead><tr>{["ID","Stage","Type","Touchpoint","Owner","Status","Due","Risk","Next Action"].map(h=><th key={h} style={S.th}>{h}</th>)}</tr></thead>
              <tbody>
                {clTPs.map(tp => (
                  <tr key={tp.id} style={{ borderBottom:"1px solid #F1F5F9" }}>
                    <td style={S.td}><span style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:"#94A3B8" }}>{tp.id}</span></td>
                    <td style={S.td}><span style={{ fontSize:11, color:"#64748B" }}>{tp.stageId}</span></td>
                    <td style={S.td}><span style={{ fontSize:11 }}>{tp.type}</span></td>
                    <td style={{ ...S.td, maxWidth:200, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{tp.name}</td>
                    <td style={S.td}><OwnerAvatar id={tp.owner} small /></td>
                    <td style={S.td}><StatusBadge status={tp.status} /></td>
                    <td style={S.td}><span style={{ fontSize:12, color: isOverdue(tp)?"#EF4444":"#475569", fontWeight: isOverdue(tp)?600:400 }}>{tp.dueDate}</span></td>
                    <td style={S.td}><RiskDot risk={tp.risk} /></td>
                    <td style={{ ...S.td, maxWidth:160, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", fontSize:12, color:"#64748B" }}>{tp.nextAction}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={S.page}>
      <div style={S.pageHeader}>
        <div>
          <h1 style={S.h1}>Clients</h1>
          <p style={S.subtitle}>{clients.length} accounts · {clients.filter(c=>c.status==="Active").length} active</p>
        </div>
        <button style={S.btnPrimary} onClick={onAdd}>+ New Client</button>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))", gap:14 }}>
        {clients.map(cl => {
          const clTPs = touchpoints.filter(t => t.clientId === cl.id);
          const od = clTPs.filter(isOverdue).length;
          const stage = LIFECYCLE_STAGES.find(s => s.id === cl.stage);
          return (
            <div key={cl.id} style={{ ...S.clientCard, cursor:"pointer" }} onClick={() => onSelect(cl.id)}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:6 }}>
                <div>
                  <div style={{ fontWeight:600, fontSize:15 }}>{cl.name}</div>
                  <div style={{ fontSize:12, color:"#64748B" }}>{cl.industry}</div>
                </div>
                <span style={{ ...S.badge, background: cl.status==="At Risk"?"#FEF2F2": cl.status==="Active"?"#F0FDF4":"#EFF6FF", color: cl.status==="At Risk"?"#EF4444": cl.status==="Active"?"#10B981":"#3B82F6" }}>{cl.status}</span>
              </div>
              <div style={{ fontSize:11, color:"#94A3B8", marginBottom:10 }}>Stage {cl.stage} · {stage?.label}</div>
              <div style={{ height:5, background:"#F1F5F9", borderRadius:99, marginBottom:8, overflow:"hidden" }}>
                <div style={{ height:"100%", width:`${cl.healthScore}%`, background: healthColor(cl.healthScore), borderRadius:99 }} />
              </div>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:"#94A3B8" }}>
                <span>Health {cl.healthScore}%</span>
                <span>{clTPs.length} TPs {od>0 ? <span style={{ color:"#EF4444" }}>· {od} overdue</span> : ""}</span>
              </div>
              <div style={{ marginTop:10, display:"flex", gap:4 }}>
                {[cl.accountOwner, cl.activationOwner, cl.archOwner].filter(Boolean).map(o => <OwnerAvatar key={o} id={o} small />)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── TOUCHPOINT LOG ──────────────────────────────────────────────────────────

function TouchpointLog({ touchpoints, allTPs, clients, filter, setFilter, search, setSearch, onEdit, onDelete, onAdd, onMarkDone }) {
  return (
    <div style={S.page}>
      <div style={S.pageHeader}>
        <div>
          <h1 style={S.h1}>Touchpoint Log</h1>
          <p style={S.subtitle}>{touchpoints.length} of {allTPs.length} touchpoints</p>
        </div>
        <button style={S.btnPrimary} onClick={onAdd}>+ New Touchpoint</button>
      </div>

      {/* Filters */}
      <div style={{ display:"flex", gap:8, marginBottom:16, flexWrap:"wrap" }}>
        <input placeholder="Search name or client…" value={search} onChange={e=>setSearch(e.target.value)} style={S.input} />
        {[
          { key:"status",  options:["",...STATUSES],    placeholder:"Status" },
          { key:"owner",   options:["",...OWNERS.map(o=>o.id)], placeholder:"Owner" },
          { key:"risk",    options:["","Green","Amber","Red"], placeholder:"Risk" },
          { key:"client",  options:["",...clients.map(c=>c.id)], placeholder:"Client" },
        ].map(f => (
          <select key={f.key} value={filter[f.key]} onChange={e=>setFilter(p=>({...p,[f.key]:e.target.value}))} style={{ ...S.input, width:"auto" }}>
            <option value="">{f.placeholder}</option>
            {f.options.filter(Boolean).map(o => (
              <option key={o} value={o}>{f.key==="owner" ? getOwner(o).name.split(" ")[0] : f.key==="client" ? clients.find(c=>c.id===o)?.name : o}</option>
            ))}
          </select>
        ))}
        {(search || filter.status || filter.owner || filter.risk || filter.client) && (
          <button style={S.btnSecondary} onClick={() => { setSearch(""); setFilter({status:"",owner:"",risk:"",client:""}); }}>Clear</button>
        )}
      </div>

      <div style={S.card}>
        <table style={S.table}>
          <thead><tr>{["ID","Client","Stage","Type","Touchpoint","Owner","Status","Priority","Due","Risk","Next Action",""].map(h=><th key={h} style={S.th}>{h}</th>)}</tr></thead>
          <tbody>
            {touchpoints.length === 0 && (
              <tr><td colSpan={12} style={{ ...S.td, textAlign:"center", color:"#94A3B8", padding:24 }}>No touchpoints match your filters.</td></tr>
            )}
            {touchpoints.map(tp => {
              const cl = clients.find(c => c.id === tp.clientId);
              const overdue = isOverdue(tp);
              return (
                <tr key={tp.id} style={{ borderBottom:"1px solid #F1F5F9", background: overdue ? "#FFFBF0" : "transparent" }}>
                  <td style={S.td}><span style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:"#94A3B8" }}>{tp.id}</span></td>
                  <td style={S.td}><span style={{ fontWeight:500, fontSize:13 }}>{cl?.name}</span></td>
                  <td style={S.td}><span style={{ fontSize:11, color:"#94A3B8" }}>{tp.stageId}</span></td>
                  <td style={S.td}><span style={{ fontSize:11 }}>{tp.type}</span></td>
                  <td style={{ ...S.td, maxWidth:200 }}><span style={{ fontSize:13 }}>{tp.name}</span></td>
                  <td style={S.td}><OwnerAvatar id={tp.owner} small /></td>
                  <td style={S.td}><StatusBadge status={tp.status} /></td>
                  <td style={S.td}><span style={{ fontSize:11, color: priorityColor[tp.priority], fontWeight:600 }}>{tp.priority?.split(" - ")[0]}</span></td>
                  <td style={S.td}><span style={{ fontSize:12, color: overdue?"#EF4444":"#475569", fontWeight: overdue?600:400 }}>{tp.dueDate}</span></td>
                  <td style={S.td}><RiskDot risk={tp.risk} /></td>
                  <td style={{ ...S.td, maxWidth:160, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", fontSize:12, color:"#64748B" }}>{tp.nextAction}</td>
                  <td style={S.td}>
                    <div style={{ display:"flex", gap:4 }}>
                      <button style={S.btnTiny} onClick={() => onEdit(tp)}>Edit</button>
                      {!["Done","Cancelled"].includes(tp.status) && <button style={{ ...S.btnTiny, color:"#10B981" }} onClick={() => onMarkDone(tp)}>✓</button>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── TEMPLATES ───────────────────────────────────────────────────────────────

function TemplatesView({ clients, onUse }) {
  const [selClient, setSelClient] = useState("");
  const grouped = LIFECYCLE_STAGES.map(stage => ({
    stage,
    templates: TEMPLATES.filter(t => t.stage === stage.id),
  }));
  return (
    <div style={S.page}>
      <div style={S.pageHeader}>
        <div>
          <h1 style={S.h1}>Touchpoint Templates</h1>
          <p style={S.subtitle}>8 lifecycle stages · {TEMPLATES.length} templates</p>
        </div>
        <select value={selClient} onChange={e=>setSelClient(e.target.value)} style={{ ...S.input, width:200 }}>
          <option value="">Select client to use →</option>
          {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      {grouped.map(({ stage, templates }) => templates.length === 0 ? null : (
        <div key={stage.id} style={{ marginBottom:20 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
            <div style={{ width:28, height:28, borderRadius:6, background:"#EFF6FF", color:"#3B82F6", fontWeight:700, fontSize:13, display:"flex", alignItems:"center", justifyContent:"center" }}>{stage.id}</div>
            <span style={{ fontWeight:600, fontSize:15 }}>{stage.label}</span>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(360px,1fr))", gap:10 }}>
            {templates.map(t => (
              <div key={t.id} style={S.tmplCard}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
                  <div>
                    <div style={{ fontWeight:600, fontSize:13 }}>{t.name}</div>
                    <div style={{ fontSize:11, color:"#64748B", marginTop:2 }}>{t.type} · {t.channel}</div>
                  </div>
                  <span style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:"#94A3B8" }}>{t.id}</span>
                </div>
                <div style={{ fontSize:11, color:"#64748B", marginBottom:6 }}><strong style={{ color:"#475569" }}>Artifacts:</strong> {t.artifacts}</div>
                <div style={{ fontSize:11, color:"#64748B", marginBottom:8 }}><strong style={{ color:"#475569" }}>Done when:</strong> {t.dod}</div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div style={{ display:"flex", gap:6 }}>
                    <OwnerAvatar id={t.owner} small />
                    {t.sla && <span style={{ ...S.badge, background:"#F0FDF4", color:"#10B981" }}>SLA: {t.sla}d</span>}
                  </div>
                  {selClient && <button style={{ ...S.btnTiny, background:"#EFF6FF", color:"#3B82F6", border:"1px solid #BFDBFE" }} onClick={() => onUse(t, selClient)}>Use Template ↗</button>}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── IDP TRACKER ─────────────────────────────────────────────────────────────

function IDPView({ data, setData }) {
  const sections = [...new Set(data.map(d => d.section))];
  function update(idx, field, val) {
    setData(prev => prev.map((d,i) => i===idx ? {...d,[field]:val} : d));
  }
  return (
    <div style={S.page}>
      <div style={S.pageHeader}>
        <div>
          <h1 style={S.h1}>IDP Tracker</h1>
          <p style={S.subtitle}>Individual Development Plan · Monthly review</p>
        </div>
      </div>
      {sections.map(section => (
        <div key={section} style={{ marginBottom:24 }}>
          <div style={{ fontWeight:600, fontSize:14, color:"#7C3AED", textTransform:"uppercase", letterSpacing:1, marginBottom:10, borderBottom:"2px solid #EDE9FE", paddingBottom:6 }}>{section}</div>
          {data.filter(d => d.section === section).map((d, _i) => {
            const idx = data.indexOf(d);
            return (
              <div key={idx} style={{ ...S.card, marginBottom:10, padding:"12px 16px" }}>
                <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr 1fr", gap:12, alignItems:"start" }}>
                  <div>
                    <div style={{ fontWeight:500, fontSize:13, marginBottom:4 }}>{d.metric}</div>
                    <div style={{ fontSize:11, color:"#64748B" }}>Target: {d.target}</div>
                  </div>
                  <div>
                    <div style={{ fontSize:11, color:"#94A3B8", marginBottom:4 }}>This Month's Data</div>
                    <input value={d.dataPoint} onChange={e=>update(idx,"dataPoint",e.target.value)} placeholder="Enter data point…" style={{ ...S.input, fontSize:12, padding:"5px 8px" }} />
                  </div>
                  <div>
                    <div style={{ fontSize:11, color:"#94A3B8", marginBottom:4 }}>Comments / Actions</div>
                    <input value={d.comments} onChange={e=>update(idx,"comments",e.target.value)} placeholder="Notes…" style={{ ...S.input, fontSize:12, padding:"5px 8px" }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

// ─── TEAM VIEW ───────────────────────────────────────────────────────────────

function TeamView({ touchpoints, clients }) {
  return (
    <div style={S.page}>
      <div style={S.pageHeader}>
        <h1 style={S.h1}>Team & Workload</h1>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))", gap:14 }}>
        {OWNERS.map(owner => {
          const myTPs = touchpoints.filter(t => t.owner === owner.id);
          const open = myTPs.filter(t => !["Done","Cancelled"].includes(t.status));
          const done = myTPs.filter(t => t.status === "Done");
          const overdue = open.filter(isOverdue);
          const critical = open.filter(t => t.priority === "P0 - Critical");
          return (
            <div key={owner.id} style={S.card}>
              <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:14 }}>
                <div style={{ width:44, height:44, borderRadius:12, background: owner.color + "22", color: owner.color, fontWeight:700, fontSize:16, display:"flex", alignItems:"center", justifyContent:"center" }}>
                  {owner.name.split(" ").map(n=>n[0]).join("").slice(0,2)}
                </div>
                <div>
                  <div style={{ fontWeight:600, fontSize:14 }}>{owner.name}</div>
                  <div style={{ fontSize:11, color:"#64748B" }}>{owner.role}</div>
                </div>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:10 }}>
                {[
                  { label:"Open", value: open.length, color:"#3B82F6" },
                  { label:"Done", value: done.length, color:"#10B981" },
                  { label:"Overdue", value: overdue.length, color:"#EF4444" },
                  { label:"Critical", value: critical.length, color:"#F59E0B" },
                ].map(m => (
                  <div key={m.label} style={{ padding:"8px", background:"#F8FAFC", borderRadius:6, textAlign:"center" }}>
                    <div style={{ fontSize:20, fontWeight:700, color:m.color, fontFamily:"'DM Mono',monospace" }}>{m.value}</div>
                    <div style={{ fontSize:10, color:"#94A3B8", textTransform:"uppercase", letterSpacing:0.5 }}>{m.label}</div>
                  </div>
                ))}
              </div>
              <div style={{ fontSize:11, color:"#94A3B8" }}>{owner.email}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── MODALS ──────────────────────────────────────────────────────────────────

function TouchpointModal({ tp, clients, onSave, onClose }) {
  const isNew = !tp?.id;
  const [form, setForm] = useState({
    clientId:"", stageId:"", type:"", name:"", trigger:"", channel:"Email",
    extStakeholder:"", owner:"RR", support:"", status:"Not Started",
    priority:"P1 - High", dueDate:"", completedDate:"", nextAction:"",
    nextOwner:"", nextDue:"", artifact:"", notes:"", risk:"Green", impactTag:"Value",
    ...(tp || {}),
  });
  function set(k,v) { setForm(p=>({...p,[k]:v})); }

  return (
    <div style={S.overlay}>
      <div style={S.modal}>
        <div style={S.modalHeader}>
          <h2 style={{ fontSize:18, fontWeight:600, margin:0 }}>{isNew ? "New Touchpoint" : "Edit Touchpoint"}</h2>
          <button style={S.closeBtn} onClick={onClose}>✕</button>
        </div>
        <div style={{ overflowY:"auto", maxHeight:"70vh", padding:"16px 20px" }}>
          <div style={S.formGrid}>
            <Field label="Client*">
              <select value={form.clientId} onChange={e=>set("clientId",e.target.value)} style={S.input}>
                <option value="">Select client</option>
                {clients.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Lifecycle Stage">
              <select value={form.stageId} onChange={e=>set("stageId",+e.target.value)} style={S.input}>
                <option value="">Select stage</option>
                {LIFECYCLE_STAGES.map(s=><option key={s.id} value={s.id}>{s.id}. {s.label}</option>)}
              </select>
            </Field>
            <Field label="Type">
              <select value={form.type} onChange={e=>set("type",e.target.value)} style={S.input}>
                <option value="">Select type</option>
                {TOUCHPOINT_TYPES.map(t=><option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Channel">
              <select value={form.channel} onChange={e=>set("channel",e.target.value)} style={S.input}>
                {CHANNELS.map(c=><option key={c}>{c}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Touchpoint Name*">
            <input value={form.name} onChange={e=>set("name",e.target.value)} style={S.input} placeholder="e.g. Shane: Weekly coaching session" />
          </Field>
          <Field label="Trigger">
            <input value={form.trigger} onChange={e=>set("trigger",e.target.value)} style={S.input} placeholder="What triggered this touchpoint?" />
          </Field>
          <div style={S.formGrid}>
            <Field label="Internal Owner">
              <select value={form.owner} onChange={e=>set("owner",e.target.value)} style={S.input}>
                {OWNERS.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </Field>
            <Field label="Support">
              <select value={form.support} onChange={e=>set("support",e.target.value)} style={S.input}>
                <option value="">None</option>
                {OWNERS.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </Field>
            <Field label="External Stakeholder">
              <input value={form.extStakeholder} onChange={e=>set("extStakeholder",e.target.value)} style={S.input} placeholder="SPOC / Owner / Manager" />
            </Field>
            <Field label="Impact Tag">
              <select value={form.impactTag} onChange={e=>set("impactTag",e.target.value)} style={S.input}>
                {IMPACT_TAGS.map(t=><option key={t}>{t}</option>)}
              </select>
            </Field>
          </div>
          <div style={S.formGrid}>
            <Field label="Status">
              <select value={form.status} onChange={e=>set("status",e.target.value)} style={S.input}>
                {STATUSES.map(s=><option key={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Priority">
              <select value={form.priority} onChange={e=>set("priority",e.target.value)} style={S.input}>
                {PRIORITIES.map(p=><option key={p}>{p}</option>)}
              </select>
            </Field>
            <Field label="Risk Flag">
              <select value={form.risk} onChange={e=>set("risk",e.target.value)} style={S.input}>
                {RISK_FLAGS.map(r=><option key={r}>{r}</option>)}
              </select>
            </Field>
            <Field label="Due Date">
              <input type="date" value={form.dueDate} onChange={e=>set("dueDate",e.target.value)} style={S.input} />
            </Field>
          </div>
          <div style={S.formGrid}>
            <Field label="Next Action">
              <input value={form.nextAction} onChange={e=>set("nextAction",e.target.value)} style={S.input} placeholder="What happens next?" />
            </Field>
            <Field label="Next Owner">
              <select value={form.nextOwner} onChange={e=>set("nextOwner",e.target.value)} style={S.input}>
                <option value="">None</option>
                {OWNERS.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </Field>
            <Field label="Next Action Due">
              <input type="date" value={form.nextDue} onChange={e=>set("nextDue",e.target.value)} style={S.input} />
            </Field>
            <Field label="Completed Date">
              <input type="date" value={form.completedDate} onChange={e=>set("completedDate",e.target.value)} style={S.input} />
            </Field>
          </div>
          <Field label="Artifact Link">
            <input value={form.artifact} onChange={e=>set("artifact",e.target.value)} style={S.input} placeholder="URL to document / artifact" />
          </Field>
          <Field label="Notes">
            <textarea value={form.notes} onChange={e=>set("notes",e.target.value)} style={{ ...S.input, height:72, resize:"vertical" }} placeholder="Any notes or context…" />
          </Field>
        </div>
        <div style={S.modalFooter}>
          <button style={S.btnSecondary} onClick={onClose}>Cancel</button>
          <button style={S.btnPrimary} onClick={() => { if (!form.clientId || !form.name) return alert("Client and name are required."); onSave(form); }}>
            {isNew ? "Create Touchpoint" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ClientModal({ cl, onSave, onClose }) {
  const isNew = !cl?.id;
  const [form, setForm] = useState({
    name:"", industry:"", orgOwner:"", spoc:"", spocEmail:"", startDate:"",
    endDate:"", renewalDate:"", status:"Pre-Sales", accountOwner:"KP",
    activationOwner:"", archOwner:"", founderSponsor:"KP", productPM:"SUB",
    notes:"", stage:1, healthScore:0,
    ...(cl || {}),
  });
  function set(k,v) { setForm(p=>({...p,[k]:v})); }
  return (
    <div style={S.overlay}>
      <div style={S.modal}>
        <div style={S.modalHeader}>
          <h2 style={{ fontSize:18, fontWeight:600, margin:0 }}>{isNew ? "New Client" : "Edit Client"}</h2>
          <button style={S.closeBtn} onClick={onClose}>✕</button>
        </div>
        <div style={{ overflowY:"auto", maxHeight:"70vh", padding:"16px 20px" }}>
          <div style={S.formGrid}>
            <Field label="Client Name*"><input value={form.name} onChange={e=>set("name",e.target.value)} style={S.input} /></Field>
            <Field label="Industry"><input value={form.industry} onChange={e=>set("industry",e.target.value)} style={S.input} /></Field>
            <Field label="Org Owner / DM"><input value={form.orgOwner} onChange={e=>set("orgOwner",e.target.value)} style={S.input} /></Field>
            <Field label="SPOC Name"><input value={form.spoc} onChange={e=>set("spoc",e.target.value)} style={S.input} /></Field>
            <Field label="SPOC Email"><input value={form.spocEmail} onChange={e=>set("spocEmail",e.target.value)} style={S.input} /></Field>
            <Field label="Status">
              <select value={form.status} onChange={e=>set("status",e.target.value)} style={S.input}>
                {["Pre-Sales","Active","At Risk","Churned","Renewed"].map(s=><option key={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Lifecycle Stage">
              <select value={form.stage} onChange={e=>set("stage",+e.target.value)} style={S.input}>
                {LIFECYCLE_STAGES.map(s=><option key={s.id} value={s.id}>{s.id}. {s.label}</option>)}
              </select>
            </Field>
            <Field label="Health Score (0-100)"><input type="number" min={0} max={100} value={form.healthScore} onChange={e=>set("healthScore",+e.target.value)} style={S.input} /></Field>
            <Field label="Start Date"><input type="date" value={form.startDate} onChange={e=>set("startDate",e.target.value)} style={S.input} /></Field>
            <Field label="End Date"><input type="date" value={form.endDate} onChange={e=>set("endDate",e.target.value)} style={S.input} /></Field>
            <Field label="Renewal Date"><input type="date" value={form.renewalDate} onChange={e=>set("renewalDate",e.target.value)} style={S.input} /></Field>
            <Field label="Account Owner">
              <select value={form.accountOwner} onChange={e=>set("accountOwner",e.target.value)} style={S.input}>
                {OWNERS.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </Field>
            <Field label="Activation Owner">
              <select value={form.activationOwner} onChange={e=>set("activationOwner",e.target.value)} style={S.input}>
                <option value="">None</option>
                {OWNERS.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </Field>
            <Field label="Architecture Owner">
              <select value={form.archOwner} onChange={e=>set("archOwner",e.target.value)} style={S.input}>
                <option value="">None</option>
                {OWNERS.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Notes"><textarea value={form.notes} onChange={e=>set("notes",e.target.value)} style={{ ...S.input, height:72, resize:"vertical" }} /></Field>
        </div>
        <div style={S.modalFooter}>
          <button style={S.btnSecondary} onClick={onClose}>Cancel</button>
          <button style={S.btnPrimary} onClick={() => { if (!form.name) return alert("Name is required."); onSave(form); }}>
            {isNew ? "Create Client" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── MICRO COMPONENTS ────────────────────────────────────────────────────────

function Field({ label, children }) {
  return (
    <div style={{ marginBottom:12 }}>
      <label style={{ display:"block", fontSize:11, color:"#64748B", marginBottom:4, fontWeight:500, textTransform:"uppercase", letterSpacing:0.5 }}>{label}</label>
      {children}
    </div>
  );
}

function OwnerAvatar({ id, small }) {
  const o = getOwner(id);
  const initials = o.name.split(" ").map(n=>n[0]).join("").slice(0,2);
  const size = small ? 26 : 36;
  return (
    <div title={o.name} style={{ width:size, height:size, borderRadius:small?6:8, background: o.color+"22", color: o.color, fontWeight:700, fontSize: small?10:13, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
      {initials}
    </div>
  );
}

function StatusBadge({ status }) {
  const c = statusColor[status] || "#94A3B8";
  return <span style={{ fontSize:11, padding:"2px 7px", borderRadius:99, background:c+"22", color:c, fontWeight:500, whiteSpace:"nowrap" }}>{status}</span>;
}

function RiskDot({ risk }) {
  const c = riskColor[risk] || "#94A3B8";
  return <span style={{ display:"inline-flex", alignItems:"center", gap:4, fontSize:11 }}><span style={{ width:8, height:8, borderRadius:"50%", background:c, display:"inline-block" }} />{risk}</span>;
}

// ─── STYLES ──────────────────────────────────────────────────────────────────

const S = {
  app: { display:"flex", height:"100vh", background:"#F8FAFC", fontFamily:"'DM Sans',system-ui,sans-serif", fontSize:14, color:"#1E293B", overflow:"hidden" },
  sidebar: { width:220, background:"#0F172A", display:"flex", flexDirection:"column", padding:"0 0 16px", flexShrink:0 },
  logo: { display:"flex", alignItems:"center", gap:10, padding:"20px 16px 16px", borderBottom:"1px solid #1E293B" },
  logoMark: { width:36, height:36, borderRadius:10, background:"linear-gradient(135deg,#7C3AED,#3B82F6)", color:"#fff", fontWeight:800, fontSize:18, display:"flex", alignItems:"center", justifyContent:"center" },
  logoText: { color:"#F1F5F9", fontWeight:700, fontSize:16, lineHeight:1.2 },
  logoSub: { color:"#475569", fontSize:10, textTransform:"uppercase", letterSpacing:1 },
  nav: { flex:1, padding:"12px 8px" },
  navItem: { display:"flex", alignItems:"center", gap:10, width:"100%", padding:"9px 10px", borderRadius:8, border:"none", background:"transparent", color:"#94A3B8", fontSize:13, cursor:"pointer", textAlign:"left", transition:"all 0.15s" },
  navActive: { background:"#1E293B", color:"#F1F5F9" },
  navIcon: { fontSize:16, width:20, textAlign:"center" },
  sidebarFooter: { padding:"12px 16px", borderTop:"1px solid #1E293B" },
  main: { flex:1, overflowY:"auto" },
  page: { padding:"28px 32px", maxWidth:1400 },
  pageHeader: { display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:24 },
  h1: { fontSize:26, fontWeight:700, color:"#0F172A", margin:"0 0 4px", letterSpacing:-0.5 },
  subtitle: { fontSize:13, color:"#64748B", margin:0 },
  card: { background:"#fff", borderRadius:12, border:"1px solid #E2E8F0", padding:"16px 20px", marginBottom:4 },
  cardHeader: { display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14, paddingBottom:10, borderBottom:"1px solid #F1F5F9" },
  kpiCard: { background:"#fff", borderRadius:10, border:"1px solid #E2E8F0", padding:"14px 16px" },
  clientCard: { background:"#fff", borderRadius:12, border:"1px solid #E2E8F0", padding:"16px 18px", transition:"box-shadow 0.15s", },
  tmplCard: { background:"#fff", borderRadius:10, border:"1px solid #E2E8F0", padding:"14px 16px" },
  rowItem: { display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:"1px solid #F8FAFC" },
  empty: { color:"#94A3B8", fontSize:13, textAlign:"center", padding:"20px 0" },
  table: { width:"100%", borderCollapse:"collapse" },
  th: { textAlign:"left", fontSize:11, color:"#94A3B8", fontWeight:600, textTransform:"uppercase", letterSpacing:0.5, padding:"0 10px 10px", whiteSpace:"nowrap" },
  td: { padding:"10px 10px", verticalAlign:"middle" },
  badge: { fontSize:11, padding:"2px 8px", borderRadius:99, fontWeight:500 },
  input: { width:"100%", padding:"8px 10px", borderRadius:7, border:"1px solid #E2E8F0", background:"#F8FAFC", fontSize:13, color:"#1E293B", outline:"none", boxSizing:"border-box" },
  formGrid: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" },
  btnPrimary: { padding:"9px 18px", borderRadius:8, border:"none", background:"#7C3AED", color:"#fff", fontWeight:600, fontSize:13, cursor:"pointer" },
  btnSecondary: { padding:"8px 16px", borderRadius:8, border:"1px solid #E2E8F0", background:"#fff", color:"#475569", fontWeight:500, fontSize:13, cursor:"pointer" },
  btnTiny: { padding:"3px 8px", borderRadius:5, border:"1px solid #E2E8F0", background:"#fff", color:"#64748B", fontSize:11, cursor:"pointer" },
  btnBack: { padding:"6px 12px", borderRadius:7, border:"1px solid #E2E8F0", background:"#fff", color:"#64748B", fontSize:12, cursor:"pointer" },
  overlay: { position:"fixed", inset:0, background:"rgba(15,23,42,0.6)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000 },
  modal: { background:"#fff", borderRadius:16, width:"min(760px,95vw)", maxHeight:"90vh", display:"flex", flexDirection:"column", overflow:"hidden" },
  modalHeader: { display:"flex", justifyContent:"space-between", alignItems:"center", padding:"20px 24px 16px", borderBottom:"1px solid #F1F5F9" },
  modalFooter: { display:"flex", justifyContent:"flex-end", gap:10, padding:"16px 24px", borderTop:"1px solid #F1F5F9" },
  closeBtn: { background:"none", border:"none", fontSize:18, color:"#94A3B8", cursor:"pointer", lineHeight:1 },
};
