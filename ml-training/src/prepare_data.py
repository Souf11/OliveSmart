import argparse

from .config import DATA
from .data_validation import validate_weather
from .download_data import acquire
from .fao56 import simulate
from .feature_engineering import features
from .utils import write_json


def prepare(offline=False):
    raw, metadata = acquire(offline)
    weather = raw.ffill(limit=2)
    validate_weather(weather)
    elevation = metadata["coordinates"][2]
    frame = features(simulate(weather, elevation))
    processed = DATA / "processed"
    processed.mkdir(parents=True, exist_ok=True)
    frame.to_csv(processed / "daily.csv", index_label="date")
    write_json(processed / "quality.json", {
        "raw_missing": raw.isna().sum().to_dict(),
        "imputed_causal": (raw.isna() & weather.notna()).sum().to_dict(),
        "remaining_missing": frame.isna().sum().to_dict(),
        "records": len(frame), "simulation_spinup_days": 365,
    })
    return frame, metadata


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--offline", action="store_true")
    prepare(parser.parse_args().offline)
