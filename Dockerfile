FROM golang:1.25.5-alpine AS builder

ARG APP_NAME
ENV APP_NAME=$APP_NAME
ENV BIN_NAME=bin${APP_NAME}

WORKDIR /app

COPY go.mod .
COPY go.sum .

RUN go mod download

COPY Makefile .
COPY . .

RUN apk update && apk add --no-cache make build-base

RUN CGO_ENABLED=0 GOOS=linux make build

FROM alpine:latest AS final

ARG APP_NAME
ENV APP_NAME=$APP_NAME
ENV BIN_NAME=bin${APP_NAME}

RUN adduser -D appuser

WORKDIR /app

COPY --from=builder --chown=appuser:appuser /app/${BIN_NAME} /app/${BIN_NAME}
COPY --from=builder --chown=appuser:appuser /app/internal/config/config.yaml /app/internal/config/config.yaml

USER appuser

EXPOSE 8080

ENTRYPOINT exec /app/${BIN_NAME}