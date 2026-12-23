"""API REST du microservice OliveSmart ml-model-service.

Expose les modèles de deep learning du projet OliveSmart via REST, en
réutilisant directement les modules ``src`` du projet source (lecture seule).
"""

import logging
from contextlib import asynccontextmanager
from typing import Any, Dict, List, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from . import model_loader

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("olivesmart.ml-model-service")


class WeatherDayIn(BaseModel):
    """Une journée de météo (unités normalisées, cf. data_validation.BOUNDS)."""

    date: str
    tmin: float
    tmax: float
    dew: float
    wind: float
    solar: float
    rain: float
    pressure: float


class PredictRequest(BaseModel):
    """Corps de requête de POST /predict."""

    history: List[WeatherDayIn]
    kc: float = 0.7
    initial: float = 0.0
    model: Optional[str] = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Bootstrap OliveSmart au démarrage ; l'app démarre même en cas d'échec."""
    try:
        model_loader.bootstrap()
        try:
            selected = model_loader.metrics().get("selected")
        except Exception as exc:  # run.json indisponible
            selected = None
            logger.warning("run.json indisponible : %s", exc)
        logger.info("Service prêt. Modèle sélectionné : %s", selected)
    except Exception as exc:
        logger.error(
            "Échec du bootstrap OliveSmart : %s. "
            "L'API démarre mais /predict renverra 503.",
            exc,
        )
    yield


app = FastAPI(
    title="OliveSmart ML Model Service",
    version="1.0.0",
    description="Service REST d'inférence des modèles OliveSmart.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _service_unavailable(detail: str) -> HTTPException:
    return HTTPException(status_code=503, detail=detail)


@app.get("/health")
def health() -> Dict[str, str]:
    """Sonde de vivacité : répond toujours UP."""
    return {"status": "UP"}


@app.get("/models")
def models() -> List[Dict[str, Any]]:
    """Liste des modèles disponibles (nom, famille, sélectionné)."""
    try:
        return model_loader.list_models()
    except FileNotFoundError as exc:
        raise _service_unavailable(str(exc)) from exc


@app.get("/metrics")
def metrics() -> Dict[str, Any]:
    """Extrait de outputs/reports/run.json (sélection, métriques, limites)."""
    try:
        return model_loader.metrics()
    except FileNotFoundError as exc:
        raise _service_unavailable(str(exc)) from exc


@app.post("/predict")
def predict(request: PredictRequest) -> Dict[str, Any]:
    """Inférence à partir d'un historique météo fourni par l'appelant."""
    if not request.history:
        raise HTTPException(
            status_code=422, detail="'history' doit contenir au moins une journée."
        )

    history = [
        {
            "date": day.date,
            "tmin": day.tmin,
            "tmax": day.tmax,
            "dew": day.dew,
            "wind": day.wind,
            "solar": day.solar,
            "rain": day.rain,
            "pressure": day.pressure,
        }
        for day in request.history
    ]

    if not model_loader.is_ready():
        raise _service_unavailable(
            model_loader.bootstrap_error()
            or "Modules OliveSmart non initialisés (bootstrap en échec)."
        )

    if request.model is not None:
        selected = None
        try:
            selected = model_loader.metrics().get("selected")
        except Exception:
            selected = None
        if selected is not None and request.model != selected:
            logger.warning(
                "Modèle demandé '%s' ignoré : le service utilise '%s' (run.json).",
                request.model,
                selected,
            )

    try:
        return model_loader.predict_from_history(
            history, kc=request.kc, initial=request.initial, model=request.model
        )
    except RuntimeError as exc:
        raise _service_unavailable(str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except FileNotFoundError as exc:
        raise _service_unavailable(str(exc)) from exc


@app.get("/predict/latest")
def predict_latest() -> Dict[str, Any]:
    """Inférence sur le dernier jour disponible du cache OliveSmart."""
    if not model_loader.is_ready():
        raise _service_unavailable(
            model_loader.bootstrap_error()
            or "Modules OliveSmart non initialisés (bootstrap en échec)."
        )
    try:
        return model_loader.predict_latest()
    except RuntimeError as exc:
        raise _service_unavailable(str(exc)) from exc
    except FileNotFoundError as exc:
        raise _service_unavailable(str(exc)) from exc
