from django.urls import path

from .views import (
    CoverLetterAPIView,
    InterviewQuestionsAPIView,
    JobMatchAPIView,
    ResumeAnalyzeAPIView,
)

urlpatterns = [
    path("analyze-resume/", ResumeAnalyzeAPIView.as_view(), name="ai-analyze-resume"),
    path("match-job/", JobMatchAPIView.as_view(), name="ai-match-job"),
    path("cover-letter/", CoverLetterAPIView.as_view(), name="ai-cover-letter"),
    path("interview-questions/", InterviewQuestionsAPIView.as_view(), name="ai-interview-questions"),
]
