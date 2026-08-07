# Étape 1: Build
FROM golang:1.26.5-alpine AS builder

WORKDIR /app

# Installer dépendances système (FFmpeg, git)
RUN apk add --no-cache git ffmpeg

# Copier les fichiers de dépendances
COPY go.mod go.sum ./
RUN go mod download

# Copier le code source
COPY . .

# Build de l'application
RUN CGO_ENABLED=0 GOOS=linux go build -a -installsuffix cgo -o api ./cmd/api

# Étape 2: Image finale légère
FROM alpine:latest

WORKDIR /app

# Installer FFmpeg (nécessaire pour le transcodage)
RUN apk add --no-cache ca-certificates ffmpeg

# Copier le binaire compilé
COPY --from=builder /app/api .

# Copier les migrations si nécessaire
COPY --from=builder /app/migrations ./migrations

# Exposer le port
EXPOSE 8080

# Healthcheck
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --spider -q http://localhost:8080/health || exit 1

# Lancer l'application
CMD ["./api"]
