"""Build browser catalog from public per-broker YAML files."""
from pathlib import Path
import json
from erase import registry
data = json.dumps(list(registry().values()), ensure_ascii=False, indent=2)
Path(__file__).with_name("brokers.js").write_text(
    "/* Generated public routes. No personal records. */\nwindow.PRIVACY_BROKERS = " + data + ";\n", encoding="utf-8"
)
