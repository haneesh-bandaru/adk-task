# app/agents/__init__.py

# Only export the registry so it's accessible
from .registry import AGENT_REGISTRY, register_agent

__all__ = ["AGENT_REGISTRY", "register_agent"]