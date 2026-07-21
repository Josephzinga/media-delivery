package middleware

import (
	"fmt"
	"time"

	"log"

	"github.com/gin-gonic/gin"
)

func Logger() gin.HandlerFunc {
	return gin.LoggerWithFormatter(func(param gin.LogFormatterParams) string {
		msg := fmt.Sprintf("[%s] %s %s %s %d %s",
			param.TimeStamp.Format(time.RFC3339),
			param.Method,
			param.Path,
			param.ClientIP,
			param.StatusCode,
			param.Latency,
		)
		log.Print(msg)
		return msg
	})
}
