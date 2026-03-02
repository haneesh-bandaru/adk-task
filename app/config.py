"""
Centralized application configuration and logging setup.
"""
import logging
from dotenv import load_dotenv

load_dotenv()

# ── Constants ────────────────────────────────────────────────────────
APP_NAME = "blog_writer_app"
DEFAULT_USER_ID = "content-manager-user"

# ── Logging ──────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(name)-18s  %(levelname)-7s  %(message)s",
    datefmt="%H:%M:%S",
)

logger = logging.getLogger("adk_api")
