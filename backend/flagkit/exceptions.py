class FeatureFlagError(Exception):
    """Base exception for the SDK."""


class APIConnectionError(FeatureFlagError):
    """Raised when the API cannot be reached."""


class FlagNotFoundError(FeatureFlagError):
    """Raised when a requested flag does not exist."""


class InvalidConfigurationError(FeatureFlagError):
    """Raised when the client configuration is invalid."""