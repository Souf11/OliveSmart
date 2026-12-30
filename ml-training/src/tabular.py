from catboost import CatBoostRegressor
from sklearn.ensemble import RandomForestRegressor
from xgboost import XGBRegressor

from .config import SEED, THREADS


def make_estimator(family, params):
    if family == "random_forest":
        return RandomForestRegressor(**params, n_jobs=THREADS, random_state=SEED)
    if family == "xgboost":
        return XGBRegressor(**params, n_jobs=THREADS, random_state=SEED, tree_method="hist")
    if family == "catboost":
        return CatBoostRegressor(**params, thread_count=THREADS, random_seed=SEED,
                                 verbose=False, allow_writing_files=False)
    raise ValueError(f"Modèle inconnu : {family}")


def options(family, trial, full):
    depth = trial.suggest_categorical("depth", [4, 6, 9] if full else [4, 7])
    trees = trial.suggest_categorical("trees", [100, 200, 350] if full else [50, 90])
    if family == "random_forest":
        return dict(n_estimators=trees, max_depth=depth,
                    min_samples_leaf=trial.suggest_int("leaf", 2, 8 if full else 4))
    rate = trial.suggest_float("rate", 0.03, 0.18, log=True)
    if family == "xgboost":
        return dict(n_estimators=trees, max_depth=depth, learning_rate=rate)
    return dict(iterations=trees, depth=depth, learning_rate=rate)
