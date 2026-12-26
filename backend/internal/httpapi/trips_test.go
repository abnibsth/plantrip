package httpapi_test

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/jackc/pgx/v5/pgxpool"

	"plantrip/backend/internal/auth"
	"plantrip/backend/internal/config"
	"plantrip/backend/internal/httpapi"
	"plantrip/backend/internal/itinerary"
	"plantrip/backend/internal/place"
	"plantrip/backend/internal/store"
	"plantrip/backend/internal/testdb"
	"plantrip/backend/internal/trip"
)

// app is the whole API on a real database, called the way a browser would.
type app struct {
	t    *testing.T
	srv  http.Handler
	pool *pgxpool.Pool
}

// person is a signed-in user.
type person struct {
	id     string
	cookie *http.Cookie
}

func newApp(t *testing.T) app {
	t.Helper()
	t.Parallel()
	pool := testdb.New(t)
	authSvc := auth.New(store.New(pool), auth.Options{AppURL: webOrigin, DevLogin: true})
	srv := httpapi.New(
		config.Config{AppEnv: config.EnvDevelopment, AppURL: webOrigin},
		slog.New(slog.NewTextHandler(io.Discard, nil)), authSvc,
		httpapi.Services{Trips: trip.New(pool), Itinerary: itinerary.New(pool), Places: place.New(pool, fakeSearch{})},
	)
	return app{t: t, srv: srv, pool: pool}
}

func (a app) call(p person, method, path, body string) (int, map[string]any) {
	a.t.Helper()
	req := httptest.NewRequest(method, "/api/v1"+path, strings.NewReader(body))
	req.Header.Set("Origin", webOrigin)
	req.Header.Set("Content-Type", "application/json")
	if p.cookie != nil {
		req.AddCookie(p.cookie)
	}
	rec := httptest.NewRecorder()
	a.srv.ServeHTTP(rec, req)

	out := map[string]any{}
	if rec.Body.Len() > 0 {
		var v any
		if err := json.Unmarshal(rec.Body.Bytes(), &v); err != nil {
			a.t.Fatalf("%s %s: not JSON: %s", method, path, rec.Body.String())
		}
		if m, ok := v.(map[string]any); ok {
			out = m
		} else {
			out["list"] = v
		}
	}
	return rec.Code, out
}

// must is call for steps that are only setup.
func (a app) must(want int, p person, method, path, body string) map[string]any {
	a.t.Helper()
	code, out := a.call(p, method, path, body)
	if code != want {
		a.t.Fatalf("%s %s = %d, want %d: %v", method, path, code, want, out)
	}
	return out
}

func (a app) person(name string) person {
	a.t.Helper()
	c := signIn(a.t, a.srv, fmt.Sprintf(`{"email":"%s@contoh.test"}`, name))
	p := person{cookie: c}
	p.id = a.must(200, p, "GET", "/me", "")["id"].(string)
	return p
}

const bandung = `{"name":"Bandung 3 Hari","destination":"Bandung","start_date":"2026-03-14","end_date":"2026-03-16"}`

func (a app) trip(owner person) string {
	a.t.Helper()
	return a.must(201, owner, "POST", "/trips", bandung)["id"].(string)
}

func (a app) join(owner, p person, tripID, role string) {
	a.t.Helper()
	inv := a.must(201, owner, "POST", "/trips/"+tripID+"/invites", `{"role":"`+role+`"}`)
	a.must(200, p, "POST", "/invites/accept", fmt.Sprintf(`{"token":%q}`, inv["token"]))
}

// item adds an itinerary item and returns its id.
func (a app) item(p person, tripID, body string) string {
	a.t.Helper()
	return a.must(201, p, "POST", "/trips/"+tripID+"/itinerary", body)["id"].(string)
}

// plan renders the itinerary as "day title", in the order the API gives it.
func (a app) plan(p person, tripID string) string {
	a.t.Helper()
	var out []string
	for _, v := range a.must(200, p, "GET", "/trips/"+tripID+"/itinerary", "")["list"].([]any) {
		m := v.(map[string]any)
		day := "-"
		if d, ok := m["day"].(string); ok {
			day = d[8:]
		}
		out = append(out, day+" "+m["title"].(string))
	}
	return strings.Join(out, ", ")
}

func code(m map[string]any) string {
	e, _ := m["error"].(map[string]any)
	c, _ := e["code"].(string)
	return c
}

// TestAccess tries every endpoint inside a trip as every kind of caller, which
// docs/ARCHITECTURE.md section 11 requires.
func TestAccess(t *testing.T) {
	a := newApp(t)
	owner, editor, viewer, outsider, former := a.person("owner"), a.person("editor"), a.person("viewer"), a.person("luar"), a.person("mantan")

	// Each case gets a fresh trip, so one that deletes things cannot affect the
	// next.
	cases := []struct {
		name, method, path, body string
		// Statuses for owner, editor, viewer.
		owner, editor, viewer int
	}{
		{"get trip", "GET", "", "", 200, 200, 200},
		{"update trip", "PATCH", "", `{"version":1,"name":"Baru"}`, 200, 403, 403},
		{"delete trip", "DELETE", "", "", 204, 403, 403},
		{"list invites", "GET", "/invites", "", 200, 403, 403},
		{"create invite", "POST", "/invites", `{"role":"viewer"}`, 201, 403, 403},
		{"revoke invite", "DELETE", "/invites/{invite}", "", 204, 403, 403},
		{"change a role", "PATCH", "/members/{other}", `{"role":"viewer"}`, 200, 403, 403},
		{"remove someone else", "DELETE", "/members/{other}", "", 204, 403, 403},
		{"transfer", "POST", "/transfer", `{"user_id":"{other}"}`, 200, 403, 403},
		{"list itinerary", "GET", "/itinerary", "", 200, 200, 200},
		{"add item", "POST", "/itinerary", `{"title":"Makan"}`, 201, 201, 403},
		{"edit item", "PATCH", "/itinerary/{item}", `{"version":1,"title":"Makan"}`, 200, 200, 403},
		{"delete item", "DELETE", "/itinerary/{item}", "", 204, 204, 403},
		{"list places", "GET", "/places", "", 200, 200, 200},
		{"search places", "GET", "/places/search?q=dago", "", 200, 200, 403},
		{"save place", "POST", "/places", dago, 201, 201, 403},
		{"edit place", "PATCH", "/places/{place}", `{"version":1,"name":"Dago"}`, 200, 200, 403},
		{"delete place", "DELETE", "/places/{place}", "", 204, 204, 403},
	}

	other := a.person("lain")
	for _, c := range cases {
		callers := []struct {
			name string
			who  person
			want int
		}{
			{"owner", owner, c.owner},
			{"editor", editor, c.editor},
			{"viewer", viewer, c.viewer},
			{"outsider", outsider, 404},
			{"former member", former, 404},
			{"signed out", person{}, 401},
		}
		for _, who := range callers {
			t.Run(c.name+"/"+who.name, func(t *testing.T) {
				t.Parallel()
				a := app{t: t, srv: a.srv, pool: a.pool}
				id := a.trip(owner)
				a.join(owner, editor, id, "editor")
				a.join(owner, viewer, id, "viewer")
				a.join(owner, other, id, "editor")
				a.join(owner, former, id, "editor")
				a.must(204, former, "DELETE", "/trips/"+id+"/members/"+former.id, "")
				invite := a.must(201, owner, "POST", "/trips/"+id+"/invites", `{"role":"viewer"}`)["id"].(string)
				item := a.item(owner, id, `{"title":"Kawah Putih"}`)
				saved := a.must(201, owner, "POST", "/trips/"+id+"/places", `{"name":"Kawah Putih","lat":-7.1,"lng":107.4}`)["id"].(string)

				fill := strings.NewReplacer("{place}", saved, "{invite}", invite, "{other}", other.id, "{item}", item)
				got, body := a.call(who.who, c.method, "/trips/"+id+fill.Replace(c.path), fill.Replace(c.body))
				if got != who.want {
					t.Errorf("status = %d, want %d: %v", got, who.want, body)
				}
				if got == 404 && strings.Contains(fmt.Sprint(body), "Bandung") {
					t.Errorf("a 404 leaked the trip: %v", body)
				}
			})
		}
	}
}

func TestChildrenOfAnotherTripAreNotFound(t *testing.T) {
	a := newApp(t)
	rani, budi := a.person("rani"), a.person("budi")
	mine, theirs := a.trip(rani), a.trip(budi)
	item := a.item(budi, theirs, `{"title":"Rahasia"}`)
	invite := a.must(201, budi, "POST", "/trips/"+theirs+"/invites", `{"role":"viewer"}`)["id"].(string)

	saved := a.must(201, budi, "POST", "/trips/"+theirs+"/places", dago)["id"].(string)
	ours := a.item(rani, mine, `{"title":"Punyaku"}`)

	for _, c := range [][3]string{
		{"PATCH", "/places/" + saved, `{"version":1,"name":"Diambil"}`},
		{"DELETE", "/places/" + saved, ""},
		{"PATCH", "/itinerary/" + item, `{"version":1,"title":"Diambil"}`},
		{"DELETE", "/itinerary/" + item, ""},
		{"DELETE", "/invites/" + invite, ""},
		{"DELETE", "/members/" + budi.id, ""},
		{"PATCH", "/members/" + budi.id, `{"role":"viewer"}`},
	} {
		if got, body := a.call(rani, c[0], "/trips/"+mine+c[1], c[2]); got != 404 {
			t.Errorf("%s %s = %d, want 404: %v", c[0], c[1], got, body)
		}
	}
	// Nor can an item point at a place in somebody else's trip.
	a.must(422, rani, "POST", "/trips/"+mine+"/itinerary", `{"title":"X","place_id":"`+saved+`"}`)
	a.must(422, rani, "PATCH", "/trips/"+mine+"/itinerary/"+ours, `{"version":1,"place_id":"`+saved+`"}`)
	if got := a.plan(budi, theirs); got != "- Rahasia" {
		t.Errorf("the other trip changed: %q", got)
	}
}

func TestTripListAndTotals(t *testing.T) {
	a := newApp(t)
	rani, budi := a.person("rani"), a.person("budi")
	if list := a.must(200, rani, "GET", "/trips", "")["list"].([]any); len(list) != 0 {
		t.Fatalf("a new account sees %d trips", len(list))
	}

	id := a.trip(rani)
	a.trip(budi)
	a.join(rani, budi, id, "viewer")
	a.item(rani, id, `{"title":"A","day":"2026-03-14","estimated_cost":100000}`)
	a.item(rani, id, `{"title":"B","day":"2026-03-14","estimated_cost":25000}`)
	a.item(rani, id, `{"title":"C","estimated_cost":5}`)

	list := a.must(200, rani, "GET", "/trips", "")["list"].([]any)
	if len(list) != 1 {
		t.Fatalf("rani sees %d trips, want 1", len(list))
	}
	got := list[0].(map[string]any)
	for key, want := range map[string]any{
		"role": "owner", "item_count": 3.0, "planned_days": 1.0, "estimated_cost": 125005.0,
		"start_date": "2026-03-14", "timezone": "Asia/Jakarta", "cover_url": nil,
	} {
		if got[key] != want {
			t.Errorf("%s = %v, want %v", key, got[key], want)
		}
	}
	if n := len(got["members"].([]any)); n != 2 {
		t.Errorf("members = %d, want 2", n)
	}
}

func TestTripValidation(t *testing.T) {
	a := newApp(t)
	p := a.person("rani")
	for field, body := range map[string]string{
		"name":        `{"name":"  ","destination":"X","start_date":"2026-03-14","end_date":"2026-03-14"}`,
		"destination": `{"name":"X","destination":"","start_date":"2026-03-14","end_date":"2026-03-14"}`,
		"end_date":    `{"name":"X","destination":"X","start_date":"2026-03-14","end_date":"2026-03-13"}`,
		"timezone":    `{"name":"X","destination":"X","start_date":"2026-03-14","end_date":"2026-03-14","timezone":"UTC"}`,
		"cover_url":   `{"name":"X","destination":"X","start_date":"2026-03-14","end_date":"2026-03-14","cover_url":"https://evil.example/a.jpg"}`,
	} {
		got, out := a.call(p, "POST", "/trips", body)
		if got != 422 {
			t.Errorf("%s: status = %d, want 422", field, got)
			continue
		}
		if fields := out["error"].(map[string]any)["fields"].(map[string]any); fields[field] == nil || len(fields) != 1 {
			t.Errorf("%s: fields = %v", field, fields)
		}
	}
	// 61 days is the longest trip, 62 is one too many.
	a.must(201, p, "POST", "/trips", `{"name":"X","destination":"X","start_date":"2026-01-01","end_date":"2026-03-02"}`)
	a.must(422, p, "POST", "/trips", `{"name":"X","destination":"X","start_date":"2026-01-01","end_date":"2026-03-03"}`)
}

func TestStaleVersionIsAConflict(t *testing.T) {
	a := newApp(t)
	p := a.person("rani")
	id := a.trip(p)
	item := a.item(p, id, `{"title":"Kawah Putih"}`)

	for _, path := range []string{"/trips/" + id, "/trips/" + id + "/itinerary/" + item} {
		key := "name"
		if strings.Contains(path, "itinerary") {
			key = "title"
		}
		a.must(200, p, "PATCH", path, `{"version":1,"`+key+`":"Pertama"}`)
		out := a.must(409, p, "PATCH", path, `{"version":1,"`+key+`":"Kedua"}`)
		if code(out) != "version_conflict" {
			t.Errorf("code = %q", code(out))
		}
		current := out["error"].(map[string]any)["current"].(map[string]any)
		if current[key] != "Pertama" || current["version"] != 2.0 {
			t.Errorf("current = %v", current)
		}
	}
}

func TestShorteningATripKeepsItsItems(t *testing.T) {
	a := newApp(t)
	p := a.person("rani")
	id := a.trip(p)
	a.item(p, id, `{"title":"Nanti"}`)
	a.item(p, id, `{"title":"Tetap","day":"2026-03-14"}`)
	a.item(p, id, `{"title":"Tiga","day":"2026-03-16"}`)
	a.item(p, id, `{"title":"Dua-a","day":"2026-03-15"}`)
	a.item(p, id, `{"title":"Dua-b","day":"2026-03-15"}`)

	a.must(200, p, "PATCH", "/trips/"+id, `{"version":1,"end_date":"2026-03-14"}`)
	if got, want := a.plan(p, id), "14 Tetap, - Nanti, - Dua-a, - Dua-b, - Tiga"; got != want {
		t.Errorf("plan = %q\nwant   %q", got, want)
	}
}

func TestItemsFindTheirPlaceByTime(t *testing.T) {
	a := newApp(t)
	p := a.person("rani")
	id := a.trip(p)
	a.item(p, id, `{"title":"Siang","day":"2026-03-14","start_time":"12:00"}`)
	pagi := a.item(p, id, `{"title":"Pagi","day":"2026-03-14","start_time":"08:00"}`)
	a.item(p, id, `{"title":"Bebas","day":"2026-03-14"}`)
	a.item(p, id, `{"title":"Tengah","day":"2026-03-14","start_time":"10:00"}`)
	if got, want := a.plan(p, id), "14 Pagi, 14 Tengah, 14 Siang, 14 Bebas"; got != want {
		t.Fatalf("plan = %q, want %q", got, want)
	}

	// A new title leaves the order alone, a new time or day does not.
	path := "/trips/" + id + "/itinerary/" + pagi
	a.must(200, p, "PATCH", path, `{"version":1,"title":"Subuh"}`)
	if got, want := a.plan(p, id), "14 Subuh, 14 Tengah, 14 Siang, 14 Bebas"; got != want {
		t.Errorf("after rename: %q, want %q", got, want)
	}
	a.must(200, p, "PATCH", path, `{"version":2,"start_time":"11:00"}`)
	if got, want := a.plan(p, id), "14 Tengah, 14 Subuh, 14 Siang, 14 Bebas"; got != want {
		t.Errorf("after new time: %q, want %q", got, want)
	}
	out := a.must(200, p, "PATCH", path, `{"version":3,"day":null,"start_time":null}`)
	if out["day"] != nil || out["start_time"] != nil {
		t.Errorf("null did not clear: %v", out)
	}
	if got, want := a.plan(p, id), "14 Tengah, 14 Siang, 14 Bebas, - Subuh"; got != want {
		t.Errorf("after unscheduling: %q, want %q", got, want)
	}
}

func TestItemValidation(t *testing.T) {
	a := newApp(t)
	p := a.person("rani")
	id := a.trip(p)
	for field, body := range map[string]string{
		"title":          `{"title":" "}`,
		"day":            `{"title":"X","day":"2026-03-17"}`,
		"start_time":     `{"title":"X","start_time":"25:00"}`,
		"end_time":       `{"title":"X","start_time":"10:00","end_time":"09:00"}`,
		"category":       `{"title":"X","category":"judi"}`,
		"estimated_cost": `{"title":"X","estimated_cost":-1}`,
	} {
		got, out := a.call(p, "POST", "/trips/"+id+"/itinerary", body)
		if got != 422 || out["error"].(map[string]any)["fields"].(map[string]any)[field] == nil {
			t.Errorf("%s: status = %d, body = %v", field, got, out)
		}
	}
	// Money is whole rupiah, so a fraction is not even readable.
	if got, _ := a.call(p, "POST", "/trips/"+id+"/itinerary", `{"title":"X","estimated_cost":10.5}`); got != 400 {
		t.Errorf("fractional cost: status = %d, want 400", got)
	}
}

func TestInviteLinks(t *testing.T) {
	a := newApp(t)
	rani, budi := a.person("rani"), a.person("budi")
	id := a.trip(rani)
	inv := a.must(201, rani, "POST", "/trips/"+id+"/invites", `{"role":"viewer"}`)
	body := fmt.Sprintf(`{"token":%q}`, inv["token"])

	// Anyone holding the link can see what it is, signed in or not.
	seen := a.must(200, person{}, "POST", "/invites/preview", body)
	if seen["trip_name"] != "Bandung 3 Hari" || seen["inviter_name"] != "Rani" || seen["role"] != "viewer" {
		t.Errorf("preview = %v", seen)
	}
	// The token is shown once and never again.
	if list := fmt.Sprint(a.must(200, rani, "GET", "/trips/"+id+"/invites", "")); strings.Contains(list, inv["token"].(string)) {
		t.Error("the invite list contains the token")
	}

	// The owner opening their own viewer link stays the owner.
	if got := a.must(200, rani, "POST", "/invites/accept", body)["role"]; got != "owner" {
		t.Errorf("owner became %v", got)
	}
	a.must(200, budi, "POST", "/invites/accept", body)

	dead := func(why, token string) {
		t.Helper()
		b := fmt.Sprintf(`{"token":%q}`, token)
		for _, path := range []string{"/invites/preview", "/invites/accept"} {
			if out := a.must(404, budi, "POST", path, b); strings.Contains(fmt.Sprint(out), "Bandung") {
				t.Errorf("%s link leaked the trip: %v", why, out)
			}
		}
	}
	dead("made-up", "bukan-token")
	a.must(204, rani, "DELETE", "/trips/"+id+"/invites/"+inv["id"].(string), "")
	dead("revoked", inv["token"].(string))

	old := a.must(201, rani, "POST", "/trips/"+id+"/invites", `{"role":"editor"}`)
	if _, err := a.pool.Exec(context.Background(), "UPDATE trip_invites SET expires_at = now() WHERE id = $1", old["id"]); err != nil {
		t.Fatal(err)
	}
	dead("expired", old["token"].(string))
}

func TestOwnershipAndLeaving(t *testing.T) {
	a := newApp(t)
	rani, budi := a.person("rani"), a.person("budi")
	id := a.trip(rani)
	a.join(rani, budi, id, "viewer")

	a.must(422, rani, "DELETE", "/trips/"+id+"/members/"+rani.id, "")
	a.must(422, rani, "PATCH", "/trips/"+id+"/members/"+rani.id, `{"role":"viewer"}`)
	a.must(422, rani, "PATCH", "/trips/"+id+"/members/"+budi.id, `{"role":"owner"}`)

	if got := a.must(200, rani, "POST", "/trips/"+id+"/transfer", `{"user_id":"`+budi.id+`"}`)["role"]; got != "editor" {
		t.Errorf("the old owner is now %v, want editor", got)
	}
	if got := a.must(200, budi, "GET", "/trips/"+id, "")["role"]; got != "owner" {
		t.Errorf("the new owner is %v", got)
	}

	a.must(204, rani, "DELETE", "/trips/"+id+"/members/"+rani.id, "")
	a.must(404, rani, "GET", "/trips/"+id, "")
	// Leaving is not final.
	a.join(budi, rani, id, "viewer")
	if got := a.must(200, rani, "GET", "/trips/"+id, "")["role"]; got != "viewer" {
		t.Errorf("came back as %v, want viewer", got)
	}
}
