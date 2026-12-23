package com.olivesmart.prediction.strategy;

import com.olivesmart.prediction.dto.PredictionRequest;
import com.olivesmart.prediction.dto.PredictionResponse;
import com.olivesmart.prediction.dto.StrategyInfo;
import org.springframework.context.ApplicationContext;
import org.springframework.stereotype.Component;
import org.springframework.aop.support.AopUtils;

import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Résolveur de stratégies fondé sur la réflexion et l'inversion de contrôle.
 *
 * <p>Au démarrage, il interroge l'{@link ApplicationContext} pour récupérer tous
 * les beans annotés {@link Family}, lit l'annotation par réflexion et construit
 * une table {@code Map<ModelFamily, PredictionStrategy>}. Grâce à ce mécanisme,
 * l'ajout d'une nouvelle famille ne nécessite <b>aucune</b> modification de cette
 * classe (principe ouvert/fermé).</p>
 */
@Component
public class StrategyResolver {

    private final Map<ModelFamily, PredictionStrategy> strategies = new EnumMap<>(ModelFamily.class);
    private final List<StrategyInfo> descriptors = new ArrayList<>();

    public StrategyResolver(ApplicationContext applicationContext) {
        // Découverte dynamique (IoC) : tous les beans portant l'annotation @Family.
        Map<String, Object> beans = applicationContext.getBeansWithAnnotation(Family.class);
        for (Map.Entry<String, Object> entry : beans.entrySet()) {
            Object bean = entry.getValue();
            // getTargetClass gère le cas des proxys (CGLIB/JDK) posés par Spring.
            Class<?> targetClass = AopUtils.getTargetClass(bean);
            if (!PredictionStrategy.class.isAssignableFrom(targetClass)) {
                continue;
            }
            // Lecture de l'annotation par réflexion sur la classe cible.
            Family family = targetClass.getAnnotation(Family.class);
            if (family == null) {
                continue;
            }
            strategies.put(family.value(), (PredictionStrategy) bean);
            descriptors.add(new StrategyInfo(family.value().name(), entry.getKey(), targetClass.getName()));
        }
    }

    /**
     * Retourne la stratégie adaptée au modèle demandé.
     * Si {@code modelName} est null/vide, on retombe sur la famille HYBRID
     * (modèle sélectionné) ; sinon la famille est déduite du nom.
     */
    public PredictionStrategy resolveForModel(String modelName) {
        ModelFamily family = familyOf(modelName);
        PredictionStrategy strategy = strategies.get(family);
        if (strategy == null) {
            throw new IllegalStateException("Aucune stratégie enregistrée pour la famille " + family);
        }
        return strategy;
    }

    /**
     * Invoque la méthode {@code evaluate} <b>par réflexion</b>.
     *
     * <p>On résout dynamiquement la {@link Method} puis on l'invoque : le
     * contrôleur ne connaît que l'interface {@link PredictionStrategy} et ne
     * dépend d'aucune implémentation concrète à la compilation.</p>
     */
    public PredictionResponse invoke(PredictionStrategy strategy, PredictionRequest request) {
        try {
            Method evaluate = strategy.getClass().getMethod("evaluate", PredictionRequest.class);
            return (PredictionResponse) evaluate.invoke(strategy, request);
        } catch (NoSuchMethodException | IllegalAccessException e) {
            throw new IllegalStateException("Impossible d'invoquer evaluate() par réflexion.", e);
        } catch (InvocationTargetException e) {
            Throwable cause = e.getTargetException();
            if (cause instanceof RuntimeException runtime) {
                throw runtime;
            }
            throw new IllegalStateException("L'exécution de evaluate() a échoué.", cause);
        }
    }

    /** Liste des stratégies découvertes (démonstration réflexion / IoC). */
    public List<StrategyInfo> list() {
        return List.copyOf(descriptors);
    }

    /** Déduit la famille depuis le nom du modèle (mêmes règles que {@code supports}). */
    private ModelFamily familyOf(String modelName) {
        if (modelName == null || modelName.isBlank()) {
            return ModelFamily.HYBRID;
        }
        String m = modelName.toLowerCase(Locale.ROOT);
        if (m.contains("hybrid")) {
            return ModelFamily.HYBRID;
        }
        if (m.contains("lstm") || m.contains("tcn")) {
            return ModelFamily.NEURAL;
        }
        return ModelFamily.TABULAR;
    }
}
