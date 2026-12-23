package com.olivesmart.prediction.dto;

/**
 * Description d'une stratégie découverte dynamiquement par réflexion.
 *
 * @param family    famille de modèle gérée (TABULAR/NEURAL/HYBRID)
 * @param beanName  nom du bean Spring
 * @param className nom qualifié de la classe (cible du proxy éventuel)
 */
public record StrategyInfo(String family, String beanName, String className) {
}
