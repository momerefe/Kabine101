//go:build integration

package auth_test

import (
	"context"
	"net/http"
	"testing"

	"github.com/momerefe/Kabine101/internal/auth"
)

// Passwords chosen under the earlier 15–128 rule must keep signing in after
// the 7–15 rule for newly chosen passwords.
func TestLongPasswordFromEarlierPolicyStillSignsIn(t *testing.T) {
	h := newHarness(t)
	const email, earlier = "earlier-policy@ogrenci.example", "A password chosen under the old 15-128 rule"
	hash, err := auth.HashOperatorPassword(earlier) // same Argon2id format, no 15-character ceiling
	if err != nil {
		t.Fatal(err)
	}
	if _, err = h.pool.Exec(context.Background(), "INSERT INTO accounts(name,email,password_hash,role,status,eligibility_status,email_verified_at) VALUES('Earlier policy',$1,$2,'student','active','approved',now())", email, hash); err != nil {
		t.Fatal(err)
	}
	b := h.browser()
	b.login(email, earlier).want(t, http.StatusOK)
	// Choosing a new password applies the current rule.
	b.post("/api/auth/forgot-password", map[string]string{"email": email}).want(t, http.StatusAccepted)
	token := h.mailer.token(t, email, "reset-password")
	b.post("/api/auth/reset-password", map[string]string{"token": token, "password": "Too long for the new rule"}).want(t, http.StatusBadRequest)
	b.post("/api/auth/reset-password", map[string]string{"token": token, "password": "Yeni-pw7"}).want(t, http.StatusOK)
	h.browser().login(email, "Yeni-pw7").want(t, http.StatusOK)
}
