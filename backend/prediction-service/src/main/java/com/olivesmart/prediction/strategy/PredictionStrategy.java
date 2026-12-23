package com.olivesmart.prediction.strategy;

import com.olivesmart.prediction.dto.PredictionRequest;
import com.olivesmart.prediction.dto.PredictionResponse;

/**
 * Contrat commun à toutes les stratégies de prédiction.
 *
 * <p>Chaque famille de modèle est encapsulée dans une implémentation annotée
 * {@link Family}. Le principe ouvert/fermé (OCP) est respecté : ajouter une
 * nouvelle famille revient à ajouter une classe {@code @Family @Service},
 * sans modifier le résolveur ni le contrôleur.</p>
 */
public interface PredictionStrategy {

    /** Famille de modèles gérée par cette stratégie. */
    ModelFamily family();

    /** Indique si la stratégie sait traiter le modèle nommé. */
    boolean supports(String modelName);

    /**
     * Prépare la requête pour ml-model-service (historique adapté à la famille)
     * puis déclenche l'inférence et renvoie la réponse normalisée.
     */
    PredictionResponse evaluate(PredictionRequest request);
}
