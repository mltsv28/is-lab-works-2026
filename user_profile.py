def display_name(name: str) -> str:
    """Collapse whitespace and show a useful label for an empty name."""
    return " ".join(name.split()) or "Гость"
