import argparse
import json
import pickle

import numpy as np
import pandas as pd

from .config import DATA, MODELS, OUT, TARGET
from .data_validation import validate_weather
from .fao56 import Orchard, simulate
from .feature_engineering import features
from .utils import read_json


def predict(input_csv=None, orchard=Orchard(), initial=0.0):
    run = read_json(OUT / "reports/run.json")
    name = run["selected"]
    # Only open artifacts produced by this locally trusted project.
    with (MODELS / name / "model.pkl").open("rb") as stream:
        artifact = pickle.load(stream)
    manifest = read_json(DATA / "dataset_manifest.json")
    if input_csv is None:
        from .data_loader import load_processed
        frame = load_processed()
    else:
        weather = pd.read_csv(input_csv, parse_dates=["date"], index_col="date")
        validate_weather(weather)
        frame = features(simulate(weather, manifest["coordinates"][2], orchard, initial))
    indexes = np.array([len(frame) - 1])
    matrix = frame[artifact["columns"]]
    if artifact["scaler"] is not None:
        import torch
        from .neural import infer_network, make_network
        from .preprocessing import sequences
        model = make_network(artifact["family"], matrix.shape[1], **artifact["parameters"])
        model.load_state_dict(torch.load(MODELS / name / "checkpoint.pt", map_location="cpu", weights_only=True))
        values = sequences(artifact["scaler"].transform(matrix), indexes, artifact["parameters"]["length"])
        raw = infer_network(model, values, torch.device("cpu"))[0]
    else:
        raw = artifact["estimator"].predict(matrix.iloc[indexes])[0]
    result = {
        "date": str(frame.index[-1].date()), "model": name, "mm_per_day_net": max(0.0, float(raw)),
        "fao56_mm_per_day_net": float(frame[TARGET].iloc[-1]),
        "orchard_in_training_domain": orchard == Orchard() and initial == 0.0,
    }
    radius = run.get("interval_radius")
    if radius is not None and result["orchard_in_training_domain"]:
        center = result["mm_per_day_net"]
        result["empirical_interval_90_mm"] = [max(0, center - radius), center + radius]
    return result


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", help="CSV quotidien en unités normalisées")
    parser.add_argument("--kc", type=float, default=0.70)
    parser.add_argument("--initial", type=float, default=0.0, help="Déficit initial en mm")
    args = parser.parse_args()
    if args.input is None and (args.kc != 0.70 or args.initial != 0):
        parser.error("--kc et --initial nécessitent --input.")
    print(json.dumps(predict(args.input, Orchard(kc=args.kc), args.initial), indent=2))


if __name__ == "__main__":
    main()
