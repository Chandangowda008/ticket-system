from rest_framework import serializers
from .models import Ticket


class TicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = ['id', 'title', 'description', 'category', 'priority', 'status', 'created_at']
        read_only_fields = ['id', 'created_at']
    
    def validate_category(self, value):
        valid_categories = dict(Ticket.CATEGORY_CHOICES).keys()
        if value not in valid_categories:
            raise serializers.ValidationError(f"Invalid category: {value}")
        return value
    
    def validate_priority(self, value):
        valid_priorities = dict(Ticket.PRIORITY_CHOICES).keys()
        if value not in valid_priorities:
            raise serializers.ValidationError(f"Invalid priority: {value}")
        return value
    
    def validate_status(self, value):
        valid_statuses = dict(Ticket.STATUS_CHOICES).keys()
        if value not in valid_statuses:
            raise serializers.ValidationError(f"Invalid status: {value}")
        return value
    
    def validate_title(self, value):
        if not value or not value.strip():
            raise serializers.ValidationError("Title cannot be empty")
        return value
    
    def validate_description(self, value):
        if not value or not value.strip():
            raise serializers.ValidationError("Description cannot be empty")
        return value


class TicketStatsSerializer(serializers.Serializer):
    total_tickets = serializers.IntegerField()
    open_tickets = serializers.IntegerField()
    avg_tickets_per_day = serializers.FloatField()
    priority_breakdown = serializers.DictField()
    category_breakdown = serializers.DictField()
