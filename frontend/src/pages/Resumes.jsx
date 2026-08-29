import { useEffect, useState } from 'react'
import { Upload, Sparkles, Trash2 } from 'lucide-react'
import api from '../services/api'

export default function Resumes() {
  const [resumes, setResumes] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: 'My Resume', raw_text: '' })
  const [analyzing, setAnalyzing] = useState(null)

  const fetchResumes = () => {
    api.get('/resumes/').then(({ data }) => setResumes(data.results || data))
  }

  useEffect(() => { fetchResumes() }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    await api.post('/resumes/', form)
    setForm({ title: 'My Resume', raw_text: '' })
    setShowForm(false)
    fetchResumes()
  }

  const handleAnalyze = async (id) => {
    setAnalyzing(id)
    try {
      await api.post(`/resumes/${id}/analyze/`)
      fetchResumes()
    } finally {
      setAnalyzing(null)
    }
  }

  const handleDelete = async (id) => {
    if (confirm('Delete this resume?')) {
      await api.delete(`/resumes/${id}/`)
      fetchResumes()
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">My Resumes</h1>
          <p className="text-gray-500 text-sm mt-1">Upload and analyze your resumes with AI</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
          <Upload size={16} /> Add Resume
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card p-6 mb-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Resume Text</label>
            <textarea
              className="input-field min-h-[200px] font-mono text-sm"
              placeholder="Paste your resume content here..."
              value={form.raw_text}
              onChange={(e) => setForm({ ...form, raw_text: e.target.value })}
              required
            />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn-primary">Save Resume</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
          </div>
        </form>
      )}

      {resumes.length === 0 ? (
        <div className="card p-12 text-center text-gray-500">
          No resumes yet. Add one to get started with AI analysis.
        </div>
      ) : (
        <div className="space-y-4">
          {resumes.map((resume) => (
            <div key={resume.id} className="card p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{resume.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Updated {new Date(resume.updated_at).toLocaleDateString()}
                  </p>
                  {resume.ats_score != null && (
                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-brand-600 rounded-full"
                            style={{ width: `${resume.ats_score}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-brand-700">ATS: {resume.ats_score}%</span>
                      </div>
                    </div>
                  )}
                  {resume.ai_summary && (
                    <p className="text-sm text-gray-600 mt-3">{resume.ai_summary}</p>
                  )}
                  {resume.skills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {resume.skills.map((s) => (
                        <span key={s} className="bg-brand-50 text-brand-700 text-xs px-2 py-0.5 rounded-full">{s}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => handleAnalyze(resume.id)}
                    disabled={analyzing === resume.id}
                    className="btn-primary text-sm flex items-center gap-1"
                  >
                    <Sparkles size={14} />
                    {analyzing === resume.id ? 'Analyzing...' : 'Analyze'}
                  </button>
                  <button onClick={() => handleDelete(resume.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
