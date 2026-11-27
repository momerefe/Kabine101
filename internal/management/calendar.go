package management

import (
	"errors"
	"net/http"
	"regexp"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/momerefe/Kabine101/internal/database"
)

// The widest window the calendar requests is six weeks; the cap leaves room
// for list views without allowing unbounded scans.
const calendarMaxDays = 92
const calendarRowLimit = 1000

var clockPattern = regexp.MustCompile(`^([01][0-9]|2[0-3]):[0-5][0-9]$`)

type CalendarEventWrite struct {
	Revision   *int32 `json:"revision"`
	Kind       string `json:"kind"`
	Title      string `json:"title"`
	EventDate  string `json:"event_date"`
	StartTime  string `json:"start_time"`
	EndTime    string `json:"end_time"`
	BusinessID string `json:"business_id"`
	Location   string `json:"location"`
	Notes      string `json:"notes"`
}

func (in *CalendarEventWrite) normalize() bool {
	in.Title, in.Location, in.Notes = strings.TrimSpace(in.Title), strings.TrimSpace(in.Location), strings.TrimSpace(in.Notes)
	if in.Revision == nil || *in.Revision < 0 || !oneOf(in.Kind, "meeting", "agreement_start", "agreement_end", "other") {
		return false
	}
	if !validText(in.Title, 160, true) || strings.ContainsAny(in.Title, "\r\n") || !validText(in.Location, 200, false) || strings.ContainsAny(in.Location, "\r\n") || !validText(in.Notes, 2000, false) {
		return false
	}
	if in.EventDate == "" || !validDate(in.EventDate) {
		return false
	}
	if (in.StartTime != "" && !clockPattern.MatchString(in.StartTime)) || (in.EndTime != "" && !clockPattern.MatchString(in.EndTime)) {
		return false
	}
	if in.EndTime != "" && (in.StartTime == "" || in.EndTime < in.StartTime) {
		return false
	}
	if in.BusinessID != "" {
		var id pgtype.UUID
		if id.Scan(in.BusinessID) != nil || !id.Valid {
			return false
		}
	}
	return true
}

func (s *Service) calendar(w http.ResponseWriter, r *http.Request) {
	if _, _, ok := s.auth.RequireAdmin(w, r); !ok {
		return
	}
	from, until := r.URL.Query().Get("from"), r.URL.Query().Get("until")
	if from == "" || until == "" || !validDate(from) || !validDate(until) || from > until {
		fail(w, 400, "invalid_request")
		return
	}
	start, end := filterDate(from), filterDate(until)
	if end.Time.Sub(start.Time) > calendarMaxDays*24*time.Hour {
		fail(w, 400, "invalid_request")
		return
	}
	events, err := s.q.CalendarEvents(r.Context(), database.CalendarEventsParams{FromDate: start, UntilDate: end})
	if err != nil {
		handleError(w, err)
		return
	}
	milestones, err := s.q.CalendarMilestones(r.Context(), database.CalendarMilestonesParams{FromDate: start, UntilDate: end})
	if err != nil {
		handleError(w, err)
		return
	}
	truncated := len(events) > calendarRowLimit || len(milestones) > calendarRowLimit
	if len(events) > calendarRowLimit {
		events = events[:calendarRowLimit]
	}
	if len(milestones) > calendarRowLimit {
		milestones = milestones[:calendarRowLimit]
	}
	if events == nil {
		events = []database.CalendarEventsRow{}
	}
	if milestones == nil {
		milestones = []database.CalendarMilestonesRow{}
	}
	reply(w, 200, map[string]any{"events": events, "milestones": milestones, "truncated": truncated})
}

func (s *Service) putCalendarEvent(w http.ResponseWriter, r *http.Request) {
	var in CalendarEventWrite
	if !decode(w, r, &in) {
		return
	}
	id, ok := identifier(w, r)
	if !ok {
		return
	}
	if !in.normalize() {
		fail(w, 400, "invalid_request")
		return
	}
	tx, q, actor, ok := s.begin(w, r)
	if !ok {
		return
	}
	defer tx.Rollback(r.Context())
	old, err := q.CalendarLockEvent(r.Context(), id)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		handleError(w, err)
		return
	}
	exists := err == nil
	if (!exists && *in.Revision != 0) || (exists && old.Revision != *in.Revision) {
		fail(w, 409, "conflict")
		return
	}
	date := filterDate(in.EventDate)
	if exists {
		err = q.CalendarUpdateEvent(r.Context(), database.CalendarUpdateEventParams{ID: id, Kind: in.Kind, Title: in.Title, EventDate: date, StartTime: in.StartTime, EndTime: in.EndTime, BusinessID: in.BusinessID, Location: in.Location, Notes: in.Notes})
	} else {
		err = q.CalendarCreateEvent(r.Context(), database.CalendarCreateEventParams{ID: id, Kind: in.Kind, Title: in.Title, EventDate: date, StartTime: in.StartTime, EndTime: in.EndTime, BusinessID: in.BusinessID, Location: in.Location, Notes: in.Notes})
	}
	if err == nil {
		err = audit(q, r, actor, "calendar.save", "calendar_event", id)
	}
	var saved database.CalendarEventRow
	if err == nil {
		saved, err = q.CalendarEvent(r.Context(), id)
	}
	if err == nil {
		err = tx.Commit(r.Context())
	}
	if err != nil {
		handleError(w, err)
		return
	}
	reply(w, 200, map[string]any{"event": saved})
}

func (s *Service) deleteCalendarEvent(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Revision *int32 `json:"revision"`
	}
	if !decode(w, r, &in) {
		return
	}
	id, ok := identifier(w, r)
	if !ok {
		return
	}
	if in.Revision == nil || *in.Revision < 1 {
		fail(w, 400, "invalid_request")
		return
	}
	tx, q, actor, ok := s.begin(w, r)
	if !ok {
		return
	}
	defer tx.Rollback(r.Context())
	old, err := q.CalendarLockEvent(r.Context(), id)
	if err != nil {
		handleError(w, err)
		return
	}
	if old.Revision != *in.Revision {
		fail(w, 409, "conflict")
		return
	}
	// The audit row keeps the id; the title is no longer available once deleted.
	err = audit(q, r, actor, "calendar.delete", "calendar_event", id)
	if err == nil {
		err = q.CalendarDeleteEvent(r.Context(), id)
	}
	if err == nil {
		err = tx.Commit(r.Context())
	}
	if err != nil {
		handleError(w, err)
		return
	}
	reply(w, 200, map[string]any{"deleted": true})
}
