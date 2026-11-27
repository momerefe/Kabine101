//go:build integration

package auth_test

import (
	"context"
	"net/http"
	"strings"
	"testing"
)

func TestProfileNameChange(t *testing.T) {
	h := newHarness(t)
	admin, _ := h.admin()
	student, id := h.activeStudent(admin, "rename@ogrenci.example")

	h.browser().post("/api/auth/profile", map[string]string{"name": "Anonymous"}).want(t, http.StatusUnauthorized)
	student.request(http.MethodPost, "/api/auth/profile", map[string]string{"name": "No CSRF"}, "", testOrigin).denied(t)
	for _, bad := range []map[string]any{{"name": ""}, {"name": "   "}, {"name": strings.Repeat("a", 121)}, {"name": "Line\nbreak"}, {"name": "ok", "role": "admin"}} {
		student.post("/api/auth/profile", bad).want(t, http.StatusBadRequest)
	}
	r := student.post("/api/auth/profile", map[string]string{"name": "  Deniz Yılmaz  "}).want(t, http.StatusOK)
	if !strings.Contains(string(r.Body), `"name":"Deniz Yılmaz"`) {
		t.Fatalf("trimmed name not returned: %s", r.Body)
	}
	var name, role string
	if err := h.pool.QueryRow(context.Background(), "SELECT name, role FROM accounts WHERE id=$1", id).Scan(&name, &role); err != nil || name != "Deniz Yılmaz" || role != "student" {
		t.Fatalf("stored name=%q role=%q err=%v", name, role, err)
	}
}

func TestChangePasswordKeepsOnlyThisSession(t *testing.T) {
	h := newHarness(t)
	admin, _ := h.admin()
	const email = "change@ogrenci.example"
	phone, id := h.activeStudent(admin, email)
	laptop := h.browser()
	laptop.login(email, testPassword).want(t, http.StatusOK)

	phone.post("/api/auth/change-password", map[string]string{"current_password": "wrong password", "new_password": "Yeni-pw7"}).want(t, http.StatusUnauthorized)
	phone.post("/api/auth/change-password", map[string]string{"current_password": testPassword, "new_password": "kisa"}).want(t, http.StatusBadRequest)
	phone.post("/api/auth/change-password", map[string]string{"current_password": testPassword, "new_password": "Yeni-pw7"}).want(t, http.StatusOK)

	if phone.session() == nil {
		t.Fatal("the device that changed the password was signed out")
	}
	if laptop.session() != nil {
		t.Fatal("another device kept its session after a password change")
	}
	h.browser().login(email, testPassword).denied(t)
	h.browser().login(email, "Yeni-pw7").want(t, http.StatusOK)
	var audited int
	if err := h.pool.QueryRow(context.Background(), "SELECT count(*) FROM audit_events WHERE action='account.password_changed' AND entity_id=$1", id).Scan(&audited); err != nil || audited != 1 {
		t.Fatalf("password change audited %d times", audited)
	}
}

func TestLogoutEverywhere(t *testing.T) {
	h := newHarness(t)
	admin, _ := h.admin()
	const email = "everywhere@ogrenci.example"
	phone, _ := h.activeStudent(admin, email)
	laptop := h.browser()
	laptop.login(email, testPassword).want(t, http.StatusOK)
	other, _ := h.activeStudent(admin, "bystander@ogrenci.example")

	phone.post("/api/auth/logout-all", map[string]any{}).want(t, http.StatusOK)
	if phone.session() != nil || laptop.session() != nil {
		t.Fatal("a session survived sign-out everywhere")
	}
	if other.session() == nil {
		t.Fatal("another account was signed out")
	}
	phone.post("/api/auth/logout-all", map[string]any{}).want(t, http.StatusUnauthorized)
	h.browser().login(email, testPassword).want(t, http.StatusOK)
}
