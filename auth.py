def validate_login(login: str) -> bool:
    """Check that the demo login has 3 to 32 ASCII identifier characters."""
    login = login.strip()
    return 3 <= len(login) <= 32 and all(
        c.isascii() and (c.isalnum() or c in "._-") for c in login
    )
