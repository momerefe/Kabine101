package auth

import (
	"context"
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/momerefe/Kabine101/internal/database"
)

// Self-service account changes. Each one re-reads the account and the current
// session under the account lock, so a revoked or disabled session cannot
// complete a change that raced with an administrator decision.

var errSessionChanged = errors.New("session no longer valid")

// withSession runs fn inside a transaction holding the signed-in account lock.
func (s *Service) withSession(ctx context.Context, hash []byte, fn func(q *database.Queries, a database.Account) error) error {
	tx, err := s.pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	q := s.q.WithTx(tx)
	session, err := q.SessionAccount(ctx, hash)
	if errors.Is(err, pgx.ErrNoRows) {
		return errSessionChanged
	}
	if err != nil {
		return err
	}
	current, err := q.LockAccount(ctx, session.ID)
	if err != nil {
		return err
	}
	if !s.eligible(current) {
		return errSessionChanged
	}
	if err = fn(q, current); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

func (s *Service) sessionFailure(w http.ResponseWriter, err error) {
	if errors.Is(err, errSessionChanged) {
		fail(w, 401, "unauthorized", "Oturum açmanız gerekiyor.")
		return
	}
	unavailable(w)
}

// signedIn authenticates the request or writes the matching error.
func (s *Service) signedIn(w http.ResponseWriter, r *http.Request) (database.Account, []byte, bool) {
	a, hash, err := s.authenticated(r)
	if errors.Is(err, errDenied) {
		err = errSessionChanged
	}
	if err != nil {
		s.sessionFailure(w, err)
		return a, nil, false
	}
	return a, hash, true
}

// updateProfile changes the display name shown in the panel and at checkout.
func (s *Service) updateProfile(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Name string `json:"name"`
	}
	if !decode(w, r, &in) {
		return
	}
	name := strings.TrimSpace(in.Name)
	if !validName(name) {
		fail(w, 400, "invalid_request", "Ad 1–120 karakter olmalıdır.")
		return
	}
	_, hash, ok := s.signedIn(w, r)
	if !ok {
		return
	}
	var updated database.Account
	err := s.withSession(r.Context(), hash, func(q *database.Queries, a database.Account) error {
		if err := q.UpdateAccountName(r.Context(), database.UpdateAccountNameParams{ID: a.ID, Name: name}); err != nil {
			return err
		}
		a.Name = name
		updated = a
		return audit(r.Context(), q, a.ID, "account.profile_updated", a.ID)
	})
	if err != nil {
		s.sessionFailure(w, err)
		return
	}
	reply(w, 200, map[string]any{"user": publicAccount(updated)})
}

// changePassword requires the current password. Other sessions are signed out;
// this device stays signed in.
func (s *Service) changePassword(w http.ResponseWriter, r *http.Request) {
	var in struct {
		CurrentPassword string `json:"current_password"`
		NewPassword     string `json:"new_password"`
	}
	if !decode(w, r, &in) {
		return
	}
	a, hash, ok := s.signedIn(w, r)
	if !ok {
		return
	}
	operator := a.Username.Valid
	if (!operator && !validPassword(in.NewPassword)) || (operator && !validPasswordLength(in.NewPassword, 8, 128)) {
		if operator {
			fail(w, 400, "invalid_request", "Yeni parola 8–128 karakter olmalıdır.")
		} else {
			fail(w, 400, "invalid_request", "Yeni parola 7–128 karakter olmalıdır.")
		}
		return
	}
	if s.limited(w, r, "change_password", a.ID.String()) {
		return
	}
	matched := false
	var encoded string
	err := s.passwordWork(r.Context(), func() error {
		if len(in.CurrentPassword) > 512 || !checkPassword(a.PasswordHash, in.CurrentPassword) {
			return nil
		}
		matched = true
		var e error
		encoded, e = hashPassword(in.NewPassword)
		return e
	})
	if err != nil {
		s.busy(w)
		return
	}
	if !matched {
		fail(w, 401, "invalid_credentials", "Mevcut parola hatalı.")
		return
	}
	err = s.withSession(r.Context(), hash, func(q *database.Queries, current database.Account) error {
		// The password must not have changed since it was checked above.
		if current.PasswordHash != a.PasswordHash {
			return errSessionChanged
		}
		if err := q.ChangePassword(r.Context(), database.ChangePasswordParams{ID: current.ID, PasswordHash: encoded}); err != nil {
			return err
		}
		if err := q.RevokeOtherSessions(r.Context(), database.RevokeOtherSessionsParams{AccountID: current.ID, KeepHash: hash}); err != nil {
			return err
		}
		if err := q.InvalidateAccountTokens(r.Context(), database.InvalidateAccountTokensParams{AccountID: current.ID, Purpose: "reset_password"}); err != nil {
			return err
		}
		return audit(r.Context(), q, current.ID, "account.password_changed", current.ID)
	})
	if err != nil {
		s.sessionFailure(w, err)
		return
	}
	s.limiter.resetEmail("change_password", a.ID.String())
	message(w, 200, "Parolan değiştirildi. Diğer cihazlardaki oturumların kapatıldı.")
}

// logoutEverywhere ends every session of the signed-in account, this one included.
func (s *Service) logoutEverywhere(w http.ResponseWriter, r *http.Request) {
	var in struct{}
	if !decode(w, r, &in) {
		return
	}
	_, hash, ok := s.signedIn(w, r)
	if !ok {
		return
	}
	err := s.withSession(r.Context(), hash, func(q *database.Queries, a database.Account) error {
		if err := q.RevokeAccountSessions(r.Context(), a.ID); err != nil {
			return err
		}
		return audit(r.Context(), q, a.ID, "account.logout_all", a.ID)
	})
	if err != nil {
		s.sessionFailure(w, err)
		return
	}
	s.cookie(w, SessionCookie, "", -time.Second)
	message(w, 200, "Tüm cihazlardaki oturumların kapatıldı.")
}
