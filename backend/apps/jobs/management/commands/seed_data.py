from django.core.management.base import BaseCommand

from apps.jobs.models import Job
from apps.users.models import User


class Command(BaseCommand):
    help = "Seed the database with demo users and job listings."

    def handle(self, *args, **options):
        recruiter, created = User.objects.get_or_create(
            username="recruiter",
            defaults={
                "email": "recruiter@smarthire.ai",
                "first_name": "Sarah",
                "last_name": "Johnson",
                "role": User.Role.RECRUITER,
                "company": "TechCorp Inc.",
            },
        )
        if created:
            recruiter.set_password("demo1234")
            recruiter.save()
            self.stdout.write(self.style.SUCCESS("Created recruiter user (recruiter / demo1234)"))

        seeker, created = User.objects.get_or_create(
            username="jobseeker",
            defaults={
                "email": "seeker@smarthire.ai",
                "first_name": "Alex",
                "last_name": "Chen",
                "role": User.Role.JOB_SEEKER,
            },
        )
        if created:
            seeker.set_password("demo1234")
            seeker.save()
            self.stdout.write(self.style.SUCCESS("Created job seeker user (jobseeker / demo1234)"))

        jobs_data = [
            {
                "title": "Junior Python Developer",
                "company": "TechCorp Inc.",
                "location": "Remote",
                "job_type": "remote",
                "experience_level": "entry",
                "salary_min": 55000,
                "salary_max": 75000,
                "description": (
                    "Join our backend team to build scalable APIs and data pipelines. "
                    "You will work with Django, PostgreSQL, and cloud services."
                ),
                "requirements": (
                    "Bachelor's in CS or equivalent. 0-2 years experience. "
                    "Strong Python fundamentals. Familiarity with REST APIs."
                ),
                "skills_required": ["Python", "Django", "SQL", "Git", "REST API"],
            },
            {
                "title": "React Frontend Developer",
                "company": "DesignHub",
                "location": "New York, NY",
                "job_type": "full_time",
                "experience_level": "mid",
                "salary_min": 80000,
                "salary_max": 110000,
                "description": (
                    "Build beautiful, responsive web applications using React.js. "
                    "Collaborate with designers and backend engineers."
                ),
                "requirements": (
                    "2+ years React experience. Proficiency in HTML, CSS, JavaScript. "
                    "Experience with state management and REST API integration."
                ),
                "skills_required": ["React", "JavaScript", "HTML", "CSS", "TypeScript"],
            },
            {
                "title": "Full Stack Developer Intern",
                "company": "StartupXYZ",
                "location": "San Francisco, CA",
                "job_type": "internship",
                "experience_level": "entry",
                "salary_min": 25,
                "salary_max": 35,
                "description": (
                    "Summer internship working on our hiring platform. "
                    "Gain hands-on experience with Django, React, and AI integration."
                ),
                "requirements": (
                    "Currently enrolled in CS program. Basic Python and JavaScript knowledge. "
                    "Eagerness to learn and contribute."
                ),
                "skills_required": ["Python", "JavaScript", "React", "Django", "Git"],
            },
            {
                "title": "AI/ML Engineer",
                "company": "DataMind AI",
                "location": "Austin, TX",
                "job_type": "full_time",
                "experience_level": "senior",
                "salary_min": 120000,
                "salary_max": 160000,
                "description": (
                    "Design and deploy ML models for NLP and recommendation systems. "
                    "Work with LLMs, embeddings, and production ML pipelines."
                ),
                "requirements": (
                    "MS/PhD in ML or 4+ years industry experience. "
                    "Proficiency in Python, PyTorch/TensorFlow, and MLOps."
                ),
                "skills_required": ["Python", "Machine Learning", "AWS", "Docker", "SQL"],
            },
            {
                "title": "DevOps Engineer",
                "company": "CloudScale",
                "location": "Remote",
                "job_type": "remote",
                "experience_level": "mid",
                "salary_min": 90000,
                "salary_max": 130000,
                "description": (
                    "Manage CI/CD pipelines, infrastructure as code, and cloud deployments. "
                    "Ensure high availability and security of production systems."
                ),
                "requirements": (
                    "3+ years DevOps/SRE experience. AWS or GCP certified preferred. "
                    "Experience with Docker, Kubernetes, and Terraform."
                ),
                "skills_required": ["AWS", "Docker", "CI/CD", "Linux", "Python"],
            },
        ]

        for data in jobs_data:
            Job.objects.get_or_create(
                title=data["title"],
                company=data["company"],
                defaults={**data, "posted_by": recruiter},
            )

        self.stdout.write(self.style.SUCCESS(f"Seeded {len(jobs_data)} job listings."))
