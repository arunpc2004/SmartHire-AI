from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Job, JobApplication
from .serializers import (
    JobApplicationCreateSerializer,
    JobApplicationSerializer,
    JobSerializer,
)


class JobListCreateView(generics.ListCreateAPIView):
    serializer_class = JobSerializer
    search_fields = ["title", "company", "location", "description"]
    ordering_fields = ["created_at", "title", "salary_max"]

    def get_permissions(self):
        if self.request.method == "GET":
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        queryset = Job.objects.filter(is_active=True)
        job_type = self.request.query_params.get("job_type")
        experience = self.request.query_params.get("experience_level")
        location = self.request.query_params.get("location")

        if job_type:
            queryset = queryset.filter(job_type=job_type)
        if experience:
            queryset = queryset.filter(experience_level=experience)
        if location:
            queryset = queryset.filter(location__icontains=location)
        return queryset

    def perform_create(self, serializer):
        if not self.request.user.is_recruiter:
            raise permissions.PermissionDenied("Only recruiters can post jobs.")
        serializer.save(posted_by=self.request.user)


class JobDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Job.objects.all()
    serializer_class = JobSerializer

    def get_permissions(self):
        if self.request.method == "GET":
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def perform_update(self, serializer):
        if self.get_object().posted_by != self.request.user and not self.request.user.is_staff:
            raise permissions.PermissionDenied("You can only edit your own job postings.")
        serializer.save()

    def perform_destroy(self, instance):
        if instance.posted_by != self.request.user and not self.request.user.is_staff:
            raise permissions.PermissionDenied("You can only delete your own job postings.")
        instance.is_active = False
        instance.save()


class JobApplicationListCreateView(generics.ListCreateAPIView):
    def get_serializer_class(self):
        if self.request.method == "POST":
            return JobApplicationCreateSerializer
        return JobApplicationSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_recruiter:
            return JobApplication.objects.filter(job__posted_by=user)
        return JobApplication.objects.filter(applicant=user)


class JobApplicationDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = JobApplicationSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_recruiter:
            return JobApplication.objects.filter(job__posted_by=user)
        return JobApplication.objects.filter(applicant=user)

    def patch(self, request, *args, **kwargs):
        application = self.get_object()
        if not request.user.is_recruiter:
            return Response(
                {"detail": "Only recruiters can update application status."},
                status=status.HTTP_403_FORBIDDEN,
            )
        status_value = request.data.get("status")
        notes = request.data.get("notes")
        if status_value:
            application.status = status_value
        if notes is not None:
            application.notes = notes
        application.save()
        return Response(JobApplicationSerializer(application).data)


class DashboardStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        if user.is_recruiter:
            jobs = Job.objects.filter(posted_by=user)
            applications = JobApplication.objects.filter(job__posted_by=user)
            return Response({
                "role": "recruiter",
                "total_jobs": jobs.count(),
                "active_jobs": jobs.filter(is_active=True).count(),
                "total_applications": applications.count(),
                "pending_applications": applications.filter(status="pending").count(),
                "shortlisted": applications.filter(status="shortlisted").count(),
            })
        return Response({
            "role": "job_seeker",
            "total_applications": JobApplication.objects.filter(applicant=user).count(),
            "pending": JobApplication.objects.filter(applicant=user, status="pending").count(),
            "shortlisted": JobApplication.objects.filter(applicant=user, status="shortlisted").count(),
            "available_jobs": Job.objects.filter(is_active=True).count(),
        })
