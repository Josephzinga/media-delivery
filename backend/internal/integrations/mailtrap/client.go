package mailtrap

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"time"
)

type Client struct {
	apiToken   string
	sendDomain string
	httpClient *http.Client
}

func NewClient(apiToken, sendDomain string) *Client {
	return &Client{
		apiToken:   apiToken,
		sendDomain: sendDomain,
		httpClient: &http.Client{Timeout: 10 * time.Second},
	}
}

type sendRequest struct {
	From struct {
		Email string `json:"email"`
		Name  string `json:"name"`
	} `json:"from"`
	To []struct {
		Email string `json:"email"`
	} `json:"to"`
	Subject string `json:"subject"`
	Text    string `json:"text"`
	Html    string `json:"html"`
}

func (c *Client) SendOTP(toEmail, otpCode string) error {
	payload := sendRequest{
		Subject: "Votre code de réinitialisation",
		Text:    fmt.Sprintf("Votre code de réinitialisation est : %s Il expire dans 15 minutes.", otpCode),
		Html:    fmt.Sprintf("<p>Votre code de réinitialisation est : <strong>%s</strong></p><p>Il expire dans 15 minutes.</p>", otpCode),
	}
	payload.From.Email = "noreply@example.com"
	payload.From.Name = "Media Delivery"
	payload.To = append(payload.To, struct {
		Email string `json:"email"`
	}{Email: toEmail})

	body, err := json.Marshal(payload)
	if err != nil {
		return fmt.Errorf("marshal payload: %w", err)
	}

	url := fmt.Sprintf("https://sandbox.api.mailtrap.io/api/send/%s", c.sendDomain)
	req, err := http.NewRequest(http.MethodPost, url, bytes.NewReader(body))
	if err != nil {
		return fmt.Errorf("create request: %w", err)
	}
	req.Header.Set("Authorization", "Bearer "+c.apiToken)
	req.Header.Set("Content-Type", "application/json")

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf("mailtrap request: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 400 {
		return fmt.Errorf("mailtrap status %d", resp.StatusCode)
	}
	return nil
}
