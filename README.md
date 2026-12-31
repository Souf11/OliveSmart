

https://github.com/user-attachments/assets/41b23898-e4c6-4450-80c5-1d95aa706d6a



<div align="center">
  <h1>🫒 OliveSmart</h1>
  <p><strong>Plateforme microservices de prédiction du besoin net d'irrigation journalier (mm/j, m³/j, L/arbre/j) par modèles hybrides FAO-56 et Deep Learning</strong></p>

  ![Java](https://img.shields.io/badge/Java-17-orange?logo=openjdk)
  ![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.5-6DB33F?logo=springboot)
  ![Angular](https://img.shields.io/badge/Angular-17-DD0031?logo=angular)
  ![FastAPI](https://img.shields.io/badge/FastAPI-Python%203.12-009688?logo=fastapi)
  ![PyTorch](https://img.shields.io/badge/PyTorch-CPU-EE4C2C?logo=pytorch)
  ![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?logo=mysql)
  ![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker)
  ![Jenkins](https://img.shields.io/badge/CI-Jenkins%20LTS-D24939?logo=jenkins)
</div>

---

## Table des matières

- [1. À propos d'OliveSmart](#1-à-propos-dolivesmart)
- [2. Fonctionnalités principales](#2-fonctionnalités-principales)
- [3. Architecture logicielle](#3-architecture-logicielle)
- [4. Vidéo de démonstration & captures d'écran](#4-vidéo-de-démonstration--captures-décran)
- [5. Partie Deep Learning & Modèles Hybrides](#5-partie-deep-learning--modèles-hybrides)
- [6. Démarrage rapide](#6-démarrage-rapide)
- [7. Tests & CI/CD Jenkins](#7-tests--cicd-jenkins)
- [8. Résultats mesurés & limites](#8-résultats-mesurés--limites)
- [9. Structure du dépôt](#9-structure-du-dépôt)
- [10. Dépannage](#10-dépannage)
- [11. Auteurs & crédits](#11-auteurs--crédits)

---

## 1. À propos d'OliveSmart

**OliveSmart** est une plateforme complète de prédiction du **besoin net d'irrigation journalier** pour les vergers d'oliviers (*Olea europaea* L.) dans la région de **Marrakech–Haouz (Maroc)**, réalisée à l'**École Marocaine des Sciences de l'Ingénieur (EMSI Marrakech)** par **Soufiane Demnati**, **Yousra Ouhajou** et **Abdellah Magha**, sous l'encadrement de **Dr. Mohamed Lachgar** et **Dr. Oumayma Ouedrhiri**.

Le système combine une architecture microservices polyglotte orchestrée par **Docker Compose** (**Spring Cloud Netflix Eureka**, **Spring Cloud Gateway**, 4 microservices métier **Spring Boot 3.2.5**, base **MySQL 8.0**, interface **Angular 17 + Angular Material + Leaflet**), un sidecar dédié d'inférence **Python 3.12 / FastAPI** servant **8 modèles ML/DL/Hybrides** entraînés sur **5 479 jours** NASA POWER (2010–2024), et un pipeline CI/CD **Jenkins**.

---

## 2. Fonctionnalités principales

- **Validation spatiale stricte (Haversine)** : restriction serveur des prédictions à la zone d'entraînement validée (rayon de **30 km** centré sur Marrakech `31.6295° N, 7.9811° W`) pour éviter toute extrapolation hors domaine.
- **Prédiction multi-familles par réflexion Java** : sélection dynamique de stratégies (`tabular`, `neural`, `hybrid`) via `@Family` et `StrategyResolver` dans `prediction-service` (principe Open-Closed), avec sortie en `mm/j`, `m³/j`, `L/arbre/j` et intervalle empirique à **90 %**.
- **Modèles hybrides FAO-56 + ML/DL** : comparaison de 8 modèles (`random_forest`, `xgboost`, `catboost`, `lstm`, `tcn`, `hybrid_random_forest`, `hybrid_xgboost`, `hybrid_catboost`), avec sélection automatique de **`hybrid_xgboost`** (`R² = 0.9985` en validation, `R² = 0.9932` en test).
- **Analytique GraphQL & Catalogue JAX-RS** : requêtes flexibles via **Spring for GraphQL** (`/api/graphql`, GraphiQL) et catalogue REST/JAX-RS via **Jersey** (`/api/catalog/**`).
- **Sécurité & gestion multi-parcelles** : authentification **JWT**, gestion CRUD des parcelles, carte interactive **Leaflet** (`/carte`, `/parcelles`), et historique filtrable par exploitation.
- **CI/CD Jenkins automatisé** : pipeline parallèle (`Pre-integration Tests` + compilation parallèle des **8 microservices**) avec vérification Docker Compose.

---

## 3. Architecture logicielle

<div align="center">
  <img src="paper/figures/olivesmart_architecture.png" alt="OliveSmart Software Architecture" width="100%" />
</div>

### Flux d'appels inter-services

```mermaid
flowchart LR
    Browser["Navigateur Web"] --> FE["frontend (Angular 17 :4200)"]
    FE -->|"/api/** (proxy Nginx)"| GW["api-gateway (Spring Cloud Gateway :8080)"]
    GW -.->|"Découverte lb://"| EUR["eureka-server (:8761)"]
    GW --> DS["data-service (:8081)"]
    GW --> PS["prediction-service (:8082)"]
    GW --> AS["analytics-service (:8083 GraphQL)"]
    GW --> JS["jersey-service (:8084 JAX-RS)"]
    PS -->|"OpenFeign (Zone & Save)"| DS
    PS -->|"WebClient (POST /predict)"| ML["ml-model-service (FastAPI :8000)"]
    AS -->|"WebClient (/metrics)"| ML
    JS -->|"WebClient (/models)"| ML
    DS --> DB[("MySQL 8.0 (:3307)\nolivesmart DB")]
    JEN["jenkins (:8090)"] -.->|"CI/CD Build & Test"| GW
```

| Service | Port | Rôle et technologies |
|---|---:|---|
| `frontend` | `4200` | Interface **Angular 17** standalone + Angular Material + Leaflet + Nginx |
| `api-gateway` | `8080` | Point d'entrée unique (**Spring Cloud Gateway**, routes `lb://`, CORS) |
| `eureka-server` | `8761` | Annuaire de services (**Spring Cloud Netflix Eureka**) |
| `data-service` | `8081` | Persistance **JPA/Hibernate**, JWT, validation Haversine, seeding CSV, Swagger |
| `prediction-service` | `8082` | Orchestration par réflexion (`@Family`), **OpenFeign**, **WebClient**, Swagger |
| `analytics-service` | `8083` | **Spring for GraphQL** (`/api/graphql`, GraphiQL) + REST |
| `jersey-service` | `8084` | Catalogue de modèles **JAX-RS / Jersey** (`/api/catalog/**`) |
| `ml-model-service` | `8000` | Inférence **Python 3.12 / FastAPI** (PyTorch, XGBoost, CatBoost, scikit-learn) |
| `mysql` | `3307` | Base **MySQL 8.0** (`olivesmart`, volume `mysql-data`) |
| `jenkins` | `8090` | CI/CD **Jenkins LTS** (Maven 3.9.9, Docker CLI, Docker Compose, Python 3) |

---

## 4. Vidéo de démonstration & captures d'écran

### Interface Web (Angular 17)

| Tableau de bord (`/dashboard`) | Évolution de la demande (`/dashboard`) |
|---|---|
| ![Dashboard KPI](paper/figures/ui_dashboard.png) | ![Dashboard Charts](paper/figures/ui_dashboard_charts.png) |

| Prédiction d'irrigation (`/prediction`) | Historique des prédictions (`/prediction`) |
|---|---|
| ![Prediction](paper/figures/ui_prediction.png) | ![Prediction History](paper/figures/ui_prediction_history.png) |

| Gestion des parcelles (`/parcelles`) | Carte de la zone étudiée (`/carte` — 30 km) |
|---|---|
| ![Parcelles](paper/figures/ui_parcelles.png) | ![Carte Marrakech](paper/figures/ui_carte.png) |

| Analytique par exploitation (`/analytics`) | Comparaison GraphQL des modèles (`/analytics`) |
|---|---|
| ![Analytics](paper/figures/ui_analytics.png) | ![Analytics Table](paper/figures/ui_analytics_table.png) |

### Pipeline CI/CD Jenkins

<div align="center">
  <img src="paper/figures/ci_jenkins_stages.png" alt="Jenkins Parallel Microservices Pipeline" width="95%" />
  <p><em>Vue Pipeline Graph (Build #3) : tests parallèles et compilation parallèle des 8 microservices.</em></p>
</div>

### Enregistrement vidéo complet

<video src="assets/demo.mp4" controls width="100%"></video>

> 📥 Si le lecteur intégré ne s'affiche pas dans votre navigateur : [Télécharger / Voir la vidéo de démonstration (`assets/demo.mp4`)](assets/demo.mp4)

---

## 5. Partie Deep Learning & Modèles Hybrides

L'entraînement repose sur **5 479 jours** de données météorologiques **NASA POWER** (du `2010-01-01` au `2024-12-31`) près de Marrakech, avec cible dérivée du bilan hydrique **FAO-56** ($K_c = 0.70$) :

- **Découpage chronologique strict** : `2010` (initialisation du bilan), `2011–2019` (entraînement), `2020–2022` (validation et sélection), `2023–2024` (test final hors échantillon).
- **14 variables causales** : `et0`, `etc`, `depletion_start`, `rain`, `solar`, `tmax`, `tmin`, `dew`, `wind`, `pressure`, `rain7`, `temperature7`, `season_sin`, `season_cos`.
- **3 familles comparées** : Tabulaire (`random_forest`, `xgboost`, `catboost`), Séquentielle PyTorch (`lstm` $L=28$, `tcn` $L=14$) et Hybride résiduelle FAO-56 + ML (`hybrid_random_forest`, `hybrid_xgboost`, `hybrid_catboost`).

| Distributions des variables NASA POWER | Comparaison sur validation (2020–2022) |
|---|---|
| ![Distributions](paper/figures/distributions.png) | ![Validation](paper/figures/validation.png) |

| Prédictions sur le jeu de test (2023–2024) | Interprétabilité SHAP (`hybrid_xgboost`) |
|---|---|
| ![Test](paper/figures/test.png) | ![SHAP](paper/figures/shap.png) |

| Courbe d'apprentissage LSTM | Courbe d'apprentissage TCN |
|---|---|
| ![LSTM Loss](paper/figures/lstm_loss.png) | ![TCN Loss](paper/figures/tcn_loss.png) |

---

## 6. Démarrage rapide

### Prérequis
- **Docker Desktop** avec Docker Compose v2 (`docker compose`)
- Le dossier local `OliveSmart` contenant `models/`, `data/` et `outputs/`

### Lancement en 3 commandes

```powershell
# 1. Cloner le dépôt
git clone https://github.com/Souf11/OliveSmart.git
cd OliveSmart

# 2. Configurer .env (ajuster OLIVESMART_HOST_PATH vers votre dossier local OliveSmart)
copy .env.example .env

# 3. Construire et démarrer les 10 conteneurs
docker compose up -d --build
```

**Comptes de démonstration** (créés automatiquement par `DataSeeder` — *ne pas utiliser en production*) :
- **Administrateur (`ADMIN`)** : `admin@olivesmart.ma` / `admin123`
- **Agriculteur démo** : `ahmed@olivesmart.ma` / `olive123` *(3 parcelles pré-chargées : Verger Menara, Domaine Tensift, Oliveraie Loudaya)*

### URLs des services
- **Interface Angular** : http://localhost:4200
- **API Gateway** : http://localhost:8080
- **Eureka Dashboard** : http://localhost:8761
- **Swagger Data / Prediction** : http://localhost:8081/swagger-ui.html | http://localhost:8082/swagger-ui.html
- **GraphiQL Analytics** : http://localhost:8083/graphiql
- **FastAPI ML Docs** : http://localhost:8000/docs
- **Jenkins CI/CD** : http://localhost:8090

---

## 7. Tests & CI/CD Jenkins

Le pipeline déclaratif [Jenkinsfile](Jenkinsfile) exécuté dans [jenkins/Dockerfile](jenkins/Dockerfile) orchestre :

| Étape | Branches / Actions | Commande |
|---|---|---|
| **Checkout** | Récupération du workspace | `cp -r /workspace/. .` |
| **Pre-integration Tests** *(parallèle)* | `Backend Unit Tests`, `ML Service Check`, `Frontend Check` | `mvn -B test`, `python3 -m compileall -q app` |
| **Build Microservices** *(parallèle)* | `eureka-server`, `api-gateway`, `data-service`, `prediction-service`, `analytics-service`, `jersey-service`, `ml-model-service`, `frontend` | `mvn -B -pl <service> -am compile` |
| **Deploy & Verify** | Vérification de l'état des conteneurs | `docker compose ps` |

---

## 8. Résultats mesurés & limites

### Performance sur validation (2020–2022)

| Modèle | MAE (mm/j) | RMSE (mm/j) | $R^2$ | WAPE (%) | Bias | Fit (s) |
|---|---:|---:|---:|---:|---:|---:|
| `FAO-56` *(cible)* | `0.0000` | `0.0000` | `1.0000` | `0.00` | `0.0000` | `0.00` |
| `random_forest` | `0.4266` | `0.7633` | `0.8816` | `14.82` | `-0.0527` | `0.58` |
| `xgboost` | `0.4144` | `0.7983` | `0.8705` | `14.39` | `-0.0504` | `0.55` |
| `catboost` | `0.4012` | `0.7373` | `0.8895` | `13.93` | `-0.0090` | `3.07` |
| `lstm` | `0.1730` | `0.3867` | `0.9696` | `6.01` | `-0.0255` | `3.99` |
| `tcn` | `0.3044` | `0.5470` | `0.9392` | `10.57` | `-0.0757` | `4.33` |
| `hybrid_random_forest` | `0.0388` | `0.1076` | `0.9976` | `1.35` | `-0.0058` | `0.64` |
| **`hybrid_xgboost`** *(sélectionné)* | **`0.0303`** | **`0.0845`** | **`0.9985`** | **`1.05`** | **`-0.0039`** | **`0.54`** |
| `hybrid_catboost` | `0.0460` | `0.0772` | `0.9988` | `1.60` | `0.0082` | `0.20` |

**Jeu de test final (2023–2024) — `hybrid_xgboost`** : `MAE = 0.0368 mm/j`, `RMSE = 0.1642 mm/j`, `R² = 0.9932`, `WAPE = 1.19%`, `Bias = 0.0018 mm/j`, couverture empirique de l'intervalle à 90 % = **`92.07%`** ($r_{90} = 0.0827\text{ mm/j}$).

### Limites connues
- **Émulateur FAO-56** : les modèles sont entraînés sur des cibles dérivées du bilan hydrique FAO-56 et non sur des volumes d'irrigation mesurés au champ (lysimètres/débitmètres).
- **Zone géographique unique** : la calibration actuelle couvre un rayon de 30 km autour de Marrakech (`31.6295° N, 7.9811° W`).

---

## 9. Structure du dépôt

```text
OliveSmart/
├── backend/                    # Parent Maven (Spring Boot 3.2.5 / Spring Cloud 2023.0.3)
│   ├── eureka-server/          # Registre Eureka (8761)
│   ├── api-gateway/            # Passerelle Spring Cloud Gateway (8080)
│   ├── data-service/           # JPA/MySQL, JWT, validation Haversine (8081)
│   ├── prediction-service/     # Stratégies par réflexion @Family, OpenFeign, WebClient (8082)
│   ├── analytics-service/      # Spring for GraphQL + REST (8083)
│   └── jersey-service/         # Catalogue JAX-RS / Jersey (8084)
├── frontend/                   # Angular 17 + Angular Material + Leaflet (4200)
├── ml-model-service/           # Sidecar FastAPI d'inférence (8000)
├── ml-training/                # Pipeline Python d'entraînement FAO-56, ML & DL (src/, tests/, train.py)
├── jenkins/                    # Dockerfile Jenkins LTS (Docker CLI, Compose, Maven 3.9, Python 3)
├── monitoring/                 # Configuration Prometheus & Grafana
├── paper/                      # Article LaTeX SoftwareX & figures
├── assets/                     # Vidéo de démonstration (demo.mp4)
├── docker-compose.yml          # Orchestration complète des 10 conteneurs
├── Jenkinsfile                 # Pipeline CI/CD parallèle
└── .env.example                # Variables d'environnement (DB, Eureka, OLIVESMART_HOST_PATH)
```

---

## 10. Dépannage

- **Erreur `503` sur la Gateway au démarrage** : patienter ~30 s que tous les services Spring Boot s'enregistrent dans Eureka (`http://localhost:8761`) et que le cache `lb://` de la Gateway se rafraîchisse.
- **Modèles non chargés dans `ml-model-service`** : vérifier que `OLIVESMART_HOST_PATH` dans `.env` pointe bien vers le dossier contenant `models/`, `data/` et `outputs/`.
- **Port MySQL `3306` occupé** : le conteneur MySQL est déjà mappé sur le port hôte **`3307`** (`3307:3306`) pour éviter tout conflit.
- **Port Jenkins** : Jenkins est exposé sur **`8090`** (`8090:8080`) pour ne pas entrer en conflit avec `api-gateway` (`8080`).

---

## 11. Auteurs & crédits

- **Équipe** : **Soufiane Demnati**, **Yousra Ouhajou** et **Abdellah Magha** — **École Marocaine des Sciences de l'Ingénieur (EMSI Marrakech)**
- **Encadrants** : **Dr. Mohamed Lachgar** et **Dr. Oumayma Ouedrhiri**
- **Données** : **NASA POWER** Agroclimatology Archive (`2010–2024`, Marrakech)
