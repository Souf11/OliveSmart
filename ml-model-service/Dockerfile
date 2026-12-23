FROM python:3.12-slim

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# libgomp1 : requis par xgboost / catboost (OpenMP) sur une image slim
RUN apt-get update \
    && apt-get install -y --no-install-recommends libgomp1 \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# PyTorch en version CPU uniquement : evite ~2 Go de dependances CUDA inutiles
# (l'inference tourne sur CPU dans ce sidecar).
RUN pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu

COPY app ./app

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
