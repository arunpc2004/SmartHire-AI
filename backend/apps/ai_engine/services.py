import json
import logging
import re

from django.conf import settings

logger = logging.getLogger(__name__)


def _get_openai_client():
    """Return OpenAI client if API key is configured."""
    api_key = getattr(settings, "OPENAI_API_KEY", "")
    if not api_key or api_key.startswith("sk-your"):
        return None
    try:
        from openai import OpenAI
        return OpenAI(api_key=api_key)
    except Exception as exc:
        logger.warning("OpenAI client init failed: %s", exc)
        return None


def _call_llm(system_prompt: str, user_prompt: str) -> str | None:
    """Call OpenAI chat completion; return None if unavailable."""
    client = _get_openai_client()
    if not client:
        return None
    try:
        response = client.chat.completions.create(
            model=getattr(settings, "OPENAI_MODEL", "gpt-4o-mini"),
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.3,
            max_tokens=2000,
        )
        return response.choices[0].message.content
    except Exception as exc:
        logger.error("OpenAI API error: %s", exc)
        return None


def _parse_json_response(text: str) -> dict:
    """Extract JSON from LLM response, handling markdown fences."""
    if not text:
        return {}
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        return {}


# ── Demo / fallback helpers ──────────────────────────────────────────

COMMON_SKILLS = [
    "Python", "JavaScript", "React", "Django", "SQL", "Git", "REST API",
    "HTML", "CSS", "Node.js", "AWS", "Docker", "Machine Learning",
    "Communication", "Problem Solving", "Agile", "TypeScript", "Java",
    "PostgreSQL", "MongoDB", "CI/CD", "Linux", "Data Analysis",
]

SKILL_KEYWORDS = {s.lower(): s for s in COMMON_SKILLS}


def _extract_skills_fallback(text: str) -> list[str]:
    found = []
    lower = text.lower()
    for keyword, display in SKILL_KEYWORDS.items():
        if keyword in lower and display not in found:
            found.append(display)
    return found[:15]


def _estimate_experience(text: str) -> float:
    years = re.findall(r"(\d+)\+?\s*years?", text, re.IGNORECASE)
    if years:
        return float(max(int(y) for y in years))
    return 1.0


def _demo_resume_analysis(text: str) -> dict:
    skills = _extract_skills_fallback(text)
    exp = _estimate_experience(text)
    score = min(95, 50 + len(skills) * 3 + int(exp) * 2)
    return {
        "parsed_data": {"mode": "demo", "word_count": len(text.split())},
        "skills": skills,
        "experience_years": exp,
        "education": [{"degree": "Detected from resume", "institution": "See uploaded file"}],
        "summary": (
            f"Experienced professional with approximately {exp:.0f} year(s) of experience. "
            f"Key skills identified: {', '.join(skills[:5]) or 'general competencies'}."
        ),
        "ats_score": float(score),
        "suggestions": [
            "Add quantifiable achievements (e.g., 'Increased sales by 20%').",
            "Include relevant keywords from the job description.",
            "Use a clean, ATS-friendly format without tables or graphics.",
            "List technical skills in a dedicated section.",
        ],
    }


# ── Public API ─────────────────────────────────────────────────────

RESUME_SYSTEM = (
    "You are an expert ATS resume analyzer. Analyze the resume and return ONLY valid JSON with keys: "
    "skills (array of strings), experience_years (number), education (array of {degree, institution}), "
    "summary (string, 2-3 sentences), ats_score (number 0-100), suggestions (array of improvement tips)."
)

MATCH_SYSTEM = (
    "You are a hiring AI. Compare the candidate resume with the job description. "
    "Return ONLY valid JSON with keys: match_score (0-100), matched_skills (array), "
    "missing_skills (array), strengths (array), gaps (array), recommendation (string)."
)

COVER_LETTER_SYSTEM = (
    "You are a professional career coach. Write a compelling, personalized cover letter. "
    "Return ONLY valid JSON with keys: cover_letter (string), highlights (array of key points used)."
)

INTERVIEW_SYSTEM = (
    "You are a senior technical interviewer. Generate interview questions. "
    "Return ONLY valid JSON with keys: questions (array of {question, category, difficulty, tips})."
)


def analyze_resume(resume_text: str) -> dict:
    result = _call_llm(RESUME_SYSTEM, f"Analyze this resume:\n\n{resume_text[:6000]}")
    if result:
        parsed = _parse_json_response(result)
        if parsed:
            return {
                "parsed_data": {"mode": "ai", "model": settings.OPENAI_MODEL},
                "skills": parsed.get("skills", []),
                "experience_years": parsed.get("experience_years"),
                "education": parsed.get("education", []),
                "summary": parsed.get("summary", ""),
                "ats_score": parsed.get("ats_score"),
                "suggestions": parsed.get("suggestions", []),
            }
    return _demo_resume_analysis(resume_text)


def match_job(resume_text: str, job_title: str, job_description: str, required_skills: list) -> dict:
    prompt = (
        f"Job Title: {job_title}\n"
        f"Required Skills: {', '.join(required_skills)}\n"
        f"Job Description:\n{job_description[:3000]}\n\n"
        f"Candidate Resume:\n{resume_text[:4000]}"
    )
    result = _call_llm(MATCH_SYSTEM, prompt)
    if result:
        parsed = _parse_json_response(result)
        if parsed:
            return parsed

    # Demo fallback
    resume_skills = set(s.lower() for s in _extract_skills_fallback(resume_text))
    req_skills = [s for s in required_skills if s]
    matched = [s for s in req_skills if s.lower() in resume_skills]
    missing = [s for s in req_skills if s.lower() not in resume_skills]
    score = int((len(matched) / max(len(req_skills), 1)) * 100) if req_skills else 65
    return {
        "match_score": score,
        "matched_skills": matched,
        "missing_skills": missing,
        "strengths": [f"Strong match on {s}" for s in matched[:3]],
        "gaps": [f"Consider adding experience with {s}" for s in missing[:3]],
        "recommendation": (
            "Good fit — highlight matched skills in your application."
            if score >= 60
            else "Partial fit — upskill on missing areas before applying."
        ),
    }


def generate_cover_letter(
    resume_text: str, job_title: str, company: str, job_description: str
) -> dict:
    prompt = (
        f"Write a cover letter for:\n"
        f"Position: {job_title} at {company}\n"
        f"Job Description:\n{job_description[:3000]}\n\n"
        f"Candidate Resume:\n{resume_text[:4000]}"
    )
    result = _call_llm(COVER_LETTER_SYSTEM, prompt)
    if result:
        parsed = _parse_json_response(result)
        if parsed:
            return parsed

    return {
        "cover_letter": (
            f"Dear Hiring Manager,\n\n"
            f"I am writing to express my strong interest in the {job_title} position at {company}. "
            f"With a proven track record in relevant technologies and a passion for delivering "
            f"high-quality solutions, I am confident I would be a valuable addition to your team.\n\n"
            f"My experience aligns well with the requirements outlined in your job posting. "
            f"I have demonstrated expertise in key areas and am eager to contribute to {company}'s "
            f"continued success.\n\n"
            f"I would welcome the opportunity to discuss how my background and skills can benefit "
            f"your organization. Thank you for considering my application.\n\n"
            f"Sincerely,\n[Your Name]"
        ),
        "highlights": [
            f"Tailored for {job_title} at {company}",
            "Professional tone with clear value proposition",
            "References key resume qualifications",
        ],
    }


def generate_interview_questions(
    job_title: str, job_description: str, difficulty: str = "mixed"
) -> dict:
    prompt = (
        f"Generate 8 interview questions for a {job_title} role.\n"
        f"Difficulty: {difficulty}\n"
        f"Job Description:\n{job_description[:3000]}"
    )
    result = _call_llm(INTERVIEW_SYSTEM, prompt)
    if result:
        parsed = _parse_json_response(result)
        if parsed.get("questions"):
            return parsed

    return {
        "questions": [
            {
                "question": f"Tell me about your experience relevant to the {job_title} role.",
                "category": "Behavioral",
                "difficulty": "Easy",
                "tips": "Use the STAR method: Situation, Task, Action, Result.",
            },
            {
                "question": "Describe a challenging project you worked on and how you overcame obstacles.",
                "category": "Behavioral",
                "difficulty": "Medium",
                "tips": "Focus on your specific contributions and measurable outcomes.",
            },
            {
                "question": "How do you stay current with industry trends and new technologies?",
                "category": "General",
                "difficulty": "Easy",
                "tips": "Mention courses, side projects, conferences, or communities.",
            },
            {
                "question": "Walk me through your approach to debugging a production issue.",
                "category": "Technical",
                "difficulty": "Medium",
                "tips": "Describe systematic troubleshooting steps.",
            },
            {
                "question": "How would you design a scalable system for handling high traffic?",
                "category": "System Design",
                "difficulty": "Hard",
                "tips": "Discuss load balancing, caching, and database scaling.",
            },
            {
                "question": "Describe a time you had to learn a new technology quickly for a project.",
                "category": "Behavioral",
                "difficulty": "Medium",
                "tips": "Highlight adaptability and self-directed learning.",
            },
            {
                "question": "What is your experience with version control and collaborative development?",
                "category": "Technical",
                "difficulty": "Easy",
                "tips": "Mention Git workflows, PR reviews, and branching strategies.",
            },
            {
                "question": "Where do you see yourself in 3-5 years, and how does this role fit?",
                "category": "Career Goals",
                "difficulty": "Easy",
                "tips": "Align your goals with the company's growth trajectory.",
            },
        ],
    }
