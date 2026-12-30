import argparse
import importlib
import logging
import os
import pickle
import platform
import random
import sys
from pathlib import Path
from time import perf_counter

from .config import EXPERIMENT_MODE, LABEL, LIMITATION, MODELS, OUT, ROOT, SEED, TARGET, THREADS
from .utils import write_bytes, write_json


def main():
    parser = argparse.ArgumentParser(description="Entraînement local OliveSmart")
    parser.add_argument("--mode", choices=["FAST", "FULL"], default=EXPERIMENT_MODE)
    parser.add_argument("--offline", action="store_true")
    parser.add_argument("--skip-tex", action="store_true", help="Générer les sources sans appeler TeX")
    args = parser.parse_args()
    if args.mode not in ("FAST", "FULL"):
        parser.error("Mode attendu : FAST ou FULL.")
    if THREADS < 1:
        parser.error("OLIVESMART_THREADS doit être positif.")
    for name in ("figures", "reports", "predictions", "comparisons", "checkpoints", "logs"):
        (OUT / name).mkdir(parents=True, exist_ok=True)
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(message)s",
                        handlers=[logging.StreamHandler(sys.stdout),
                                  logging.FileHandler(OUT / "logs/workflow.log", mode="w", encoding="utf-8")])
    try:
        run(args)
    except Exception:
        logging.exception("Exécution interrompue. Les étapes terminées figurent dans workflow.log.")
        raise SystemExit(1)


def run(args):
    started = perf_counter()
    full = args.mode == "FULL"
    step = logging.info
    step("[1/14] Vérification Python, dépendances et matériel")
    if not (3, 11) <= sys.version_info[:2] < (3, 14):
        raise RuntimeError("Python 3.11 à 3.13 requis.")
    for env in ("OMP_NUM_THREADS", "MKL_NUM_THREADS", "OPENBLAS_NUM_THREADS"):
        os.environ.setdefault(env, str(THREADS))
    libraries = ["numpy", "pandas", "sklearn", "xgboost", "catboost", "torch", "matplotlib",
                 "seaborn", "optuna", "shap", "openpyxl", "reportlab", "streamlit"]
    versions = {}
    for lib in libraries:
        try:
            versions[lib] = importlib.import_module(lib).__version__
        except ImportError as error:
            raise RuntimeError(f"Installer requirements.txt. Dépendance indisponible : {lib}") from error

    import numpy as np
    import pandas as pd
    import torch

    from .evaluation import train_candidate, validation_frame
    from .metrics import scores
    from .model_selection import select
    from .prepare_data import prepare
    from .preprocessing import split
    from .visualization import explore, interpret, result_plots, training_plots

    np.random.seed(SEED)
    random.seed(SEED)
    torch.manual_seed(SEED)
    torch.set_num_threads(THREADS)
    torch.backends.cudnn.benchmark = False
    torch.backends.cudnn.deterministic = True
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    hardware = dict(device=str(device), cpu=os.getenv("PROCESSOR_IDENTIFIER") or platform.processor(),
                    gpu=torch.cuda.get_device_name(device) if device.type == "cuda" else None,
                    cores=os.cpu_count(), threads=THREADS, os=platform.platform(),
                    python=platform.python_version(), libraries=versions)
    step("Matériel : %s ; %s threads ; %s", hardware["cpu"], THREADS, device)
    step("[2/14] Vérification du cache et préparation des observations")
    frame, manifest = prepare(args.offline)
    step("[3/14] EDA sur les jours d’entraînement initiaux")
    train, val, test = split(frame, full)
    figures, reports = OUT / "figures", OUT / "reports"
    explore(frame.iloc[train], figures, reports)
    step("[4/14] Bilan FAO-56 calculé ; %s jours météo", len(frame))
    candidates = []
    families = ["random_forest", "xgboost", "catboost", "lstm", "tcn"]
    for stage, family in enumerate(families, 5):
        step("[%s/14] Recherche et entraînement %s", stage, family)
        candidates.append(train_candidate(frame, family, family, False, train, val, full, device))
    step("[10/14] Trois hybrides par augmentation de variables")
    for family in families[:3]:
        candidates.append(train_candidate(frame, f"hybrid_{family}", family, True, train, val, full, device))
    step("[11/14] Comparaison sur validation et sélection par MAE")
    valid = validation_frame(frame, val, candidates, device)
    valid.to_csv(OUT / "predictions/validation.csv")
    comparison = [dict(model="FAO-56", **scores(valid.reference, valid["FAO-56"]),
                       fit_seconds=0.0, tuning_seconds=0.0)]
    comparison.extend(dict(model=c.name, **scores(valid.reference, valid[c.name]),
                           fit_seconds=c.seconds, tuning_seconds=c.tuning_seconds) for c in candidates)
    selected = select(comparison)
    winner = next(c for c in candidates if c.name == selected)
    validation = pd.DataFrame(comparison)
    validation.to_csv(OUT / "comparisons/validation.csv", index=False)
    step("Émulateur sélectionné : %s", selected)
    radius = None
    if full:
        errors = (valid[selected] - valid.reference).abs().to_numpy()
        radius = float(np.quantile(errors, 0.90, method="higher"))
    step("[12/14] Évaluation du seul émulateur sélectionné sur le test")
    test_frame = pd.DataFrame(dict(reference=frame[TARGET].iloc[test],
                                   predicted=winner.predict(frame, test, device)))
    final = scores(test_frame.reference, test_frame.predicted)
    if radius is not None:
        test_frame["lower"] = (test_frame.predicted - radius).clip(lower=0)
        test_frame["upper"] = test_frame.predicted + radius
        inside = test_frame.reference.between(test_frame.lower, test_frame.upper)
        final["interval_90_empirical_coverage"] = float(inside.mean())
    test_frame.to_csv(OUT / "predictions/test.csv")
    pd.DataFrame([dict(model=selected, **final)]).to_csv(OUT / "comparisons/test.csv", index=False)
    with pd.ExcelWriter(OUT / "comparisons/experiment.xlsx", engine="openpyxl") as excel:
        validation.to_excel(excel, sheet_name="Validation", index=False)
        pd.DataFrame([dict(model=selected, **final)]).to_excel(excel, sheet_name="Test", index=False)
        test_frame.to_excel(excel, sheet_name="Predictions")
    step("[13/14] Checkpoints, interprétabilité et graphiques")
    for candidate in candidates:
        directory = MODELS / candidate.name
        write_bytes(directory / "model.pkl", pickle.dumps(dict(
            estimator=candidate.estimator if candidate.scaler is None else None,
            scaler=candidate.scaler, parameters=candidate.parameters, family=candidate.family,
            columns=candidate.columns,
        ), protocol=5))
        candidate.trials.to_csv(OUT / "logs" / f"{candidate.name}_trials.csv", index=False)
        if candidate.scaler is not None:
            directory.mkdir(parents=True, exist_ok=True)
            checkpoint = OUT / "checkpoints" / f"{candidate.name}.pt"
            torch.save({key: value.cpu() for key, value in candidate.estimator.state_dict().items()}, checkpoint)
            write_bytes(directory / "checkpoint.pt", checkpoint.read_bytes())
    training_plots(candidates, figures, OUT / "logs")
    result_plots(validation, test_frame, figures)
    tree_candidates = [c for c in candidates if c.scaler is None]
    best_tree_name = select([row for row in comparison if row["model"] in {c.name for c in tree_candidates}])
    interpret(next(c for c in tree_candidates if c.name == best_tree_name), frame, val, figures, reports, full)
    partitions = {
        "train": ["2011-01-01", "2021-12-31" if full else "2019-12-31"],
        "validation": [str(frame.index[val[0]].date()), str(frame.index[val[-1]].date())],
        "test": [str(frame.index[test[0]].date()), str(frame.index[test[-1]].date())],
    }
    summary = dict(mode=args.mode, seed=SEED, selected=selected, interpreted_model=best_tree_name,
                   interval_radius=radius, test=final, validation=comparison, splits=partitions,
                   hardware=hardware, dataset_sha256=manifest["sha256"], rows=len(frame),
                   target=LABEL, target_column=TARGET, limitation=LIMITATION,
                   seconds=perf_counter() - started,
                   parameters={c.name: c.parameters for c in candidates})
    write_json(reports / "run.json", summary)
    table = validation.to_string(index=False, float_format=lambda val: f"{val:.4f}")
    (reports / "scientific_report.md").write_text(
        f"# OliveSmart · Rapport expérimental {args.mode}\n\n{LABEL} en mm/j net.\n\n"
        f"{LIMITATION}\n\nNASA POWER, {len(frame)} jours entre {manifest['start']} et {manifest['end']}.\n\n"
        f"Émulateur sélectionné sur validation : {selected}. Test : {final}.\n\n"
        f"Temps avant édition scientifique : {summary['seconds']:.2f} s.\n\n"
        f"## Validation\n\n```text\n{table}\n```\n\n"
        "FAO-56 calcule la cible elle-même. Son erreur nulle est une identité. "
        "L’erreur des émulateurs mesure uniquement la fidélité au calcul.\n", encoding="utf-8")
    step("[14/14] Article scientifique et guide")
    from documentation.generate_guide import generate as guide
    from paper.generate_paper import generate as paper
    guide()
    compiled = paper(compile_tex=not args.skip_tex)
    summary["article_compiled"] = compiled
    write_json(reports / "run.json", summary)
    if compiled:
        step("ENTRAÎNEMENT ET ÉDITION TERMINÉS (%s).", args.mode)
    else:
        step("ENTRAÎNEMENT TERMINÉ (%s). Sources LaTeX générées. Compilation PDF en attente.", args.mode)
