-- name: CalendarEvents :many
SELECT e.id,e.kind,e.title,e.event_date,
 coalesce(to_char(e.start_time,'HH24:MI'),'')::text AS start_time,
 coalesce(to_char(e.end_time,'HH24:MI'),'')::text AS end_time,
 coalesce(e.business_id::text,'')::text AS business_id,coalesce(b.name,'')::text AS business_name,
 e.location,e.notes,e.revision,e.created_at,e.updated_at
FROM calendar_events e LEFT JOIN businesses b ON b.id=e.business_id
WHERE e.event_date BETWEEN sqlc.arg(from_date)::date AND sqlc.arg(until_date)::date
ORDER BY e.event_date,e.start_time NULLS FIRST,e.title,e.id LIMIT 1001;

-- Benefit validity and the last recorded business contact, shown read-only.
-- name: CalendarMilestones :many
SELECT * FROM (
 SELECT 'benefit_start'::text AS kind,v.valid_from AS milestone_date,v.id AS record_id,v.title,b.name AS business_name,v.publication_status AS status
 FROM benefits v JOIN businesses b ON b.id=v.business_id
 WHERE v.valid_from BETWEEN sqlc.arg(from_date)::date AND sqlc.arg(until_date)::date
 UNION ALL
 SELECT 'benefit_end'::text,v.valid_until,v.id,v.title,b.name,v.publication_status
 FROM benefits v JOIN businesses b ON b.id=v.business_id
 WHERE v.valid_until BETWEEN sqlc.arg(from_date)::date AND sqlc.arg(until_date)::date
 UNION ALL
 SELECT 'business_contact'::text,b.last_contact,b.id,b.name,b.name,b.partnership_status
 FROM businesses b
 WHERE b.last_contact BETWEEN sqlc.arg(from_date)::date AND sqlc.arg(until_date)::date
) m ORDER BY milestone_date,kind,title,record_id LIMIT 1001;

-- name: CalendarLockEvent :one
SELECT * FROM calendar_events WHERE id=$1 FOR UPDATE;

-- name: CalendarCreateEvent :exec
INSERT INTO calendar_events(id,kind,title,event_date,start_time,end_time,business_id,location,notes)
VALUES(sqlc.arg(id),sqlc.arg(kind),sqlc.arg(title),sqlc.arg(event_date),
 nullif(sqlc.arg(start_time)::text,'')::time,nullif(sqlc.arg(end_time)::text,'')::time,
 nullif(sqlc.arg(business_id)::text,'')::uuid,sqlc.arg(location),sqlc.arg(notes));

-- name: CalendarUpdateEvent :exec
UPDATE calendar_events SET kind=sqlc.arg(kind),title=sqlc.arg(title),event_date=sqlc.arg(event_date),
 start_time=nullif(sqlc.arg(start_time)::text,'')::time,end_time=nullif(sqlc.arg(end_time)::text,'')::time,
 business_id=nullif(sqlc.arg(business_id)::text,'')::uuid,location=sqlc.arg(location),notes=sqlc.arg(notes),
 revision=revision+1,updated_at=now()
WHERE id=sqlc.arg(id);

-- name: CalendarEvent :one
SELECT e.id,e.kind,e.title,e.event_date,
 coalesce(to_char(e.start_time,'HH24:MI'),'')::text AS start_time,
 coalesce(to_char(e.end_time,'HH24:MI'),'')::text AS end_time,
 coalesce(e.business_id::text,'')::text AS business_id,coalesce(b.name,'')::text AS business_name,
 e.location,e.notes,e.revision,e.created_at,e.updated_at
FROM calendar_events e LEFT JOIN businesses b ON b.id=e.business_id WHERE e.id=$1;

-- name: CalendarDeleteEvent :exec
DELETE FROM calendar_events WHERE id=$1;
