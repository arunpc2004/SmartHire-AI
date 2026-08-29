import { Link } from 'react-router-dom'
import { Sparkles, Brain, Target, FileSearch, ArrowRight } from 'lucide-react'

const features = [
  { icon: Brain, title: 'AI Resume Analysis', desc: 'Parse resumes, extract skills, and get ATS compatibility scores powered by GenAI.' },
  { icon: Target, title: 'Smart Job Matching', desc: 'Match candidates to roles with AI-driven skill gap analysis and fit scoring.' },
  { icon: FileSearch, title: 'Cover Letter Generator', desc: 'Generate tailored cover letters that highlight your strongest qualifications.' },
  { icon: Sparkles, title: 'Interview Prep', desc: 'Get AI-generated interview questions customized to each job description.' },
]

const tech = ['Python', 'Django', 'React', 'DRF', 'SQL', 'OpenAI', 'Tailwind CSS', 'JWT Auth']

export default function Landing() {
  return (
    <div className="min-h-screen">
      <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <span className="text-2xl font-bold text-brand-700">SmartHire AI</span>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-secondary text-sm">Sign In</Link>
          <Link to="/register" className="btn-primary text-sm">Get Started</Link>
        </div>
      </nav>

      <section className="max-w-7xl mx-auto px-6 py-20 text-center">
        <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
          <Sparkles size={16} /> Powered by Generative AI
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-gray-900 mb-6">
          Hire Smarter with<br />
          <span className="text-brand-600">AI-Driven Recruitment</span>
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-10">
          SmartHire AI is a full-stack recruitment platform that leverages Generative AI
          to analyze resumes, match candidates, generate cover letters, and prepare interview questions.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link to="/register" className="btn-primary text-base px-6 py-3 flex items-center gap-2">
            Start Free <ArrowRight size={18} />
          </Link>
          <Link to="/jobs" className="btn-secondary text-base px-6 py-3">Browse Jobs</Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Platform Features</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card p-6 hover:shadow-md transition-shadow">
              <div className="w-10 h-10 bg-brand-100 rounded-lg flex items-center justify-center mb-4">
                <Icon size={20} className="text-brand-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
              <p className="text-sm text-gray-600">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-bold mb-6">Built With Modern Tech Stack</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {tech.map((t) => (
              <span key={t} className="bg-gray-800 px-4 py-2 rounded-lg text-sm font-medium">{t}</span>
            ))}
          </div>
        </div>
      </section>

      <footer className="text-center py-8 text-sm text-gray-500">
        &copy; 2026 SmartHire AI. Portfolio project demonstrating Full Stack + GenAI skills.
      </footer>
    </div>
  )
}
