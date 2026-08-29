from django.urls import path

from .views import ResumeAnalyzeView, ResumeDetailView, ResumeListCreateView

urlpatterns = [
    path("", ResumeListCreateView.as_view(), name="resume-list"),
    path("<int:pk>/", ResumeDetailView.as_view(), name="resume-detail"),
    path("<int:pk>/analyze/", ResumeAnalyzeView.as_view(), name="resume-analyze"),
]
