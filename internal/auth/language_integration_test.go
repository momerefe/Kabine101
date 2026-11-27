//go:build integration

package auth_test

import (
	"context"
	"encoding/json"
	"net/http"
	"strings"
	"testing"
)

func (b *browser) language() string {
	b.h.t.Helper()
	r := b.request(http.MethodGet, "/api/auth/session", nil, "", "").want(b.h.t, http.StatusOK)
	var body struct {
		User *struct {
			Language string `json:"language"`
		} `json:"user"`
	}
	if err := json.Unmarshal(r.Body, &body); err != nil || body.User == nil {
		b.h.t.Fatalf("no signed-in user: %s", r.Body)
	}
	return body.User.Language
}

func (h *authHarness) lastMessage(email string) capturedMessage {
	h.t.Helper()
	h.mailer.mu.Lock()
	defer h.mailer.mu.Unlock()
	for i := len(h.mailer.messages) - 1; i >= 0; i-- {
		if h.mailer.messages[i].To == email {
			return h.mailer.messages[i]
		}
	}
	h.t.Fatalf("no message for %s", email)
	return capturedMessage{}
}

func TestAccountLanguagePreference(t *testing.T) {
	h := newHarness(t)
	admin, _ := h.admin()

	anonymous := h.browser()
	anonymous.post("/api/auth/language", map[string]string{"language": "en"}).want(t, http.StatusUnauthorized)

	student, _ := h.activeStudent(admin, "language@ogrenci.example")
	if got := student.language(); got != "tr" {
		t.Fatalf("default language = %q, want tr", got)
	}
	student.request(http.MethodPost, "/api/auth/language", map[string]string{"language": "en"}, "", testOrigin).denied(t)
	student.request(http.MethodPost, "/api/auth/language", map[string]string{"language": "en"}, student.csrf, "https://foreign.example").denied(t)
	for _, bad := range []map[string]any{{"language": "de"}, {"language": ""}, {"language": "EN"}, {}, {"language": "en", "role": "admin"}} {
		student.post("/api/auth/language", bad).want(t, http.StatusBadRequest)
	}
	r := student.post("/api/auth/language", map[string]string{"language": "en"}).want(t, http.StatusOK)
	if !strings.Contains(string(r.Body), `"language":"en"`) || student.language() != "en" {
		t.Fatalf("language not stored: %s", r.Body)
	}

	// The preference follows the account to a new device session.
	other := h.browser()
	other.login("language@ogrenci.example", testPassword).want(t, http.StatusOK)
	if other.language() != "en" {
		t.Fatal("preference did not follow the account")
	}

	// Password reset email uses the stored language.
	other.post("/api/auth/forgot-password", map[string]string{"email": "language@ogrenci.example"}).want(t, http.StatusAccepted)
	if m := h.lastMessage("language@ogrenci.example"); m.Subject != "KoçBenefits password reset" || !strings.Contains(m.Body, "Open this link") {
		t.Fatalf("reset email not in English: %+v", m)
	}
}

func TestRegistrationLanguage(t *testing.T) {
	h := newHarness(t)
	b := h.browser()
	b.post("/api/auth/register", map[string]any{"name": "Test", "email": "bad-language@ogrenci.example", "password": testPassword, "language": "fr"}).want(t, http.StatusBadRequest)

	b.post("/api/auth/register", map[string]any{"name": "English student", "email": "english@ogrenci.example", "password": testPassword, "language": "en"}).want(t, http.StatusAccepted)
	if m := h.lastMessage("english@ogrenci.example"); m.Subject != "KoçBenefits email verification" || !strings.Contains(m.Body, "#verify-email?token=") {
		t.Fatalf("verification email not in English: %+v", m)
	}
	b.post("/api/auth/register", map[string]any{"name": "Turkish student", "email": "turkish@ogrenci.example", "password": testPassword}).want(t, http.StatusAccepted)
	if m := h.lastMessage("turkish@ogrenci.example"); m.Subject != "KoçBenefits e-posta doğrulama" {
		t.Fatalf("default verification email not in Turkish: %+v", m)
	}

	// Registering an existing address never changes that account's preference.
	b.post("/api/auth/register", map[string]any{"name": "Attacker", "email": "turkish@ogrenci.example", "password": testPassword, "language": "en"}).want(t, http.StatusAccepted)
	var language string
	if err := h.pool.QueryRow(context.Background(), "SELECT language FROM accounts WHERE email=$1", "turkish@ogrenci.example").Scan(&language); err != nil {
		t.Fatal(err)
	}
	if language != "tr" {
		t.Fatalf("existing account language changed to %q", language)
	}
}
