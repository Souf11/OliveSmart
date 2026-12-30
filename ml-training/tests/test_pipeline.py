import numpy as np
import pandas as pd
import pytest

from src.config import TARGET
from src.data_loader import load_processed
from src.data_validation import validate_weather
from src.download_data import acquire
from src.fao56 import Orchard, penman_monteith, soil_balance
from src.feature_engineering import features
from src.metrics import scores
from src.model_selection import select
from src.prepare_data import prepare
from src.preprocessing import sequences, split, tuning_windows


def test_verified_weather_and_splits():
    frame, manifest = prepare(offline=True)
    raw, _ = acquire(offline=True)
    assert len(raw) == manifest["records"] == 5479
    assert len(load_processed()) == len(raw)
    assert frame[TARGET].ge(0).all()
    for full in (False, True):
        train, validation, test = split(frame, full)
        assert train[-1] < validation[0] < validation[-1] < test[0]
        for tr, va in tuning_windows(frame, full):
            assert tr[-1] < va[0] <= va[-1] < test[0]
    with pytest.raises(ValueError):
        validate_weather(raw.iloc[[0, 2]])


def test_fao56_example_and_water_conservation():
    # Contrôle du noyau quotidien avec t=20 °C, Rn=10, u2=2, VPD=1, gamma=0.066.
    assert float(penman_monteith(20, 10, 2, 1, 0.066)) == pytest.approx(3.90, abs=0.01)
    orchard = Orchard()
    assert orchard.raw == pytest.approx(117)
    state, irrigation, drainage = soil_balance([4, 4, 1], [0, 0, 10], 5)
    assert state == [0, 4, 5]
    assert irrigation == [0, 3, 0]
    assert drainage == [0, 0, 4]


def test_sequences_and_causal_features():
    values = np.arange(20).reshape(10, 2)
    sliced = sequences(values, np.array([3, 5]), 3)
    np.testing.assert_array_equal(sliced[0], values[1:4])
    dates = pd.date_range("2022-01-01", periods=10)
    frame = pd.DataFrame({"rain": range(10), "tmax": range(10)}, index=dates)
    original = features(frame)
    frame.iloc[-1] += 100
    pd.testing.assert_frame_equal(original.iloc[:-1], features(frame).iloc[:-1])


def test_metrics_and_selection():
    assert scores([1, 2], [1, 2]) == dict(MAE=0, RMSE=0, R2=1, WAPE=0, bias=0)
    assert scores([0, 0], [1, 2])["WAPE"] is None
    assert select([dict(model="FAO-56", MAE=0, RMSE=0),
                   dict(model="xgboost", MAE=2, RMSE=3)]) == "xgboost"


def test_network_checkpoint(tmp_path):
    import torch
    from src.neural import fit_network, infer_network, make_network

    torch.set_num_threads(1)
    x = np.ones((12, 5, 2), dtype=np.float32)
    y = np.ones(12)
    params = dict(width=4, levels=2, lr=0.01, epochs=2, patience=2, batch=4)
    for family in ("lstm", "tcn"):
        fitted, history = fit_network(family, x, y, x, y, params, torch.device("cpu"), 42, False)
        assert len(history) == 2
        path = tmp_path / (family + ".pt")
        torch.save(fitted.state_dict(), path)
        restored = make_network(family, 2, **params)
        restored.load_state_dict(torch.load(path, weights_only=True))
        np.testing.assert_array_equal(infer_network(fitted, x, "cpu"), infer_network(restored, x, "cpu"))

