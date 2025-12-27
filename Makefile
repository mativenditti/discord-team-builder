TARGET_BIN ?= $(BIN_NAME)
MAIN_APP := cmd/api/main.go

default: help

run:
	@go run $(MAIN_APP)

# 🛠️ Tarea para construir el binario (Producción/Distribución)
build:
	@go build -o $(TARGET_BIN) $(MAIN_APP)

# 🏃 Tarea para ejecutar el binario ya construido
start: build
	@./$(TARGET_BIN)

# 🧹 Tarea para limpiar archivos temporales y binarios
clean:
	@rm -f $(TARGET_BIN)

# 🧹 Tarea para actualizar dependencias y limpiar el go.mod
tidy:
	@go mod tidy

# 🧪 Tarea para correr todos los tests
test:
	@go test ./... -v

# ==================================
# Documentación
# ==================================
help:
	@echo "Uso: make [tarea]"
	@echo ""
	@echo "Tareas comunes:"
	@echo "  run     - Ejecuta la aplicación usando 'go run' (para desarrollo)."
	@echo "  build   - Compila el binario ejecutable."
	@echo "  start   - Construye y luego ejecuta el binario."
	@echo "  test    - Corre todos los tests del proyecto."
	@echo "  clean   - Elimina el binario generado."
	@echo "  tidy    - Limpia dependencias en go.mod."