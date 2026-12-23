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
 * Stratégie des modèles tabulaires (random_forest, xgboost, catboost).
 *
 * <p>Ces modèles raisonnent sur un vecteur de caractéristiques construit à partir
 * de l'historique récent : on ne conserve donc qu'un historique court (le dernier
 * jour enrichi de quelques jours de contexte).</p>
 */
@Family(ModelFamily.TABULAR)
@Service
public class TabularPredictionStrategy extends AbstractPredictionStrategy {

    private static final String STRATEGY_NAME = "TabularPredictionStrategy";
    private static final String DEFAULT_MODEL = "random_forest";
    /** Historique court suffisant pour les modèles tabulaires. */
    private static final int SHORT_HISTORY = 7;

    public TabularPredictionStrategy(MlModelClient mlModelClient, DataServiceClient dataServiceClient) {
        super(mlModelClient, dataServiceClient);
    }

    @Override
    public ModelFamily family() {
        return ModelFamily.TABULAR;
    }

    @Override
    public boolean supports(String modelName) {
        if (isBlank(modelName)) {
            return false;
        }
        String m = modelName.toLowerCase(Locale.ROOT);
        return !m.contains("hybrid") && !m.contains("lstm") && !m.contains("tcn");
    }

    @Override
    public PredictionResponse evaluate(PredictionRequest request) {
        String model = isBlank(request.model()) ? DEFAULT_MODEL : request.model();
        int days = request.days() != null ? request.days() : DEFAULT_DAYS;
        // TABULAR : dernier jour + historique court.
        int historyDays = Math.max(1, Math.min(days, SHORT_HISTORY));
        List<WeatherRecordDto> history = dataServiceClient.getWeatherHistory(historyDays);
        MlPredictResponse mlResponse = mlModelClient.predict(buildRequest(history, request, model));
        return toResponse(mlResponse, model, family(), STRATEGY_NAME);
    }
}
