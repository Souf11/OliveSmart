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
 * Stratégie des modèles neuronaux (lstm, tcn).
 *
 * <p>Les réseaux récurrents/convolutionnels consomment des séquences : la
 * stratégie exige donc au moins {@value #MIN_HISTORY} jours d'historique et
 * échoue explicitement si data-service en fournit moins.</p>
 */
@Family(ModelFamily.NEURAL)
@Service
public class NeuralPredictionStrategy extends AbstractPredictionStrategy {

    private static final String STRATEGY_NAME = "NeuralPredictionStrategy";
    private static final String DEFAULT_MODEL = "lstm";
    /** Longueur de séquence minimale exigée par les modèles neuronaux. */
    private static final int MIN_HISTORY = 28;

    public NeuralPredictionStrategy(MlModelClient mlModelClient, DataServiceClient dataServiceClient) {
        super(mlModelClient, dataServiceClient);
    }

    @Override
    public ModelFamily family() {
        return ModelFamily.NEURAL;
    }

    @Override
    public boolean supports(String modelName) {
        if (isBlank(modelName)) {
            return false;
        }
        String m = modelName.toLowerCase(Locale.ROOT);
        return m.contains("lstm") || m.contains("tcn");
    }

    @Override
    public PredictionResponse evaluate(PredictionRequest request) {
        String model = isBlank(request.model()) ? DEFAULT_MODEL : request.model();
        int requested = request.days() != null ? request.days() : DEFAULT_DAYS;
        // NEURAL : séquence d'au moins MIN_HISTORY jours.
        int historyDays = Math.max(MIN_HISTORY, requested);
        List<WeatherRecordDto> history = dataServiceClient.getWeatherHistory(historyDays);
        if (history.size() < MIN_HISTORY) {
            throw new IllegalStateException("La famille NEURAL exige au moins " + MIN_HISTORY
                    + " jours d'historique (reçu : " + history.size() + ").");
        }
        MlPredictResponse mlResponse = mlModelClient.predict(buildRequest(history, request, model));
        return toResponse(mlResponse, model, family(), STRATEGY_NAME);
    }
}
