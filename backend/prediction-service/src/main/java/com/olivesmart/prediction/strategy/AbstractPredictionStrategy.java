package com.olivesmart.prediction.strategy;

import com.olivesmart.prediction.client.DataServiceClient;
import com.olivesmart.prediction.client.MlModelClient;
import com.olivesmart.prediction.dto.MlPredictRequest;
import com.olivesmart.prediction.dto.MlPredictResponse;
import com.olivesmart.prediction.dto.PredictionRequest;
import com.olivesmart.prediction.dto.PredictionResponse;
import com.olivesmart.prediction.dto.WeatherRecordDto;

import java.util.List;

/**
 * Base commune aux stratégies concrètes : mutualise la construction de la requête
 * envoyée à ml-model-service et le mapping de sa réponse.
 *
 * <p>Cette classe n'est ni un bean ni annotée {@link Family} : seules les
 * implémentations concrètes le sont, et elles sont découvertes par réflexion.</p>
 */
public abstract class AbstractPredictionStrategy implements PredictionStrategy {

    /** Nombre de jours d'historique par défaut si le client n'en précise pas. */
    protected static final int DEFAULT_DAYS = 60;

    /** Coefficient cultural par défaut de l'olivier (repris de la FAO-56 / config Python). */
    protected static final double DEFAULT_KC = 0.70;

    /** Déficit initial par défaut (mm). */
    protected static final double DEFAULT_INITIAL = 0.0;

    protected final MlModelClient mlModelClient;
    protected final DataServiceClient dataServiceClient;

    protected AbstractPredictionStrategy(MlModelClient mlModelClient, DataServiceClient dataServiceClient) {
        this.mlModelClient = mlModelClient;
        this.dataServiceClient = dataServiceClient;
    }

    /** Construit le corps de la requête d'inférence à partir de l'historique météo. */
    protected MlPredictRequest buildRequest(List<WeatherRecordDto> history, PredictionRequest request, String model) {
        return new MlPredictRequest(
                history,
                request.kc() != null ? request.kc() : DEFAULT_KC,
                request.initial() != null ? request.initial() : DEFAULT_INITIAL,
                model);
    }

    /** Traduit la réponse brute de ml-model-service en réponse d'API complète. */
    protected PredictionResponse toResponse(MlPredictResponse ml, String model, ModelFamily family, String strategyName) {
        Double intervalLow = null;
        Double intervalHigh = null;
        List<Double> interval = ml.empiricalInterval90Mm();
        if (interval != null && interval.size() >= 2) {
            intervalLow = interval.get(0);
            intervalHigh = interval.get(1);
        }
        return new PredictionResponse(
                ml.mmPerDayNet(),
                ml.fao56MmPerDayNet(),
                ml.model() != null ? ml.model() : model,
                ml.date(),
                intervalLow,
                intervalHigh,
                ml.orchardInTrainingDomain(),
                strategyName,
                family.name(),
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null);
    }

    protected static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
