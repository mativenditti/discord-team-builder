package main

import (
	"context"
	"errors"
	"fmt"
	"go.opentelemetry.io/contrib/bridges/otelslog"
	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/log/global"
	"log"
	"net/http"
	"os/signal"
	"syscall"
	"time"

	"github/mativenditti/discord-team-builder/internal/config"
	"github/mativenditti/discord-team-builder/internal/router"

	userHdlr "github/mativenditti/discord-team-builder/internal/server/user"
	userSrv "github/mativenditti/discord-team-builder/internal/service/user"
)

func main() {
	conf := config.Load()
	port := conf.App.Port
	appName := conf.App.Name

	ctx := context.Background()

	ctx, stop := signal.NotifyContext(ctx, syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	appTracer := otel.Tracer("open-tracing-api-tracer")

	lp := global.GetLoggerProvider()

	userService := userSrv.NewService(appTracer, otelslog.NewLogger("open-tracing_service_logger", otelslog.WithLoggerProvider(lp)))
	userHandler := userHdlr.NewHandler(userService, appTracer, otelslog.NewLogger("open-tracing_handler_logger", otelslog.WithLoggerProvider(lp)))

	r := router.NewRouter(userHandler)

	httpServer := &http.Server{
		Addr:         fmt.Sprintf(":%d", port),
		Handler:      r.Router,
		ReadTimeout:  5 * time.Second,
		WriteTimeout: 10 * time.Second,
		IdleTimeout:  15 * time.Second,
	}

	log.Printf("Server starting on port %d.", port)

	go func() {
		if err := httpServer.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("Fatal error while starting server: %v", err)
		}
	}()

	<-ctx.Done()
	log.Println("Gracefully shutting down server.")

	shutdownCtx, shutdownCancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer shutdownCancel()

	if err := httpServer.Shutdown(shutdownCtx); err != nil {
		log.Fatalf("Server forced to shutdown after timeout: %v", err)
	}

	log.Println("Server successfully stopped.")
}
