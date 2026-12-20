package openlibrary

// Fork: show books in the configured metadata language when OpenLibrary has
// an edition in it.

import (
	"regexp"
	"slices"
	"strings"
)

// OpenLibrary's `lang` search param takes an ISO 639-1 code, while editions
// list their languages as MARC codes. Only the languages offered for the
// metadata setting that differ between the two need listing; English is left
// out on purpose (work titles are already mostly English).
var isoToMarc = map[string]string{
	"fr": "fre", "de": "ger", "es": "spa", "it": "ita", "pt": "por",
	"nl": "dut", "sv": "swe", "da": "dan", "no": "nor", "fi": "fin",
	"pl": "pol", "cs": "cze", "ru": "rus", "ja": "jpn", "zh": "chi",
	"ko": "kor", "tr": "tur", "el": "gre", "hu": "hun", "ro": "rum",
}

// isoLang turns a setting like "fr-FR" into "fr".
func isoLang(lang string) string {
	l, _, _ := strings.Cut(strings.ToLower(strings.TrimSpace(lang)), "-")
	return l
}

func marcLang(iso string) string {
	return isoToMarc[iso]
}

// A trailing parenthesised note, eg "Le Seigneur des anneaux (The Lord of the
// Rings)" or "1984 (Illustré et Annoté)".
var trailingNote = regexp.MustCompile(`\s*\([^()]*\)\s*$`)

// cleanEditionTitle drops a trailing parenthesised note, unless that would
// leave nothing.
func cleanEditionTitle(t string) string {
	t = strings.TrimSpace(t)
	if c := trailingNote.ReplaceAllString(t, ""); c != "" {
		return c
	}
	return t
}

// foldTitle normalises a title for comparison (case, curly apostrophes).
func foldTitle(s string) string {
	return strings.ToLower(strings.ReplaceAll(strings.TrimSpace(s), "’", "'"))
}

// DisplayTitle is the local edition's title when we found one, else the
// work's.
func (t *SearchResponseBook) DisplayTitle() string {
	if t.LocalTitle != "" {
		return t.LocalTitle
	}
	return t.Title
}

// pickLocalEdition keeps the first returned edition if it is in the wanted
// language (OpenLibrary returns no edition, or one in another language, when
// it has none in it).
func (t *SearchResponseBook) pickLocalEdition(marc string) {
	for _, e := range t.Editions.Docs {
		if !slices.Contains(e.Language, marc) {
			continue
		}
		t.LocalTitle = cleanEditionTitle(e.Title)
		// An edition title that only adds to the work's (eg "Dune - Collector"
		// for "Dune") is noise: keep the work's.
		if strings.HasPrefix(foldTitle(t.LocalTitle), foldTitle(t.Title)) {
			t.LocalTitle = ""
		}
		if e.CoverID > 0 {
			t.LocalCoverID = e.CoverID
		}
		return
	}
}
