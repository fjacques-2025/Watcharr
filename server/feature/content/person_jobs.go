package content

import (
	"cmp"
	"slices"
	"strconv"
	"strings"

	"github.com/sbondCo/Watcharr/domain"
	"github.com/sbondCo/Watcharr/media/tmdb"
)

// Departments in credits order ("Director · Writer · Producer"); any other
// comes after them, alphabetically.
var creditOrder = []string{"Directing", "Writing", "Production", domain.CreditTypeActing}

func creditRank(d string) int {
	if i := slices.Index(creditOrder, d); i >= 0 {
		return i
	}
	return len(creditOrder)
}

func titleKey(t domain.MediaType, id int) string {
	return string(t) + "-" + strconv.Itoa(id)
}

// creditKey keys a TMDB credit like the Media it becomes, so the two can be
// matched: AsMedia turns TMDB's "movie" and "tv" into our own media types.
// Not AsMedia itself, which logs every credit without a release date.
func creditKey(c *tmdb.PersonCredit) string {
	t := domain.MediaType(c.MediaType)
	switch c.MediaType {
	case "movie":
		t = domain.MediaTypeTMDBMovie
	case "tv":
		t = domain.MediaTypeTMDBShow
	}
	return titleKey(t, c.ID)
}

// heldJobs maps title -> department -> the person's jobs there. TMDB lists a
// title once per job (producer and executive producer of the same film are
// two entries), so this is what gathers them.
func heldJobs(c *tmdb.PersonCombinedCredits) map[string]map[string][]string {
	out := map[string]map[string][]string{}
	add := func(key, dept, job string) {
		if job == "" {
			return
		}
		if out[key] == nil {
			out[key] = map[string][]string{}
		}
		if !slices.Contains(out[key][dept], job) {
			out[key][dept] = append(out[key][dept], job)
		}
	}
	for i := range c.Cast {
		v := &c.Cast[i]
		add(creditKey(&v.PersonCredit), domain.CreditTypeActing, actingJob(v.Character))
	}
	for i := range c.Crew {
		v := &c.Crew[i]
		add(creditKey(&v.PersonCredit), v.Department, v.Job)
	}
	return out
}

// labelCredits sets Jobs on each credit: the labels worth showing on its
// poster when listing `creditType` ("" = every department).
//
// Under every department, all the person's jobs on the title. In one
// department, their jobs in the others ("Writer · Producer" on a film they
// directed), preceded by the department's own only when its titles differ in
// job ("Producer" / "Executive Producer"): "Director" on every Directing
// poster would say nothing.
func labelCredits(credits []domain.Media, held map[string]map[string][]string, creditType string) {
	mixed := false
	if creditType != "" {
		seen := map[string]bool{}
		for i := range credits {
			for _, j := range held[titleKey(credits[i].Type, credits[i].IDs.TMDB)][creditType] {
				seen[j] = true
			}
		}
		mixed = len(seen) > 1
	}
	for i := range credits {
		byDept := held[titleKey(credits[i].Type, credits[i].IDs.TMDB)]
		depts := make([]string, 0, len(byDept))
		for d := range byDept {
			if d != creditType {
				depts = append(depts, d)
			}
		}
		slices.SortFunc(depts, func(a, b string) int {
			return cmp.Or(cmp.Compare(creditRank(a), creditRank(b)), strings.Compare(a, b))
		})
		var jobs []string
		addAll := func(l []string) {
			for _, j := range l {
				if !slices.Contains(jobs, j) {
					jobs = append(jobs, j)
				}
			}
		}
		if mixed {
			addAll(byDept[creditType])
		}
		for _, d := range depts {
			addAll(byDept[d])
		}
		credits[i].Jobs = jobs
	}
}

// actingJob labels an acting credit: "Self" when TMDB's character is
// "Himself" and the like (most of a director's acting credits are
// documentaries about their films), "Actor" otherwise.
func actingJob(character string) string {
	c := strings.ToLower(strings.TrimSpace(character))
	for _, self := range []string{"self", "himself", "herself", "themselves", "themself"} {
		if c == self || strings.HasPrefix(c, self+" ") || strings.HasPrefix(c, self+"(") {
			return "Self"
		}
	}
	return "Actor"
}
