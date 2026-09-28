_queue_enabled = True  # default: auto-queueing is on until toggled off


def get_toggle_state() -> bool:
    """Read side — used by listen_for_song_ending() before queueing."""
    return _queue_enabled


def set_toggle_state(enabled: bool) -> bool:
    """Write side — called from POST /api/toggle."""
    global _queue_enabled
    _queue_enabled = enabled
    return _queue_enabled