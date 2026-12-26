package httpapi_test

import (
	"context"
	"fmt"
	"testing"

	"plantrip/backend/internal/place"
)

const dago = `{"name":"Tebing Keraton","address":"Dago, Bandung","lat":-6.834,"lng":107.663,"provider":"plantrip","provider_id":"tebing-keraton"}`

// fakeSearch stands in for the provider. The query decides how it goes, and the
// one result tells what it was asked.
type fakeSearch struct{}

func (fakeSearch) Search(_ context.Context, query string, near *place.Point) ([]place.Result, error) {
	switch query {
	case "ramai":
		return nil, place.ErrBusy
	case "mati":
		return nil, place.ErrUnavailable
	}
	return []place.Result{{Name: query, Address: fmt.Sprint(near), Provider: place.Nominatim, ProviderID: "node/1"}}, nil
}

func TestPlaces(t *testing.T) {
	a := newApp(t)
	rani, budi := a.person("rani"), a.person("budi")
	id := a.trip(rani)
	a.join(rani, budi, id, "editor")
	path := "/trips/" + id + "/places"

	first := a.must(201, rani, "POST", path, dago)
	if first["address"] != "Dago, Bandung" || first["provider_id"] != "tebing-keraton" || first["lat"] != -6.834 {
		t.Errorf("saved = %v", first)
	}
	// The same place again, by someone else, is still one place.
	if again := a.must(200, budi, "POST", path, dago); again["id"] != first["id"] {
		t.Errorf("a duplicate was saved: %v", again)
	}
	// Two pins put down by hand are two places, whatever they are called.
	for range 2 {
		pin := a.must(201, budi, "POST", path, `{"name":"Titik kumpul","address":" ","lat":0,"lng":0}`)
		if pin["address"] != nil || pin["provider"] != nil {
			t.Errorf("pin = %v", pin)
		}
	}
	if n := len(a.must(200, budi, "GET", path, "")["list"].([]any)); n != 3 {
		t.Errorf("%d places, want 3", n)
	}

	one := path + "/" + first["id"].(string)
	out := a.must(200, budi, "PATCH", one, `{"version":1,"note":"Datang subuh","address":null}`)
	if out["note"] != "Datang subuh" || out["address"] != nil || out["name"] != "Tebing Keraton" || out["version"] != 2.0 ||
		out["provider"] != "plantrip" {
		t.Errorf("updated = %v", out)
	}
	clash := a.must(409, rani, "PATCH", one, `{"version":1,"name":"Lain"}`)
	if current := clash["error"].(map[string]any)["current"].(map[string]any); current["note"] != "Datang subuh" {
		t.Errorf("current = %v", current)
	}
}

func TestPlaceValidation(t *testing.T) {
	a := newApp(t)
	p := a.person("rani")
	path := "/trips/" + a.trip(p) + "/places"
	for field, body := range map[string]string{
		"name":     `{"name":" ","lat":0,"lng":0}`,
		"lat":      `{"name":"X","lat":90.1,"lng":0}`,
		"lng":      `{"name":"X","lat":0,"lng":-181}`,
		"provider": `{"name":"X","lat":0,"lng":0,"provider":"google","provider_id":"1"}`,
	} {
		out := a.must(422, p, "POST", path, body)
		if fields := out["error"].(map[string]any)["fields"].(map[string]any); fields[field] == nil || len(fields) != 1 {
			t.Errorf("%s: fields = %v", field, fields)
		}
	}
	a.must(422, p, "POST", path, `{"name":"X","lat":0,"lng":0,"provider":"plantrip"}`)
}

func TestItemsAtAPlace(t *testing.T) {
	a := newApp(t)
	p := a.person("rani")
	id := a.trip(p)
	saved := a.must(201, p, "POST", "/trips/"+id+"/places", dago)["id"].(string)
	item := "/trips/" + id + "/itinerary/" + a.item(p, id, `{"title":"Sunrise","place_id":"`+saved+`"}`)

	if out := a.must(200, p, "PATCH", item, `{"version":1,"title":"Lihat sunrise"}`); out["place_id"] != saved {
		t.Errorf("renaming lost the place: %v", out)
	}
	if out := a.must(200, p, "PATCH", item, `{"version":2,"place_id":null}`); out["place_id"] != nil {
		t.Errorf("null did not clear the place: %v", out)
	}
	a.must(200, p, "PATCH", item, `{"version":3,"place_id":"`+saved+`"}`)

	// The plan survives its place.
	a.must(204, p, "DELETE", "/trips/"+id+"/places/"+saved, "")
	list := a.must(200, p, "GET", "/trips/"+id+"/itinerary", "")["list"].([]any)
	if len(list) != 1 || list[0].(map[string]any)["place_id"] != nil {
		t.Errorf("itinerary = %v", list)
	}
}

func TestPlaceSearch(t *testing.T) {
	a := newApp(t)
	p := a.person("rani")
	id := a.trip(p)
	path := "/trips/" + id + "/places/search?q="

	found := func(q string) map[string]any {
		return a.must(200, p, "GET", path+q, "")["list"].([]any)[0].(map[string]any)
	}
	if got := found("%20kawah%20%20putih"); got["name"] != "kawah putih" || got["address"] != "<nil>" {
		t.Errorf("result = %v", got)
	}
	a.must(201, p, "POST", "/trips/"+id+"/places", dago)
	if got := found("dago")["address"]; got != "&{-6.834 107.663}" {
		t.Errorf("searched near %v", got)
	}

	a.must(422, p, "GET", path+"a", "")
	if got := code(a.must(429, p, "GET", path+"ramai", "")); got != "rate_limited" {
		t.Errorf("code = %q", got)
	}
	if got := code(a.must(503, p, "GET", path+"mati", "")); got != "service_unavailable" {
		t.Errorf("code = %q", got)
	}
}
