import { useEffect, useState } from 'react'
import { Sparkles, Target, FileText, MessageSquare } from 'lucide-react'
import api from '../services/api'

const TABS = [
  { id: 'match', label: 'Job Match', icon: Target },
  { id: 'cover', label: 'Cover Letter', icon: FileText },
  { id: 'interview', label: 'Interview Prep', icon: MessageSquare },
]

export default function AITools() {
  const [tab, setTab] = useState('match')
  const [resumes, setResumes] = useState([])
  const [jobs, setJobs] = useState([])
  const [resumeId, setResumeId] = useState('')
  const [jobId, setJobId] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get('/resumes/').then(({ data }) => {
      const list = data.results || data
      setResumes(list)
      if (list.length) setResumeId(String(list[0].id))
    })
    api.get('/jobs/').then(({ data }) => {
      const list = data.results || data
      setJobs(list)
      if (list.length) setJobId(String(list[0].id))
    })
  }, [])

  const runAI = async () => {
    setLoading(true)
    setResult(null)
    try {
      let endpoint, payload
      if (tab === 'match') {
        endpoint = '/ai/match-job/'
        payload = { resume_id: Number(resumeId), job_id: Number(jobId) }
      } else if (tab === 'cover') {
        endpoint = '/ai/cover-letter/'
        payload = { resume_id: Number(resumeId), job_id: Number(jobId) }
      } else {
        endpoint = '/ai/interview-questions/'
        payload = { job_id: Number(jobId), difficulty: 'mixed' }
      }
      const { data } = await api.post(endpoint, payload)
      setResult(data)
    } catch (err) {
      setResult({ error: err.response?.data?.detail || 'AI request failed.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Sparkles className="text-brand-600" /> AI Career Tools
        </h1>
        <p className="text-gray-500 text-sm mt-1">Leverage Generative AI to boost your job search</p>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => { setTab(id); setResult(null) }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === id ? 'bg-brand-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      <div className="card p-6 mb-6">
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          {tab !== 'interview' && (
            <div>
              <label className="block text-sm font-medium mb-1">Select Resume</label>
              <select className="input-field" value={resumeId} onChange={(e) => setResumeId(e.target.value)}>
                {resumes.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
              </select>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium mb-1">Select Job</label>
            <select className="input-field" value={jobId} onChange={(e) => setJobId(e.target.value)}>
              {jobs.map((j) => <option key={j.id} value={j.id}>{j.title} — {j.company}</option>)}
            </select>
          </div>
        </div>
        <button onClick={runAI} disabled={loading} className="btn-primary flex items-center gap-2">
          <Sparkles size={16} />
          {loading ? 'Processing...' : 'Run AI Analysis'}
        </button>
      </div>

      {result && !result.error && (
        <div className="card p-6">
          {tab === 'match' && (
            <div>
              <div className="flex items-center gap-4 mb-6">
                <div className="text-4xl font-bold text-brand-600">{result.match_score}%</div>
                <div>
                  <p className="font-semibold">Match Score</p>
                  <p className="text-sm text-gray-500">{result.recommendation}</p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium text-green-700 mb-2">Matched Skills</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {(result.matched_skills || []).map((s) => (
                      <span key={s} className="bg-green-50 text-green-700 text-xs px-2 py-1 rounded-full">{s}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="font-medium text-red-700 mb-2">Missing Skills</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {(result.missing_skills || []).map((s) => (
                      <span key={s} className="bg-red-50 text-red-700 text-xs px-2 py-1 rounded-full">{s}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
          {tab === 'cover' && (
            <div>
              <h3 className="font-semibold mb-3">Generated Cover Letter</h3>
              <div className="bg-gray-50 p-4 rounded-lg text-sm whitespace-pre-line leading-relaxed">
                {result.cover_letter}
              </div>
            </div>
          )}
          {tab === 'interview' && (
            <div className="space-y-4">
              {(result.questions || []).map((q, i) => (
                <div key={i} className="border border-gray-100 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs bg-brand-50 text-brand-700 px-2 py-0.5 rounded-full">{q.category}</span>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{q.difficulty}</span>
                  </div>
                  <p className="font-medium">{q.question}</p>
                  {q.tips && <p className="text-sm text-gray-500 mt-2">Tip: {q.tips}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      {result?.error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm">{result.error}</div>
      )}
    </div>
  )
}
