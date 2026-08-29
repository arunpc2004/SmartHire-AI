import { useEffect, useState } from 'react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

const STATUS_COLORS = {
  pending: 'bg-yellow-50 text-yellow-700',
  reviewing: 'bg-blue-50 text-blue-700',
  shortlisted: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-700',
  accepted: 'bg-emerald-50 text-emerald-700',
}

export default function Applications() {
  const { isRecruiter } = useAuth()
  const [applications, setApplications] = useState([])

  useEffect(() => {
    api.get('/jobs/applications/').then(({ data }) => setApplications(data.results || data))
  }, [])

  const updateStatus = async (id, status) => {
    await api.patch(`/jobs/applications/${id}/`, { status })
    const { data } = await api.get('/jobs/applications/')
    setApplications(data.results || data)
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">
        {isRecruiter ? 'Received Applications' : 'My Applications'}
      </h1>
      <p className="text-gray-500 text-sm mb-8">
        {isRecruiter ? 'Review and manage candidate applications.' : 'Track your job application status.'}
      </p>

      {applications.length === 0 ? (
        <div className="card p-12 text-center text-gray-500">No applications yet.</div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div key={app.id} className="card p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold">{app.job_title}</h3>
                  <p className="text-sm text-brand-600">{app.company}</p>
                  {isRecruiter && (
                    <p className="text-sm text-gray-500 mt-1">Applicant: {app.applicant_name}</p>
                  )}
                  {app.cover_letter && (
                    <p className="text-sm text-gray-600 mt-2 line-clamp-2">{app.cover_letter}</p>
                  )}
                  <p className="text-xs text-gray-400 mt-2">
                    Applied {new Date(app.applied_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-medium px-3 py-1 rounded-full capitalize ${STATUS_COLORS[app.status]}`}>
                    {app.status}
                  </span>
                  {isRecruiter && (
                    <select
                      className="input-field w-auto text-sm"
                      value={app.status}
                      onChange={(e) => updateStatus(app.id, e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="reviewing">Reviewing</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="rejected">Rejected</option>
                      <option value="accepted">Accepted</option>
                    </select>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
