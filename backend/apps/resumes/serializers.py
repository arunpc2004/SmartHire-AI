from docx import Document
from PyPDF2 import PdfReader
from rest_framework import serializers

from .models import Resume


def extract_text_from_file(file):
    """Extract plain text from PDF or DOCX uploads."""
    name = file.name.lower()
    if name.endswith(".pdf"):
        reader = PdfReader(file)
        return "\n".join(page.extract_text() or "" for page in reader.pages)
    if name.endswith(".docx"):
        doc = Document(file)
        return "\n".join(p.text for p in doc.paragraphs)
    if name.endswith(".txt"):
        return file.read().decode("utf-8", errors="ignore")
    raise serializers.ValidationError("Unsupported file type. Use PDF, DOCX, or TXT.")


class ResumeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Resume
        fields = (
            "id",
            "title",
            "file",
            "raw_text",
            "parsed_data",
            "skills",
            "experience_years",
            "education",
            "ai_summary",
            "ats_score",
            "is_primary",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "parsed_data",
            "skills",
            "experience_years",
            "education",
            "ai_summary",
            "ats_score",
            "created_at",
            "updated_at",
        )


class ResumeCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Resume
        fields = ("title", "file", "raw_text", "is_primary")

    def validate(self, attrs):
        if not attrs.get("file") and not attrs.get("raw_text"):
            raise serializers.ValidationError(
                "Provide either a file upload or raw text content."
            )
        return attrs

    def create(self, validated_data):
        validated_data["user"] = self.context["request"].user
        file = validated_data.get("file")
        if file and not validated_data.get("raw_text"):
            file.seek(0)
            validated_data["raw_text"] = extract_text_from_file(file)
            file.seek(0)
        return super().create(validated_data)
