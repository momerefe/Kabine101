package auth

import (
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"errors"
	"fmt"
	"strings"
	"unicode/utf8"

	"golang.org/x/crypto/argon2"
)

const passwordMemory uint32 = 64 * 1024

// Normal (school email) accounts choose 7–128 character passwords (project
// owner's decision: minimum 7; the upper limit only bounds hashing work, so
// long password-manager passwords are accepted). Sign-in never re-checks length.
const (
	PasswordMinimum = 7
	PasswordMaximum = 128
)

func validPassword(password string) bool {
	return validPasswordLength(password, PasswordMinimum, PasswordMaximum)
}

func validPasswordLength(password string, minimum, maximum int) bool {
	n := utf8.RuneCountInString(password)
	return utf8.ValidString(password) && n >= minimum && n <= maximum && !strings.ContainsRune(password, 0)
}

// HashPassword uses the RFC 9106 memory-constrained Argon2id parameters.
func HashPassword(password string) (string, error) {
	if !validPassword(password) {
		return "", errors.New("password must contain 7 to 128 characters")
	}
	return hashPassword(password)
}

// HashOperatorPassword is restricted to privately provisioned operator accounts.
// Student and school-email administrator passwords retain the normal policy.
func HashOperatorPassword(password string) (string, error) {
	if !validPasswordLength(password, 8, 128) {
		return "", errors.New("operator password must contain 8 to 128 characters")
	}
	return hashPassword(password)
}

func hashPassword(password string) (string, error) {
	salt := make([]byte, 16)
	if _, err := rand.Read(salt); err != nil {
		return "", errors.New("cannot create password salt")
	}
	key := argon2.IDKey([]byte(password), salt, 3, passwordMemory, 4, 32)
	return fmt.Sprintf("$argon2id$v=19$m=65536,t=3,p=4$%s$%s", base64.RawStdEncoding.EncodeToString(salt), base64.RawStdEncoding.EncodeToString(key)), nil
}

func checkPassword(encoded, password string) bool {
	// Only parameters emitted by this service are accepted: corrupted database
	// hashes must never be able to request arbitrary CPU or memory allocations.
	parts := strings.Split(encoded, "$")
	if len(parts) != 6 || parts[1] != "argon2id" || parts[2] != "v=19" || parts[3] != "m=65536,t=3,p=4" {
		return false
	}
	salt, err := base64.RawStdEncoding.DecodeString(parts[4])
	if err != nil || len(salt) != 16 {
		return false
	}
	want, err := base64.RawStdEncoding.DecodeString(parts[5])
	if err != nil || len(want) != 32 {
		return false
	}
	got := argon2.IDKey([]byte(password), salt, 3, passwordMemory, 4, 32)
	return subtle.ConstantTimeCompare(want, got) == 1
}

func newToken() (string, []byte, error) {
	raw := make([]byte, 32)
	if _, err := rand.Read(raw); err != nil {
		return "", nil, errors.New("cannot create authentication token")
	}
	token := base64.RawURLEncoding.EncodeToString(raw)
	h := sha256.Sum256([]byte(token))
	return token, h[:], nil
}

func tokenHash(token string) ([]byte, bool) {
	raw, err := base64.RawURLEncoding.DecodeString(token)
	if err != nil || len(raw) != 32 || base64.RawURLEncoding.EncodeToString(raw) != token {
		return nil, false
	}
	h := sha256.Sum256([]byte(token))
	return h[:], true
}
