import numpy as np
from dataclasses import dataclass

from .config import LAT, TARGET


@dataclass(frozen=True)
class Orchard:
    kc: float = 0.70
    field_capacity: float = 0.30
    wilting_point: float = 0.15
    root_depth: float = 1.2
    depletion_fraction: float = 0.65

    @property
    def raw(self):
        if not (0 < self.kc <= 1.5 and 0 < self.root_depth <= 4 and
                0 <= self.wilting_point < self.field_capacity <= 0.8 and
                0 < self.depletion_fraction < 1):
            raise ValueError("Paramètres agronomiques hors domaine.")
        return 1000 * (self.field_capacity - self.wilting_point) * self.root_depth * self.depletion_fraction


def saturation(t):
    return 0.6108 * np.exp(17.27 * t / (t + 237.3))


def penman_monteith(t, rn, u2, deficit, gamma):
    delta = 4098 * saturation(t) / (t + 237.3) ** 2
    numerator = 0.408 * delta * rn + gamma * (900 / (t + 273)) * u2 * deficit
    return np.maximum(0, numerator / (delta + gamma * (1 + 0.34 * u2)))


def reference_et(frame, elevation, lat=LAT):
    j = frame.index.day_of_year.to_numpy()
    phi = np.deg2rad(lat)
    phase = 2 * np.pi * j / 365
    dec = 0.409 * np.sin(phase - 1.39)
    omega = np.arccos(np.clip(-np.tan(phi) * np.tan(dec), -1, 1))
    ra = (24 * 60 / np.pi) * 0.0820 * (1 + 0.033 * np.cos(phase)) * (
        omega * np.sin(phi) * np.sin(dec) + np.cos(phi) * np.cos(dec) * np.sin(omega)
    )
    rso = (0.75 + 2e-5 * elevation) * ra
    ea = saturation(frame.dew)
    es = (saturation(frame.tmax) + saturation(frame.tmin)) / 2
    relative_radiation = np.clip(frame.solar / np.maximum(rso, 1e-6), 0.3, 1)
    rnl = (4.903e-9 * ((frame.tmax + 273.16)**4 + (frame.tmin + 273.16)**4) / 2
           * (0.34 - 0.14 * np.sqrt(ea)) * (1.35 * relative_radiation - 0.35))
    return penman_monteith((frame.tmax + frame.tmin) / 2, 0.77 * frame.solar - rnl,
                           frame.wind, np.maximum(es - ea, 0), 0.000665 * frame.pressure)


def soil_balance(etc, rain, raw, initial=0.0):
    if not 0 <= initial <= raw:
        raise ValueError("Déficit initial attendu entre 0 et RAW.")
    previous, irrigation, drainage = [], [], []
    deficit = initial
    for demand, precipitation in zip(etc, rain, strict=True):
        previous.append(deficit)
        net = deficit + demand - precipitation
        supply = max(net - raw, 0)
        drainage.append(max(-net, 0))
        irrigation.append(supply)
        deficit = max(net - supply, 0)
    return previous, irrigation, drainage


def simulate(weather, elevation, orchard=Orchard(), initial=0):
    frame = weather.copy()
    frame["et0"] = reference_et(frame, elevation)
    frame["etc"] = orchard.kc * frame.et0
    frame["depletion_start"], frame[TARGET], frame["drainage"] = soil_balance(
        frame.etc, frame.rain, orchard.raw, initial
    )
    return frame

