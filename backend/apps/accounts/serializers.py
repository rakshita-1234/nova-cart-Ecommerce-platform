from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Address

User = get_user_model()

class AddressSerializer(serializers.ModelSerializer):
    postalCode = serializers.CharField(source='postal_code')
    isDefault = serializers.BooleanField(source='is_default')

    class Meta:
        model = Address
        fields = ('id', 'name', 'street', 'city', 'state', 'postalCode', 'country', 'phone', 'isDefault')

    def create(self, validated_data):
        # Handle default address logic
        user = self.context['request'].user
        is_default = validated_data.get('is_default', False)
        if is_default:
            Address.objects.filter(user=user).update(is_default=False)
        return Address.objects.create(user=user, **validated_data)

class UserSerializer(serializers.ModelSerializer):
    createdAt = serializers.DateTimeField(source='created_at', format="%Y-%m-%dT%H:%M:%S.%fZ", read_only=True)
    addresses = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ('id', 'email', 'name', 'role', 'avatar', 'addresses', 'createdAt')

    def get_addresses(self, obj):
        addresses = Address.objects.filter(user=obj)
        return AddressSerializer(addresses, many=True).data

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ('email', 'name', 'password')

    def validate_email(self, value):
        if value:
            email_clean = value.strip()
            if User.objects.filter(email__iexact=email_clean).exists():
                raise serializers.ValidationError("A user with this email already exists.")
            return email_clean
        return value

    def create(self, validated_data):
        user = User.objects.create_user(
            email=validated_data['email'],
            name=validated_data['name'],
            password=validated_data['password']
        )
        return user
