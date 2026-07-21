package middleware

import (
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/redis/go-redis/v9"
	"golang.org/x/time/rate"
)

type RateLimiterStruct struct {
	redis    *redis.Client
	limiters map[string]*rate.Limiter
}

func RateLimiter(redisClient *redis.Client) gin.HandlerFunc {
	return func(c *gin.Context) {
		// Rate limiting simple par IP: 100 req/minute
		key := "rate:" + c.ClientIP()

		ctx := c.Request.Context()
		val, err := redisClient.Incr(ctx, key).Result()
		if err != nil {
			c.Next()
			return
		}

		if val == 1 {
			redisClient.Expire(ctx, key, time.Minute)
		}

		if val > 100 {
			c.JSON(http.StatusTooManyRequests, gin.H{
				"error": "Trop de requêtes, réessayez dans une minute",
			})
			c.Abort()
			return
		}

		c.Header("X-RateLimit-Limit", "100")
		c.Header("X-RateLimit-Remaining", strconv.FormatInt(100-val, 10))
		c.Next()
	}
}
