def display_name(name: str) -> str:
    """Collapse whitespace and show a useful label for an empty name."""
    clean_name = " ".join(name.split())
    return clean_name[:48].rstrip() or "Гость"
