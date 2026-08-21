package config

import (
	"os"
	"strconv"
	"time"
)

type ServerConfig struct {
	Port string
	Env  string
	Host string
}

type Config struct {
	Server     ServerConfig
	Database   DatabaseConfig
	Redis      RedisConfig
	MinIO      MinIOConfig
	JWT        JWTConfig
	Upload     UploadConfig
	FFmpeg     FFmpegConfig
	CORSOrigin string
}

type DatabaseConfig struct {
	Host     string
	Port     string
	User     string
	Password string
	DBName   string
	SSLMode  string
}

type RedisConfig struct {
	Host     string
	Port     string
	Password string
	DB       int
}

type MinIOConfig struct {
	Endpoint  string
	AccessKey string
	SecretKey string
	Buckets   *[]string
	UseSSL    bool
}

type JWTConfig struct {
	Secret        string
	Expiry        time.Duration
	RefreshExpiry time.Duration
	HmacKey       string
}

type UploadConfig struct {
	MaxSize   int64
	ChunkSize int
	TempPath  string
}

type FFmpegConfig struct {
	HLSOutputDir string
	MediaPath    string
}

func Load() *Config {
	return &Config{
		Server: ServerConfig{
			Port: getEnv("SERVER_PORT", "8080"),
			Env:  getEnv("SERVER_ENV", "development"),
			Host: getEnv("SERVER_HOST", "localhost"),
			
		},
		Database: DatabaseConfig{
			Host:     getEnv("DB_HOST", "localhost"),
			Port:     getEnv("DB_PORT", "5432"),
			User:     getEnv("DB_USER", "joseph"),
			Password: getEnv("DB_PASSWORD", "joseph123"),
			DBName:   getEnv("DB_NAME", "media_db"),
			SSLMode:  getEnv("DB_SSLMODE", "disable"),
		},
		Redis: RedisConfig{
			Host:     getEnv("REDIS_HOST", "localhost"),
			Port:     getEnv("REDIS_PORT", "6379"),
			Password: getEnv("REDIS_PASSWORD", "redis123"),
			DB:       getEnvInt("REDIS_DB", 0),
		},
		MinIO: MinIOConfig{
			Endpoint:  getEnv("MINIO_ENDPOINT", "localhost:9000"),
			AccessKey: getEnv("MINIO_ACCESS_KEY", "joseph"),
			SecretKey: getEnv("MINIO_SECRET_KEY", "minio123"),
			Buckets:   &[]string{getEnv("MINIO_BUCKET", "media-bucket"), "java-courses", "task"},
			UseSSL:    getEnvBool("MINIO_USE_SSL", false),
		},
		JWT: JWTConfig{
			Secret:        getEnv("JWT_SECRET", "changez-moi-immediatement"),
			Expiry:        time.Duration(getEnvInt("JWT_EXPIRY_HOURS", 24)) * time.Hour,
			RefreshExpiry: 7 * 24 * time.Hour,
			HmacKey:       getEnv("HMAC_KEY", "hmackey_too_long_with_32_bits"),
		},
		Upload: UploadConfig{
			MaxSize:   getEnvInt64("MAX_UPLOAD_SIZE", 5*1024*1024*1024), // 5GB
			ChunkSize: getEnvInt("CHUNK_SIZE", 10*1024*1024),            // 10MB
			TempPath:  getEnv("TMP_UPLOADS_PATH", "mnt/tmp/uploads"),
		},
		FFmpeg: FFmpegConfig{
			HLSOutputDir: getEnv("HLS_OUTPUT_DIR", "/data/hls"),
			MediaPath:    getEnv("NAS_MEDIA_PATH", "/data/media"),
		},
		CORSOrigin: getEnv("CORS_ORIGIN", "*"),
	}
}

func getEnv(key, defaultVal string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return defaultVal
}

func getEnvInt(key string, defaultVal int) int {
	if v := os.Getenv(key); v != "" {
		if i, err := strconv.Atoi(v); err == nil {
			return i
		}
	}
	return defaultVal
}

func getEnvInt64(key string, defaultVal int64) int64 {
	if v := os.Getenv(key); v != "" {
		if i, err := strconv.ParseInt(v, 10, 64); err == nil {
			return i
		}
	}
	return defaultVal
}

func getEnvBool(key string, defaultVal bool) bool {
	if v := os.Getenv(key); v != "" {
		if b, err := strconv.ParseBool(v); err == nil {
			return b
		}
	}
	return defaultVal
}
