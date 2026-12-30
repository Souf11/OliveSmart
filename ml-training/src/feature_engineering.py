import numpy as np

from .config import PARAMETERS

FEATURES = list(PARAMETERS.values()) + ["season_sin", "season_cos", "rain7", "temperature7"]
HYBRID = FEATURES + ["et0", "etc", "depletion_start"]


def features(frame):
    frame = frame.copy()
    angle = 2 * np.pi * (frame.index.day_of_year - 1) / 365.25
    frame["season_sin"] = np.sin(angle)
    frame["season_cos"] = np.cos(angle)
    frame["rain7"] = frame.rain.shift().rolling(7, min_periods=1).sum().fillna(0)
    frame["temperature7"] = frame.tmax.shift().rolling(7, min_periods=1).mean().fillna(frame.tmax)
    return frame

