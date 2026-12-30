import numpy as np

BOUNDS = dict(tmin=(-45, 65), tmax=(-45, 65), dew=(-65, 45), wind=(0, 50),
              solar=(0, 45), rain=(0, 500), pressure=(50, 110))


def validate_weather(frame):
    if frame.empty:
        raise ValueError("Série météo vide.")
    for column, (low, high) in BOUNDS.items():
        if column not in frame or not frame[column].between(low, high).all():
            raise ValueError(f"{column} doit appartenir à [{low}, {high}] et être renseigné.")
    if (frame.tmin > frame.tmax).any() or (frame.dew > frame.tmax).any():
        raise ValueError("Ordre incohérent des températures.")
    intervals = np.diff(frame.index.values).astype("timedelta64[D]").astype(int)
    if frame.index.hasnans or not np.all(intervals == 1):
        raise ValueError("Dates uniques et jours consécutifs requis.")
