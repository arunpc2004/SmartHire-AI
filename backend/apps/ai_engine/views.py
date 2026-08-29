from rest_framework import serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.jobs.models import Job
from apps.resumes.models import Resume

from .services import (
    analyze_resume,
    generate_cover_letter,
    generate_interview_questions,
    match_job,
)


class ResumeAnalyzeRequestSerializer(serializers.Serializer):
    resume_id = serializers.IntegerField(required=False)
    resume_text = serializers.CharField(required=False, allow_blank=True)

    def validate(self, attrs):
        if not attrs.get("resume_id") and not attrs.get("resume_text"):
            raise serializers.ValidationError("Provide resume_id or resume_text.")
        return attrs


class JobMatchRequestSerializer(serializers.Serializer):
    resume_id = serializers.IntegerField(required=False)
    resume_text = serializers.CharField(required=False, allow_blank=True)
    job_id = serializers.IntegerField(required=False)
    job_title = serializers.CharField(required=False)
    job_description = serializers.CharField(required=False)
    skills_required = serializers.ListField(child=serializers.CharField(), required=False)

    def validate(self, attrs):
        has_resume = attrs.get("resume_id") or attrs.get("resume_text")
        has_job = attrs.get("job_id") or (attrs.get("job_title") and attrs.get("job_description"))
        if not has_resume:
            raise serializers.ValidationError("Provide resume_id or resume_text.")
        if not has_job:
            raise serializers.ValidationError("Provide job_id or job_title + job_description.")
        return attrs


class CoverLetterRequestSerializer(serializers.Serializer):
    resume_id = serializers.IntegerField(required=False)
    resume_text = serializers.CharField(required=False, allow_blank=True)
    job_id = serializers.IntegerField(required=False)
    job_title = serializers.CharField(required=False)
    company = serializers.CharField(required=False)
    job_description = serializers.CharField(required=False)

    def validate(self, attrs):
        has_resume = attrs.get("resume_id") or attrs.get("resume_text")
        has_job = attrs.get("job_id") or (attrs.get("job_title") and attrs.get("company"))
        if not has_resume or not has_job:
            raise serializers.ValidationError(
                "Provide resume (id or text) and job (id or title+company)."
            )
        return attrs


class InterviewQuestionsRequestSerializer(serializers.Serializer):
    job_id = serializers.IntegerField(required=False)
    job_title = serializers.CharField(required=False)
    job_description = serializers.CharField(required=False)
    difficulty = serializers.ChoiceField(
        choices=["easy", "medium", "hard", "mixed"], default="mixed"
    )

    def validate(self, attrs):
        if not attrs.get("job_id") and not (attrs.get("job_title") and attrs.get("job_description")):
            raise serializers.ValidationError("Provide job_id or job_title + job_description.")
        return attrs


def _get_resume_text(user, resume_id=None, resume_text=None):
    if resume_id:
        resume = Resume.objects.get(pk=resume_id, user=user)
        return resume.raw_text, resume
    return resume_text, None


def _get_job_data(job_id=None, **kwargs):
    if job_id:
        job = Job.objects.get(pk=job_id)
        return job.title, job.company, job.description, job.skills_required
    return (
        kwargs.get("job_title", ""),
        kwargs.get("company", ""),
        kwargs.get("job_description", ""),
        kwargs.get("skills_required", []),
    )


class ResumeAnalyzeAPIView(APIView):
    def post(self, request):
        ser = ResumeAnalyzeRequestSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        text, resume = _get_resume_text(
            request.user,
            ser.validated_data.get("resume_id"),
            ser.validated_data.get("resume_text"),
        )
        if not text:
            return Response({"detail": "Resume has no content."}, status=status.HTTP_400_BAD_REQUEST)
        result = analyze_resume(text)
        if resume:
            resume.skills = result.get("skills", [])
            resume.experience_years = result.get("experience_years")
            resume.education = result.get("education", [])
            resume.ai_summary = result.get("summary", "")
            resume.ats_score = result.get("ats_score")
            resume.parsed_data = result.get("parsed_data", {})
            resume.save()
        return Response(result)


class JobMatchAPIView(APIView):
    def post(self, request):
        ser = JobMatchRequestSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        d = ser.validated_data
        text, _ = _get_resume_text(request.user, d.get("resume_id"), d.get("resume_text"))
        title, _, description, skills = _get_job_data(
            d.get("job_id"),
            job_title=d.get("job_title"),
            job_description=d.get("job_description"),
            skills_required=d.get("skills_required", []),
        )
        result = match_job(text, title, description, skills)
        return Response(result)


class CoverLetterAPIView(APIView):
    def post(self, request):
        ser = CoverLetterRequestSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        d = ser.validated_data
        text, _ = _get_resume_text(request.user, d.get("resume_id"), d.get("resume_text"))
        title, company, description, _ = _get_job_data(
            d.get("job_id"),
            job_title=d.get("job_title"),
            company=d.get("company"),
            job_description=d.get("job_description"),
        )
        result = generate_cover_letter(text, title, company, description)
        return Response(result)


class InterviewQuestionsAPIView(APIView):
    def post(self, request):
        ser = InterviewQuestionsRequestSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        d = ser.validated_data
        title, _, description, _ = _get_job_data(
            d.get("job_id"),
            job_title=d.get("job_title"),
            job_description=d.get("job_description"),
        )
        result = generate_interview_questions(title, description, d.get("difficulty", "mixed"))
        return Response(result)
