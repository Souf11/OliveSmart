import numpy as np
from numpy.lib.stride_tricks import sliding_window_view


def split(frame, full=False):
    train = np.flatnonzero((frame.index.year >= 2011) & (frame.index.year <= 2019))
    validation = np.flatnonzero(frame.index.year == 2022 if full else
                                (frame.index.year >= 2020) & (frame.index.year <= 2022))
    test = np.flatnonzero(frame.index.year >= 2023)
    if not len(train) or not len(validation) or not len(test):
        raise ValueError("Partitions chronologiques incomplètes.")
    return train, validation, test


def tuning_windows(frame, full):
    if full:
        for year in (2020, 2021):
            yield (np.flatnonzero((frame.index.year >= 2011) & (frame.index.year < year)),
                   np.flatnonzero(frame.index.year == year))
    else:
        train, validation, _ = split(frame)
        yield train, validation


def sequences(values, indices, length):
    if min(indices) < length - 1:
        raise ValueError(f"{length} jours d’historique nécessaires.")
    windows = sliding_window_view(values, length, axis=0)
    return np.ascontiguousarray(windows[indices - length + 1].swapaxes(1, 2), dtype=np.float32)
