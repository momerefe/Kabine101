//go:build integration

package auth_test

import (
	"context"
	"encoding/json"
	"net/http"
	"testing"
	"time"

	"github.com/momerefe/Kabine101/internal/config"
)

func autoPolicy(c *config.Config) { c.EligibilityPolicy = "auto" }

func manualApproval(t *testing.T, b *browser) bool {
	t.Helper()
	r := b.request(http.MethodGet, "/api/auth/session", nil, "", "").want(t, http.StatusOK)
	var body struct {
		ManualApproval *bool `json:"manual_approval"`
	}
	if err := json.Unmarshal(r.Body, &body); err != nil || body.ManualApproval == nil {
		t.Fatalf("session must report the approval policy: %s", r.Body)
	}
	return *body.ManualApproval
}

func TestAutomaticApprovalAfterEmailVerification(t *testing.T) {
	h := newHarness(t, autoPolicy)
	b := h.browser()
	if manualApproval(t, b) {
		t.Fatal("automatic policy reported as manual")
	}
	const email = "auto@ogrenci.example"
	id := b.register(email)
	b.login(email, testPassword).denied(t) // not verified yet
	b.verify(email)
	b.login(email, testPassword).want(t, http.StatusOK)
	var status, eligibility string
	var audited int
	ctx := context.Background()
	if err := h.pool.QueryRow(ctx, "SELECT status,eligibility_status FROM accounts WHERE id=$1", id).Scan(&status, &eligibility); err != nil || status != "active" || eligibility != "approved" {
		t.Fatalf("verified account not activated: %s/%s %v", status, eligibility, err)
	}
	if err := h.pool.QueryRow(ctx, "SELECT count(*) FROM audit_events WHERE action='account.auto_approved' AND entity_id=$1 AND actor_id IS NULL", id).Scan(&audited); err != nil || audited != 1 {
		t.Fatalf("automatic approval must be audited once without an actor, got %d", audited)
	}

	// An address verified before the policy changed is activated at sign-in.
	earlier := h.browser()
	earlierID := earlier.register("earlier@ogrenci.example")
	if _, err := h.pool.Exec(ctx, "UPDATE accounts SET email_verified_at=now() WHERE id=$1", earlierID); err != nil {
		t.Fatal(err)
	}
	earlier.login("earlier@ogrenci.example", testPassword).want(t, http.StatusOK)

	// An administrator's rejection or disabling is never overridden.
	for _, state := range []string{"rejected", "disabled"} {
		blocked := h.browser()
		address := state + "@ogrenci.example"
		blockedID := blocked.register(address)
		eligibility := "pending"
		if state == "rejected" {
			eligibility = "rejected"
		}
		if _, err := h.pool.Exec(ctx, "UPDATE accounts SET status=$2,eligibility_status=$3,email_verified_at=now() WHERE id=$1", blockedID, state, eligibility); err != nil {
			t.Fatal(err)
		}
		blocked.login(address, testPassword).denied(t)
	}
}

func TestManualPolicyStillRequiresAdministrator(t *testing.T) {
	h := newHarness(t)
	b := h.browser()
	if !manualApproval(t, b) {
		t.Fatal("manual policy reported as automatic")
	}
	b.register("manual@ogrenci.example")
	b.verify("manual@ogrenci.example")
	b.login("manual@ogrenci.example", testPassword).denied(t)
}

func TestSessionLifetimeByRole(t *testing.T) {
	h := newHarness(t)
	admin, adminID := h.admin()
	_, studentID := h.activeStudent(admin, "lifetime@ogrenci.example")
	for id, want := range map[string]time.Duration{studentID: 30 * 24 * time.Hour, adminID: 24 * time.Hour} {
		var seconds float64
		if err := h.pool.QueryRow(context.Background(), "SELECT extract(epoch FROM max(expires_at)-now()) FROM sessions WHERE account_id=$1", id).Scan(&seconds); err != nil {
			t.Fatal(err)
		}
		got := time.Duration(seconds) * time.Second
		if got < want-time.Minute || got > want+time.Minute {
			t.Fatalf("session lifetime = %s, want about %s", got, want)
		}
	}
}

func TestStudentDeletesOwnAccount(t *testing.T) {
	h := newHarness(t)
	admin, adminID := h.admin()
	student, id := h.activeStudent(admin, "delete-me@ogrenci.example")
	other, otherID := h.activeStudent(admin, "keep-me@ogrenci.example")
	body := map[string]string{"current_password": testPassword}

	h.browser().post("/api/auth/delete-account", body).want(t, http.StatusUnauthorized)
	student.request(http.MethodPost, "/api/auth/delete-account", body, "", testOrigin).denied(t)
	student.request(http.MethodPost, "/api/auth/delete-account", body, student.csrf, "https://foreign.example").denied(t)
	student.post("/api/auth/delete-account", map[string]string{"current_password": "wrong password"}).want(t, http.StatusUnauthorized)
	student.post("/api/auth/delete-account", map[string]any{"current_password": testPassword, "id": otherID}).want(t, http.StatusBadRequest)
	admin.post("/api/auth/delete-account", body).want(t, http.StatusForbidden)

	student.post("/api/auth/delete-account", body).want(t, http.StatusOK)
	ctx := context.Background()
	var accounts, sessions, tokens, audited, others int
	if err := h.pool.QueryRow(ctx, `SELECT (SELECT count(*) FROM accounts WHERE id=$1),(SELECT count(*) FROM sessions WHERE account_id=$1),
		(SELECT count(*) FROM account_tokens WHERE account_id=$1),(SELECT count(*) FROM audit_events WHERE action='account.deleted' AND entity_id=$1),
		(SELECT count(*) FROM accounts WHERE id IN ($2,$3))`, id, otherID, adminID).Scan(&accounts, &sessions, &tokens, &audited, &others); err != nil {
		t.Fatal(err)
	}
	if accounts != 0 || sessions != 0 || tokens != 0 || audited != 1 || others != 2 {
		t.Fatalf("unexpected rows after deletion: accounts=%d sessions=%d tokens=%d audited=%d others=%d", accounts, sessions, tokens, audited, others)
	}
	if u := student.session(); u != nil {
		t.Fatal("deleted account still has a session")
	}
	h.browser().login("delete-me@ogrenci.example", testPassword).denied(t)
	if u := other.session(); u == nil {
		t.Fatal("another student's session was affected")
	}
	// The address can register again as a new account.
	h.browser().post("/api/auth/register", map[string]any{"name": "Again", "email": "delete-me@ogrenci.example", "password": testPassword}).want(t, http.StatusAccepted)
}
