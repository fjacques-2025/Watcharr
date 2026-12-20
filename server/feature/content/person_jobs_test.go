package content

import (
	"slices"
	"testing"

	"github.com/sbondCo/Watcharr/domain"
	"github.com/sbondCo/Watcharr/media/tmdb"
)

func credit(mediaType string, id int) tmdb.PersonCredit {
	return tmdb.PersonCredit{ID: id, MediaType: mediaType}
}

// media is the credit as the handler lists it: through AsMedia, which is what
// turns TMDB's "movie" into our own media type.
func media(mediaType string, id int) domain.Media {
	c := credit(mediaType, id)
	return c.AsMedia()
}

// A director who also wrote and produced one film, produced another, and
// appears as himself in a documentary.
var nolan = tmdb.PersonCombinedCredits{
	Cast: []tmdb.PersonCreditCast{
		{PersonCredit: credit("movie", 3), Character: "Himself"},
	},
	Crew: []tmdb.PersonCreditCrew{
		{PersonCredit: credit("movie", 1), Department: "Production", Job: "Producer"},
		{PersonCredit: credit("movie", 1), Department: "Directing", Job: "Director"},
		{PersonCredit: credit("movie", 1), Department: "Writing", Job: "Screenplay"},
		{PersonCredit: credit("movie", 2), Department: "Production", Job: "Executive Producer"},
		{PersonCredit: credit("movie", 2), Department: "Production", Job: "Producer"},
		{PersonCredit: credit("tv", 1), Department: "Production", Job: "Producer"},
	},
}

func jobsOf(t *testing.T, creditType string, l ...domain.Media) [][]string {
	t.Helper()
	labelCredits(l, heldJobs(&nolan), creditType)
	var out [][]string
	for _, m := range l {
		out = append(out, m.Jobs)
	}
	return out
}

func TestLabelCreditsAll(t *testing.T) {
	got := jobsOf(t, "", media("movie", 1), media("movie", 3), media("tv", 1))
	want := [][]string{{"Director", "Screenplay", "Producer"}, {"Self"}, {"Producer"}}
	if !slices.EqualFunc(got, want, slices.Equal) {
		t.Errorf("got %q, want %q", got, want)
	}
}

func TestLabelCreditsDepartment(t *testing.T) {
	// Directing: one job only, so just the other departments' jobs.
	got := jobsOf(t, "Directing", media("movie", 1))
	if want := [][]string{{"Screenplay", "Producer"}}; !slices.EqualFunc(got, want, slices.Equal) {
		t.Errorf("Directing: got %q, want %q", got, want)
	}
	// Production mixes Producer and Executive Producer, so its own jobs lead.
	got = jobsOf(t, "Production", media("movie", 1), media("movie", 2), media("tv", 1))
	want := [][]string{{"Producer", "Director", "Screenplay"}, {"Executive Producer", "Producer"}, {"Producer"}}
	if !slices.EqualFunc(got, want, slices.Equal) {
		t.Errorf("Production: got %q, want %q", got, want)
	}
}
