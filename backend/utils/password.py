import hashlib
import hmac
import os
import secrets
import string


def hash_password(password: str) -> str:
    """Hash a password using PBKDF2-HMAC-SHA512, compatible with the Node.js implementation."""
    salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha512", password.encode(), salt.encode(), 10000, dklen=64)
    hashed = dk.hex()
    return f"{salt}:{hashed}"


def verify_password(password: str, stored_hash: str) -> bool:
    """Verify a password against a PBKDF2-HMAC-SHA512 hash."""
    parts = stored_hash.split(":")
    if len(parts) != 2:
        return False
    salt, stored = parts
    dk = hashlib.pbkdf2_hmac("sha512", password.encode(), salt.encode(), 10000, dklen=64)
    computed = dk.hex()
    return hmac.compare_digest(computed, stored)


def generate_secure_password() -> str:
    """Generate a cryptographically secure password that satisfies policy (8-16 chars, uppercase, special)."""
    upper = string.ascii_uppercase
    lower = string.ascii_lowercase
    digits = string.digits
    special = "!@#$%^&*()_+-="
    all_chars = upper + lower + digits + special

    required = [
        secrets.choice(upper),
        secrets.choice(special),
        secrets.choice(digits),
    ]
    rest = [secrets.choice(all_chars) for _ in range(9)]
    combined = required + rest

    # Shuffle in-place using Fisher-Yates
    for i in range(len(combined) - 1, 0, -1):
        j = secrets.randbelow(i + 1)
        combined[i], combined[j] = combined[j], combined[i]

    return "".join(combined)
