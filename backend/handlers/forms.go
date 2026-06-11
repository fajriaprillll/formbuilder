package handlers

import (
	"database/sql"
	"database/sql/driver"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"time"

	"formbuilder-backend/db"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

// JSONB handles PostgreSQL JSONB fields as raw bytes
type JSONB []byte

func (j JSONB) MarshalJSON() ([]byte, error) {
	if len(j) == 0 {
		return []byte("[]"), nil
	}
	return j, nil
}

func (j *JSONB) UnmarshalJSON(b []byte) error {
	*j = append((*j)[0:0], b...)
	return nil
}

func (j JSONB) Value() (driver.Value, error) {
	if len(j) == 0 {
		return "[]", nil
	}
	return string(j), nil
}

func (j *JSONB) Scan(src interface{}) error {
	if src == nil {
		*j = nil
		return nil
	}
	switch t := src.(type) {
	case string:
		*j = []byte(t)
	case []byte:
		*j = append((*j)[0:0], t...)
	default:
		return fmt.Errorf("unsupported Scan type %T into JSONB", src)
	}
	return nil
}

type Form struct {
	ID        string    `db:"id"         json:"id"`
	Name      string    `db:"name"       json:"name"`
	Schema    JSONB     `db:"schema"     json:"schema"`
	CreatedAt time.Time `db:"created_at" json:"created_at"`
}

type FormListItem struct {
	ID            string    `db:"id"             json:"id"`
	Name          string    `db:"name"           json:"name"`
	Schema        JSONB     `db:"schema"         json:"schema"`
	CreatedAt     time.Time `db:"created_at"     json:"created_at"`
	ResponseCount int       `db:"response_count" json:"response_count"`
}

// ListForms handles GET /api/forms
func ListForms(c *fiber.Ctx) error {
	query := `
		SELECT f.id, f.name, f.schema, f.created_at, COUNT(r.id) AS response_count
		FROM forms f
		LEFT JOIN responses r ON f.id = r.form_id
		GROUP BY f.id
		ORDER BY f.created_at DESC
	`
	var forms []FormListItem
	if err := db.DB.Select(&forms, query); err != nil {
		return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}
	return c.JSON(forms)
}

// CreateForm handles POST /api/forms
func CreateForm(c *fiber.Ctx) error {
	var req struct {
		Name string `json:"name"`
	}
	if err := c.BodyParser(&req); err != nil || req.Name == "" {
		return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "Form name is required"})
	}

	id := uuid.New().String()
	query := `INSERT INTO forms (id, name, schema) VALUES ($1, $2, $3) RETURNING id, name, schema, created_at`
	var form Form
	if err := db.DB.Get(&form, query, id, req.Name, JSONB("[]")); err != nil {
		return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}
	return c.Status(http.StatusCreated).JSON(form)
}

// GetForm handles GET /api/forms/:id
func GetForm(c *fiber.Ctx) error {
	id := c.Params("id")
	if _, err := uuid.Parse(id); err != nil {
		return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "Invalid form ID"})
	}

	var form Form
	err := db.DB.Get(&form, `SELECT id, name, schema, created_at FROM forms WHERE id = $1`, id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return c.Status(http.StatusNotFound).JSON(fiber.Map{"error": "Form not found"})
		}
		return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}
	return c.JSON(form)
}

// UpdateFormSchema handles PUT /api/forms/:id
func UpdateFormSchema(c *fiber.Ctx) error {
	id := c.Params("id")
	if _, err := uuid.Parse(id); err != nil {
		return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "Invalid form ID"})
	}

	var req struct {
		Name   string          `json:"name"`
		Schema json.RawMessage `json:"schema"`
	}
	if err := c.BodyParser(&req); err != nil {
		return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "Invalid request body"})
	}

	// Ensure schema is valid JSON; fall back to empty array
	schemaBytes := []byte(req.Schema)
	if len(schemaBytes) == 0 {
		schemaBytes = []byte("[]")
	}

	query := `UPDATE forms SET name=$1, schema=$2 WHERE id=$3 RETURNING id, name, schema, created_at`
	var form Form
	err := db.DB.Get(&form, query, req.Name, JSONB(schemaBytes), id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return c.Status(http.StatusNotFound).JSON(fiber.Map{"error": "Form not found"})
		}
		return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}
	return c.JSON(form)
}

// DeleteForm handles DELETE /api/forms/:id
func DeleteForm(c *fiber.Ctx) error {
	id := c.Params("id")
	if _, err := uuid.Parse(id); err != nil {
		return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "Invalid form ID"})
	}

	res, err := db.DB.Exec(`DELETE FROM forms WHERE id = $1`, id)
	if err != nil {
		return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}
	rows, _ := res.RowsAffected()
	if rows == 0 {
		return c.Status(http.StatusNotFound).JSON(fiber.Map{"error": "Form not found"})
	}
	return c.JSON(fiber.Map{"message": "Form deleted successfully"})
}
