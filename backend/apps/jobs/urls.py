from django.urls import path

from .views import (
    DashboardStatsView,
    JobApplicationDetailView,
    JobApplicationListCreateView,
    JobDetailView,
    JobListCreateView,
)

urlpatterns = [
    path("", JobListCreateView.as_view(), name="job-list"),
    path("stats/", DashboardStatsView.as_view(), name="dashboard-stats"),
    path("<int:pk>/", JobDetailView.as_view(), name="job-detail"),
    path("applications/", JobApplicationListCreateView.as_view(), name="application-list"),
    path("applications/<int:pk>/", JobApplicationDetailView.as_view(), name="application-detail"),
]
