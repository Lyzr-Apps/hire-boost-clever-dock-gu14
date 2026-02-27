'use client'

import React, { useState, useCallback, useRef, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { FiHome, FiSearch, FiClipboard, FiCalendar, FiFileText, FiDollarSign, FiTrendingUp, FiChevronDown, FiChevronUp, FiCheck, FiX, FiPlus, FiMinus, FiAlertTriangle, FiAlertCircle, FiUsers, FiBriefcase, FiClock, FiMapPin, FiMail, FiStar, FiBarChart2, FiActivity, FiAward, FiCheckCircle, FiXCircle, FiInfo, FiLink, FiSend, FiRefreshCw, FiArrowRight, FiUser, FiHash, FiChevronRight, FiExternalLink } from 'react-icons/fi'
import { HiOutlineSparkles } from 'react-icons/hi'
import { BiAnalyse } from 'react-icons/bi'

// ─── AGENT IDS ───────────────────────────────────────────────────────────────
const AGENTS = {
  SOURCING: '69a22042bf1c1e2382dd5f23',
  MATCHING: '69a22042af40701c5b15200f',
  EVALUATION: '69a22042ff9f5d1338ea17dc',
  SCHEDULER: '69a220644cdf78641ed2f2a0',
  ANALYSIS: '69a220655774a33f3b46b5e0',
  COMPENSATION: '69a22044e98c7d0e5f3dfd92',
  PIPELINE: '69a22044d73f4cc1b1e32a29',
} as const

// ─── TYPESCRIPT INTERFACES ───────────────────────────────────────────────────
interface SourcingCandidate {
  name: string
  title: string
  experience_years: number
  skills: string[]
  company: string
  location: string
  relevance_score: number
  match_summary: string
}
interface SourcingResponse {
  candidates: SourcingCandidate[]
  summary: string
  total_found: number
}
interface SkillsAlignment {
  score: number
  matched_skills: string[]
  missing_skills: string[]
}
interface ExperienceFit {
  score: number
  details: string
}
interface RankedCandidate {
  name: string
  match_score: number
  skills_alignment: SkillsAlignment
  experience_fit: ExperienceFit
  gaps: string[]
  strengths: string[]
  recommendation: string
}
interface MatchingResponse {
  ranked_candidates: RankedCandidate[]
  analysis_summary: string
}
interface CompetencyScores {
  technical_skills: number
  communication: number
  problem_solving: number
  cultural_fit: number
  leadership_potential: number
}
interface EvaluationResponse {
  candidate_name: string
  overall_score: number
  competency_scores: CompetencyScores
  strengths: string[]
  concerns: string[]
  questions_asked: string[]
  key_observations: string
  recommendation: string
  next_steps: string
}
interface EventDetails {
  date: string
  time: string
  duration: string
  meeting_link: string
  attendees: string[]
}
interface SchedulerResponse {
  scheduled: boolean
  event_details: EventDetails
  emails_sent: string[]
  conflicts: string[]
  alternative_slots: string[]
  confirmation_message: string
}
interface CriteriaScores {
  technical_competency: number
  problem_solving: number
  communication: number
  leadership_teamwork: number
  cultural_alignment: number
  role_specific: number
}
interface ObservationItem {
  observation: string
  evidence: string
}
interface RedFlagItem {
  flag: string
  evidence: string
}
interface AnalysisResponse {
  candidate_name: string
  overall_score: number
  criteria_scores: CriteriaScores
  positive_observations: ObservationItem[]
  red_flags: RedFlagItem[]
  insufficient_evidence_areas: string[]
  recommendation: string
  confidence_level: string
  detailed_summary: string
}
interface MarketData {
  median: number
  p25: number
  p75: number
  p90: number
}
interface RecommendedOffer {
  base_salary: number
  bonus_percentage: number
  equity_value: number
  total_compensation: number
}
interface NegotiationStrategy {
  opening_offer: number
  walk_away_point: number
  talking_points: string[]
  concession_order: string[]
}
interface BudgetAnalysis {
  within_budget: boolean
  budget_utilization_percentage: number
  notes: string
}
interface CompensationResponse {
  role_title: string
  location: string
  market_data: MarketData
  recommended_offer: RecommendedOffer
  negotiation_strategy: NegotiationStrategy
  budget_analysis: BudgetAnalysis
  competitive_assessment: string
}
interface PipelineSummary {
  total_candidates: number
  active_roles: number
  avg_time_to_hire: number
}
interface StageMetric {
  stage_name: string
  candidate_count: number
  avg_days_in_stage: number
  conversion_rate: number
}
interface Bottleneck {
  stage: string
  issue: string
  severity: string
  recommendation: string
}
interface CandidateAtRisk {
  name: string
  stage: string
  days_in_stage: number
  action_needed: string
}
interface PipelineResponse {
  pipeline_summary: PipelineSummary
  stage_metrics: StageMetric[]
  bottlenecks: Bottleneck[]
  candidates_at_risk: CandidateAtRisk[]
  insights: string[]
  overall_health: string
}

type TabId = 'dashboard' | 'sourcing' | 'matching' | 'evaluation' | 'scheduling' | 'analysis' | 'compensation' | 'pipeline'

// ─── SAMPLE DATA ─────────────────────────────────────────────────────────────
const SAMPLE_SOURCING: SourcingResponse = {
  candidates: [
    { name: 'Sarah Chen', title: 'Senior Software Engineer', experience_years: 7, skills: ['React', 'TypeScript', 'Node.js', 'AWS', 'Python'], company: 'Meta', location: 'San Francisco, CA', relevance_score: 92, match_summary: 'Strong full-stack background with leadership experience in large-scale distributed systems.' },
    { name: 'James Rodriguez', title: 'Staff Engineer', experience_years: 10, skills: ['Go', 'Kubernetes', 'Terraform', 'React', 'PostgreSQL'], company: 'Stripe', location: 'New York, NY', relevance_score: 88, match_summary: 'Extensive platform engineering experience with a track record of building reliable infrastructure.' },
    { name: 'Priya Patel', title: 'Full Stack Developer', experience_years: 5, skills: ['TypeScript', 'React', 'Node.js', 'GraphQL', 'MongoDB'], company: 'Shopify', location: 'Toronto, ON', relevance_score: 85, match_summary: 'Versatile developer with strong front-end expertise and growing backend skills.' },
  ],
  summary: 'Found 3 highly qualified candidates matching the Senior Full-Stack Engineer role requirements.',
  total_found: 3,
}

const SAMPLE_MATCHING: MatchingResponse = {
  ranked_candidates: [
    { name: 'Sarah Chen', match_score: 92, skills_alignment: { score: 95, matched_skills: ['React', 'TypeScript', 'Node.js', 'AWS'], missing_skills: ['GraphQL'] }, experience_fit: { score: 90, details: '7 years aligns well with senior-level expectations' }, gaps: ['No GraphQL experience listed'], strengths: ['Strong React expertise', 'Cloud-native experience', 'Leadership background'], recommendation: 'Strong Match - Recommend advancing to evaluation' },
    { name: 'James Rodriguez', match_score: 88, skills_alignment: { score: 80, matched_skills: ['React', 'PostgreSQL'], missing_skills: ['TypeScript', 'Node.js'] }, experience_fit: { score: 95, details: '10 years of experience exceeds requirements' }, gaps: ['TypeScript not listed', 'Primarily backend-focused'], strengths: ['Infrastructure expertise', 'Senior leadership', 'System design'], recommendation: 'Good Match - Consider for infrastructure-heavy variant of the role' },
  ],
  analysis_summary: '2 candidates ranked. Sarah Chen is the strongest match overall with 92% alignment.',
}

const SAMPLE_EVALUATION: EvaluationResponse = {
  candidate_name: 'Sarah Chen',
  overall_score: 85,
  competency_scores: { technical_skills: 90, communication: 85, problem_solving: 88, cultural_fit: 82, leadership_potential: 78 },
  strengths: ['Deep technical knowledge in React ecosystem', 'Clear and structured communication style', 'Strong problem decomposition approach'],
  concerns: ['Limited experience with microservices at scale', 'Could benefit from more leadership experience'],
  questions_asked: ['Describe a complex React architecture decision you made', 'How do you approach debugging production issues?', 'Tell me about a time you mentored a junior developer'],
  key_observations: 'Sarah demonstrates strong technical depth and clear thinking. She approaches problems methodically and communicates solutions effectively.',
  recommendation: 'Advance to technical interview',
  next_steps: 'Schedule a 60-minute technical deep dive focusing on system design and React architecture.',
}

const SAMPLE_PIPELINE: PipelineResponse = {
  pipeline_summary: { total_candidates: 47, active_roles: 5, avg_time_to_hire: 28 },
  stage_metrics: [
    { stage_name: 'Sourced', candidate_count: 20, avg_days_in_stage: 3, conversion_rate: 65 },
    { stage_name: 'Screening', candidate_count: 13, avg_days_in_stage: 5, conversion_rate: 54 },
    { stage_name: 'Interview', candidate_count: 7, avg_days_in_stage: 8, conversion_rate: 71 },
    { stage_name: 'Offer', candidate_count: 5, avg_days_in_stage: 4, conversion_rate: 80 },
    { stage_name: 'Hired', candidate_count: 2, avg_days_in_stage: 0, conversion_rate: 100 },
  ],
  bottlenecks: [{ stage: 'Interview', issue: 'Interviewer availability causing delays', severity: 'High', recommendation: 'Add 2 additional interviewers to the rotation' }],
  candidates_at_risk: [{ name: 'Alex Kim', stage: 'Interview', days_in_stage: 14, action_needed: 'Schedule final round immediately - candidate has competing offer' }],
  insights: ['Time-to-hire improved 15% vs last quarter', 'Screening conversion rate needs attention', 'Offer acceptance rate is strong at 80%'],
  overall_health: 'Good',
}

// ─── PARSE AGENT RESPONSE ───────────────────────────────────────────────────
function parseAgentResponse(result: any): any {
  try {
    if (!result || !result.success) return null
    let data = result.response?.result
    if (!data) {
      const msg = result.response?.message
      if (msg && typeof msg === 'string') {
        try { data = JSON.parse(msg) } catch { return null }
      }
    }
    if (typeof data === 'string') {
      try { data = JSON.parse(data) } catch { return null }
    }
    if (data && typeof data?.text === 'string') {
      try {
        const parsed = JSON.parse(data.text)
        return parsed
      } catch { /* continue */ }
    }
    return data
  } catch {
    return null
  }
}

// ─── MARKDOWN RENDERER ──────────────────────────────────────────────────────
function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">{part}</strong>
    ) : (
      <span key={i}>{part}</span>
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

// ─── HELPER COMPONENTS ──────────────────────────────────────────────────────
function GlassCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('bg-white/75 backdrop-blur-md border border-white/[0.18] shadow-lg rounded-xl', className)}>
      {children}
    </div>
  )
}

function ScoreBadge({ score, size = 'md' }: { score: number; size?: 'sm' | 'md' | 'lg' }) {
  const color = score >= 70 ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : score >= 40 ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-red-100 text-red-700 border-red-200'
  const sz = size === 'lg' ? 'text-xl px-4 py-2 font-bold' : size === 'md' ? 'text-sm px-3 py-1 font-semibold' : 'text-xs px-2 py-0.5 font-medium'
  return <span className={cn('rounded-full border inline-flex items-center', color, sz)}>{score}</span>
}

function ProgressBar({ value, label, color }: { value: number; label: string; color?: string }) {
  const bg = color ?? (value >= 70 ? 'bg-emerald-500' : value >= 40 ? 'bg-amber-500' : 'bg-red-500')
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-xs font-medium text-muted-foreground tracking-tight">{label}</span>
        <span className="text-xs font-semibold">{value}/100</span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div className={cn('h-full rounded-full transition-all duration-500', bg)} style={{ width: `${Math.min(value, 100)}%` }} />
      </div>
    </div>
  )
}

function SkeletonBlock({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className={cn('h-4 bg-muted rounded-lg', i === lines - 1 ? 'w-2/3' : 'w-full')} />
      ))}
    </div>
  )
}

function SkeletonCard() {
  return (
    <GlassCard className="p-6">
      <div className="animate-pulse space-y-4">
        <div className="h-5 bg-muted rounded w-1/3" />
        <div className="h-4 bg-muted rounded w-full" />
        <div className="h-4 bg-muted rounded w-4/5" />
        <div className="flex gap-2">
          <div className="h-6 bg-muted rounded-full w-16" />
          <div className="h-6 bg-muted rounded-full w-20" />
          <div className="h-6 bg-muted rounded-full w-14" />
        </div>
      </div>
    </GlassCard>
  )
}

function EmptyState({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
      <div className="w-16 h-16 rounded-2xl bg-muted/60 flex items-center justify-center mb-4 text-muted-foreground">{icon}</div>
      <h3 className="text-lg font-semibold tracking-tight mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-md leading-relaxed">{description}</p>
    </div>
  )
}

function StatusPill({ status }: { status: string }) {
  const s = status.toLowerCase()
  const cls = s.includes('complete') || s.includes('hired') ? 'bg-emerald-100 text-emerald-700' : s.includes('progress') || s.includes('interview') ? 'bg-blue-100 text-blue-700' : s.includes('risk') || s.includes('high') ? 'bg-red-100 text-red-700' : s.includes('medium') ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'
  return <span className={cn('text-xs font-medium px-2.5 py-1 rounded-full', cls)}>{status}</span>
}

function formatCurrency(val: number | undefined) {
  if (val === undefined || val === null) return '--'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val)
}

// ─── DASHBOARD SCREEN ────────────────────────────────────────────────────────
function DashboardScreen({ showSample }: { showSample: boolean }) {
  const metrics = showSample
    ? [
        { icon: <FiBriefcase className="w-5 h-5" />, label: 'Open Roles', value: '5', color: 'text-blue-600' },
        { icon: <FiUsers className="w-5 h-5" />, label: 'Total Candidates', value: '47', color: 'text-purple-600' },
        { icon: <FiClock className="w-5 h-5" />, label: 'Avg Time-to-Hire', value: '28 days', color: 'text-amber-600' },
        { icon: <FiCalendar className="w-5 h-5" />, label: 'Interviews This Week', value: '8', color: 'text-emerald-600' },
      ]
    : [
        { icon: <FiBriefcase className="w-5 h-5" />, label: 'Open Roles', value: '--', color: 'text-blue-600' },
        { icon: <FiUsers className="w-5 h-5" />, label: 'Total Candidates', value: '--', color: 'text-purple-600' },
        { icon: <FiClock className="w-5 h-5" />, label: 'Avg Time-to-Hire', value: '--', color: 'text-amber-600' },
        { icon: <FiCalendar className="w-5 h-5" />, label: 'Interviews This Week', value: '--', color: 'text-emerald-600' },
      ]

  const sampleRoles = [
    { role: 'Senior Full-Stack Engineer', dept: 'Engineering', candidates: 12, stage: 'Interviewing', days: 18 },
    { role: 'Product Designer', dept: 'Design', candidates: 8, stage: 'Sourcing', days: 5 },
    { role: 'DevOps Engineer', dept: 'Infrastructure', candidates: 6, stage: 'Screening', days: 12 },
    { role: 'Data Scientist', dept: 'Analytics', candidates: 15, stage: 'Offer', days: 32 },
    { role: 'Engineering Manager', dept: 'Engineering', candidates: 4, stage: 'Interviewing', days: 22 },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, i) => (
          <GlassCard key={i} className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center bg-muted/60', m.color)}>{m.icon}</div>
            </div>
            <p className="text-2xl font-bold tracking-tight">{m.value}</p>
            <p className="text-xs text-muted-foreground font-medium mt-1">{m.label}</p>
          </GlassCard>
        ))}
      </div>

      <GlassCard className="p-6">
        <h3 className="text-base font-semibold tracking-tight mb-4">Active Roles</h3>
        {showSample ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/60">
                  <th className="text-left py-3 px-3 font-medium text-muted-foreground text-xs">Role</th>
                  <th className="text-left py-3 px-3 font-medium text-muted-foreground text-xs">Department</th>
                  <th className="text-center py-3 px-3 font-medium text-muted-foreground text-xs">Candidates</th>
                  <th className="text-center py-3 px-3 font-medium text-muted-foreground text-xs">Stage</th>
                  <th className="text-center py-3 px-3 font-medium text-muted-foreground text-xs">Days Open</th>
                  <th className="text-left py-3 px-3 font-medium text-muted-foreground text-xs">Progress</th>
                </tr>
              </thead>
              <tbody>
                {sampleRoles.map((r, i) => {
                  const stages = ['Sourcing', 'Screening', 'Interviewing', 'Offer', 'Hired']
                  const stageIdx = stages.indexOf(r.stage)
                  const progress = ((stageIdx + 1) / stages.length) * 100
                  return (
                    <tr key={i} className="border-b border-border/30 hover:bg-muted/20 transition-colors">
                      <td className="py-3 px-3 font-medium">{r.role}</td>
                      <td className="py-3 px-3 text-muted-foreground">{r.dept}</td>
                      <td className="py-3 px-3 text-center">{r.candidates}</td>
                      <td className="py-3 px-3 text-center"><StatusPill status={r.stage} /></td>
                      <td className="py-3 px-3 text-center text-muted-foreground">{r.days}</td>
                      <td className="py-3 px-3 w-32">
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-primary/70 rounded-full transition-all" style={{ width: `${progress}%` }} />
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={<FiBriefcase className="w-7 h-7" />} title="No Active Roles" description="Start by sourcing candidates for a role. Use the Sourcing tab to search for candidates matching your job description." />
        )}
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="text-base font-semibold tracking-tight mb-3">AI Agents Powering This System</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { name: 'Candidate Sourcing', id: AGENTS.SOURCING, desc: 'Finds candidates from public platforms' },
            { name: 'Candidate Matching', id: AGENTS.MATCHING, desc: 'Ranks candidates against requirements' },
            { name: 'Candidate Evaluation', id: AGENTS.EVALUATION, desc: 'Screens and scores candidates' },
            { name: 'Interview Scheduler', id: AGENTS.SCHEDULER, desc: 'Automates calendar and invites' },
            { name: 'Interview Analysis', id: AGENTS.ANALYSIS, desc: 'Analyzes transcripts for insights' },
            { name: 'Compensation', id: AGENTS.COMPENSATION, desc: 'Market data and offer strategy' },
            { name: 'Pipeline Tracker', id: AGENTS.PIPELINE, desc: 'Tracks hiring funnel metrics' },
          ].map((a) => (
            <div key={a.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 border border-border/40">
              <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-semibold tracking-tight">{a.name}</p>
                <p className="text-[11px] text-muted-foreground leading-relaxed">{a.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  )
}

// ─── SOURCING SCREEN ─────────────────────────────────────────────────────────
function SourcingScreen({ showSample, activeAgentId, setActiveAgentId }: { showSample: boolean; activeAgentId: string | null; setActiveAgentId: (id: string | null) => void }) {
  const [form, setForm] = useState({ jobDesc: '', skills: '', location: '', minExp: '', maxExp: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<SourcingResponse | null>(null)
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const displayData = showSample && !result ? SAMPLE_SOURCING : result

  const handleSource = useCallback(async () => {
    if (!form.jobDesc.trim()) return
    setLoading(true)
    setError('')
    setActiveAgentId(AGENTS.SOURCING)
    try {
      const msg = `Find candidates for this role:\n\nJob Description: ${form.jobDesc}\n${form.skills ? `Required Skills: ${form.skills}` : ''}\n${form.location ? `Location: ${form.location}` : ''}\n${form.minExp || form.maxExp ? `Experience: ${form.minExp || '0'}-${form.maxExp || '15'} years` : ''}`
      const res = await callAIAgent(msg, AGENTS.SOURCING)
      const data = parseAgentResponse(res)
      if (data) { setResult(data as SourcingResponse) } else { setError('Failed to parse sourcing results. Please try again.') }
    } catch { setError('An error occurred while sourcing candidates.') } finally { setLoading(false); setActiveAgentId(null) }
  }, [form, setActiveAgentId])

  const toggleSelect = (name: string) => {
    setSelected(prev => { const n = new Set(prev); n.has(name) ? n.delete(name) : n.add(name); return n })
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full">
      <div className="lg:w-[40%] space-y-4">
        <GlassCard className="p-6">
          <h3 className="text-base font-semibold tracking-tight mb-4 flex items-center gap-2"><FiSearch className="w-4 h-4" /> Source Candidates</h3>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Job Description *</label>
              <textarea className="w-full h-32 rounded-xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none" placeholder="Paste or type the full job description..." value={form.jobDesc} onChange={(e) => setForm(prev => ({ ...prev, jobDesc: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Skills (comma-separated)</label>
              <input className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="React, TypeScript, Node.js..." value={form.skills} onChange={(e) => setForm(prev => ({ ...prev, skills: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Location</label>
              <input className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="e.g. San Francisco, Remote..." value={form.location} onChange={(e) => setForm(prev => ({ ...prev, location: e.target.value }))} />
            </div>
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Min Experience (yrs)</label>
                <input type="number" className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="0" value={form.minExp} onChange={(e) => setForm(prev => ({ ...prev, minExp: e.target.value }))} />
              </div>
              <div className="flex-1">
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Max Experience (yrs)</label>
                <input type="number" className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="15" value={form.maxExp} onChange={(e) => setForm(prev => ({ ...prev, maxExp: e.target.value }))} />
              </div>
            </div>
            <button onClick={handleSource} disabled={loading || !form.jobDesc.trim()} className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl px-6 py-2.5 font-medium text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? <><BiAnalyse className="w-4 h-4 animate-spin" /> Sourcing...</> : <><FiSearch className="w-4 h-4" /> Source Candidates</>}
            </button>
          </div>
          {error && <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2"><FiAlertCircle className="w-4 h-4 flex-shrink-0" /> {error}</div>}
        </GlassCard>
      </div>

      <div className="lg:w-[60%] space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold tracking-tight">Results</h3>
          {displayData && <span className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full font-medium">{displayData?.total_found ?? 0} found</span>}
        </div>
        {displayData?.summary && <p className="text-sm text-muted-foreground leading-relaxed">{displayData.summary}</p>}

        {loading ? (
          <div className="grid gap-4">{[1, 2, 3].map(i => <SkeletonCard key={i} />)}</div>
        ) : displayData && Array.isArray(displayData?.candidates) && displayData.candidates.length > 0 ? (
          <>
            <div className="grid gap-4 max-h-[60vh] overflow-y-auto pr-1">
              {displayData.candidates.map((c, i) => (
                <GlassCard key={i} className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3">
                      <button onClick={() => toggleSelect(c?.name ?? '')} className={cn('w-5 h-5 rounded-md border-2 flex items-center justify-center mt-0.5 transition-colors flex-shrink-0', selected.has(c?.name ?? '') ? 'bg-primary border-primary text-primary-foreground' : 'border-input')}>
                        {selected.has(c?.name ?? '') && <FiCheck className="w-3 h-3" />}
                      </button>
                      <div>
                        <h4 className="font-semibold tracking-tight">{c?.name ?? 'Unknown'}</h4>
                        <p className="text-sm text-muted-foreground">{c?.title ?? ''} {c?.company ? `at ${c.company}` : ''}</p>
                      </div>
                    </div>
                    <ScoreBadge score={c?.relevance_score ?? 0} />
                  </div>
                  <div className="flex flex-wrap gap-2 mb-3 text-xs text-muted-foreground">
                    {c?.location && <span className="flex items-center gap-1"><FiMapPin className="w-3 h-3" /> {c.location}</span>}
                    {c?.experience_years !== undefined && <span className="flex items-center gap-1"><FiClock className="w-3 h-3" /> {c.experience_years} yrs</span>}
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {Array.isArray(c?.skills) && c.skills.map((s, j) => <span key={j} className="text-xs bg-muted/60 text-foreground/80 px-2 py-0.5 rounded-full">{s}</span>)}
                  </div>
                  {c?.match_summary && <p className="text-xs text-muted-foreground leading-relaxed">{c.match_summary}</p>}
                </GlassCard>
              ))}
            </div>
            {selected.size > 0 && (
              <div className="flex items-center justify-between p-3 bg-primary/5 rounded-xl border border-primary/10">
                <span className="text-sm font-medium">{selected.size} candidate{selected.size > 1 ? 's' : ''} selected</span>
                <button className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl px-4 py-2 text-sm font-medium flex items-center gap-1.5">Advance to Matching <FiArrowRight className="w-3.5 h-3.5" /></button>
              </div>
            )}
          </>
        ) : (
          <EmptyState icon={<FiSearch className="w-7 h-7" />} title="No Candidates Yet" description="Fill in the job description and hit Source Candidates to find matching talent from public platforms." />
        )}
      </div>
    </div>
  )
}

// ─── MATCHING SCREEN ─────────────────────────────────────────────────────────
function MatchingScreen({ showSample, activeAgentId, setActiveAgentId }: { showSample: boolean; activeAgentId: string | null; setActiveAgentId: (id: string | null) => void }) {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<MatchingResponse | null>(null)
  const [expanded, setExpanded] = useState<Set<number>>(new Set())

  const displayData = showSample && !result ? SAMPLE_MATCHING : result

  const handleMatch = useCallback(async () => {
    if (!input.trim()) return
    setLoading(true)
    setError('')
    setActiveAgentId(AGENTS.MATCHING)
    try {
      const res = await callAIAgent(input, AGENTS.MATCHING)
      const data = parseAgentResponse(res)
      if (data) { setResult(data as MatchingResponse) } else { setError('Failed to parse matching results.') }
    } catch { setError('An error occurred during matching.') } finally { setLoading(false); setActiveAgentId(null) }
  }, [input, setActiveAgentId])

  const toggleExpand = (i: number) => {
    setExpanded(prev => { const n = new Set(prev); n.has(i) ? n.delete(i) : n.add(i); return n })
  }

  return (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="text-base font-semibold tracking-tight mb-4 flex items-center gap-2"><FiBarChart2 className="w-4 h-4" /> Match & Rank Candidates</h3>
        <textarea className="w-full h-36 rounded-xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none mb-4" placeholder="Paste candidate profiles and job requirements here. Include details about the role, required skills, and candidate backgrounds for best results..." value={input} onChange={(e) => setInput(e.target.value)} />
        <button onClick={handleMatch} disabled={loading || !input.trim()} className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl px-6 py-2.5 font-medium text-sm transition-colors disabled:opacity-50 flex items-center gap-2">
          {loading ? <><BiAnalyse className="w-4 h-4 animate-spin" /> Matching...</> : <><FiBarChart2 className="w-4 h-4" /> Match & Rank</>}
        </button>
        {error && <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2"><FiAlertCircle className="w-4 h-4 flex-shrink-0" /> {error}</div>}
      </GlassCard>

      {loading ? (
        <div className="space-y-4">{[1, 2].map(i => <SkeletonCard key={i} />)}</div>
      ) : displayData ? (
        <div className="space-y-4">
          {displayData?.analysis_summary && <p className="text-sm text-muted-foreground leading-relaxed">{displayData.analysis_summary}</p>}
          {Array.isArray(displayData?.ranked_candidates) && displayData.ranked_candidates.map((c, i) => (
            <GlassCard key={i} className="overflow-hidden">
              <button onClick={() => toggleExpand(i)} className="w-full p-5 flex items-center justify-between hover:bg-muted/10 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">#{i + 1}</div>
                  <div className="text-left">
                    <h4 className="font-semibold tracking-tight">{c?.name ?? 'Unknown'}</h4>
                    <p className="text-xs text-muted-foreground">{c?.recommendation ?? ''}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <ScoreBadge score={c?.match_score ?? 0} />
                  {expanded.has(i) ? <FiChevronUp className="w-4 h-4 text-muted-foreground" /> : <FiChevronDown className="w-4 h-4 text-muted-foreground" />}
                </div>
              </button>
              {expanded.has(i) && (
                <div className="px-5 pb-5 border-t border-border/40 pt-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-2">Skills Alignment ({c?.skills_alignment?.score ?? 0}/100)</p>
                      <div className="space-y-2">
                        <div>
                          <p className="text-[11px] text-muted-foreground mb-1">Matched</p>
                          <div className="flex flex-wrap gap-1">{Array.isArray(c?.skills_alignment?.matched_skills) && c.skills_alignment.matched_skills.map((s, j) => <span key={j} className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">{s}</span>)}</div>
                        </div>
                        <div>
                          <p className="text-[11px] text-muted-foreground mb-1">Missing</p>
                          <div className="flex flex-wrap gap-1">{Array.isArray(c?.skills_alignment?.missing_skills) && c.skills_alignment.missing_skills.map((s, j) => <span key={j} className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded-full">{s}</span>)}</div>
                        </div>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-2">Experience Fit ({c?.experience_fit?.score ?? 0}/100)</p>
                      <p className="text-sm text-muted-foreground leading-relaxed">{c?.experience_fit?.details ?? ''}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-2">Strengths</p>
                      <ul className="space-y-1">{Array.isArray(c?.strengths) && c.strengths.map((s, j) => <li key={j} className="text-sm flex items-start gap-2"><FiCheckCircle className="w-3.5 h-3.5 text-emerald-500 mt-0.5 flex-shrink-0" /><span>{s}</span></li>)}</ul>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-2">Gaps</p>
                      <ul className="space-y-1">{Array.isArray(c?.gaps) && c.gaps.map((g, j) => <li key={j} className="text-sm flex items-start gap-2"><FiAlertTriangle className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" /><span>{g}</span></li>)}</ul>
                    </div>
                  </div>
                </div>
              )}
            </GlassCard>
          ))}
        </div>
      ) : (
        <EmptyState icon={<FiBarChart2 className="w-7 h-7" />} title="No Matching Results" description="Enter candidate profiles and job requirements above, then click Match & Rank to see AI-powered candidate rankings." />
      )}
    </div>
  )
}

// ─── EVALUATION SCREEN ──────────────────────────────────────────────────────
function EvaluationScreen({ showSample, activeAgentId, setActiveAgentId }: { showSample: boolean; activeAgentId: string | null; setActiveAgentId: (id: string | null) => void }) {
  const [form, setForm] = useState({ candidateName: '', jobDesc: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<EvaluationResponse | null>(null)
  const [queue, setQueue] = useState<{ name: string; status: string }[]>([])

  const displayData = showSample && !result ? SAMPLE_EVALUATION : result

  const handleEvaluate = useCallback(async () => {
    if (!form.candidateName.trim() || !form.jobDesc.trim()) return
    setLoading(true)
    setError('')
    setActiveAgentId(AGENTS.EVALUATION)
    setQueue(prev => [...prev.filter(q => q.name !== form.candidateName), { name: form.candidateName, status: 'In Progress' }])
    try {
      const msg = `Evaluate candidate ${form.candidateName} for this role:\n\n${form.jobDesc}`
      const res = await callAIAgent(msg, AGENTS.EVALUATION)
      const data = parseAgentResponse(res)
      if (data) {
        setResult(data as EvaluationResponse)
        setQueue(prev => prev.map(q => q.name === form.candidateName ? { ...q, status: 'Complete' } : q))
      } else { setError('Failed to parse evaluation results.') }
    } catch { setError('An error occurred during evaluation.') } finally { setLoading(false); setActiveAgentId(null) }
  }, [form, setActiveAgentId])

  const sampleQueue = showSample ? [{ name: 'Sarah Chen', status: 'Complete' }, { name: 'James Rodriguez', status: 'Pending' }, { name: 'Priya Patel', status: 'Pending' }] : []
  const displayQueue = queue.length > 0 ? queue : sampleQueue

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      <div className="lg:w-[30%] space-y-4">
        <GlassCard className="p-5">
          <h3 className="text-sm font-semibold tracking-tight mb-3">Candidate Queue</h3>
          {displayQueue.length > 0 ? (
            <div className="space-y-2">
              {displayQueue.map((q, i) => (
                <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer">
                  <span className="text-sm font-medium">{q.name}</span>
                  <StatusPill status={q.status} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground py-4 text-center">No candidates in queue</p>
          )}
        </GlassCard>
      </div>

      <div className="lg:w-[70%] space-y-4">
        <GlassCard className="p-6">
          <h3 className="text-base font-semibold tracking-tight mb-4 flex items-center gap-2"><FiClipboard className="w-4 h-4" /> Screening Evaluation</h3>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Candidate Name *</label>
              <input className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Enter candidate name..." value={form.candidateName} onChange={(e) => setForm(prev => ({ ...prev, candidateName: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Job Description / Context *</label>
              <textarea className="w-full h-28 rounded-xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none" placeholder="Describe the role and any context for screening..." value={form.jobDesc} onChange={(e) => setForm(prev => ({ ...prev, jobDesc: e.target.value }))} />
            </div>
            <button onClick={handleEvaluate} disabled={loading || !form.candidateName.trim() || !form.jobDesc.trim()} className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl px-6 py-2.5 font-medium text-sm transition-colors disabled:opacity-50 flex items-center gap-2">
              {loading ? <><BiAnalyse className="w-4 h-4 animate-spin" /> Evaluating...</> : <><FiClipboard className="w-4 h-4" /> Start Screening</>}
            </button>
          </div>
          {error && <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2"><FiAlertCircle className="w-4 h-4 flex-shrink-0" /> {error}</div>}
        </GlassCard>

        {loading ? (
          <GlassCard className="p-6"><SkeletonBlock lines={8} /></GlassCard>
        ) : displayData ? (
          <div className="space-y-4">
            <GlassCard className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">{displayData?.candidate_name ?? 'Unknown'}</h3>
                  <p className="text-sm text-muted-foreground">Screening Report</p>
                </div>
                <div className="text-center">
                  <ScoreBadge score={displayData?.overall_score ?? 0} size="lg" />
                  <p className="text-[11px] text-muted-foreground mt-1">Overall</p>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Competency Scores</h4>
                <ProgressBar value={displayData?.competency_scores?.technical_skills ?? 0} label="Technical Skills" />
                <ProgressBar value={displayData?.competency_scores?.communication ?? 0} label="Communication" />
                <ProgressBar value={displayData?.competency_scores?.problem_solving ?? 0} label="Problem Solving" />
                <ProgressBar value={displayData?.competency_scores?.cultural_fit ?? 0} label="Cultural Fit" />
                <ProgressBar value={displayData?.competency_scores?.leadership_potential ?? 0} label="Leadership Potential" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Strengths</h4>
                  <ul className="space-y-1.5">{Array.isArray(displayData?.strengths) && displayData.strengths.map((s, i) => <li key={i} className="text-sm flex items-start gap-2"><FiCheckCircle className="w-3.5 h-3.5 text-emerald-500 mt-0.5 flex-shrink-0" /><span>{s}</span></li>)}</ul>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Concerns</h4>
                  <ul className="space-y-1.5">{Array.isArray(displayData?.concerns) && displayData.concerns.map((c, i) => <li key={i} className="text-sm flex items-start gap-2"><FiAlertTriangle className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" /><span>{c}</span></li>)}</ul>
                </div>
              </div>

              {Array.isArray(displayData?.questions_asked) && displayData.questions_asked.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Questions Asked</h4>
                  <ul className="space-y-1.5">{displayData.questions_asked.map((q, i) => <li key={i} className="text-sm flex items-start gap-2"><FiHash className="w-3.5 h-3.5 text-muted-foreground mt-0.5 flex-shrink-0" /><span>{q}</span></li>)}</ul>
                </div>
              )}

              {displayData?.key_observations && (
                <div className="mb-4">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Key Observations</h4>
                  <div className="text-sm leading-relaxed text-muted-foreground">{renderMarkdown(displayData.key_observations)}</div>
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-4 border-t border-border/40">
                <div className="flex items-center gap-2"><span className="text-xs font-medium text-muted-foreground">Recommendation:</span><StatusPill status={displayData?.recommendation ?? 'N/A'} /></div>
                {displayData?.next_steps && <div className="text-xs text-muted-foreground"><span className="font-medium">Next Steps:</span> {displayData.next_steps}</div>}
              </div>
            </GlassCard>
          </div>
        ) : (
          <EmptyState icon={<FiClipboard className="w-7 h-7" />} title="No Evaluation Results" description="Enter a candidate name and job description, then run screening to generate a competency report." />
        )}
      </div>
    </div>
  )
}

// ─── SCHEDULING SCREEN ──────────────────────────────────────────────────────
function SchedulingScreen({ showSample, activeAgentId, setActiveAgentId }: { showSample: boolean; activeAgentId: string | null; setActiveAgentId: (id: string | null) => void }) {
  const [form, setForm] = useState({ candidateName: '', candidateEmail: '', interviewerEmails: [''], startDate: '', endDate: '', duration: '60', customMessage: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<SchedulerResponse | null>(null)

  const addInterviewer = () => setForm(prev => ({ ...prev, interviewerEmails: [...prev.interviewerEmails, ''] }))
  const removeInterviewer = (idx: number) => setForm(prev => ({ ...prev, interviewerEmails: prev.interviewerEmails.filter((_, i) => i !== idx) }))
  const updateInterviewer = (idx: number, val: string) => setForm(prev => ({ ...prev, interviewerEmails: prev.interviewerEmails.map((e, i) => i === idx ? val : e) }))

  const handleSchedule = useCallback(async () => {
    if (!form.candidateName.trim() || !form.candidateEmail.trim()) return
    setLoading(true)
    setError('')
    setActiveAgentId(AGENTS.SCHEDULER)
    try {
      const interviewers = form.interviewerEmails.filter(e => e.trim()).join(', ')
      const msg = `Schedule an interview for ${form.candidateName} (${form.candidateEmail}).\nInterviewers: ${interviewers}.\n${form.startDate && form.endDate ? `Preferred dates: ${form.startDate} to ${form.endDate}.` : ''}\nDuration: ${form.duration} minutes.\n${form.customMessage ? `Custom message: ${form.customMessage}` : ''}`
      const res = await callAIAgent(msg, AGENTS.SCHEDULER)
      const data = parseAgentResponse(res)
      if (data) { setResult(data as SchedulerResponse) } else { setError('Failed to parse scheduler results.') }
    } catch { setError('An error occurred while scheduling.') } finally { setLoading(false); setActiveAgentId(null) }
  }, [form, setActiveAgentId])

  return (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="text-base font-semibold tracking-tight mb-4 flex items-center gap-2"><FiCalendar className="w-4 h-4" /> Schedule Interview</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Candidate Name *</label>
            <input className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Candidate full name" value={form.candidateName} onChange={(e) => setForm(prev => ({ ...prev, candidateName: e.target.value }))} />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Candidate Email *</label>
            <input type="email" className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="candidate@email.com" value={form.candidateEmail} onChange={(e) => setForm(prev => ({ ...prev, candidateEmail: e.target.value }))} />
          </div>
        </div>

        <div className="mt-4">
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Interviewer Email(s) *</label>
          <div className="space-y-2">
            {form.interviewerEmails.map((email, i) => (
              <div key={i} className="flex gap-2">
                <input type="email" className="flex-1 rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="interviewer@company.com" value={email} onChange={(e) => updateInterviewer(i, e.target.value)} />
                {form.interviewerEmails.length > 1 && <button onClick={() => removeInterviewer(i)} className="w-10 h-10 rounded-xl border border-input hover:bg-muted/50 flex items-center justify-center transition-colors"><FiMinus className="w-4 h-4" /></button>}
              </div>
            ))}
            <button onClick={addInterviewer} className="text-xs text-primary hover:text-primary/80 font-medium flex items-center gap-1"><FiPlus className="w-3 h-3" /> Add Interviewer</button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Start Date</label>
            <input type="date" className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" value={form.startDate} onChange={(e) => setForm(prev => ({ ...prev, startDate: e.target.value }))} />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">End Date</label>
            <input type="date" className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" value={form.endDate} onChange={(e) => setForm(prev => ({ ...prev, endDate: e.target.value }))} />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Duration</label>
            <select className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" value={form.duration} onChange={(e) => setForm(prev => ({ ...prev, duration: e.target.value }))}>
              <option value="30">30 minutes</option>
              <option value="45">45 minutes</option>
              <option value="60">60 minutes</option>
              <option value="90">90 minutes</option>
            </select>
          </div>
        </div>

        <div className="mt-4">
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Custom Message (optional)</label>
          <textarea className="w-full h-20 rounded-xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none" placeholder="Any additional notes or instructions for the invite..." value={form.customMessage} onChange={(e) => setForm(prev => ({ ...prev, customMessage: e.target.value }))} />
        </div>

        <button onClick={handleSchedule} disabled={loading || !form.candidateName.trim() || !form.candidateEmail.trim()} className="mt-4 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl px-6 py-2.5 font-medium text-sm transition-colors disabled:opacity-50 flex items-center gap-2">
          {loading ? <><BiAnalyse className="w-4 h-4 animate-spin" /> Scheduling...</> : <><FiSend className="w-4 h-4" /> Schedule Interview</>}
        </button>
        {error && <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2"><FiAlertCircle className="w-4 h-4 flex-shrink-0" /> {error}</div>}
      </GlassCard>

      {loading ? (
        <GlassCard className="p-6"><SkeletonBlock lines={5} /></GlassCard>
      ) : result ? (
        <div className="space-y-4">
          {result?.scheduled ? (
            <GlassCard className="p-6 border-l-4 border-l-emerald-500">
              <div className="flex items-center gap-2 mb-4"><FiCheckCircle className="w-5 h-5 text-emerald-600" /><h3 className="text-base font-semibold text-emerald-700">Interview Scheduled</h3></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm"><FiCalendar className="w-4 h-4 text-muted-foreground" /><span className="font-medium">Date:</span> {result?.event_details?.date ?? 'N/A'}</div>
                  <div className="flex items-center gap-2 text-sm"><FiClock className="w-4 h-4 text-muted-foreground" /><span className="font-medium">Time:</span> {result?.event_details?.time ?? 'N/A'}</div>
                  <div className="flex items-center gap-2 text-sm"><FiActivity className="w-4 h-4 text-muted-foreground" /><span className="font-medium">Duration:</span> {result?.event_details?.duration ?? 'N/A'}</div>
                </div>
                <div className="space-y-2">
                  {result?.event_details?.meeting_link && (
                    <div className="flex items-center gap-2 text-sm"><FiLink className="w-4 h-4 text-muted-foreground" /><span className="font-medium">Meeting:</span><a href={result.event_details.meeting_link} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1">Join <FiExternalLink className="w-3 h-3" /></a></div>
                  )}
                  {Array.isArray(result?.event_details?.attendees) && result.event_details.attendees.length > 0 && (
                    <div><p className="text-sm font-medium mb-1 flex items-center gap-2"><FiUsers className="w-4 h-4 text-muted-foreground" /> Attendees:</p><div className="flex flex-wrap gap-1">{result.event_details.attendees.map((a, i) => <span key={i} className="text-xs bg-muted/60 px-2 py-0.5 rounded-full">{a}</span>)}</div></div>
                  )}
                </div>
              </div>
              {Array.isArray(result?.emails_sent) && result.emails_sent.length > 0 && (
                <div className="mb-3"><p className="text-xs font-semibold text-muted-foreground mb-1">Emails Sent</p><div className="flex flex-wrap gap-1">{result.emails_sent.map((e, i) => <span key={i} className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full flex items-center gap-1"><FiMail className="w-3 h-3" />{e}</span>)}</div></div>
              )}
              {result?.confirmation_message && <p className="text-sm text-muted-foreground leading-relaxed">{result.confirmation_message}</p>}
            </GlassCard>
          ) : (
            <GlassCard className="p-6 border-l-4 border-l-amber-500">
              <div className="flex items-center gap-2 mb-3"><FiAlertTriangle className="w-5 h-5 text-amber-600" /><h3 className="text-base font-semibold text-amber-700">Scheduling Conflicts</h3></div>
              {Array.isArray(result?.conflicts) && result.conflicts.length > 0 && (
                <div className="mb-3"><p className="text-xs font-semibold text-muted-foreground mb-1">Conflicts</p><ul className="space-y-1">{result.conflicts.map((c, i) => <li key={i} className="text-sm text-amber-700">{c}</li>)}</ul></div>
              )}
              {Array.isArray(result?.alternative_slots) && result.alternative_slots.length > 0 && (
                <div><p className="text-xs font-semibold text-muted-foreground mb-1">Alternative Slots</p><ul className="space-y-1">{result.alternative_slots.map((s, i) => <li key={i} className="text-sm">{s}</li>)}</ul></div>
              )}
              {result?.confirmation_message && <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{result.confirmation_message}</p>}
            </GlassCard>
          )}
        </div>
      ) : !showSample ? (
        <EmptyState icon={<FiCalendar className="w-7 h-7" />} title="No Interviews Scheduled" description="Fill in the candidate and interviewer details above to schedule an interview with Google Calendar and email notifications." />
      ) : null}
    </div>
  )
}

// ─── ANALYSIS SCREEN ─────────────────────────────────────────────────────────
function AnalysisScreen({ showSample, activeAgentId, setActiveAgentId }: { showSample: boolean; activeAgentId: string | null; setActiveAgentId: (id: string | null) => void }) {
  const [form, setForm] = useState({ candidateName: '', transcript: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<AnalysisResponse | null>(null)

  const handleAnalyze = useCallback(async () => {
    if (!form.transcript.trim()) return
    setLoading(true)
    setError('')
    setActiveAgentId(AGENTS.ANALYSIS)
    try {
      const msg = `Analyze this interview for candidate ${form.candidateName || 'Unknown'}:\n\n${form.transcript}`
      const res = await callAIAgent(msg, AGENTS.ANALYSIS)
      const data = parseAgentResponse(res)
      if (data) { setResult(data as AnalysisResponse) } else { setError('Failed to parse analysis results.') }
    } catch { setError('An error occurred during analysis.') } finally { setLoading(false); setActiveAgentId(null) }
  }, [form, setActiveAgentId])

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      <div className="lg:w-[40%] space-y-4">
        <GlassCard className="p-6">
          <h3 className="text-base font-semibold tracking-tight mb-4 flex items-center gap-2"><FiFileText className="w-4 h-4" /> Interview Analysis</h3>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Candidate Name</label>
              <input className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Enter candidate name..." value={form.candidateName} onChange={(e) => setForm(prev => ({ ...prev, candidateName: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Interview Transcript / Notes *</label>
              <textarea className="w-full h-64 rounded-xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none" placeholder="Paste the interview transcript or detailed notes here..." value={form.transcript} onChange={(e) => setForm(prev => ({ ...prev, transcript: e.target.value }))} />
            </div>
            <button onClick={handleAnalyze} disabled={loading || !form.transcript.trim()} className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl px-6 py-2.5 font-medium text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? <><BiAnalyse className="w-4 h-4 animate-spin" /> Analyzing...</> : <><HiOutlineSparkles className="w-4 h-4" /> Analyze Interview</>}
            </button>
          </div>
          {error && <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2"><FiAlertCircle className="w-4 h-4 flex-shrink-0" /> {error}</div>}
        </GlassCard>
      </div>

      <div className="lg:w-[60%]">
        {loading ? (
          <GlassCard className="p-6"><SkeletonBlock lines={10} /></GlassCard>
        ) : result ? (
          <div className="space-y-4">
            <GlassCard className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">{result?.candidate_name ?? 'Candidate'}</h3>
                  <p className="text-sm text-muted-foreground">Interview Analysis Report</p>
                </div>
                <div className="text-center">
                  <ScoreBadge score={result?.overall_score ?? 0} size="lg" />
                  <p className="text-[11px] text-muted-foreground mt-1">Overall</p>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Criteria Scores</h4>
                <ProgressBar value={result?.criteria_scores?.technical_competency ?? 0} label="Technical Competency" />
                <ProgressBar value={result?.criteria_scores?.problem_solving ?? 0} label="Problem Solving" />
                <ProgressBar value={result?.criteria_scores?.communication ?? 0} label="Communication" />
                <ProgressBar value={result?.criteria_scores?.leadership_teamwork ?? 0} label="Leadership & Teamwork" />
                <ProgressBar value={result?.criteria_scores?.cultural_alignment ?? 0} label="Cultural Alignment" />
                <ProgressBar value={result?.criteria_scores?.role_specific ?? 0} label="Role Specific" />
              </div>
            </GlassCard>

            {Array.isArray(result?.positive_observations) && result.positive_observations.length > 0 && (
              <GlassCard className="p-5">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Positive Observations</h4>
                <div className="space-y-3">{result.positive_observations.map((o, i) => (
                  <div key={i} className="p-3 rounded-lg bg-emerald-50/60 border border-emerald-100">
                    <p className="text-sm font-medium text-emerald-800 flex items-start gap-2"><FiCheckCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />{o?.observation ?? ''}</p>
                    {o?.evidence && <p className="text-xs text-emerald-600 mt-1 ml-5">{o.evidence}</p>}
                  </div>
                ))}</div>
              </GlassCard>
            )}

            {Array.isArray(result?.red_flags) && result.red_flags.length > 0 && (
              <GlassCard className="p-5">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Red Flags</h4>
                <div className="space-y-3">{result.red_flags.map((f, i) => (
                  <div key={i} className="p-3 rounded-lg bg-red-50/60 border border-red-100">
                    <p className="text-sm font-medium text-red-800 flex items-start gap-2"><FiXCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />{f?.flag ?? ''}</p>
                    {f?.evidence && <p className="text-xs text-red-600 mt-1 ml-5">{f.evidence}</p>}
                  </div>
                ))}</div>
              </GlassCard>
            )}

            {Array.isArray(result?.insufficient_evidence_areas) && result.insufficient_evidence_areas.length > 0 && (
              <GlassCard className="p-5">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Insufficient Evidence Areas</h4>
                <div className="flex flex-wrap gap-2">{result.insufficient_evidence_areas.map((a, i) => <span key={i} className="text-xs bg-muted/60 px-2.5 py-1 rounded-full text-muted-foreground">{a}</span>)}</div>
              </GlassCard>
            )}

            <GlassCard className="p-5">
              <div className="flex flex-wrap gap-4 mb-3">
                <div className="flex items-center gap-2"><span className="text-xs font-medium text-muted-foreground">Recommendation:</span><StatusPill status={result?.recommendation ?? 'N/A'} /></div>
                <div className="flex items-center gap-2"><span className="text-xs font-medium text-muted-foreground">Confidence:</span><StatusPill status={result?.confidence_level ?? 'N/A'} /></div>
              </div>
              {result?.detailed_summary && <div className="text-sm leading-relaxed text-muted-foreground">{renderMarkdown(result.detailed_summary)}</div>}
            </GlassCard>
          </div>
        ) : (
          <EmptyState icon={<FiFileText className="w-7 h-7" />} title="No Analysis Results" description="Paste an interview transcript on the left and click Analyze to get a detailed evaluation with scores, observations, and a recommendation." />
        )}
      </div>
    </div>
  )
}

// ─── COMPENSATION SCREEN ────────────────────────────────────────────────────
function CompensationScreen({ showSample, activeAgentId, setActiveAgentId }: { showSample: boolean; activeAgentId: string | null; setActiveAgentId: (id: string | null) => void }) {
  const [form, setForm] = useState({ roleTitle: '', location: '', minBudget: '', maxBudget: '', candidateAsk: '', level: 'Mid' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<CompensationResponse | null>(null)

  const handleGenerate = useCallback(async () => {
    if (!form.roleTitle.trim()) return
    setLoading(true)
    setError('')
    setActiveAgentId(AGENTS.COMPENSATION)
    try {
      const msg = `Generate compensation strategy for:\nRole: ${form.roleTitle}\nLevel: ${form.level}\nLocation: ${form.location || 'Not specified'}\nBudget Range: ${form.minBudget ? `$${form.minBudget}` : 'Not specified'} - ${form.maxBudget ? `$${form.maxBudget}` : 'Not specified'}\n${form.candidateAsk ? `Candidate Expectation: $${form.candidateAsk}` : ''}`
      const res = await callAIAgent(msg, AGENTS.COMPENSATION)
      const data = parseAgentResponse(res)
      if (data) { setResult(data as CompensationResponse) } else { setError('Failed to parse compensation data.') }
    } catch { setError('An error occurred generating the offer strategy.') } finally { setLoading(false); setActiveAgentId(null) }
  }, [form, setActiveAgentId])

  return (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="text-base font-semibold tracking-tight mb-4 flex items-center gap-2"><FiDollarSign className="w-4 h-4" /> Compensation Strategy</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Role Title *</label>
            <input className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Senior Software Engineer" value={form.roleTitle} onChange={(e) => setForm(prev => ({ ...prev, roleTitle: e.target.value }))} />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Location</label>
            <input className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="San Francisco, CA" value={form.location} onChange={(e) => setForm(prev => ({ ...prev, location: e.target.value }))} />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Level</label>
            <select className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" value={form.level} onChange={(e) => setForm(prev => ({ ...prev, level: e.target.value }))}>
              {['Junior', 'Mid', 'Senior', 'Lead', 'Director', 'VP', 'C-Level'].map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Min Budget ($)</label>
            <input type="number" className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="120000" value={form.minBudget} onChange={(e) => setForm(prev => ({ ...prev, minBudget: e.target.value }))} />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Max Budget ($)</label>
            <input type="number" className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="180000" value={form.maxBudget} onChange={(e) => setForm(prev => ({ ...prev, maxBudget: e.target.value }))} />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Candidate Ask ($)</label>
            <input type="number" className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="165000" value={form.candidateAsk} onChange={(e) => setForm(prev => ({ ...prev, candidateAsk: e.target.value }))} />
          </div>
        </div>
        <button onClick={handleGenerate} disabled={loading || !form.roleTitle.trim()} className="mt-4 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl px-6 py-2.5 font-medium text-sm transition-colors disabled:opacity-50 flex items-center gap-2">
          {loading ? <><BiAnalyse className="w-4 h-4 animate-spin" /> Generating...</> : <><HiOutlineSparkles className="w-4 h-4" /> Generate Offer Strategy</>}
        </button>
        {error && <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2"><FiAlertCircle className="w-4 h-4 flex-shrink-0" /> {error}</div>}
      </GlassCard>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{[1, 2, 3, 4].map(i => <SkeletonCard key={i} />)}</div>
      ) : result ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-lg font-semibold tracking-tight">{result?.role_title ?? 'Role'}</h3>
            {result?.location && <span className="text-xs text-muted-foreground flex items-center gap-1"><FiMapPin className="w-3 h-3" />{result.location}</span>}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <GlassCard className="p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">P25</p>
              <p className="text-lg font-bold tracking-tight">{formatCurrency(result?.market_data?.p25)}</p>
            </GlassCard>
            <GlassCard className="p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">Median</p>
              <p className="text-lg font-bold tracking-tight">{formatCurrency(result?.market_data?.median)}</p>
            </GlassCard>
            <GlassCard className="p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">P75</p>
              <p className="text-lg font-bold tracking-tight">{formatCurrency(result?.market_data?.p75)}</p>
            </GlassCard>
            <GlassCard className="p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">P90</p>
              <p className="text-lg font-bold tracking-tight">{formatCurrency(result?.market_data?.p90)}</p>
            </GlassCard>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <GlassCard className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Base Salary</p>
              <p className="text-lg font-bold tracking-tight text-primary">{formatCurrency(result?.recommended_offer?.base_salary)}</p>
            </GlassCard>
            <GlassCard className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Bonus</p>
              <p className="text-lg font-bold tracking-tight">{result?.recommended_offer?.bonus_percentage ?? 0}%</p>
            </GlassCard>
            <GlassCard className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Equity Value</p>
              <p className="text-lg font-bold tracking-tight">{formatCurrency(result?.recommended_offer?.equity_value)}</p>
            </GlassCard>
            <GlassCard className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Total Comp</p>
              <p className="text-lg font-bold tracking-tight text-emerald-600">{formatCurrency(result?.recommended_offer?.total_compensation)}</p>
            </GlassCard>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <GlassCard className="p-5">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Budget Analysis</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">Within Budget:</span>
                  {result?.budget_analysis?.within_budget ? <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">Yes</span> : <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">No</span>}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">Utilization:</span>
                  <span className="text-sm">{result?.budget_analysis?.budget_utilization_percentage ?? 0}%</span>
                </div>
                {result?.budget_analysis?.notes && <p className="text-xs text-muted-foreground leading-relaxed mt-2">{result.budget_analysis.notes}</p>}
              </div>
            </GlassCard>

            <GlassCard className="p-5">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Negotiation Strategy</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm"><span className="text-muted-foreground">Opening Offer:</span><span className="font-semibold">{formatCurrency(result?.negotiation_strategy?.opening_offer)}</span></div>
                <div className="flex items-center justify-between text-sm"><span className="text-muted-foreground">Walk-Away Point:</span><span className="font-semibold text-red-600">{formatCurrency(result?.negotiation_strategy?.walk_away_point)}</span></div>
              </div>
            </GlassCard>
          </div>

          {Array.isArray(result?.negotiation_strategy?.talking_points) && result.negotiation_strategy.talking_points.length > 0 && (
            <GlassCard className="p-5">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Talking Points</h4>
              <ul className="space-y-2">{result.negotiation_strategy.talking_points.map((t, i) => <li key={i} className="text-sm flex items-start gap-2"><FiChevronRight className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" /><span>{t}</span></li>)}</ul>
            </GlassCard>
          )}

          {Array.isArray(result?.negotiation_strategy?.concession_order) && result.negotiation_strategy.concession_order.length > 0 && (
            <GlassCard className="p-5">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Concession Order</h4>
              <ol className="space-y-2">{result.negotiation_strategy.concession_order.map((c, i) => <li key={i} className="text-sm flex items-start gap-2"><span className="w-5 h-5 rounded-full bg-muted flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</span><span>{c}</span></li>)}</ol>
            </GlassCard>
          )}

          {result?.competitive_assessment && (
            <GlassCard className="p-5">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Competitive Assessment</h4>
              <div className="text-sm leading-relaxed text-muted-foreground">{renderMarkdown(result.competitive_assessment)}</div>
            </GlassCard>
          )}
        </div>
      ) : (
        <EmptyState icon={<FiDollarSign className="w-7 h-7" />} title="No Compensation Data" description="Enter role details and budget constraints to generate a data-driven compensation strategy with market benchmarks." />
      )}
    </div>
  )
}

// ─── PIPELINE SCREEN ─────────────────────────────────────────────────────────
function PipelineScreen({ showSample, activeAgentId, setActiveAgentId }: { showSample: boolean; activeAgentId: string | null; setActiveAgentId: (id: string | null) => void }) {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<PipelineResponse | null>(null)

  const displayData = showSample && !result ? SAMPLE_PIPELINE : result

  const handleRefresh = useCallback(async () => {
    setLoading(true)
    setError('')
    setActiveAgentId(AGENTS.PIPELINE)
    try {
      const msg = input.trim() || 'Provide an overview of the current recruitment pipeline with stage metrics, bottlenecks, and insights.'
      const res = await callAIAgent(msg, AGENTS.PIPELINE)
      const data = parseAgentResponse(res)
      if (data) { setResult(data as PipelineResponse) } else { setError('Failed to parse pipeline data.') }
    } catch { setError('An error occurred fetching pipeline data.') } finally { setLoading(false); setActiveAgentId(null) }
  }, [input, setActiveAgentId])

  const stageMetrics = Array.isArray(displayData?.stage_metrics) ? displayData.stage_metrics : []
  const maxCount = Math.max(...stageMetrics.map(s => s?.candidate_count ?? 0), 1)

  return (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="text-base font-semibold tracking-tight mb-4 flex items-center gap-2"><FiTrendingUp className="w-4 h-4" /> Pipeline Tracker</h3>
        <textarea className="w-full h-24 rounded-xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none mb-4" placeholder="Optionally describe your pipeline data or just click Refresh to get current metrics..." value={input} onChange={(e) => setInput(e.target.value)} />
        <button onClick={handleRefresh} disabled={loading} className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl px-6 py-2.5 font-medium text-sm transition-colors disabled:opacity-50 flex items-center gap-2">
          {loading ? <><BiAnalyse className="w-4 h-4 animate-spin" /> Loading...</> : <><FiRefreshCw className="w-4 h-4" /> Refresh Pipeline</>}
        </button>
        {error && <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2"><FiAlertCircle className="w-4 h-4 flex-shrink-0" /> {error}</div>}
      </GlassCard>

      {loading ? (
        <div className="space-y-4">{[1, 2, 3].map(i => <SkeletonCard key={i} />)}</div>
      ) : displayData ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <GlassCard className="p-5 text-center">
              <FiUsers className="w-6 h-6 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold tracking-tight">{displayData?.pipeline_summary?.total_candidates ?? 0}</p>
              <p className="text-xs text-muted-foreground">Total Candidates</p>
            </GlassCard>
            <GlassCard className="p-5 text-center">
              <FiBriefcase className="w-6 h-6 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold tracking-tight">{displayData?.pipeline_summary?.active_roles ?? 0}</p>
              <p className="text-xs text-muted-foreground">Active Roles</p>
            </GlassCard>
            <GlassCard className="p-5 text-center">
              <FiClock className="w-6 h-6 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold tracking-tight">{displayData?.pipeline_summary?.avg_time_to_hire ?? 0} <span className="text-sm font-normal text-muted-foreground">days</span></p>
              <p className="text-xs text-muted-foreground">Avg Time-to-Hire</p>
            </GlassCard>
          </div>

          {displayData?.overall_health && (
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-muted-foreground">Overall Health:</span>
              <StatusPill status={displayData.overall_health} />
            </div>
          )}

          {stageMetrics.length > 0 && (
            <GlassCard className="p-6">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">Pipeline Funnel</h4>
              <div className="space-y-3">
                {stageMetrics.map((s, i) => {
                  const width = Math.max(((s?.candidate_count ?? 0) / maxCount) * 100, 15)
                  return (
                    <div key={i} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{s?.stage_name ?? ''}</span>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span>{s?.candidate_count ?? 0} candidates</span>
                          <span>{s?.avg_days_in_stage ?? 0}d avg</span>
                          <span className="font-semibold text-foreground">{s?.conversion_rate ?? 0}%</span>
                        </div>
                      </div>
                      <div className="h-8 bg-muted/40 rounded-lg overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-primary/70 to-primary/40 rounded-lg flex items-center justify-center transition-all" style={{ width: `${width}%` }}>
                          <span className="text-xs text-primary-foreground font-medium">{s?.candidate_count ?? 0}</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </GlassCard>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stageMetrics.length > 0 && (
              <GlassCard className="p-5">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Stage Metrics</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border/60">
                        <th className="text-left py-2 text-xs font-medium text-muted-foreground">Stage</th>
                        <th className="text-center py-2 text-xs font-medium text-muted-foreground">Count</th>
                        <th className="text-center py-2 text-xs font-medium text-muted-foreground">Avg Days</th>
                        <th className="text-center py-2 text-xs font-medium text-muted-foreground">Conv. Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stageMetrics.map((s, i) => (
                        <tr key={i} className="border-b border-border/30">
                          <td className="py-2 font-medium">{s?.stage_name ?? ''}</td>
                          <td className="py-2 text-center">{s?.candidate_count ?? 0}</td>
                          <td className="py-2 text-center">{s?.avg_days_in_stage ?? 0}</td>
                          <td className="py-2 text-center"><ScoreBadge score={s?.conversion_rate ?? 0} size="sm" /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </GlassCard>
            )}

            {Array.isArray(displayData?.bottlenecks) && displayData.bottlenecks.length > 0 && (
              <GlassCard className="p-5">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Bottlenecks</h4>
                <div className="space-y-3">
                  {displayData.bottlenecks.map((b, i) => (
                    <div key={i} className="p-3 rounded-lg bg-amber-50/60 border border-amber-100">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-amber-800">{b?.stage ?? ''}</span>
                        <StatusPill status={b?.severity ?? ''} />
                      </div>
                      <p className="text-xs text-amber-700">{b?.issue ?? ''}</p>
                      {b?.recommendation && <p className="text-xs text-amber-600 mt-1 flex items-start gap-1"><FiInfo className="w-3 h-3 mt-0.5 flex-shrink-0" />{b.recommendation}</p>}
                    </div>
                  ))}
                </div>
              </GlassCard>
            )}
          </div>

          {Array.isArray(displayData?.candidates_at_risk) && displayData.candidates_at_risk.length > 0 && (
            <GlassCard className="p-5">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Candidates at Risk</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/60">
                      <th className="text-left py-2 text-xs font-medium text-muted-foreground">Name</th>
                      <th className="text-center py-2 text-xs font-medium text-muted-foreground">Stage</th>
                      <th className="text-center py-2 text-xs font-medium text-muted-foreground">Days</th>
                      <th className="text-left py-2 text-xs font-medium text-muted-foreground">Action Needed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayData.candidates_at_risk.map((c, i) => (
                      <tr key={i} className="border-b border-border/30">
                        <td className="py-2 font-medium">{c?.name ?? ''}</td>
                        <td className="py-2 text-center"><StatusPill status={c?.stage ?? ''} /></td>
                        <td className="py-2 text-center text-red-600 font-semibold">{c?.days_in_stage ?? 0}</td>
                        <td className="py-2 text-xs text-muted-foreground">{c?.action_needed ?? ''}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          )}

          {Array.isArray(displayData?.insights) && displayData.insights.length > 0 && (
            <GlassCard className="p-5">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Insights</h4>
              <ul className="space-y-2">{displayData.insights.map((ins, i) => <li key={i} className="text-sm flex items-start gap-2"><HiOutlineSparkles className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" /><span>{ins}</span></li>)}</ul>
            </GlassCard>
          )}
        </div>
      ) : (
        <EmptyState icon={<FiTrendingUp className="w-7 h-7" />} title="No Pipeline Data" description="Click Refresh Pipeline to get real-time hiring funnel metrics, bottleneck analysis, and actionable insights." />
      )}
    </div>
  )
}

// ─── ERROR BOUNDARY ──────────────────────────────────────────────────────────
class PageErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── THEME VARIABLES ─────────────────────────────────────────────────────────
const THEME_VARS = {
  '--background': '0 0% 100%',
  '--foreground': '222 47% 11%',
  '--card': '0 0% 98%',
  '--card-foreground': '222 47% 11%',
  '--primary': '222 47% 11%',
  '--primary-foreground': '210 40% 98%',
  '--secondary': '210 40% 96%',
  '--secondary-foreground': '222 47% 11%',
  '--muted': '210 40% 94%',
  '--muted-foreground': '215 16% 47%',
  '--accent': '210 40% 92%',
  '--accent-foreground': '222 47% 11%',
  '--border': '214 32% 91%',
  '--input': '214 32% 85%',
  '--ring': '222 47% 11%',
  '--radius': '0.875rem',
} as React.CSSProperties

// ─── NAV ITEMS ───────────────────────────────────────────────────────────────
const NAV_ITEMS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <FiHome className="w-4.5 h-4.5" /> },
  { id: 'sourcing', label: 'Sourcing', icon: <FiSearch className="w-4.5 h-4.5" /> },
  { id: 'matching', label: 'Matching', icon: <FiBarChart2 className="w-4.5 h-4.5" /> },
  { id: 'evaluation', label: 'Evaluation', icon: <FiClipboard className="w-4.5 h-4.5" /> },
  { id: 'scheduling', label: 'Scheduling', icon: <FiCalendar className="w-4.5 h-4.5" /> },
  { id: 'analysis', label: 'Analysis', icon: <FiFileText className="w-4.5 h-4.5" /> },
  { id: 'compensation', label: 'Compensation', icon: <FiDollarSign className="w-4.5 h-4.5" /> },
  { id: 'pipeline', label: 'Pipeline', icon: <FiTrendingUp className="w-4.5 h-4.5" /> },
]

const TAB_TITLES: Record<TabId, string> = {
  dashboard: 'Dashboard',
  sourcing: 'Candidate Sourcing',
  matching: 'Candidate Matching',
  evaluation: 'Candidate Evaluation',
  scheduling: 'Interview Scheduling',
  analysis: 'Interview Analysis',
  compensation: 'Compensation Strategy',
  pipeline: 'Pipeline Tracker',
}

// ─── MAIN PAGE ───────────────────────────────────────────────────────────────
export default function Page() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard')
  const [showSample, setShowSample] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const agentNames: Record<string, string> = {
    [AGENTS.SOURCING]: 'Sourcing',
    [AGENTS.MATCHING]: 'Matching',
    [AGENTS.EVALUATION]: 'Evaluation',
    [AGENTS.SCHEDULER]: 'Scheduler',
    [AGENTS.ANALYSIS]: 'Analysis',
    [AGENTS.COMPENSATION]: 'Compensation',
    [AGENTS.PIPELINE]: 'Pipeline',
  }

  return (
    <PageErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-gradient-to-br from-[hsl(210,20%,97%)] via-[hsl(220,25%,95%)] to-[hsl(230,15%,97%)] text-foreground flex">
        {/* Mobile sidebar overlay */}
        {sidebarOpen && <div className="fixed inset-0 bg-black/30 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

        {/* Sidebar */}
        <aside className={cn('fixed lg:sticky top-0 left-0 z-50 lg:z-auto h-screen w-64 flex-shrink-0 bg-white/80 backdrop-blur-xl border-r border-border/50 flex flex-col transition-transform lg:translate-x-0', sidebarOpen ? 'translate-x-0' : '-translate-x-full')}>
          <div className="p-6 border-b border-border/40">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
                <FiUsers className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight">RecruitAI</h1>
                <p className="text-[11px] text-muted-foreground">Recruitment Assistant</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {NAV_ITEMS.map((item) => (
              <button key={item.id} onClick={() => { setActiveTab(item.id); setSidebarOpen(false) }} className={cn('w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all', activeTab === item.id ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50')}>
                {item.icon}
                <span>{item.label}</span>
                {activeAgentId && agentNames[activeAgentId] === item.label && (
                  <BiAnalyse className="w-3.5 h-3.5 ml-auto animate-spin" />
                )}
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-border/40">
            {activeAgentId && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-50 border border-blue-100 mb-3">
                <BiAnalyse className="w-3.5 h-3.5 text-blue-600 animate-spin" />
                <span className="text-xs text-blue-700 font-medium">{agentNames[activeAgentId] ?? 'Agent'} active</span>
              </div>
            )}
            <p className="text-[10px] text-muted-foreground text-center">7 AI Agents / Powered by Lyzr</p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 flex flex-col">
          {/* Top Bar */}
          <header className="sticky top-0 z-30 bg-white/60 backdrop-blur-xl border-b border-border/40 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={() => setSidebarOpen(true)} className="lg:hidden w-9 h-9 rounded-xl border border-input flex items-center justify-center hover:bg-muted/50 transition-colors">
                <FiBarChart2 className="w-4 h-4" />
              </button>
              <h2 className="text-lg font-semibold tracking-tight">{TAB_TITLES[activeTab]}</h2>
            </div>

            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <span className="text-xs font-medium text-muted-foreground">Sample Data</span>
                <button onClick={() => setShowSample(!showSample)} className={cn('relative w-10 h-5 rounded-full transition-colors', showSample ? 'bg-primary' : 'bg-muted')}>
                  <span className={cn('absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform', showSample ? 'translate-x-5' : 'translate-x-0.5')} />
                </button>
              </label>
            </div>
          </header>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === 'dashboard' && <DashboardScreen showSample={showSample} />}
            {activeTab === 'sourcing' && <SourcingScreen showSample={showSample} activeAgentId={activeAgentId} setActiveAgentId={setActiveAgentId} />}
            {activeTab === 'matching' && <MatchingScreen showSample={showSample} activeAgentId={activeAgentId} setActiveAgentId={setActiveAgentId} />}
            {activeTab === 'evaluation' && <EvaluationScreen showSample={showSample} activeAgentId={activeAgentId} setActiveAgentId={setActiveAgentId} />}
            {activeTab === 'scheduling' && <SchedulingScreen showSample={showSample} activeAgentId={activeAgentId} setActiveAgentId={setActiveAgentId} />}
            {activeTab === 'analysis' && <AnalysisScreen showSample={showSample} activeAgentId={activeAgentId} setActiveAgentId={setActiveAgentId} />}
            {activeTab === 'compensation' && <CompensationScreen showSample={showSample} activeAgentId={activeAgentId} setActiveAgentId={setActiveAgentId} />}
            {activeTab === 'pipeline' && <PipelineScreen showSample={showSample} activeAgentId={activeAgentId} setActiveAgentId={setActiveAgentId} />}
          </div>
        </main>
      </div>
    </PageErrorBoundary>
  )
}
