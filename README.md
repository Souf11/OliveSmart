# OliveSmart — Plateforme microservices (Spring Boot + Angular)

Plateforme applicative autour du projet de **deep learning OliveSmart** : prédiction du
**besoin net d'irrigation journalier (mm/j)** d'un verger d'oliviers près de Marrakech,
cible dérivée de **FAO-56**.

Le projet Python existant (`OliveSmart_Complete_Local_Project/OliveSmart`) est **réutilisé
tel quel** : ses modèles *pickle* sont servis par un sidecar Python (FastAPI), et la logique
de l'application est répartie en microservices Spring Boot orchestrés par Eureka + Gateway.

---

## Architecture

```
                       ┌────────────────────┐
                       │  Angular 17 (4200) │  Angular Material
                       └─────────┬──────────┘
                                 │ /api/**  (proxy nginx ou proxy.conf.json)
                       ┌─────────▼──────────┐
                       │  api-gateway (8080)│  Spring Cloud Gateway + CORS
                       └───┬────┬────┬──────┘
             lb://         │    │    │            lb://
        ┌──────────────────┘    │    └──────────────────┐
        │                       │                       │
┌───────▼────────┐   ┌──────────▼─────────┐   ┌─────────▼─────────┐   ┌────────────────────┐
│ data-service   │   │ prediction-service │   │ analytics-service │   │  jersey-service    │
│ (8081)         │   │ (8082)             │   │ (8083) GraphQL    │   │  (8084) JAX-RS     │
│ JPA/Hibernate  │◄──┤ Feign + WebClient  │   │ Feign + WebClient │   │  WebClient         │
│ MySQL          │   │ stratégies 🔍      │   │ /api/graphql      │   │  /api/catalog/**   │
└───────┬────────┘   └──────────┬─────────┘   └─────────┬─────────┘   └─────────┬─────────┘
        │                       │                       │                       │
        │        ┌──────────────┴───────────────────────┴───────────────────────┘
        │        │
        │   ┌────▼──────────────────┐        ┌────────────────────┐
        └──►│ ml-model-service      │        │  eureka-server     │
   MySQL    │ (8000) Python FastAPI │        │  (8761) découverte │
            │ modèles pickle OliveSmart      └────────────────────┘
            └───────────────────────┘
```

🔍 = sélection de stratégie par **réflexion** (programmation dynamique par réflexion).

---

## Services

| Service | Port | Rôle | Points clés |
|---|---|---|---|
| `eureka-server` | 8761 | Annuaire de services | Spring Cloud Netflix Eureka |
| `api-gateway` | 8080 | Point d'entrée unique | Spring Cloud Gateway, routes `lb://`, CORS |
| `data-service` | 8081 | Persistance | Spring + **Hibernate/JPA**, **MySQL**, seeding, Swagger |
| `prediction-service` | 8082 | Orchestration prédiction | **stratégies par réflexion** (IoC/OCP), **OpenFeign** + **WebClient**, Swagger |
| `analytics-service` | 8083 | Analytique | **Spring for GraphQL** (`/api/graphql`) + REST, Swagger |
| `jersey-service` | 8084 | Catalogue de modèles | **JAX-RS / Jersey** |
| `ml-model-service` | 8000 | Inférence DL | **Python FastAPI**, charge les pickles OliveSmart |
| `frontend` | 4200 | Interface | **Angular 17** standalone + **Angular Material** |
| `mysql` | 3306 | Base de données | MySQL 8 |

---

## Correspondance avec les thèmes du cours

| Thème | Où c'est mis en œuvre |
|---|---|
| Programmation dynamique par réflexion | `prediction-service` → `StrategyResolver` (découverte des beans `@Family`, invocation de `evaluate` par réflexion) |
| Spring IoC | Injection par constructeur dans tous les services (`@Component`, `@Service`, `@RestController`) |
| Spring IoC & OCP — stratégies d'injection et sélection | Interface `PredictionStrategy` + implémentations `Tabular/Neural/Hybrid`, sélection runtime (OCP : ajouter une famille = ajouter une classe) |
| Spring + Hibernate dans une architecture microservices | `data-service` (entités JPA, repositories, sessions Hibernate) |
| Spring Boot & Swagger | `springdoc-openapi-starter-webmvc-ui` sur data/prediction/analytics (`/swagger-ui.html`) |
| JAX-RS / Jersey | `jersey-service` (`@Path`, `ResourceConfig`, `ExceptionMapper`) |
| Spring `@RestController` | data-service, prediction-service, analytics-service |
| Client REST (front) | Angular `HttpClient` vers l'API REST (au lieu de React) |
| Service GraphQL | `analytics-service` (`schema.graphqls`, `@QueryMapping`, GraphiQL) |
| Orchestration Eureka + Gateway + OpenFeign | `eureka-server`, `api-gateway`, `@FeignClient` de prediction-service |
| Architecture microservices avec WebClient | `MlModelClient` (WebClient réactif vers FastAPI) dans prediction et analytics |

> Non retenus (non nécessaires ici) : RabbitMQ et RestTemplate (WebClient/Feign couvrent les appels inter-services).

---

## Démarrage rapide — Docker

Prérequis : Docker Desktop, et le projet OliveSmart présent localement.

```powershell
cd olivesmart-platform
copy .env.example .env      # ajustez OLIVESMART_HOST_PATH si besoin
docker compose up --build
```

Puis :

- Interface Angular : http://localhost:4200
- Gateway : http://localhost:8080
- Eureka : http://localhost:8761
- Swagger data-service : http://localhost:8081/swagger-ui.html
- Swagger prediction-service : http://localhost:8082/swagger-ui.html
- GraphiQL analytics : http://localhost:8083/graphiql
- ml-model-service : http://localhost:8000/docs

> `OLIVESMART_HOST_PATH` doit pointer vers le dossier `...\OliveSmart` (qui contient `models/`,
> `data/`, `outputs/`). Il est monté en lecture seule dans les conteneurs sur `/opt/OliveSmart`.

---

## Démarrage local (développement)

1. **MySQL** puis `ml-model-service` :

   ```powershell
   # sidecar Python (port 8000)
   cd ml-model-service
   .\run_local.bat
   ```

2. **Backend** (nécessite JDK 17 + Maven) — dans l'ordre :

   ```powershell
   cd backend
   mvn -pl eureka-server spring-boot:run
   mvn -pl api-gateway   spring-boot:run
   mvn -pl data-service  spring-boot:run
   mvn -pl prediction-service spring-boot:run
   mvn -pl analytics-service spring-boot:run
   mvn -pl jersey-service spring-boot:run
   ```

3. **Frontend** :

   ```powershell
   cd frontend
   npm install
   npm start        # http://localhost:4200 (proxy /api -> http://localhost:8080)
   ```

---

## Principaux endpoints (via la gateway `http://localhost:8080`)

| Méthode | URL | Description |
|---|---|---|
| GET | `/api/data/weather?limit=100` | Enregistrements météo |
| GET | `/api/data/weather/latest?days=30` | Historique météo (N derniers) |
| GET | `/api/data/stats` | Compteurs (météo, prédictions, modèles) |
| GET | `/api/data/models` | Catalogue des modèles + métriques |
| POST | `/api/data/predictions` | Persister une prédiction (interne) |
| POST | `/api/predict` | **Prédire le besoin net (mm/j)** |
| GET | `/api/predict/strategies` | Stratégies découvertes par réflexion |
| GET | `/api/predict/models` | Modèles (proxy ml-model-service) |
| GET | `/api/analytics/overview` | Vue d'ensemble (REST) |
| POST | `/api/graphql` | Endpoint GraphQL |
| GET | `/api/catalog/models` | Catalogue JAX-RS |

### Exemple — prédiction

```bash
curl -X POST http://localhost:8080/api/predict \
  -H "Content-Type: application/json" \
  -d '{"model": "hybrid_xgboost", "kc": 0.70, "initial": 0.0, "days": 60}'
```

### Exemple — GraphQL

```graphql
{ overview { weatherRecords predictions selectedModel } }
```

---

## Le service de modèles (Python)

`ml-model-service` réutilise les modules `src` du projet OliveSmart :

- `GET /health`, `GET /models`, `GET /metrics` (contenu de `outputs/reports/run.json`)
- `POST /predict` — corps `{"history":[{date,tmin,tmax,dew,wind,solar,rain,pressure}, ...], "kc":0.7, "initial":0.0, "model":null}`
- `GET /predict/latest` — prédiction sur le dernier jour du cache

Modèle sélectionné : **hybrid_xgboost** (`R² ≈ 0.9985` en validation).

---

## Limitation (importante)

> Un modèle entraîné sur des cibles **dérivées de FAO-56** n'a pas été validé indépendamment
> sur des besoins en irrigation **mesurés**. Les résultats sont à interpréter comme un
> émulateur du bilan hydrique, pas comme une vérité terrain.

---

## Structure du dépôt

```
olivesmart-platform/
├── docker-compose.yml          # orchestration complète
├── .env.example                # variables (DB, Eureka, chemin OliveSmart)
├── backend/
│   ├── pom.xml                 # parent Maven (Spring Boot 3.2.5 / Spring Cloud 2023.0.1)
│   ├── eureka-server/
│   ├── api-gateway/
│   ├── data-service/
│   ├── prediction-service/
│   ├── analytics-service/
│   └── jersey-service/
├── ml-model-service/           # sidecar Python FastAPI (modèles pickle)
└── frontend/                   # Angular 17 + Angular Material
```
