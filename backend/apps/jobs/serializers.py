from rest_framework import serializers

from apps.users.serializers import UserSerializer

from .models import Job, JobApplication


class JobSerializer(serializers.ModelSerializer):
    posted_by_name = serializers.CharField(source="posted_by.username", read_only=True)

    class Meta:
        model = Job
        fields = (
            "id",
            "title",
            "company",
            "location",
            "job_type",
            "experience_level",
            "salary_min",
            "salary_max",
            "description",
            "requirements",
            "skills_required",
            "posted_by",
            "posted_by_name",
            "is_active",
            "application_count",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "posted_by", "application_count", "created_at", "updated_at")


class JobApplicationSerializer(serializers.ModelSerializer):
    job_title = serializers.CharField(source="job.title", read_only=True)
    company = serializers.CharField(source="job.company", read_only=True)
    applicant_name = serializers.CharField(source="applicant.username", read_only=True)

    class Meta:
        model = JobApplication
        fields = (
            "id",
            "job",
            "job_title",
            "company",
            "applicant",
            "applicant_name",
            "cover_letter",
            "resume",
            "match_score",
            "status",
            "notes",
            "applied_at",
            "updated_at",
        )
        read_only_fields = ("id", "applicant", "match_score", "applied_at", "updated_at")


class JobApplicationCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobApplication
        fields = ("job", "cover_letter", "resume")

    def validate_job(self, job):
        if not job.is_active:
            raise serializers.ValidationError("This job is no longer accepting applications.")
        return job

    def validate(self, attrs):
        request = self.context["request"]
        if JobApplication.objects.filter(job=attrs["job"], applicant=request.user).exists():
            raise serializers.ValidationError("You have already applied to this job.")
        return attrs

    def create(self, validated_data):
        validated_data["applicant"] = self.context["request"].user
        application = super().create(validated_data)
        job = application.job
        job.application_count = job.applications.count()
        job.save(update_fields=["application_count"])
        return application
