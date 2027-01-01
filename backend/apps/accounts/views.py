from django.contrib.auth import authenticate, login, logout
from django.middleware.csrf import get_token
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.common.errors import DomainError

from .serializers import LoginSerializer, RegisterSerializer, SessionSerializer, UserSerializer
from .throttling import AccountThrottle


def session_payload(request, user):
    return SessionSerializer({"user": user, "csrf_token": get_token(request)}).data


class SessionView(APIView):
    """Who is signed in, together with the CSRF token every later write needs."""

    @extend_schema(responses=SessionSerializer)
    def get(self, request):
        return Response(session_payload(request, request.user if request.user.is_authenticated else None))


# DRF only checks CSRF for people who are already signed in; signing in needs the check as well
@method_decorator(csrf_protect, name="dispatch")
class CredentialsView(APIView):
    """Shared steps of signing in and signing up: validate, find the user, open the session."""

    throttle_scope = "auth"
    serializer_class = None
    success_status = status.HTTP_200_OK

    def get_user(self, serializer):
        raise NotImplementedError

    @extend_schema(responses=SessionSerializer)
    def post(self, request):
        serializer = self.serializer_class(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = self.get_user(serializer)
        login(request, user)
        # login() rotates the token, so the client gets the new one right away
        return Response(session_payload(request, user), status=self.success_status)


class LoginView(CredentialsView):
    serializer_class = LoginSerializer
    throttle_classes = [*CredentialsView.throttle_classes, AccountThrottle]

    def get_user(self, serializer):
        user = authenticate(self.request, **serializer.validated_data)
        if user is None:
            raise DomainError("شماره یا رمز درست نیست.")
        return user


class RegisterView(CredentialsView):
    serializer_class = RegisterSerializer
    success_status = status.HTTP_201_CREATED

    def get_user(self, serializer):
        user = serializer.save()
        user.backend = "django.contrib.auth.backends.ModelBackend"
        return user


class LogoutView(APIView):
    @extend_schema(request=None, responses={204: None})
    def post(self, request):
        logout(request)
        return Response(status=status.HTTP_204_NO_CONTENT)


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(request=UserSerializer, responses=UserSerializer)
    def patch(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
