package com.olivesmart.prediction.strategy;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Annote une stratégie avec la {@link ModelFamily} qu'elle prend en charge.
 *
 * <p>Annotation conservée à l'exécution ({@link RetentionPolicy#RUNTIME}) afin
 * d'être lisible par réflexion lors de la découverte dynamique des stratégies.</p>
 */
@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.TYPE)
public @interface Family {

    ModelFamily value();
}
