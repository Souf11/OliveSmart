import numpy as np


def scores(y, predicted):
    y, predicted = np.asarray(y), np.asarray(predicted)
    error = predicted - y
    sst = np.square(y - y.mean()).sum()
    total = np.abs(y).sum()
    return dict(MAE=float(np.abs(error).mean()), RMSE=float(np.sqrt(np.square(error).mean())),
                R2=float(1 - np.square(error).sum() / sst) if sst else None,
                WAPE=float(100 * np.abs(error).sum() / total) if total else None,
                bias=float(error.mean()))
