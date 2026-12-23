"""Chargement des modèles OliveSmart et mise en forme des entrées d'inférence.

Ce module insère la racine du projet OliveSmart dans ``sys.path`` puis réutilise
directement les fonctions existantes (``src.prediction.predict``) sans modifier
le projet source, qui reste en lecture seule.
"""

import json
import os
import sys
import tempfile
from pathlib import Path
from typing import Any, Dict, List, Optional

import pandas as pd

from . import config

# Journées météo attendues par src.data_validation.validate_weather / src.fao56.
WEATHER_COLUMNS = ["tmin", "tmax", "dew", "wind", "solar", "rain", "pressure"]

_bootstrapped = False
_prediction_module = None
_bootstrap_error: Optional[str] = None


def bootstrap() -> Any:
    """Insère OLIVESMART_ROOT dans sys.path et importe les modules OliveSmart.

    Retourne le module ``src.prediction``. Lève ``RuntimeError`` si l'import
    échoue (racine inexistante, dépendance manquante, etc.).
    """
    global _bootstrapped, _prediction_module, _bootstrap_error

    root = str(config.ROOT)
    if root not in sys.path:
        sys.path.insert(0, root)

    try:
        import src.config  # noqa: F401
        import src.utils  # noqa: F401
        import src.fao56  # noqa: F401
        import src.data_loader  # noqa: F401
        import src.prediction as olive_prediction
    except Exception as exc:  # pragma: no cover - dépend de l'environnement
        _bootstrapped = False
        _prediction_module = None
        _bootstrap_error = (
            f"Impossible d'importer les modules OliveSmart depuis '{root}' : {exc}"
        )
        raise RuntimeError(_bootstrap_error) from exc

    _prediction_module = olive_prediction
    _bootstrapped = True
    _bootstrap_error = None
    return olive_prediction


def is_ready() -> bool:
    """Indique si les modules OliveSmart ont été importés avec succès."""
    return _bootstrapped and _prediction_module is not None


def bootstrap_error() -> Optional[str]:
    """Dernière erreur de bootstrap, ou None."""
    return _bootstrap_error


def _require_ready() -> Any:
    if not is_ready():
        raise RuntimeError(
            _bootstrap_error
            or "Modules OliveSmart non initialisés : le bootstrap a échoué."
        )
    return _prediction_module


def _family(name: str) -> str:
    """Déduit la famille d'un modèle à partir de son nom de dossier."""
    lowered = name.lower()
    if "hybrid" in lowered:
        return "hybrid"
    if lowered in ("lstm", "tcn"):
        return "neural"
    return "tabular"


def list_models() -> List[Dict[str, Any]]:
    """Liste les modèles disponibles (sous-dossiers de models/ avec model.pkl)."""
    if not config.MODELS.is_dir():
        raise FileNotFoundError(f"Dossier des modèles introuvable : {config.MODELS}")

    try:
        selected = metrics().get("selected")
    except FileNotFoundError:
        selected = None

    models: List[Dict[str, Any]] = []
    for path in sorted(config.MODELS.iterdir()):
        if path.is_dir() and (path / "model.pkl").is_file():
            name = path.name
            models.append(
                {
                    "name": name,
                    "family": _family(name),
                    "selected": name == selected,
                }
            )
    return models


def metrics() -> Dict[str, Any]:
    """Retourne un extrait exploitable de outputs/reports/run.json."""
    if not config.RUN_REPORT.is_file():
        raise FileNotFoundError(f"Rapport d'exécution introuvable : {config.RUN_REPORT}")
    run = json.loads(config.RUN_REPORT.read_text(encoding="utf-8"))
    return {
        "selected": run.get("selected"),
        "test": run.get("test"),
        "validation": run.get("validation"),
        "interval_radius": run.get("interval_radius"),
        "target": run.get("target"),
        "limitation": run.get("limitation"),
    }


def _normalise_history(history_records: List[Dict[str, Any]]) -> pd.DataFrame:
    """Construit un DataFrame indexé par date avec les colonnes météo requises."""
    if not history_records:
        raise ValueError("'history' doit contenir au moins une journée météo.")

    rows = []
    for record in history_records:
        try:
            rows.append(
                {
                    "date": str(record["date"]),
                    "tmin": float(record["tmin"]),
                    "tmax": float(record["tmax"]),
                    "dew": float(record["dew"]),
                    "wind": float(record["wind"]),
                    "solar": float(record["solar"]),
                    "rain": float(record["rain"]),
                    "pressure": float(record["pressure"]),
                }
            )
        except (KeyError, TypeError, ValueError) as exc:
            raise ValueError(f"Journée météo invalide : {record!r} ({exc})") from exc

    frame = pd.DataFrame(rows)
    frame["date"] = pd.to_datetime(frame["date"])
    frame = frame.set_index("date")
    return frame[WEATHER_COLUMNS]


def predict_from_history(
    history_records: List[Dict[str, Any]],
    kc: float = 0.7,
    initial: float = 0.0,
    model: Optional[str] = None,
) -> Dict[str, Any]:
    """Exécute l'inférence OliveSmart à partir d'un historique météo fourni.

    Construit un CSV temporaire à partir de l'historique puis délègue à
    ``src.prediction.predict`` en lui passant un objet fichier (file-like).

    Note : le modèle réellement utilisé est celui sélectionné dans run.json
    (choix figé par le pipeline OliveSmart). Le paramètre ``model`` est accepté
    mais la sélection reste régie par run.json ; la clé ``model`` du résultat
    reflète le modèle effectivement employé.
    """
    prediction = _require_ready()

    from src.fao56 import Orchard

    frame = _normalise_history(history_records)

    handle, csv_path = tempfile.mkstemp(suffix=".csv", prefix="olivesmart_history_")
    os.close(handle)
    try:
        frame.to_csv(csv_path, index=True, index_label="date")
        with open(csv_path, "r", encoding="utf-8") as stream:
            result = prediction.predict(stream, Orchard(kc=kc), initial)
    finally:
        try:
            os.unlink(csv_path)
        except OSError:
            pass

    result["model"] = result.get("model") or _selected_name()
    return result


def predict_latest() -> Dict[str, Any]:
    """Inférence sur le dernier jour disponible du cache OliveSmart."""
    prediction = _require_ready()
    return prediction.predict(None)


def _selected_name() -> Optional[str]:
    try:
        return metrics().get("selected")
    except FileNotFoundError:
        return None
