import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, FileText, Users, TrendingUp, Sparkles } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const { user, isRecruiter } = useAuth()
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api.get('/jobs/stats/').then(({ data }) => setStats(data))
  }, [])

  const cards = isRecruiter
    ? [
        { label: 'Total Jobs', value: stats?.total_jobs ?? '—', icon: Briefcase, color: 'bg-blue-50 text-blue-600' },
        { label: 'Active Jobs', value: stats?.active_jobs ?? '—', icon: TrendingUp, color: 'bg-green-50 text-green-600' },
        { label: 'Applications', value: stats?.total_applications ?? '—', icon: Users, color: 'bg-purple-50 text-purple-600' },
        { label: 'Pending Review', value: stats?.pending_applications ?? '—', icon: FileText, color: 'bg-orange-50 text-orange-600' },
      ]
    : [
        { label: 'My Applications', value: stats?.total_applications ?? '—', icon: FileText, color: 'bg-blue-50 text-blue-600' },
        { label: 'Pending', value: stats?.pending ?? '—', icon: TrendingUp, color: 'bg-orange-50 text-orange-600' },
        { label: 'Shortlisted', value: stats?.shortlisted ?? '—', icon: Users, color: 'bg-green-50 text-green-600' },
        { label: 'Open Jobs', value: stats?.available_jobs ?? '—', icon: Briefcase, color: 'bg-purple-50 text-purple-600' },
      ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.first_name || user?.username}!
        </h1>
        <p className="text-gray-500 mt-1">
          {isRecruiter ? 'Manage your job postings and review candidates.' : 'Find your next opportunity with AI-powered tools.'}
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{label}</p>
                <p className="text-2xl font-bold mt-1">{value}</p>
              </div>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
                <Icon size={20} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="font-semibold text-lg mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link to="/jobs" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
              <Briefcase size={18} className="text-brand-600" />
              <span className="text-sm font-medium">Browse Job Listings</span>
            </Link>
            <Link to="/resumes" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
              <FileText size={18} className="text-brand-600" />
              <span className="text-sm font-medium">Manage Resumes</span>
            </Link>
            <Link to="/ai-tools" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
              <Sparkles size={18} className="text-brand-600" />
              <span className="text-sm font-medium">AI Career Tools</span>
            </Link>
            {isRecruiter && (
              <Link to="/jobs/post" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <Briefcase size={18} className="text-brand-600" />
                <span className="text-sm font-medium">Post a New Job</span>
              </Link>
            )}
          </div>
        </div>
        <div className="card p-6">
          <h2 className="font-semibold text-lg mb-4">AI Features</h2>
          <ul className="space-y-3 text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <Sparkles size={16} className="text-brand-500 mt-0.5 shrink-0" />
              <span><strong>Resume Analysis</strong> — Extract skills, education, and ATS score from your resume.</span>
            </li>
            <li className="flex items-start gap-2">
              <Sparkles size={16} className="text-brand-500 mt-0.5 shrink-0" />
              <span><strong>Job Matching</strong> — Get AI-powered fit scores against job descriptions.</span>
            </li>
            <li className="flex items-start gap-2">
              <Sparkles size={16} className="text-brand-500 mt-0.5 shrink-0" />
              <span><strong>Cover Letters</strong> — Generate personalized cover letters in seconds.</span>
            </li>
            <li className="flex items-start gap-2">
              <Sparkles size={16} className="text-brand-500 mt-0.5 shrink-0" />
              <span><strong>Interview Prep</strong> — Practice with AI-generated interview questions.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
