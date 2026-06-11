package handlers

import (
	"database/sql"
	"encoding/json"
	"errors"
	"net/http"
	"time"

	"formbuilder-backend/db"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

type Response struct {
	ID          string    `db:"id"           json:"id"`
	FormID      string    `db:"form_id"      json:"form_id"`
	Data        JSONB     `db:"data"         json:"data"`
	SubmittedAt time.Time `db:"submitted_at" json:"submitted_at"`
}

// SubmitResponse handles POST /api/forms/:id/responses
func SubmitResponse(c *fiber.Ctx) error {
	formID := c.Params("id")
	if _, err := uuid.Parse(formID); err != nil {
		return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "Invalid form ID"})
	}

	// Verify form exists
	var form Form
	err := db.DB.Get(&form, `SELECT id, name, schema, created_at FROM forms WHERE id = $1`, formID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return c.Status(http.StatusNotFound).JSON(fiber.Map{"error": "Form not found"})
		}
		return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	var responseData json.RawMessage
	if err := c.BodyParser(&responseData); err != nil {
		return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "Invalid response data"})
	}

	dataBytes, err := json.Marshal(responseData)
	if err != nil {
		return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "Failed to parse response data"})
	}

	id := uuid.New().String()
	query := `INSERT INTO responses (id, form_id, data) VALUES ($1, $2, $3) RETURNING id, form_id, data, submitted_at`
	var response Response
	if err := db.DB.Get(&response, query, id, formID, JSONB(dataBytes)); err != nil {
		return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}
	return c.Status(http.StatusCreated).JSON(response)
}

// GetResponses handles GET /api/forms/:id/responses
func GetResponses(c *fiber.Ctx) error {
	formID := c.Params("id")
	if _, err := uuid.Parse(formID); err != nil {
		return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "Invalid form ID"})
	}

	// Verify form exists
	var form Form
	err := db.DB.Get(&form, `SELECT id, name, schema, created_at FROM forms WHERE id = $1`, formID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return c.Status(http.StatusNotFound).JSON(fiber.Map{"error": "Form not found"})
		}
		return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	var responses []Response
	if err := db.DB.Select(&responses, `SELECT id, form_id, data, submitted_at FROM responses WHERE form_id=$1 ORDER BY submitted_at DESC`, formID); err != nil {
		return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}
	return c.JSON(responses)
}
