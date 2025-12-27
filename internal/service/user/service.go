package user

import (
	"context"
	"errors"
	"go.opentelemetry.io/otel/codes"
	"go.opentelemetry.io/otel/trace"
	"log/slog"

	"github/mativenditti/discord-team-builder/internal/domain"
)

// Service handles user-related business logic
type Service struct {
	tracer trace.Tracer
	logger *slog.Logger
}

// NewService creates a new user service
func NewService(tracer trace.Tracer, logger *slog.Logger) *Service {
	return &Service{
		tracer: tracer,
		logger: logger,
	}
}

// GetByID retrieves a user by their ID
func (s *Service) GetByID(ctx context.Context, id int) (*domain.User, error) {
	ctx, span := s.tracer.Start(ctx, "Service.GetByID")
	defer span.End()

	if id <= 0 {
		s.logger.ErrorContext(ctx, "user id must be a positive number")
		err := errors.New("invalid user ID")
		span.SetStatus(codes.Error, err.Error())
		return nil, err
	}

	user := &domain.User{
		ID:    id,
		Name:  "John Doe",
		Email: "john.doe@example.com",
	}

	return user, nil
}
