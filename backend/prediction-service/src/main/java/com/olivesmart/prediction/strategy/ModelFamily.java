package com.olivesmart.prediction.strategy;

/**
 * Familles de modèles de prédiction OliveSmart.
 *
 * <ul>
 *   <li>{@link #TABULAR} : random_forest, xgboost, catboost</li>
 *   <li>{@link #NEURAL}  : lstm, tcn</li>
 *   <li>{@link #HYBRID}  : hybrid_random_forest, hybrid_xgboost (sélectionné), hybrid_catboost</li>
 * </ul>
 */
public enum ModelFamily {
    TABULAR,
    NEURAL,
    HYBRID
}
