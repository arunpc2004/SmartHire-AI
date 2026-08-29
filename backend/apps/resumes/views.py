from rest_framework import generics
from rest_framework.response import Response

from apps.ai_engine.services import analyze_resume

from .models import Resume
from .serializers import ResumeCreateSerializer, ResumeSerializer


class ResumeListCreateView(generics.ListCreateAPIView):
    def get_serializer_class(self):
        if self.request.method == "POST":
            return ResumeCreateSerializer
        return ResumeSerializer

    def get_queryset(self):
        return Resume.objects.filter(user=self.request.user)


class ResumeDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ResumeSerializer

    def get_queryset(self):
        return Resume.objects.filter(user=self.request.user)


class ResumeAnalyzeView(generics.GenericAPIView):
    serializer_class = ResumeSerializer

    def get_queryset(self):
        return Resume.objects.filter(user=self.request.user)

    def post(self, request, pk):
        resume = self.get_object()
        if not resume.raw_text:
            return Response(
                {"detail": "Resume has no text content to analyze."},
                status=400,
            )
        result = analyze_resume(resume.raw_text)
        resume.parsed_data = result.get("parsed_data", {})
        resume.skills = result.get("skills", [])
        resume.experience_years = result.get("experience_years")
        resume.education = result.get("education", [])
        resume.ai_summary = result.get("summary", "")
        resume.ats_score = result.get("ats_score")
        resume.save()
        return Response(ResumeSerializer(resume).data)
