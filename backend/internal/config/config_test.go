package config

import "testing"

func validConfig() Config {
	return Config{
		Port:               "8080",
		MongoURI:           "mongodb://127.0.0.1:27017",
		MongoDatabase:      "masjid_darul_iqomah",
		FrontendOrigin:     "http://localhost:3000",
		ArticlesAdminToken: "admin-token",
		JWTSecret:          "12345678901234567890123456789012",
	}
}

func TestValidateValidConfig(t *testing.T) {
	if err := validConfig().Validate(); err != nil {
		t.Fatalf("Validate() error = %v", err)
	}
}

func TestValidateRejectsInvalidConfig(t *testing.T) {
	tests := []struct {
		name   string
		mutate func(*Config)
	}{
		{
			name: "invalid port",
			mutate: func(cfg *Config) {
				cfg.Port = "abc"
			},
		},
		{
			name: "invalid Mongo URI",
			mutate: func(cfg *Config) {
				cfg.MongoURI = "http://127.0.0.1:27017"
			},
		},
		{
			name: "missing Mongo database",
			mutate: func(cfg *Config) {
				cfg.MongoDatabase = ""
			},
		},
		{
			name: "invalid frontend origin",
			mutate: func(cfg *Config) {
				cfg.FrontendOrigin = "localhost:3000"
			},
		},
		{
			name: "missing admin token",
			mutate: func(cfg *Config) {
				cfg.ArticlesAdminToken = ""
			},
		},
		{
			name: "missing JWT secret",
			mutate: func(cfg *Config) {
				cfg.JWTSecret = ""
			},
		},
		{
			name: "short JWT secret",
			mutate: func(cfg *Config) {
				cfg.JWTSecret = "too-short"
			},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			cfg := validConfig()
			tt.mutate(&cfg)
			if err := cfg.Validate(); err == nil {
				t.Fatal("Validate() error = nil, want validation error")
			}
		})
	}
}
