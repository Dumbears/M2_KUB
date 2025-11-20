# Créer le dossier principal
mkdir -p tp/{app/backend,app/frontend,k8s,ci}
cd tp

# Démarrer Minikube (si ce n'est pas déjà fait)
minikube start
minikube addons enable ingress


kubectl create secret generic postgres-secrets \
  --from-literal=POSTGRES_USER=admin \
  --from-literal=POSTGRES_PASSWORD=password123 \
  --from-literal=POSTGRES_DB=tp_db

# Créez le fichier k8s/postgres.yaml avec ce contenu :
sudo nano k8s/postgres.yaml

# Créez app/backend/package.json :
sudo nano app/backend/package.json

# Créez app/backend/server.js :
sudo nano app/backend/server.js


# Créez app/backend/Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json./
RUN npm install --production
COPY..

# Sécurité : Utiliser un user non-root
USER node
EXPOSE 3000
CMD ["node", "server.js"]

# Créez k8s/backend.yaml :
sudo nano k8s/backend.yaml :


# Créez app/frontend/index.html :
sudo nano app/frontend/index.html

# Créez app/frontend/nginx.conf (Configuration non-root pour le port 8080) :

sudo nano app/frontend/nginx.conf

# Créez app/frontend/Dockerfile :
FROM nginx:alpine
# Copier la config custom
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Copier le site
COPY index.html /usr/share/nginx/html/
# Permissions pour user non-root (nginx user id 101 dans alpine)
RUN chown -R 101:101 /usr/share/nginx/html && \
    chmod -R 755 /usr/share/nginx/html && \
    touch /var/run/nginx.pid && \
    chown -R 101:101 /var/run/nginx.pid && \
    chown -R 101:101 /var/cache/nginx
USER 101
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]

# Créez k8s/frontend.yaml :
sudo nano k8s/frontend.yaml

# Créez k8s/ingress.yaml :
sudo nano k8s/ingress.yaml

# Créez le fichier .github/workflows/ci.yaml :
sudo nano .github/workflows/ci.yaml


# Commandes pour lancer le projet (Runbook)

# Construire les images directement dans Minikube
eval $(minikube docker-env)
docker build -t backend:v1./app/backend
docker build -t frontend:v1./app/frontend

# Appliquer les manifestes Kubernetes
kubectl apply -f k8s/postgres.yaml
kubectl apply -f k8s/backend.yaml
kubectl apply -f k8s/frontend.yaml
kubectl apply -f k8s/ingress.yaml

# Vérifier que tout tourne
kubectl get pods
Attendez que tout soit en statut 'Running' (2/2 frontend, 2/2 backend, 1/1 postgres)

# Accéder à l'application
minikube tunnel
(Laissez cette fenêtre ouverte et tapez votre mot de passe admin/root si demandé).

Ouvrez votre navigateur et allez sur : http://localhost (ou l'IP donnée par minikube ip si le tunnel ne fonctionne pas, mais minikube tunnel est le standard).