def select(validation):
    """La référence physique est descriptive et exclue du choix du meilleur émulateur."""
    candidates = [row for row in validation if row["model"] != "FAO-56"]
    return min(candidates, key=lambda row: (row["MAE"], row["RMSE"], row["model"]))["model"]
