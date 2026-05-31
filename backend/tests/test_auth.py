from app.auth import resolve_actor_context
from app.config import Settings


def test_resolve_actor_context_open_mode_uses_form_values() -> None:
    settings = Settings(
        demo_auth_strict=False,
        demo_default_user_id="default_user",
        demo_default_workspace_id="default_ws",
    )
    actor = resolve_actor_context(settings, token=None, requested_user_id="user_01", requested_workspace_id="ws_01")
    assert actor.user_id == "user_01"
    assert actor.workspace_id == "ws_01"
    assert actor.auth_mode == "open_form"


def test_resolve_actor_context_open_mode_uses_defaults_when_missing() -> None:
    settings = Settings(
        demo_auth_strict=False,
        demo_default_user_id="default_user",
        demo_default_workspace_id="default_ws",
    )
    actor = resolve_actor_context(settings, token=None, requested_user_id=None, requested_workspace_id=None)
    assert actor.user_id == "default_user"
    assert actor.workspace_id == "default_ws"
