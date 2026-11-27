//go:build integration

package management_test

import (
	"encoding/json"
	"strings"
	"testing"
)

func calendarBody(revision int) map[string]any {
	return map[string]any{"revision": revision, "kind": "meeting", "title": "Synthetic meeting", "event_date": "2026-12-03", "start_time": "10:00", "end_time": "11:30", "business_id": "", "location": "Toplantı odası", "notes": "Synthetic notes"}
}

func calendarRange(t *testing.T, b *browser, from, until string) map[string][]map[string]any {
	t.Helper()
	r := b.send("GET", "/api/admin/calendar?from="+from+"&until="+until, nil).want(t, 200)
	var v struct {
		Events     []map[string]any `json:"events"`
		Milestones []map[string]any `json:"milestones"`
		Truncated  bool             `json:"truncated"`
	}
	if err := json.Unmarshal(r.Body, &v); err != nil {
		t.Fatal(err)
	}
	if v.Events == nil || v.Milestones == nil || v.Truncated {
		t.Fatalf("unexpected calendar response: %s", r.Body)
	}
	return map[string][]map[string]any{"events": v.Events, "milestones": v.Milestones}
}

func TestCalendarAuthorizationAndValidation(t *testing.T) {
	h := newHarness(t)
	admin, _ := h.account("calendar-admin@ogrenci.example", "admin")
	student, _ := h.account("calendar-student@ogrenci.example", "student")
	id := h.uuid()
	path := "/api/admin/calendar/events/" + id
	for _, b := range []*browser{h.browser(), student} {
		b.send("GET", "/api/admin/calendar?from=2026-12-01&until=2026-12-31", nil).denied(t)
		b.send("PUT", path, calendarBody(0)).denied(t)
		b.send("POST", path+"/delete", map[string]any{"revision": 1}).denied(t)
	}
	admin.request("PUT", path, calendarBody(0), "", h.origin).want(t, 403)
	admin.request("PUT", path, calendarBody(0), admin.csrf, "https://foreign.example").want(t, 403)
	for _, query := range []string{"", "?from=2026-12-01", "?from=2026-12-31&until=2026-12-01", "?from=2026-02-30&until=2026-03-01", "?from=2026-01-01&until=2026-06-01"} {
		admin.send("GET", "/api/admin/calendar"+query, nil).want(t, 400)
	}
	for _, change := range []map[string]any{
		{"kind": "party"}, {"title": " "}, {"title": strings.Repeat("x", 161)}, {"title": "a\nb"},
		{"event_date": ""}, {"event_date": "2026-02-30"}, {"start_time": "24:00"}, {"start_time": "9:00"},
		{"start_time": "", "end_time": "10:00"}, {"start_time": "12:00", "end_time": "11:00"},
		{"business_id": "not-a-uuid"}, {"business_id": h.uuid()}, {"location": strings.Repeat("y", 201)},
		{"notes": strings.Repeat("z", 2001)}, {"revision": 1}, {"unknown": true},
	} {
		body := calendarBody(0)
		for k, v := range change {
			body[k] = v
		}
		want := 400
		if change["revision"] != nil {
			want = 409
		}
		admin.send("PUT", "/api/admin/calendar/events/"+h.uuid(), body).want(t, want)
	}
	if n := insightCount(t, h, "SELECT count(*) FROM calendar_events"); n != 0 {
		t.Fatalf("invalid writes stored %d events", n)
	}
}

func TestCalendarLifecycleAndMilestones(t *testing.T) {
	h := newHarness(t)
	admin, _ := h.account("calendar-admin@ogrenci.example", "admin")
	business := h.uuid()
	bb := businessBody(0)
	bb["last_contact"] = "2026-12-02"
	admin.send("PUT", "/api/admin/businesses/"+business, bb).want(t, 200)
	benefit := benefitBody(business, 0)
	benefit["valid_from"], benefit["valid_until"] = "2026-12-01", "2027-01-15"
	admin.send("PUT", "/api/admin/benefits/"+h.uuid(), benefit).want(t, 200)

	id := h.uuid()
	path := "/api/admin/calendar/events/" + id
	body := calendarBody(0)
	body["business_id"] = business
	r := admin.send("PUT", path, body).want(t, 200)
	e := entity(r, "event")
	if e["revision"] != float64(1) || e["business_name"] != "Synthetic business" || e["start_time"] != "10:00" || e["end_time"] != "11:30" || e["event_date"] != "2026-12-03" {
		t.Fatalf("unexpected created event: %s", r.Body)
	}
	admin.send("PUT", path, calendarBody(0)).want(t, 409)

	allDay := calendarBody(1)
	allDay["kind"], allDay["title"], allDay["start_time"], allDay["end_time"] = "agreement_end", "Sözleşme bitişi", "", ""
	r = admin.send("PUT", path, allDay).want(t, 200)
	e = entity(r, "event")
	if e["revision"] != float64(2) || e["start_time"] != "" || e["business_id"] != "" || e["kind"] != "agreement_end" {
		t.Fatalf("unexpected updated event: %s", r.Body)
	}

	december := calendarRange(t, admin, "2026-11-30", "2027-01-10")
	if len(december["events"]) != 1 {
		t.Fatalf("want one event, got %v", december["events"])
	}
	kinds := map[string]string{}
	for _, m := range december["milestones"] {
		kinds[m["kind"].(string)] = m["milestone_date"].(string)
	}
	if kinds["benefit_start"] != "2026-12-01" || kinds["business_contact"] != "2026-12-02" || kinds["benefit_end"] != "" {
		t.Fatalf("unexpected milestones in window: %v", december["milestones"])
	}
	january := calendarRange(t, admin, "2027-01-11", "2027-01-31")
	if len(january["events"]) != 0 || len(january["milestones"]) != 1 || january["milestones"][0]["kind"] != "benefit_end" {
		t.Fatalf("unexpected later window: %v", january)
	}

	admin.send("POST", path+"/delete", map[string]any{"revision": 1}).want(t, 409)
	admin.send("POST", path+"/delete", map[string]any{"revision": 2}).want(t, 200)
	admin.send("POST", path+"/delete", map[string]any{"revision": 2}).want(t, 404)
	if n := insightCount(t, h, "SELECT count(*) FROM calendar_events"); n != 0 {
		t.Fatalf("event not deleted: %d", n)
	}
	if n := insightCount(t, h, "SELECT count(*) FROM audit_events WHERE entity_type='calendar_event' AND entity_id=$1", id); n != 3 {
		t.Fatalf("want two saves and one delete audited, got %d", n)
	}
}
