//go:build integration

package student_test

import (
	"encoding/json"
	"strings"
	"testing"
)

func TestStudentSummaryAndExportContainOnlyOwnData(t *testing.T) {
	h := newHarness(t)
	student, studentID := h.account("summary@ogrenci.example", "student")
	other, _ := h.account("other-summary@ogrenci.example", "student")
	_, benefit := h.fixture(studentID)

	h.browser().send("GET", "/api/student/summary", nil).denied(t)
	h.browser().send("GET", "/api/student/export", nil).denied(t)

	student.send("PUT", "/api/student/favorites/"+benefit, map[string]any{}).want(t, 200)
	student.send("POST", "/api/student/benefits/"+benefit+"/view", map[string]any{}).want(t, 200)
	other.send("PUT", "/api/student/favorites/"+benefit, map[string]any{}).want(t, 200)

	s := decode(t, student.send("GET", "/api/student/summary", nil).want(t, 200))
	if s["favorites"] != float64(1) || s["viewed_benefits"] != float64(1) || len(s["member_since"].(string)) != 10 {
		t.Fatalf("unexpected summary: %v", s)
	}
	if o := decode(t, other.send("GET", "/api/student/summary", nil).want(t, 200)); o["viewed_benefits"] != float64(0) {
		t.Fatalf("another account's views leaked into its summary: %v", o)
	}

	r := student.send("GET", "/api/student/export", nil).want(t, 200)
	body := string(r.Body)
	for _, secret := range []string{"password", "argon2", "token", "SECRET-CODE", "other-summary@"} {
		if strings.Contains(strings.ToLower(body), strings.ToLower(secret)) {
			t.Fatalf("export contains %q: %s", secret, body)
		}
	}
	var export struct {
		Account   map[string]string   `json:"account"`
		Favorites []map[string]string `json:"favorites"`
		Views     []map[string]string `json:"benefit_views"`
	}
	if err := json.Unmarshal(r.Body, &export); err != nil {
		t.Fatal(err)
	}
	if export.Account["email"] != "summary@ogrenci.example" || len(export.Favorites) != 1 || export.Favorites[0]["benefit"] != "Lunch reward" || len(export.Views) != 1 {
		t.Fatalf("unexpected export: %s", body)
	}
}
