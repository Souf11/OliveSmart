import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
OUT = ROOT / "outputs"
MODELS = ROOT / "models"
SEED = 42
EXPERIMENT_MODE = os.getenv("OLIVESMART_MODE", "FAST").upper()
THREADS = int(os.getenv("OLIVESMART_THREADS", min(4, os.cpu_count() or 1)))
LAT, LON = 31.63, -8.0
START, END = "2010-01-01", "2024-12-31"
PARAMETERS = dict(T2M_MAX="tmax", T2M_MIN="tmin", T2MDEW="dew", WS2M="wind",
                  ALLSKY_SFC_SW_DWN="solar", PRECTOTCORR="rain", PS="pressure")
TARGET = "irrigation_fao_mm"
LABEL = "Besoin net d’irrigation dérivé de FAO-56"
LIMITATION = ("Un modèle entraîné sur des cibles dérivées de FAO-56 n’a pas été "
              "validé indépendamment sur des besoins en irrigation mesurés.")
