package services

import (
	"context"
	"log"
	"sync"
	"time"

	"github.com/redis/go-redis/v9"
	"github.com/scom/media-delivery/internal/config"
)

type Media struct {
	db *redis.Client
}

func (m *Media) Redis() *redis.Client {
	return m.db
}

func NewRedis(cfg config.RedisConfig) *redis.Client {
	redisClient = redis.NewClient(&redis.Options{
		Addr:     cfg.Host + ":" + cfg.Port,
		Password: cfg.Password,
		DB:       cfg.DB,
	})

	ctx := context.Background()
	if err := redisClient.Ping(ctx).Err(); err != nil {
		log.Fatalf("❌ Redis non accessible: %v", err)
	}

	log.Println("✅ Redis connecté")
	return redisClient
}

var (
	redisOnce   sync.Once
	redisClient *redis.Client
)

func GetRedisClient() *redis.Client {
	redisOnce.Do(func() {
		redisClient = redis.NewClient(&redis.Options{
			Addr:        "127.0.0.1:6379",
			Password:    "",
			DB:          0,
			DialTimeout: 5 * time.Second,
		})
		// Optional: ping to verify connection
		_ = redisClient.Ping(context.Background()).Err()
	})
	return redisClient
}
