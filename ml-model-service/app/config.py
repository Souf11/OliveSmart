"""Configuration du microservice OliveSmart ml-model-service.

Les chemins pointent vers le projet OliveSmart réel, qui est monté en lecture
seule (volume docker ``/opt/OliveSmart`` ou chemin local Windows). Aucune
donnée n'est dupliquée : le service réutilise les modèles et artefacts produits
par le pipeline d'entraînement OliveSmart.
"""

import os
from pathlib import Path

# Racine par défaut du projet OliveSmart (surchargée par OLIVESMART_ROOT).
DEFAULT_ROOT = r"C:\Users\Soufiane\Downloads\OliveSmart_Complete_Local_Project\OliveSmart"

# Racine effective du projet source OliveSmart.
ROOT = Path(os.getenv("OLIVESMART_ROOT", DEFAULT_ROOT)).expanduser()

# Mode d'exécution OliveSmart (FAST / FULL), cohérent avec src/config.py.
MODE = os.getenv("OLIVESMART_MODE", "FAST").upper()

# Arborescence OliveSmart (lecture seule).
DATA = ROOT / "data"
MODELS = ROOT / "models"
OUT = ROOT / "outputs"

# Rapport d'exécution contenant le modèle sélectionné et les métriques.
RUN_REPORT = OUT / "reports" / "run.json"
