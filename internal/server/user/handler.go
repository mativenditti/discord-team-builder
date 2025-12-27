package user

import (
	"context"
	"encoding/json"
	"log/slog"
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
	"go.opentelemetry.io/otel/trace"

	"github/mativenditti/discord-team-builder/internal/domain"
	"github/mativenditti/discord-team-builder/internal/server/errors"

	userService "github/mativenditti/discord-team-builder/internal/service/user"
)

// UserService represents a basic user service
type UserService interface {
	GetByID(ctx context.Context, id int) (*domain.User, error)
}

// Handler handles user-related HTTP requests
type Handler struct {
	service UserService
	tracer  trace.Tracer
	logger  *slog.Logger
}

// NewHandler creates a new user handler
func NewHandler(service *userService.Service, tracer trace.Tracer, logger *slog.Logger) *Handler {
	return &Handler{
		service: service,
		tracer:  tracer,
		logger:  logger,
	}
}

// GetUser handles GET /v1/users/{id}
func (h *Handler) GetUser(w http.ResponseWriter, r *http.Request) {
	ctx, span := h.tracer.Start(r.Context(), "Handler.GetUser")
	defer span.End()

	h.logger.InfoContext(ctx, "GetUser request received", "method", r.Method, "path", r.URL.Path)

	// Extract ID from URL params
	idStr := chi.URLParam(r, "id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		h.logger.ErrorContext(ctx, "Invalid user ID", "id", idStr, "error", err)
		h.respondError(w, http.StatusBadRequest, errors.InvalidUserIDError.WithReason(err))
		return
	}

	h.logger.InfoContext(ctx, "Fetching user", "user_id", id)

	// Call service layer
	user, err := h.service.GetByID(ctx, id)
	if err != nil {
		h.logger.ErrorContext(ctx, "Failed to get user", "user_id", id, "error", err)
		h.respondError(w, http.StatusInternalServerError, errors.InternalServerError.WithReason(err))
		return
	}

	h.logger.InfoContext(ctx, "User retrieved successfully", "user_id", id, "username", user.Name)

	// Respond with JSON
	h.respondJSON(w, http.StatusOK, toUserResponse(user))
}

// Helper methods for JSON responses
func (h *Handler) respondJSON(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	err := json.NewEncoder(w).Encode(data)
	if err != nil {
		return
	}
}

func (h *Handler) respondError(w http.ResponseWriter, status int, data *errors.HTTPError) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	err := json.NewEncoder(w).Encode(data)
	if err != nil {
		return
	}
}
