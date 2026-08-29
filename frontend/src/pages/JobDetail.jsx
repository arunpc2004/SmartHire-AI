import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { MapPin, Clock, DollarSign, ArrowLeft } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function JobDetail() {
  const { id } = useParams()
  const { user, isRecruiter } = useAuth()
  const [job, setJob] = useState(null)
  const [coverLetter, setCoverLetter] = useState('')
  const [applying, setApplying] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    api.get(`/jobs/${id}/`).then(({ data }) => setJob(data))
  }, [id])

  const handleApply = async () => {
    if (!user) return
    setApplying(true)
    setMessage('')
    try {
      await api.post('/jobs/applications/', { job: Number(id), cover_letter: coverLetter })
      setMessage('Application submitted successfully!')
    } catch (err) {
      setMessage(err.response?.data?.non_field_errors?.[0] || err.response?.data?.detail || 'Application failed.')
    } finally {
      setApplying(false)
    }
  }

  if (!job) return <p className="text-gray-500">Loading...</p>

  return (
    <div className="max-w-3xl">
      <Link to="/jobs" className="inline-flex items-center gap-1 text-sm text-brand-600 hover:underline mb-6">
        <ArrowLeft size={16} /> Back to Jobs
      </Link>

      <div className="card p-8">
        <h1 className="text-2xl font-bold">{job.title}</h1>
        <p className="text-brand-600 font-medium mt-1">{job.company}</p>
        <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-500">
          <span className="flex items-center gap-1"><MapPin size={14} />{job.location}</span>
          <span className="flex items-center gap-1"><Clock size={14} />{job.job_type?.replace('_', ' ')}</span>
          {job.salary_min && (
            <span className="flex items-center gap-1">
              <DollarSign size={14} />${Number(job.salary_min).toLocaleString()} – ${Number(job.salary_max).toLocaleString()}
            </span>
          )}
        </div>

        {job.skills_required?.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {job.skills_required.map((s) => (
              <span key={s} className="bg-brand-50 text-brand-700 text-xs px-3 py-1 rounded-full font-medium">{s}</span>
            ))}
          </div>
        )}

        <div className="mt-8 space-y-6">
          <div>
            <h2 className="font-semibold text-lg mb-2">Description</h2>
            <p className="text-gray-600 whitespace-pre-line">{job.description}</p>
          </div>
          <div>
            <h2 className="font-semibold text-lg mb-2">Requirements</h2>
            <p className="text-gray-600 whitespace-pre-line">{job.requirements}</p>
          </div>
        </div>

        {!isRecruiter && user && (
          <div className="mt-8 pt-6 border-t border-gray-200">
            <h3 className="font-semibold mb-3">Apply for this position</h3>
            <textarea
              className="input-field min-h-[100px]"
              placeholder="Cover letter (optional)..."
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
            />
            {message && (
              <p className={`text-sm mt-2 ${message.includes('success') ? 'text-green-600' : 'text-red-600'}`}>{message}</p>
            )}
            <button onClick={handleApply} disabled={applying} className="btn-primary mt-3">
              {applying ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
