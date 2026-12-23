package com.olivesmart.prediction.strategy;

import com.olivesmart.prediction.client.DataServiceClient;
import com.olivesmart.prediction.client.MlModelClient;
import com.olivesmart.prediction.dto.MlPredictResponse;
import com.olivesmart.prediction.dto.PredictionRequest;
import com.olivesmart.prediction.dto.PredictionResponse;
import com.olivesmart.prediction.dto.WeatherRecordDto;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;

/**
 * Stratégie par défaut : modèles hybrides (hybrid_random_forest,
 * hybrid_xgboost — modèle sélectionné —, hybrid_catboost).
 *
 * <p>C'est la stratégie utilisée lorsque le client ne précise aucun modèle.
 * Elle transmet l'historique complet demandé (60 jours par défaut).</p>
 */
@Family(ModelFamily.HYBRID)
@Service
public class HybridPredictionStrategy extends AbstractPredictionStrategy {

    private static final String STRATEGY_NAME = "HybridPredictionStrategy";
    /** Modèle hybride sélectionné par défaut (cf. run.json du projet OliveSmart). */
    private static final String DEFAULT_MODEL = "hybrid_xgboost";

    public HybridPredictionStrategy(MlModelClient mlModelClient, DataServiceClient dataServiceClient) {
        super(mlModelClient, dataServiceClient);
    }

    @Override
    public ModelFamily family() {
        return ModelFamily.HYBRID;
    }

    @Override
    public boolean supports(String modelName) {
        if (isBlank(modelName)) {
            // Aucun modèle demandé -> on retombe sur le modèle sélectionné (hybride).
            return true;
        }
        return modelName.toLowerCase(Locale.ROOT).contains("hybrid");
    }

    @Override
    public PredictionResponse evaluate(PredictionRequest request) {
        String model = isBlank(request.model()) ? DEFAULT_MODEL : request.model();
        int days = request.days() != null ? request.days() : DEFAULT_DAYS;
        List<WeatherRecordDto> history = dataServiceClient.getWeatherHistory(days);
        MlPredictResponse mlResponse = mlModelClient.predict(buildRequest(history, request, model));
        return toResponse(mlResponse, model, family(), STRATEGY_NAME);
    }
}
