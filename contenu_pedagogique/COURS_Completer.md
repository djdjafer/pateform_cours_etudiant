# COURS COMPLET - ÉLÉMENTS D'INTÉLLIGENCE ARTIFICIELLE APPLIQUÉE

## Table des matières
1. Introduction à l'intelligence artificielle
2. Mathématiques de base pour l'IA
3. Apprentissage automatique
4. Classification supervisée
5. Apprentissage non supervisé
6. Réseaux de neurones
7. Mini-projet

---

## CHAPITRE 1 : INTRODUCTION À L'INTELLIGENCE ARTIFICIELLE

### 1.1 Définitions et champ d'application de l'IA

**Objectifs pédagogiques** :
- Comprendre ce qu'est l'IA en tant que discipline
- Identifier les domaines d'application majeurs
- Distinguer IA faible (narrow AI) d'IA forte (general AI)

**Contenu** :
L'intelligence artificielle (IA) est un ensemble de techniques informatiques visant à créer des systèmes capables de reproduire, imiter ou surpasser les capacités cognitives humaines dans des tâches spécifiques.

**Domaines d'application majeurs** :
- Traitement du langage naturel (NLP)
- Vision par ordinateur
- Robotics
- **Énergies renouvelables** (prévision météo, optimisation énergétique)
- **Ingénierie industrielle** (maintenance prédictive, qualité)

### 1.2 Évolution historique de l'IA

**Timeline chronologique** :
- 1950 : Alan Turing pose la question "peut une machine penser ?"
- 1956 : Dartmouth Conference - naissance du terme IA
- 1969-1974 : Premiers "hivers de l'IA"
- 1980s : IA symbolique → systèmes experts
- 1997 : Deep Blue bat Kasparov (échecs)
- 2011 : Systèmes de reconnaissance vocale omniprésents
- 2012 : AlexNet - révolution du Deep Learning
- 2016 : AlphaGo bat Lee Sedol (Go)
- 2020s : IA générative (GPT, DALL-E, etc.)

### 1.3 Machine Learning vs Deep Learning

| Aspect | Machine Learning | Deep Learning |
|--------|------------------|---------------|
| Définition | Algorithmes apprenant à partir de données | Réseaux de neurones profonds |
| Besoins données | Modérés (1K-100K) | Beaucoup (100K+) |
| Performance | Bonne avec features bien engineering | Excellent avec grandes données |
| Explications | Plus interprétables | Black box |
| Temps entraînement | Rapide | Long (GPU nécessaire) |
| Cas d'usage | Classification tabulaire | Images, texte, audio |

### 1.4 Applications concrètes en ingénierie/énergies renouvelables

**Exemple 1 : Prévision de production solaire**
- Données météo (ensoleillement, température)
- Algorithme : régression temporelle
- Bénéfice : optimisation de la production attendue

**Exemple 2 : Maintenance prédictive d'éoliennes**
- Analyse vibration, température
- Détection anomalies avant panne
- Réduction coûts maintenance

**Exemple 3 : Optimisation réseau électrique**
- Répartition charge/production
- IA pour équilibrage automatique
- Réduction pertes énergétiques

### 1.5 Éthique de l'IA

**Enjeux majeurs** :
- Biais algorithmiques (fairness)
- Protection des données personnelles
- Transparence des décisions
- Impact sur l'emploi

**Bonnes pratiques** :
- Documentation des données d'entraînement
- Validation par humains des décisions critiques
- Respect des réglementations (RGPD)

---

## CHAPITRE 2 : MATHÉMATIQUES DE BASE POUR L'IA

### 2.1 Algèbre linéaire : vecteurs, matrices, produits, normes

**2.1.1 Vecteurs**
Un vecteur est une suite ordonnée de nombres réels :
$$\vec{v} = \begin{pmatrix} v_1 \\ v_2 \\ \vdots \\ v_n \end{pmatrix}$$

Opérations :
- Ajout : $\vec{u} + \vec{v} = \begin{pmatrix} u_1+v_1 \\ \vdots \\ u_n+v_n \end{pmatrix}$
- Produit scalaire : $k\vec{v} = \begin{pmatrix} kv_1 \\ \vdots \\ kv_n \end{pmatrix}$

**2.1.2 Matrices**
Une matrice de taille $m \times n$ :
$$A = \begin{pmatrix} a_{11} & a_{12} & \cdots & a_{1n} \\ a_{21} & a_{22} & \cdots & a_{2n} \\ \vdots & \vdots & \ddots & \vdots \\ a_{m1} & a_{m2} & \cdots & a_{mn} \end{pmatrix}$$

**2.1.3 Produits scalaires et vecteurs orthogonaux**
- Produit scalaire : $\vec{u} \cdot \vec{v} = \sum_i u_i v_i$
- Norme (L2) : $\|\vec{v}\| = \sqrt{\vec{v} \cdot \vec{v}}$

### 2.2 Probabilités et statistiques

**2.2.1 Variables aléatoires**
- Variable aléatoire discrète : peut prendre un nombre fini de valeurs
- Variable aléatoire continue : peut prendre des valeurs dans un intervalle

**2.2.2 Lois usuelles**
- Loi normale (Gaussienne) : $f(x) = \frac{1}{\sigma\sqrt{2\pi}} e^{-\frac{(x-\mu)^2}{2\sigma^2}}$
- Loi binomiale : $P(X=k) = \binom{n}{k} p^k (1-p)^{n-k}$

### 2.3 Régression linéaire simple

**Fonction coût (MSE)** :
$$J(\theta_0, \theta_1) = \frac{1}{2m} \sum_{i=1}^m (y^{(i)} - (\theta_0 + \theta_1 x^{(i)}))^2$$

**Implémentation Scikit-learn** :
```python
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
import numpy as np

# Données d'exemple
X = np.array([[1], [2], [3], [4], [5]])
y = np.array([2, 4, 5, 4, 5])

# Train/test split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)

# Modèle
model = LinearRegression()
model.fit(X_train, y_train)

# Prédiction
y_pred = model.predict(X_test)
print(f"R² = {model.score(X_test, y_test):.3f}")
```

---

## CHAPITRE 3 : APPRENTISSAGE AUTOMATIQUE

### 3.1 Concepts clés

**Données, Modèles, Features, Labels** :
- Features (X) : variables d'entrée
- Labels (y) : variable à prédire
- Modèle : algorithme qui apprend la relation X→y

### 3.2 Pipeline d'apprentissage

1. Collecte des données
2. Nettoyage et prétraitement
3. Séparation train/test/validation
4. Entraînement du modèle
5. Évaluation
6. Déploiement

### 3.3 Types d'apprentissage

| Type | Surveillé | Non surveillé | Par renforcement |
|------|-----------|--------------|------------------|
| Objectif | Apprendre mapping X→y | Découvrir structure données | Maximiser récompense |
| Exemples | Classification, régression | Clustering, réduction dimension | Jeux, robotique |

---

## CHAPITRE 4 : CLASSIFICATION SUPERVISÉE

### 4.1 SVM (Support Vector Machine)

**Principe** : Trouver le hyperplan qui maximise la marge entre classes.

**Code Scikit-learn** :
```python
from sklearn.svm import SVC
from sklearn.metrics import confusion_matrix, classification_report

model = SVC(kernel='rbf', C=1.0)
model.fit(X_train, y_train)
y_pred = model.predict(X_test)

print(confusion_matrix(y_test, y_pred))
print(classification_report(y_test, y_pred))
```

### 4.2 Arbres de décision

**Avantages** : Interprétables, gèrent données catégorielles
**Inconvénients** : Surapprentissage (overfitting)

**Code Scikit-learn** :
```python
from sklearn.tree import DecisionTreeClassifier

model = DecisionTreeClassifier(max_depth=5)
model.fit(X_train, y_train)
```

### 4.3 Évaluation de performance

| Métrique | Formule | Interprétation |
|----------|---------|----------------|
| Précision (Accuracy) | (TP+TN)/(TP+TN+FP+FN) | Taux de bonnes prédictions |
| Précision (Precision) | TP/(TP+FP) | Pertinence des prédictions positives |
| Rappel (Recall) | TP/(TP+FN) | Capacité à détecter les positifs |
| F1-score | 2×(P×R)/(P+R) | Harmonique de P et R |

---

## CHAPITRE 5 : APRENTISSAGE NON SUPERVISÉ

### 5.1 K-means

** Algorithme** :
1. Initialiser K centres aléatoirement
2. Assigner chaque point au centre le plus proche
3. Recalculer centres comme moyenne des points assignés
4. Répéter jusqu' convergence

**Code Scikit-learn** :
```python
from sklearn.cluster import KMeans
import matplotlib.pyplot as plt

kmeans = KMeans(n_clusters=3, random_state=42)
labels = kmeans.fit_predict(X)

plt.scatter(X[:,0], X[:,1], c=labels)
plt.scatter(kmeans.cluster_centers_[:,0], kmeans.cluster_centers_[:,1], c='red', marker='x')
```

### 5.2 DBSCAN

**Concepts** :
- Core points : ≥ MinPts voisins dans rayon eps
- Border points : voisins d'un core point mais pas core
- Noise : points n'appartenant à aucun cluster

---

## CHAPITRE 6 : RÉSEAUX DE NEURONONES

### 6.1 Architecture d'un réseau de neurones

**Perceptron multicouche** :
- Couche d'entrée : features
- Couches cachées : neurones avec fonctions d'activation
- Couche de sortie : prédiction

**Fonctions d'activation** :
- ReLU : max(0, x)
- Sigmoid : 1/(1+e^(-x))
- Softmax : pour classification multi-classes

### 6.2 Introduction au Deep Learning

**Avantages** :
- Apprentissage automatique de features
- Résolution de problèmes complexes
- Performance excellence sur images/texte

**Code TensorFlow** :
```python
import tensorflow as tf
from tensorflow.keras import layers, models

model = models.Sequential([
    layers.Dense(128, activation='relu', input_shape=(784,)),
    layers.Dropout(0.2),
    layers.Dense(10, activation='softmax')
])

model.compile(optimizer='adam',
              loss='sparse_categorical_crossentropy',
              metrics=['accuracy'])

# Entraînement
model.fit(x_train, y_train, epochs=5, batch_size=32)
```

### 6.3 Introduction aux CNN (Convolutional Neural Networks)

**Architecture** :
- Couches de convolution
- Couches de pooling
- Couches denses

**Application** : Classification d'images MNIST

---

## CHAPITRE 7 : MINI-PROJET

### 7.1 Liste des projets

1. **Reconnaissance des caractères manuscrits (OCR)** - Dataset MNIST
2. **Prédiction des catastrophes naturelles** - Données météo/événements
3. **Chatbot pour questions entreprise** - Dataset FAQ
4. **Détection d'anomalies machines** - Données vibration
5. **Analyse de sentiments réseaux sociaux** - Tweets/avis produits

### 7.2 Structure d'un projet

1. **Objectifs** : Ce que le projet doit accomplir
2. **Prérequis** : Niveau requis, bibliothèques
3. **Jeu de données** : Source, format, taille
4. **Solution attendue** : Description, métriques de performance
5. **Corrigé détaillé** : Étapes, code, explication

---

## QCM DÉTAILLES (150+ QCM)

Chaque QCM comprend :
- Question
- 4 propositions (A, B, C, D)
- Réponse correcte
- Correction détaillée
- Explication des réponses incorrectes

---

## EXERCICES CORRIGÉS

**Format standard** :
- Enoncé détaillé
- Données de test
- Solution pas à pas
- Code Python commenté
- Résultats attendus

---

## NOTEBOOKS JUPYTER

**Contenu de chaque notebook** :
- Introduction théorique
- Code exécutable
- Visualisations
- Exercices à réaliser
- Solutions cachées (accessible admin)

---

## SUPPORTS POWERPOINT

Chaque chapitre a un fichier .pptx correspondant avec :
- Page de garde (logo, photo prof, titre)
- Objectifs pédagogiques
- Diapositives théoriques
- Exemples de code
- Schémas et figures
- Points clés à retenir
- Notes du présentateur