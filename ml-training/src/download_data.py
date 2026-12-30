from datetime import datetime, timezone
import json
import time
from urllib.parse import urlencode
from urllib.request import urlopen

import pandas as pd

from .config import DATA, END, LABEL, LAT, LON, PARAMETERS, START, TARGET
from .utils import checksum, read_json, write_bytes, write_json

RAW = DATA / "raw/marrakech.json"
MANIFEST = DATA / "dataset_manifest.json"
URL = "https://power.larc.nasa.gov/api/temporal/daily/point?" + urlencode({
    "parameters": ",".join(PARAMETERS), "community": "AG", "latitude": LAT,
    "longitude": LON, "start": START.replace("-", ""), "end": END.replace("-", ""),
    "format": "JSON", "time-standard": "LST",
})
UNITS = dict(T2M_MAX="C", T2M_MIN="C", T2MDEW="C", WS2M="m/s",
             ALLSKY_SFC_SW_DWN="MJ/m^2/day", PRECTOTCORR="mm/day", PS="kPa")


def parse(raw):
    payload = json.loads(raw)
    header = payload["header"]
    series = payload["properties"]["parameter"]
    expected = pd.date_range(START, END)
    keys = set(expected.strftime("%Y%m%d"))
    if set(series) != set(PARAMETERS) or any(set(values) != keys for values in series.values()):
        raise ValueError("Variables ou dates NASA POWER incomplètes.")
    coords = payload["geometry"]["coordinates"]
    if abs(coords[0] - LON) > 0.01 or abs(coords[1] - LAT) > 0.01:
        raise ValueError("Coordonnées inattendues dans la réponse NASA POWER.")
    if header.get("time_standard") != "LST":
        raise ValueError("Le jeu NASA POWER doit utiliser le jour solaire local (LST).")
    actual = {key: payload["parameters"][key]["units"] for key in PARAMETERS}
    if actual != UNITS:
        raise ValueError(f"Unités NASA POWER inattendues : {actual}")
    frame = pd.DataFrame(series).sort_index().rename(columns=PARAMETERS).astype(float)
    frame.index = expected.rename("date")
    frame = frame.replace(header["fill_value"], float("nan"))
    return frame, header, coords


def acquire(offline=False):
    if RAW.is_file():
        try:
            raw = RAW.read_bytes()
            frame, header, coords = parse(raw)
            if MANIFEST.exists():
                manifest = read_json(MANIFEST)
                if manifest["sha256"] != checksum(raw):
                    raise ValueError("Empreinte SHA-256 différente du manifeste.")
                return frame, manifest
            stamp = datetime.fromtimestamp(RAW.stat().st_mtime, timezone.utc)
            return register(raw, frame, header, coords, stamp)
        except (KeyError, ValueError, OSError) as error:
            print(f"Cache NASA POWER invalide : {error}", flush=True)
    if offline:
        raise RuntimeError("Mode hors ligne : fichier NASA POWER valide requis dans data/raw.")
    for attempt in range(3):
        try:
            with urlopen(URL, timeout=45) as response:
                raw = response.read()
            frame, header, coords = parse(raw)
            write_bytes(RAW, raw)
            return register(raw, frame, header, coords, datetime.now(timezone.utc))
        except (KeyError, ValueError, OSError) as error:
            print(f"Téléchargement NASA POWER {attempt + 1}/3 : {error}", flush=True)
            if attempt < 2:
                time.sleep(2 ** attempt)
    raise RuntimeError(f"Impossible de récupérer un jeu NASA POWER valide. URL : {URL}")


def register(raw, frame, header, coords, stamp):
    manifest = {
        "name": "NASA POWER Daily Point, community AG",
        "source": URL, "downloaded_utc": stamp.isoformat(), "version": header["api"]["version"],
        "sources": header["sources"], "sha256": checksum(raw), "records": len(frame),
        "start": START, "end": END, "frequency": "daily, local solar time",
        "coordinates": coords, "variables_and_units": UNITS,
        "target": TARGET, "target_type": LABEL, "target_units": "mm/day net",
        "missing_raw": frame.isna().sum().to_dict(),
    }
    write_json(MANIFEST, manifest)
    return frame, manifest


if __name__ == "__main__":
    _, metadata = acquire()
    print(f"{metadata['records']} jours vérifiés ; SHA-256 {metadata['sha256']}")
