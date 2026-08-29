import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Clock, DollarSign, Search } from 'lucide-react'
import api from '../services/api'

const TYPE_LABELS = {
  full_time: 'Full Time', part_time: 'Part Time', contract: 'Contract',
  internship: 'Internship', remote: 'Remote',
}

export default function Jobs() {
  const [jobs, setJobs] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState({ job_type: '', experience_level: '' })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (filter.job_type) params.set('job_type', filter.job_type)
    if (filter.experience_level) params.set('experience_level', filter.experience_level)
    setLoading(true)
    api.get(`/jobs/?${params}`)
      .then(({ data }) => setJobs(data.results || data))
      .finally(() => setLoading(false))
  }, [search, filter])

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold">Job Listings</h1>
          <p className="text-gray-500 text-sm mt-1">{jobs.length} positions available</p>
        </div>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input-field pl-9 w-full sm:w-72"
            placeholder="Search jobs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="flex gap-3 mb-6 flex-wrap">
        <select className="input-field w-auto" value={filter.job_type} onChange={(e) => setFilter({ ...filter, job_type: e.target.value })}>
          <option value="">All Types</option>
          {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select className="input-field w-auto" value={filter.experience_level} onChange={(e) => setFilter({ ...filter, experience_level: e.target.value })}>
          <option value="">All Levels</option>
          <option value="entry">Entry Level</option>
          <option value="mid">Mid Level</option>
          <option value="senior">Senior Level</option>
          <option value="lead">Lead</option>
        </select>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading jobs...</p>
      ) : jobs.length === 0 ? (
        <div className="card p-12 text-center text-gray-500">No jobs found matching your criteria.</div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <Link key={job.id} to={`/jobs/${job.id}`} className="card p-6 block hover:shadow-md transition-shadow">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-lg text-gray-900">{job.title}</h3>
                  <p className="text-brand-600 font-medium text-sm">{job.company}</p>
                  <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-500">
                    <span className="flex items-center gap-1"><MapPin size={14} />{job.location}</span>
                    <span className="flex items-center gap-1"><Clock size={14} />{TYPE_LABELS[job.job_type]}</span>
                    {job.salary_min && (
                      <span className="flex items-center gap-1">
                        <DollarSign size={14} />{Number(job.salary_min).toLocaleString()} – {Number(job.salary_max).toLocaleString()}
                      </span>
                    )}
                  </div>
                  {job.skills_required?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {job.skills_required.slice(0, 5).map((s) => (
                        <span key={s} className="bg-brand-50 text-brand-700 text-xs px-2 py-0.5 rounded-full">{s}</span>
                      ))}
                    </div>
                  )}
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap">
                  {new Date(job.created_at).toLocaleDateString()}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
