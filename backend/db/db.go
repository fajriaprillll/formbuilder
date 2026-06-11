package db

import (
	"database/sql"
	"fmt"
	"log"
	"os"
	"strings"
	"time"

	"github.com/jmoiron/sqlx"
	_ "github.com/lib/pq"
)

var DB *sqlx.DB

// InitDB initializes the connection to the database and runs the schema setup.
func InitDB() error {
	// 1. Get database URL from env or default
	connStr := os.Getenv("DATABASE_URL")
	if connStr == "" {
		// Use provided password kenyot123 as default
		connStr = "postgres://postgres:kenyot123@localhost:5432/formbuilder?sslmode=disable"
	}

	// 2. Extract database name from connection string to verify/create it if necessary
	var dbName string
	var baseConnStr string
	
	// Example: postgres://postgres:kenyot123@localhost:5432/formbuilder?sslmode=disable
	parts := strings.Split(connStr, "/")
	if len(parts) >= 4 {
		dbAndParams := parts[3]
		dbParts := strings.Split(dbAndParams, "?")
		dbName = dbParts[0]
		
		// Rebuild base connection string to "postgres" database
		baseConnStr = strings.Join(parts[:3], "/") + "/postgres"
		if len(dbParts) > 1 {
			baseConnStr += "?" + dbParts[1]
		}
	} else {
		// fallback if URI format is different
		dbName = "formbuilder"
		baseConnStr = connStr
	}

	// Try to ensure the database exists
	if dbName != "" && dbName != "postgres" {
		if err := ensureDatabaseExists(baseConnStr, dbName); err != nil {
			log.Printf("Warning: Failed to ensure database exists: %v", err)
		}
	}

	// 3. Connect to the actual database (formbuilder)
	var err error
	var db *sql.DB
	for i := 0; i < 5; i++ {
		db, err = sql.Open("postgres", connStr)
		if err == nil {
			err = db.Ping()
			if err == nil {
				break
			}
		}
		log.Printf("Waiting for database connection (attempt %d/5)...", i+1)
		time.Sleep(2 * time.Second)
	}

	if err != nil {
		return fmt.Errorf("failed to connect to database: %w", err)
	}

	DB = sqlx.NewDb(db, "postgres")
	log.Println("Database connection established successfully")

	// 4. Initialize schema tables
	if err := initSchema(); err != nil {
		return fmt.Errorf("failed to initialize schema: %w", err)
	}

	return nil
}

func ensureDatabaseExists(baseConnStr, dbName string) error {
	db, err := sql.Open("postgres", baseConnStr)
	if err != nil {
		return err
	}
	defer db.Close()

	var exists bool
	query := "SELECT EXISTS(SELECT 1 FROM pg_database WHERE datname = $1)"
	err = db.QueryRow(query, dbName).Scan(&exists)
	if err != nil {
		return err
	}

	if !exists {
		log.Printf("Database '%s' does not exist. Creating...", dbName)
		// PostgreSQL CREATE DATABASE cannot run in a transaction block
		_, err = db.Exec(fmt.Sprintf("CREATE DATABASE %s", dbName))
		if err != nil {
			return fmt.Errorf("failed to create database: %w", err)
		}
		log.Printf("Database '%s' created successfully", dbName)
	}

	return nil
}

func initSchema() error {
	schema := `
	CREATE TABLE IF NOT EXISTS forms (
		id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
		name TEXT NOT NULL,
		schema JSONB NOT NULL DEFAULT '[]',
		created_at TIMESTAMPTZ DEFAULT now()
	);

	CREATE TABLE IF NOT EXISTS responses (
		id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
		form_id UUID REFERENCES forms(id) ON DELETE CASCADE,
		data JSONB NOT NULL,
		submitted_at TIMESTAMPTZ DEFAULT now()
	);
	`
	_, err := DB.Exec(schema)
	if err != nil {
		return err
	}
	log.Println("Database schema checked/created successfully")
	return nil
}
