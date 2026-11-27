-- name: StudentCatalog :many
SELECT sqlc.embed(benefits), sqlc.embed(businesses), EXISTS(SELECT 1 FROM favorites f WHERE f.account_id=sqlc.arg(account_id)::uuid AND f.benefit_id=benefits.id) AS is_favorite
FROM benefits JOIN businesses ON businesses.id=benefits.business_id
WHERE benefits.publication_status='published' AND businesses.partnership_status='active'
AND (sqlc.arg(q)::text='' OR strpos(lower(benefits.title||' '||benefits.description||' '||benefits.perk||' '||businesses.name),lower(sqlc.arg(q)::text))>0)
AND (sqlc.arg(category)::text='' OR businesses.category=sqlc.arg(category)::text)
ORDER BY (benefits.featured AND (SELECT show_featured FROM platform_settings WHERE id=1)) DESC, benefits.updated_at DESC, benefits.id LIMIT 1001;

-- name: StudentFavorites :many
SELECT sqlc.embed(benefits), sqlc.embed(businesses)
FROM favorites JOIN benefits ON benefits.id=favorites.benefit_id JOIN businesses ON businesses.id=benefits.business_id
WHERE favorites.account_id=$1 ORDER BY favorites.created_at DESC, benefits.id LIMIT 1001;

-- name: StudentHasFavorite :one
SELECT EXISTS(SELECT 1 FROM favorites WHERE account_id=$1 AND benefit_id=$2);

-- name: StudentAddFavorite :exec
INSERT INTO favorites(account_id,benefit_id) VALUES($1,$2) ON CONFLICT DO NOTHING;

-- name: StudentRemoveFavorite :exec
DELETE FROM favorites WHERE account_id=$1 AND benefit_id=$2;

-- name: StudentSettings :one
SELECT platform_name,support_contact,show_featured,announcement_text,support_message FROM platform_settings WHERE id=1;

-- name: StudentRecordView :exec
INSERT INTO benefit_daily_views(account_id,benefit_id,view_date)
VALUES($1,$2,(now() AT TIME ZONE 'Europe/Istanbul')::date) ON CONFLICT DO NOTHING;

-- name: StudentSummary :one
SELECT a.created_at,
 (SELECT count(*) FROM favorites f WHERE f.account_id=a.id)::bigint AS favorites,
 (SELECT count(DISTINCT v.benefit_id) FROM benefit_daily_views v WHERE v.account_id=a.id)::bigint AS viewed_benefits
FROM accounts a WHERE a.id=$1;

-- Personal data export: only the signed-in account's own rows.
-- name: StudentExportFavorites :many
SELECT b.title,bs.name AS business_name,f.created_at
FROM favorites f JOIN benefits b ON b.id=f.benefit_id JOIN businesses bs ON bs.id=b.business_id
WHERE f.account_id=$1 ORDER BY f.created_at DESC;

-- name: StudentExportViews :many
SELECT b.title,bs.name AS business_name,v.view_date
FROM benefit_daily_views v JOIN benefits b ON b.id=v.benefit_id JOIN businesses bs ON bs.id=b.business_id
WHERE v.account_id=$1 ORDER BY v.view_date DESC,b.title;
