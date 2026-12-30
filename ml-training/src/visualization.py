import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns
from sklearn.inspection import permutation_importance

from .config import PARAMETERS, SEED, TARGET

sns.set_theme(style="whitegrid", palette=["#385740", "#bc7845", "#345a79"])


def save(fig, path):
    fig.tight_layout()
    fig.savefig(path, dpi=220, bbox_inches="tight")
    plt.close(fig)


def explore(frame, folder, report):
    cols = list(PARAMETERS.values()) + ["et0", "etc", TARGET]
    frame[cols].describe().T.to_csv(report / "descriptive.csv")
    corr = frame[cols].corr()
    corr.to_csv(report / "correlations.csv")
    fig, ax = plt.subplots(figsize=(8, 6))
    sns.heatmap(corr, cmap="vlag", center=0, ax=ax)
    ax.set_title("Corrélations de Pearson")
    save(fig, folder / "correlations.png")
    axes = frame[cols].hist(bins=25, figsize=(11, 8))
    save(np.asarray(axes).flat[0].figure, folder / "distributions.png")


def training_plots(candidates, folder, logs):
    for candidate in candidates:
        if candidate.history is None:
            continue
        history = pd.DataFrame(candidate.history)
        history.to_csv(logs / f"{candidate.name}_training.csv", index=False)
        fig, ax = plt.subplots(figsize=(6, 3))
        history.plot(x="epoch", y=["loss", "val_loss"], ax=ax)
        ax.set(xlabel="Époque", ylabel="Perte Huber", title=candidate.name.upper())
        save(fig, folder / f"{candidate.name}_loss.png")


def result_plots(validation, test, folder):
    rows = validation[validation.model != "FAO-56"].sort_values("MAE")
    fig, ax = plt.subplots(figsize=(7, 3.8))
    ax.barh(rows.model, rows.MAE, color="#385740")
    ax.invert_yaxis()
    ax.set(xlabel="MAE de validation (mm/j)")
    save(fig, folder / "validation.png")
    fig, axs = plt.subplots(1, 2, figsize=(8, 3.6))
    upper = max(test.reference.max(), test.predicted.max())
    axs[0].scatter(test.reference, test.predicted, s=6, alpha=0.45)
    axs[0].plot([0, upper], [0, upper], color="#bc7845")
    axs[0].set(xlabel="Référence FAO-56 (mm/j)", ylabel="Prédiction (mm/j)")
    axs[1].hist(test.predicted - test.reference, bins=28)
    axs[1].set(xlabel="Résidu (mm/j)", ylabel="Jours")
    save(fig, folder / "test.png")


def interpret(candidate, frame, val, folder, reports, full):
    import shap

    x = frame[candidate.columns].iloc[val].sample(n=min(128 if full else 32, len(val)),
                                                  random_state=SEED)
    y = frame.loc[x.index, TARGET]
    result = permutation_importance(candidate.estimator, x, y, scoring="neg_mean_absolute_error",
                                    n_repeats=5 if full else 2, random_state=SEED)
    pd.DataFrame({"feature": x.columns, "importance_mae": result.importances_mean}
                 ).sort_values("importance_mae", ascending=False).to_csv(
                     reports / "feature_importance.csv", index=False)
    # Model-agnostic fallback covers CatBoost, XGBoost and scikit-learn versions consistently.
    background = x.sample(12 if full else 8, random_state=SEED)
    explain = shap.PermutationExplainer(candidate.estimator.predict, background, seed=SEED)
    values = explain(x, max_evals=(5 if full else 1) * (2 * x.shape[1] + 1), silent=True)
    shap.plots.beeswarm(values, show=False)
    plt.gcf().axes[0].set_title(f"Importance SHAP de {candidate.name} en validation")
    save(plt.gcf(), folder / "shap.png")
