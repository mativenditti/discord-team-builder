package router

import (
	"go.opentelemetry.io/contrib/instrumentation/net/http/otelhttp"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"

	"github/mativenditti/discord-team-builder/internal/server/user"
)

type Router struct {
	Router http.Handler
}

func NewRouter(userHandler *user.Handler) *Router {
	router := chi.NewRouter()

	router.Use(middleware.Logger)

	// Register routes
	router.Get("/v1/users/{id}", userHandler.GetUser)

	otelHandler := otelhttp.NewHandler(router, "open-telemetry-api")

	r := &Router{
		Router: otelHandler,
	}

	return r
}
