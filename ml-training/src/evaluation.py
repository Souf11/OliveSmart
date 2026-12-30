from dataclasses import dataclass
from time import perf_counter

import numpy as np
import optuna
import pandas as pd
from sklearn.preprocessing import StandardScaler
import torch

from .config import SEED, TARGET
from .feature_engineering import FEATURES, HYBRID
from .metrics import scores
from .neural import fit_network, infer_network
from .preprocessing import sequences, tuning_windows
from .tabular import make_estimator, options


@dataclass
class Candidate:
    name: str
    family: str
    columns: list
    parameters: dict
    estimator: object
    seconds: float
    scaler: object = None
    history: object = None
    trials: object = None
    tuning_seconds: float = 0.0
    interval_radius: float | None = None

    def predict(self, frame, idx, device):
        x = frame[self.columns]
        if self.scaler is None:
            predicted = self.estimator.predict(x.iloc[idx])
        else:
            prepared = sequences(self.scaler.transform(x), idx, self.parameters["length"])
            predicted = infer_network(self.estimator, prepared, device)
        return np.maximum(predicted, 0)


def neural_options(family, trial, full, device):
    return dict(
        length=trial.suggest_categorical("length", [7, 14, 28] if full else [10]),
        width=trial.suggest_categorical("width", [16, 32, 48] if full else [16]),
        levels=trial.suggest_categorical("levels", [2, 3, 4] if full else [2])
        if family == "tcn" else 2,
        lr=trial.suggest_float("lr", 0.0006, 0.003, log=True) if full else 0.002,
        epochs=45 if full else 9, patience=7 if full else 4,
        batch=256 if device.type == "cuda" else 128,
    )


def train_candidate(frame, name, family, hybrid, train, validation, full, device):
    columns = HYBRID if hybrid else FEATURES
    x, y = frame[columns], frame[TARGET].to_numpy()
    neural = family in {"lstm", "tcn"}

    def fit(train_idx, val_idx, params, progress):
        if neural:
            scaler = StandardScaler().fit(x.iloc[train_idx])
            values = scaler.transform(x)
            model, history = fit_network(
                family, sequences(values, train_idx, params["length"]), y[train_idx],
                sequences(values, val_idx, params["length"]), y[val_idx],
                params, device, SEED, progress,
            )
            return model, scaler, history
        estimator = make_estimator(family, params)
        estimator.fit(x.iloc[train_idx], y[train_idx])
        return estimator, None, None

    def objective(trial):
        params = neural_options(family, trial, full, device) if neural else options(family, trial, full)
        trial.set_user_attr("fit_parameters", params)
        fold_scores = []
        for tr, va in tuning_windows(frame, full):
            obj, scaler, _ = fit(tr, va, params, False)
            candidate = Candidate(name, family, columns, params, obj, 0.0, scaler)
            fold_scores.append(scores(y[va], candidate.predict(frame, va, device))["MAE"])
        trial.set_user_attr("fold_mae", fold_scores)
        return float(np.mean(fold_scores))

    study = optuna.create_study(direction="minimize", sampler=optuna.samplers.TPESampler(seed=SEED))
    start = perf_counter()
    study.optimize(objective, n_trials=(5 if neural else 8) if full else (1 if neural else 2))
    tuning_seconds = perf_counter() - start
    params = study.best_trial.user_attrs["fit_parameters"]
    tr = train
    if full:
        tr = np.flatnonzero((frame.index.year >= 2011) & (frame.index.year <= 2021))
    start = perf_counter()
    model, scaler, history = fit(tr, validation, params, True)
    return Candidate(name, family, columns, params, model, perf_counter() - start,
                     scaler, history, study.trials_dataframe(), tuning_seconds)


def validation_frame(frame, indices, candidates, device):
    records = pd.DataFrame(index=frame.index[indices])
    records["reference"] = frame[TARGET].iloc[indices]
    records["FAO-56"] = records.reference
    for candidate in candidates:
        records[candidate.name] = candidate.predict(frame, indices, device)
    return records
