package openlibrary

import (
	"encoding/json"
	"testing"
)

func TestIsoLang(t *testing.T) {
	for in, want := range map[string]string{"fr-FR": "fr", "en-US": "en", "de": "de", "": ""} {
		if got := isoLang(in); got != want {
			t.Errorf("isoLang(%q) = %q, want %q", in, got, want)
		}
	}
	if marcLang("en") != "" {
		t.Error("English must not request local editions")
	}
}

func TestCleanEditionTitle(t *testing.T) {
	for in, want := range map[string]string{
		"Le Seigneur des anneaux (The Lord of the Rings)": "Le Seigneur des anneaux",
		"1984 (Illustré et Annoté)":                       "1984",
		"Le Messie de Dune":                               "Le Messie de Dune",
		"(Sans titre)":                                    "(Sans titre)",
	} {
		if got := cleanEditionTitle(in); got != want {
			t.Errorf("cleanEditionTitle(%q) = %q, want %q", in, got, want)
		}
	}
}

// Shape of a real `search.json?lang=fr` doc.
func TestPickLocalEdition(t *testing.T) {
	raw := `{"key":"/works/OL82563W","title":"Harry Potter and the Philosopher's Stone","cover_i":10,
	"editions":{"docs":[{"title":"Harry Potter à l'école des sorciers","language":["fre"],"cover_i":20}]}}`
	var b SearchResponseBook
	if err := json.Unmarshal([]byte(raw), &b); err != nil {
		t.Fatal(err)
	}
	b.pickLocalEdition("fre")
	m := b.AsMedia()
	if m.Name != "Harry Potter à l'école des sorciers" || m.ExtPosterPath != "20" {
		t.Errorf("got %q cover %q", m.Name, m.ExtPosterPath)
	}

	// No edition in the wanted language: keep the work's title and cover.
	raw = `{"key":"/works/OL1W","title":"Animal Farm","cover_i":10,
	"editions":{"docs":[{"title":"Animal Farm and 1984","language":["eng"],"cover_i":30}]}}`
	b = SearchResponseBook{}
	_ = json.Unmarshal([]byte(raw), &b)
	b.pickLocalEdition("fre")
	m = b.AsMedia()
	if m.Name != "Animal Farm" || m.ExtPosterPath != "10" {
		t.Errorf("got %q cover %q", m.Name, m.ExtPosterPath)
	}

	// An edition title extending the work's keeps the work's, but its cover.
	b = SearchResponseBook{Title: "Dune", CoverID: 10}
	b.Editions.Docs = append(b.Editions.Docs, struct {
		Title    string   `json:"title"`
		Language []string `json:"language"`
		CoverID  int      `json:"cover_i"`
	}{"Dune - Collector", []string{"fre"}, 40})
	b.pickLocalEdition("fre")
	if m := b.AsMedia(); m.Name != "Dune" || m.ExtPosterPath != "40" {
		t.Errorf("collector: got %q cover %q", m.Name, m.ExtPosterPath)
	}

	// The work page takes the local title from its search doc.
	w := WorkResponse{Key: "/works/OL82563W", Title: "Harry Potter and the Philosopher's Stone"}
	w.Search = SearchResponseBook{LocalTitle: "Harry Potter à l'école des sorciers", LocalCoverID: 20}
	if m := w.AsMedia(); m.Name != "Harry Potter à l'école des sorciers" || m.ExtPosterPath != "20" {
		t.Errorf("work: got %q cover %q", m.Name, m.ExtPosterPath)
	}
}
