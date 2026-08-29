import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

export default function PostJob() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '', company: '', location: '', job_type: 'full_time',
    experience_level: 'entry', salary_min: '', salary_max: '',
    description: '', requirements: '', skills_required: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const payload = {
        ...form,
        salary_min: form.salary_min || null,
        salary_max: form.salary_max || null,
        skills_required: form.skills_required.split(',').map((s) => s.trim()).filter(Boolean),
      }
      const { data } = await api.post('/jobs/', payload)
      navigate(`/jobs/${data.id}`)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to post job.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Post a New Job</h1>
      {error && <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg mb-4">{error}</div>}
      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Job Title</label>
          <input className="input-field" value={form.title} onChange={update('title')} required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Company</label>
            <input className="input-field" value={form.company} onChange={update('company')} required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Location</label>
            <input className="input-field" value={form.location} onChange={update('location')} required />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Job Type</label>
            <select className="input-field" value={form.job_type} onChange={update('job_type')}>
              <option value="full_time">Full Time</option>
              <option value="part_time">Part Time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
              <option value="remote">Remote</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Experience Level</label>
            <select className="input-field" value={form.experience_level} onChange={update('experience_level')}>
              <option value="entry">Entry Level</option>
              <option value="mid">Mid Level</option>
              <option value="senior">Senior Level</option>
              <option value="lead">Lead</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Salary Min</label>
            <input type="number" className="input-field" value={form.salary_min} onChange={update('salary_min')} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Salary Max</label>
            <input type="number" className="input-field" value={form.salary_max} onChange={update('salary_max')} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea className="input-field min-h-[120px]" value={form.description} onChange={update('description')} required />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Requirements</label>
          <textarea className="input-field min-h-[80px]" value={form.requirements} onChange={update('requirements')} required />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Skills (comma-separated)</label>
          <input className="input-field" placeholder="Python, Django, React" value={form.skills_required} onChange={update('skills_required')} />
        </div>
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Posting...' : 'Post Job'}
        </button>
      </form>
    </div>
  )
}
