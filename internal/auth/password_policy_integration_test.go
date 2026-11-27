//go:build integration

package auth_test

import (
	"net/http"
	"strings"
	"testing"
)

// Normal accounts choose 7–128 character passwords; the rule applies when a
// password is chosen (registration and reset), never at sign-in.
func TestPasswordLengthRuleOnRegistrationAndReset(t *testing.T) {
	h := newHarness(t)
	admin, _ := h.admin()
	const email, long = "length-rule@ogrenci.example", "A long password-manager style passphrase 2026!"
	b := h.browser()
	b.post("/api/auth/register", map[string]any{"name": "Rule", "email": email, "password": "sixsix"}).want(t, http.StatusBadRequest)
	b.post("/api/auth/register", map[string]any{"name": "Rule", "email": email, "password": "seven77"}).want(t, http.StatusAccepted)
	id := h.accountID(email)
	b.verify(email)
	admin.review(id, "approved").want(t, http.StatusOK)
	b.login(email, "seven77").want(t, http.StatusOK)

	b.post("/api/auth/forgot-password", map[string]string{"email": email}).want(t, http.StatusAccepted)
	token := h.mailer.token(t, email, "reset-password")
	for _, bad := range []string{"sixsix", strings.Repeat("x", 129)} {
		b.post("/api/auth/reset-password", map[string]string{"token": token, "password": bad}).want(t, http.StatusBadRequest)
	}
	b.post("/api/auth/reset-password", map[string]string{"token": token, "password": long}).want(t, http.StatusOK)
	h.browser().login(email, long).want(t, http.StatusOK)
}
