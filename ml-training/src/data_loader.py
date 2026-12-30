import pandas as pd
from .config import DATA


def load_processed(path=DATA / "processed/daily.csv"):
    return pd.read_csv(path, parse_dates=["date"], index_col="date")
