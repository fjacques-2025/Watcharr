export type WatchedStatus =
	"PLANNED" | "WATCHING" | "FINISHED" | "HOLD" | "DROPPED";
/**
 * Types of media supported by Watcharr in an overarching way.
 */
export type SupportedMedia = "tv" | "movie" | "game" | "book";
export type ContentType = SupportedMedia | "tv_episode";
export type MediaType = ContentType | "person";

// Wasn't able to figure out how to import this type from its component file in other places, so its here for now.
export type Icon =
	| "check"
	| "clock"
	| "calendar"
	| "thumb-down"
	| "thumb-up"
	| "play"
	| "pause"
	| "jellyfin"
	| "emby"
	| "plex"
	| "trash"
	| "close"
	| "close-circle"
	| "filter"
	| "filter-circle"
	| "reel"
	| "compass"
	| "document"
	| "add"
	| "minus"
	| "arrow"
	| "chevron"
	| "search"
	| "sort"
	| "eye-closed"
	| "people-nocircle"
	| "people"
	| "person"
	| "person-add"
	| "person-minus"
	| "pencil"
	| "eye"
	| "star"
	| "movary"
	| "ryot"
	| "trakt"
	| "myanimelist"
	| "todomovies"
	| "themoviedb"
	| "imdb"
	| "refresh"
	| "gamepad"
	| "film"
	| "tv"
	| "pin"
	| "unpin"
	| "sparkles"
	| "tag"
	| "ticket"
	| "stage"
	| "lock-closed"
	| "git-branch"
	| "website"
	| "tmdb"
	| "igdb"
	| "openlibrary"
	| "book";

export type Theme = "light" | "dark" | "system";

export type WLDetailedViewOption =
	| "statusRating"
	| "status"
	| "lastWatched"
	| "dateAdded"
	| "dateModified"
	| "type"
	// media* ones are from the media data (eg from TMDB).
	| "mediaReleaseDate"
	| "mediaRating";

export enum UserType {
	Watcharr = 0,
	Jellyfin = 1,
	Plex = 2,
	Proxy = 3,
}

export interface AuthResponse {
	token: string;
}

interface dbModel {
	id: number;
	createdAt: string;
	updatedAt: string;
	deletedAt: string;
}

export interface PaginationResponse<T, U> {
	limit: number;
	page: number;
	totalPages: number;
	totalResults: number;
	hiddenResults: number;
	results: T[] | null;
	meta?: U;
}

export interface Content {
	// id: number; // Not used
	tmdbId: number;
	title: string;
	poster_path: string;
	overview: string;
	type: ContentType;
	release_date: string;
	first_air_date: string;
}

export type ActivityType =
	| "ADDED_WATCHED"
	| "REMOVED_WATCHED"
	| "RATING_CHANGED"
	| "STATUS_CHANGED"
	| "THOUGHTS_CHANGED"
	| "THOUGHTS_REMOVED"
	| "IMPORTED_RATING"
	| "IMPORTED_ADDED_WATCHED"
	| "SEASON_ADDED"
	| "SEASON_REMOVED"
	| "SEASON_RATING_CHANGED"
	| "SEASON_STATUS_CHANGED"
	| "EPISODE_ADDED"
	| "EPISODE_REMOVED"
	| "EPISODE_RATING_CHANGED"
	| "EPISODE_STATUS_CHANGED";

export enum ActivityCreatedBy {
	Watcharr = 1,
	GenericImport,
	JellyfinImport,
	JellyfinWebhook,
	PlexImport,
}

export interface Activity extends dbModel {
	watchedId: number;
	type: ActivityType;
	data: string;
	customDate?: string;
	note?: string;
	countAsPlay: boolean;
	createdBy?: ActivityCreatedBy;
	reason?: string;
}

export interface WatchedSeason {
	id: number;
	watchedID: number;
	status: WatchedStatus;
	rating: number;
	seasonNumber: number;
}

export interface WatchedEpisode {
	id: number;
	watchedID: number;
	status: WatchedStatus;
	rating: number;
	seasonNumber: number;
	episodeNumber: number;
}

/**
 * Same as `WatchedDto` on server.
 */
export interface Watched {
	id: number;
	createdAt: string;
	updatedAt: string;

	rating?: number;
	status: WatchedStatus;
	thoughts: string;
	pinned: boolean;

	activity?: Activity[];
	watchedSeasons?: WatchedSeason[];
	watchedEpisodes?: WatchedEpisode[];
	tags?: Tag[];
	lastViewedSeason?: number;
	plays?: number;

	// 'Watching Season/Ep' Extra detail.
	watchingSeason?: string;

	media?: Media;
}

export interface WatchedAddRequest {
	tmdbId?: number;
	igdbId?: number;
	olId?: string;
	contentType: SupportedMedia;
	rating?: number;
	status?: WatchedStatus;
}

export interface WatchedUpdateRequest {
	rating?: number;
	status?: WatchedStatus;
	thoughts?: string;
	removeThoughts?: boolean;
	pinned?: boolean;
	letCountAsPlay?: boolean;
}

export interface WatchedUpdateResponse {
	newActivities: Activity[];
}

export type WatchedSort =
	| "DATEADDED"
	| "LASTCHANGED"
	| "LASTFIN"
	| "LASTWATCHED"
	| "RATING"
	| "ALPHA"
	| "DATERELEASED";

export type SortDirection = "asc" | "desc";

export interface WatchedGetPageRequest {
	// Sorting type.
	sort?: WatchedSort;
	// Sorting direction (asc or desc).
	sortDir?: SortDirection;
	// Filtering options.
	type?: SupportedMedia[];
	status?: WatchedStatus[];
}

export interface ActivityUpdateRequest {
	customDate?: Date;
	note?: string;
}

export interface WatchedSeasonSetResponse {
	watchedSeason: WatchedSeason;
	update: boolean;
	addedActivities?: Activity[];
	statusChangedHookResponse?: SeasonStatusChangedHookResponse;
}

export interface WatchedEpisodeSetResponse {
	watchedEpisode: WatchedEpisode;
	update: boolean;
	addedActivities?: Activity[];
	statusChangedHookResponse?: EpisodeStatusChangedHookResponse;
}

export interface EpisodeStatusChangedHookResponse {
	newShowStatus?: WatchedStatus;
	watchedSeason?: WatchedSeason;
	addedActivities?: Activity[];
	errors?: string[];
}

export interface SeasonStatusChangedHookResponse {
	newShowStatus?: WatchedStatus;
	addedActivities?: Activity[];
	errors?: string[];
}

export interface Profile {
	joined: Date;
	showsWatched: number;
	moviesWatched: number;
	moviesWatchedRuntime: number;
	showsWatchedRuntime: number;
}

export interface UserSettings {
	private: boolean;
	privateThoughts: boolean;
	hideSpoilers: boolean;
	includePreviouslyWatched: boolean;
	country: string;
	automateShowStatuses: boolean;
	ratingSystem?: RatingSystem;
	/**
	 * A rating step decided by the user, only
	 * applicable for OutOf10 and OutOf5 rating systems.
	 * Supported: 1, 0.5, 0.1 (must validate).
	 */
	ratingStep?: RatingStep;
}

export enum RatingSystem {
	OutOf10, // default
	OutOf100,
	OutOf5,
	Thumbs,
}

export enum RatingStep {
	One, // default
	Point5,
	Point1,
}

export interface ChangePasswordForm {
	currentPassword: string;
	newPassword: string;
	reEnteredNewPassword: string;
}

// What the user search returns
export interface PublicUser {
	id: number;
	username: string;
	avatar?: Image;
	bio?: string;
}

// PrivateUser - Current users info
export interface PrivateUser {
	username: string;
	type: UserType;
	permissions: UserPermission;
	avatar: Image;
	bio: string;
}

export enum UserPermission {
	PERM_NONE = 1,
	PERM_ADMIN = 2,
	PERM_REQUEST_CONTENT = 4,
	PERM_REQUEST_CONTENT_AUTO_APPROVE = 8,
}

export interface Image {
	createdAt: Date;
	blurHash: string;
	path: string;
}

export interface JellyfinFoundContent {
	hasContent: boolean;
	url: string;
}

export interface AvailableAuthProviders {
	available: string[];
	signupEnabled: boolean;
	isInSetup: boolean;
	useEmby: boolean;
	headerAuthAutoLogin: boolean;
}

export interface TokenClaims {
	userId: number;
	username: string;
	type: number;
}

export interface MediaIDs {
	tmdb?: number;
	imdb?: string;
	wikidata?: string;
	tvdb?: number;

	igdb?: number;
	ol?: number;
}

export enum MediaTypeE {
	tmdbMovie = "tmdb_movie",
	tmdbShow = "tmdb_tv",
	tmdbPerson = "tmdb_person",
	igdbGame = "igdb_game",
	olWork = "ol_work",
}

export interface Media {
	type?: MediaTypeE;
	ids: MediaIDs;
	name?: string;
	summary?: string;
	poster?: Image;
	extPosterPath?: string;
	rating?: number;
	ratingCount?: number;
	watched?: Watched;
	similar?: Media[];
	releaseDate?: string;
	releaseDateLast?: string;
	/** Person credits only: the person's jobs on this title ("Director", "Actor"…). */
	jobs?: string[];
	status?: string;
	extBackdropPath?: string;
	genres?: MediaGenre[];
	homepage?: string;
	videos?: MediaVideo[];
	runtime?: number;
	providers?: MediaProvider[];
	providersFullListLink?: string;
	gameModes?: MediaGenre[];
	seasons?: MediaSeason[];
	isShowAnime?: boolean;
	authors: MediaPerson[];
}

export function getContentTypeFromMedia(m: Media): ContentType | undefined {
	switch (m.type) {
		case MediaTypeE.tmdbMovie:
			return "movie";
		case MediaTypeE.tmdbShow:
			return "tv";
		case MediaTypeE.igdbGame:
			return "game";
		case MediaTypeE.olWork:
			return "book";
	}
	return;
}

export function getSupportedMediaFromMedia(
	m: Media,
): SupportedMedia | undefined {
	switch (m.type) {
		case MediaTypeE.tmdbMovie:
			return "movie";
		case MediaTypeE.tmdbShow:
			return "tv";
		case MediaTypeE.igdbGame:
			return "game";
		case MediaTypeE.olWork:
			return "book";
	}
	return;
}

export interface MediaGenre {
	// ID Is for external db id.
	id: string;
	// Genre name.
	name: string;
}

export enum MediaProviderType {
	Sub = "sub",
	Free = "free",
}

export interface MediaProvider {
	name: string;
	type?: MediaProviderType;
	link?: string;
}

export enum MediaVideoType {
	trailer = "trailer",
	other = "other",
}

export interface MediaVideo {
	id?: string;
	name?: string;
	type?: MediaVideoType;
	best?: boolean;
}

export interface MediaSeason {
	name?: string;
	number: number;
	episodeCount: number;
	releaseDate?: string;
}

export interface MediaPerson {
	id?: string;
	name?: string;
}

interface PaginationParams {
	limit?: number;
	page?: number;
}

export enum SearchType {
	multi = "multi",
	movie = "movie",
	show = "show",
	person = "person",
	game = "game",
	book = "book",
}

export interface SearchRequest extends PaginationParams {
	type?: SearchType;
	query: string;
}

export interface SearchResponseMeta {
	fromMyList?: boolean;
}

export interface TheatreShowtime {
	start: string;
	end?: string;
	/** "VO", "VOST" or "VF". Absent when the cinema doesn't state it. */
	version?: string;
	bookingUrl?: string;
}

export interface TheatreScreenings {
	theatre: string;
	showtimes: TheatreShowtime[];
}

export interface TeleramaReview {
	title: string;
	director?: string;
	year?: number;
	/** Number of "T"s, 0 to 4. */
	rating: number;
	/** Télérama's own word for it: "Bravo", "Très Bien", "Bien", "Bof", "Hélas". */
	ratingLabel: string;
	url: string;
}

export interface TheatreFilm {
	/** Absent when we couldn't identify the film on TMDB (eg. retrospectives). */
	media?: Media;
	/** Title as the cinema publishes it — what's on the box office board. */
	title: string;
	genre?: string;
	runtime?: number;
	/** Absent when Télérama hasn't reviewed the film (or not recently). */
	telerama?: TeleramaReview;
	/** Your own list entry, when the film is on it. */
	watched?: Watched;
	screenings: TheatreScreenings[];
}

export interface TheatresResponse {
	day: string;
	theatres: string[];
	films: TheatreFilm[];
}

export enum DiscoverFilter {
	trending = "trending",
	popular = "popular",
	upcoming = "upcoming",
	streaming = "streaming",
	inTheatres = "intheatres",
	inTheatresNext = "intheatresnext",
}

export type DiscoverFilterOption = `${DiscoverFilter}`;

export interface DiscoverRequest extends PaginationParams {
	type?: SearchType;
	filter?: DiscoverFilter;
}

export interface PersonDetailsResponse {
	name?: string;
	birthday?: string;
	deathday?: string;
	age?: number;
	placeOfBirth?: string;
	knownForDepartment?: string;
	biography?: string;
	homepage?: string;
	extPosterPath?: string;
	knownCredits?: number;
	firstKnownCredit?: PersonDetailsFirstKnownCredit;
	creditTypes?: string[];
}

export interface PersonDetailsFirstKnownCredit {
	id?: number;
	type?: string;
	date: string;
	age?: number;
}

export interface PersonCreditsResponse {
	credits?: Media[];
}

export interface TMDBSeasonDetails {
	_id: string;
	air_date: string;
	episodes: TMDBSeasonDetailsEpisode[];
	name: string;
	overview: string;
	id: number;
	poster_path: string;
	season_number: number;
}

export interface TMDBSeasonDetailsEpisode {
	air_date: string;
	episode_number: number;
	id: number;
	name: string;
	overview: string;
	production_code: string;
	runtime: number;
	season_number: number;
	show_id: number;
	still_path: string;
	vote_average: number;
	vote_count: number;
	crew: {
		department: string;
		job: string;
		credit_id: string;
		adult: boolean;
		gender: number;
		id: number;
		known_for_department: string;
		name: string;
		original_name: string;
		popularity: number;
		profile_path: string;
	}[];
	guest_stars: {
		character: string;
		credit_id: string;
		order: number;
		adult: boolean;
		gender: number;
		id: number;
		known_for_department: string;
		name: string;
		original_name: string;
		popularity: number;
		profile_path: string;
	}[];
}

export interface TMDBContentCredits {
	id: number;
	cast: {
		adult: boolean;
		gender: number;
		id: number;
		known_for_department: string;
		name: string;
		original_name: string;
		popularity: number;
		profile_path: string;
		cast_id: number;
		character: string;
		credit_id: string;
		order: number;
	}[];
	crew: TMDBContentCreditsCrew[];
}

export interface TMDBContentCreditsCrew {
	adult: boolean;
	gender: number;
	id: number;
	known_for_department: string;
	name: string;
	original_name: string;
	popularity: number;
	profile_path: string;
	credit_id: string;
	department: string;
	job: string;
}

export interface TMDBRegions {
	results: {
		iso_3166_1: string;
		english_name: string;
		native_name: string;
	}[];
}

export enum ImportResponseType {
	IMPORT_SUCCESS = "IMPORT_SUCCESS",
	IMPORT_FAILED = "IMPORT_FAILED",
	IMPORT_MULTI = "IMPORT_MULTI",
	IMPORT_NOTFOUND = "IMPORT_NOTFOUND",
	IMPORT_EXISTS = "IMPORT_EXISTS",
}

export interface ImportResponse {
	type: ImportResponseType;
	results?: Media[];
	match?: Media;
	watchedEntry?: Watched;
}

export interface ImportedList {
	tmdbId?: number;
	imdbId?: string;
	igdbId?: number;

	name?: string;
	year?: number;
	type?: "movie" | "tv" | "tv_episode" | "game";
	state?: ImportResponseType;
	rating?: number;
	ratingCustomDate?: Date;
	status?: WatchedStatus;
	thoughts?: string;
	datesWatched?: Date[];
	activity?: Activity[];
	watchedEpisodes?: WatchedEpisode[];
	watchedSeasons?: WatchedSeason[];
	tags?: TagAddRequest[];
}

export interface Filters {
	type: string[];
	status: string[];
	meta: {
		thoughts?: boolean;
		rated?: boolean;
	};
}

export enum Sorts {
	DateAdded = "DATEADDED",
	LastChanged = "LASTCHANGED",
	LastFinished = "LASTFIN",
	// Fork: a ticked episode counts too, so shows in progress come up.
	LastWatched = "LASTWATCHED",
	Rating = "RATING",
	Alphabetical = "ALPHA",
	DateReleased = "DATERELEASED",
}

export interface UserService extends UserServiceSettings {
	id: number;
	name: string;
	createdAt: string;
}

export interface UserServiceSettings {
	autoSync?: boolean;
}

export type AllUserServicesResponse = UserService[];

export interface ManagedUser {
	id: number;
	createdAt: Date;
	username: string;
	type: UserType;
	permissions: number;
	private: boolean;
}

export interface ServerConfig {
	DEFAULT_COUNTRY?: string;
	JELLYFIN_HOST?: string;
	JELLYFIN_WEBHOOK_ENABLED?: boolean;
	JELLYFIN_WEBHOOK_KEY?: string;
	USE_EMBY: boolean;
	SIGNUP_ENABLED: boolean;
	TMDB_KEY?: string;
	TMDB_READ_ACCESS_TOKEN?: string;
	TMDB_LANG?: string;
	PLEX_HOST?: string;
	PLEX_MACHINE_ID?: string;
	SONARR?: SonarrSettings[];
	RADARR?: RadarrSettings[];
	TWITCH?: TwitchSettings;
	DEBUG: boolean;
}

export interface ServerConfigByName<T> {
	value: T;
}

export interface SonarrSettings {
	name: string;
	host?: string;
	key?: string;
	qualityProfile?: number;
	rootFolder?: number;
	languageProfile?: number;
	automaticSearch?: boolean;
}

export interface RadarrSettings {
	name: string;
	host?: string;
	key?: string;
	qualityProfile?: number;
	rootFolder?: number;
	automaticSearch?: boolean;
}

interface ArrSettingsPublicResponseBase {
	name: string;
	host?: string;
	qualityProfile?: number;
	rootFolder?: number;
	automaticSearch: boolean;
}

export interface SonarrSettingsPublicResponseResult extends ArrSettingsPublicResponseBase {
	languageProfile?: number;
}

export interface RadarrSettingsPublicResponseResult extends ArrSettingsPublicResponseBase {}

export interface TwitchSettings {
	clientId?: string;
	clientSecret?: string;
}

export interface TrustedHeaderAuthSetting {
	enabled: boolean;
	headerName: string;
	autoLogin: boolean;
	logoutUrl: string;
}

export interface TrustedHeaderAuthLogoutDetailsResponse {
	logoutUrl?: string;
}

export interface DropDownItem {
	id: number | string;
	value: string;
	icon?: Icon;
}

export interface ListBoxItem {
	id: number;
	value: boolean;
	displayValue: string;
}

export interface QualityProfile {
	name: string;
	upgradeAllowed: boolean;
	cutoff: number;
	items: {
		quality?: {
			id: number;
			name: string;
			source: string;
			resolution: number;
		};
		items: unknown[];
		allowed: boolean;
		name?: string;
		id?: number;
	}[];
	id: number;
}

export interface RootFolder {
	path: string;
	accessible: boolean;
	freeSpace: number;
	unmappedFolders: unknown[];
	id: number;
}

export interface LanguageProfile {
	name: string;
	upgradeAllowed: boolean;
	cutoff: {
		id: number;
		name: string;
	};
	languages: {
		language: {
			id: number;
			name: string;
		};
		allowed: boolean;
	}[];
	id: number;
}

export interface SonarrTestResponse {
	qualityProfiles: QualityProfile[];
	rootFolders: RootFolder[];
	languageProfiles: LanguageProfile[];
}

export interface RadarrTestResponse {
	qualityProfiles: QualityProfile[];
	rootFolders: RootFolder[];
}

export type ArrRequestStatus =
	"PENDING" | "APPROVED" | "AUTO_APPROVED" | "DENIED" | "FOUND";

export interface ArrRequestResponse {
	id: number;
	createdAt: string;
	updatedAt: string;
	serverName: string;
	arrId: number;
	content: Content;
	status: ArrRequestStatus;
	requestJson: string;
	username: string;
}

export interface ArrDetailsResponse {
	progress: number;
	estimatedCompletionTime: string;
	status: string;
	trackedDownloadStatus: string;
	trackedDownloadState: string;
}

export interface ArrInfoResponse {
	hasFile: boolean;
	isAvailable: boolean;
	added: string;
}

export interface ServerFeatures {
	sonarr: boolean;
	radarr: boolean;
	games: boolean;
}

export interface Follow {
	createdAt: Date;
	followedUser: PublicUser;
}

interface MovaryExportBase {
	title: string;
	year: string;
	tmdbId: string;
	imdbId: string;
}

export interface MovaryHistory extends MovaryExportBase {
	watchedAt: string;
	comment: string;
}

export interface MovaryRatings extends MovaryExportBase {
	userRating: string;
}

export interface MovaryWatchlist extends MovaryExportBase {
	addedAt: string;
}

export interface TodoMoviesExport {
	Movie: TodoMoviesMovie[];
	MovieList: TodoMoviesCustomList[];
}

export interface TodoMoviesMovie {
	Attrs: {
		tmdbID: number;
		title: string;
		isWatched: number;
		insertionDate: {
			Value: number;
			Class: string;
		};
		myScore: number;
	};
	Rels: {
		lists: {
			Items: string[];
			Entity: string;
		};
	};
	ObjectID: string;
}

export interface TodoMoviesCustomList {
	Attrs: {
		colorInHex: string;
		order: number;
		iconFileName: string;
		featuredListID: number;
		name: string;
	};
	Rels: {
		movies: {
			Items: string[];
			Entity: string;
		};
	};
	ObjectID: string;
}

// General interface for all requests that return a job that was started.
export interface JobCreatedResponse {
	jobId: string;
}

export enum JobStatus {
	CREATED = "CREATED",
	RUNNING = "RUNNING",
	DONE = "DONE",
	CANCELLED = "CANCELLED",
}

export interface GetJobResponse {
	name: string;
	status: JobStatus;
	currentTask?: string;
	errors: string[];
}

export interface TaskRescheduleRequest {
	seconds: number;
}

export interface AllTasksResponse {
	name: string;
	nextRun: Date;
	seconds: number;
}

export interface Tag extends dbModel {
	name: string;
	color: string;
	bgColor: string;
}

export interface TagAddRequest {
	name: string;
	color: string;
	bgColor: string;
}

// Live shows (theatre, dance…): a fork-only notebook, unrelated to TMDB media.
export type LiveShowState = "upcoming" | "seen" | "missed";

export interface LiveShow {
	id: number;
	title: string;
	venue: string;
	url: string;
	description: string;
	/** RFC3339 date-time of the booked/attended performance. */
	date: string;
	missed: boolean;
	/** Computed by the server: upcoming while the date is in the future
	 *  (whatever `missed` says), then missed or seen. */
	state: LiveShowState;
	/** The remote address the stored poster was taken from; "" when none. */
	posterUrl: string;
	/** The locally stored copy of the poster, absent when there is none. */
	poster?: LiveShowPoster;
	/** Who was in it and in what capacity, in the order they were entered. */
	credits: LiveCredit[];
	/** Out of 10, one decimal; null when not rated. */
	rating: number | null;
	/** The user's notes; "" when none. */
	comment: string;
	/** Who came along, in the order entered. */
	friends: { id: number; name: string }[];
	/** Tickets first, then in order. */
	photos: LivePhoto[];
	createdAt: string;
	updatedAt: string;
}

export interface LivePhoto {
	id: number;
	image: { path: string; blurHash: string; createdAt: string };
	isTicket: boolean;
	caption: string;
}

export interface LiveFriendSummary {
	id: number;
	name: string;
	showCount: number;
}

/** PATCH: only the keys present are applied. */
export interface LiveSouvenirRequest {
	/** Out of 10; null or 0 clears it. */
	rating?: number | null;
	/** At most 10000 characters. */
	comment?: string;
	/** The full list of names, in order (at most 30). */
	friends?: string[];
}

/** One person + role on a show. People are matched by name in the notebook;
 *  `tmdbPersonId` links them to a TMDB person, only ever by the user's choice. */
export interface LiveCredit {
	personId: number;
	name: string;
	role: string;
	tmdbPersonId: number | null;
	/** The character played (on a "Performer" credit); "" when none. */
	character: string;
}

export interface LiveCreditRequest {
	name: string;
	role: string;
	tmdbPersonId?: number | null;
	/** Only sent on a "Performer" credit. */
	character?: string;
}

/** A TMDB person as offered when linking an artist: enough to tell
 *  namesakes apart at a glance. */
export interface TmdbPersonCandidate {
	tmdbId: number;
	name: string;
	/** "" when none; photo at https://image.tmdb.org/t/p/w185<path>. */
	profilePath: string;
	/** e.g. "Acting"; "" when none. */
	department: string;
	/** At most 3. */
	knownFor: { title: string; year: number | null; mediaType: "movie" | "tv" }[];
	/** How many of their films/series are in the user's Watcharr list. */
	inYourList: number;
}

export interface LivePersonSummary {
	id: number;
	name: string;
	tmdbPersonId: number | null;
	showCount: number;
	/** Distinct roles held in the user's shows (alphabetical; order them for display). */
	roles: string[];
}

export interface LivePersonDetail {
	id: number;
	name: string;
	tmdbPersonId: number | null;
	/** Most credited role first; shows most recent first. */
	roles: { role: string; shows: LiveShow[] }[];
}

/** A poster image's natural size, as the browser loaded it. */
export interface LivePosterSize {
	path: string;
	width: number;
	height: number;
}

export interface LiveShowPoster {
	path: string;
	blurHash: string;
	createdAt: string;
}

export interface LiveShowRequest {
	title: string;
	venue: string;
	url: string;
	description: string;
	/** RFC3339. */
	date: string;
	missed?: boolean;
	/** PUT replaces it: "" removes the poster, the stored value keeps it, a
	 *  new address makes the server download and store that image. */
	posterUrl: string;
	/** Absent: left unchanged. Present: replaces them all, in this order. */
	credits?: LiveCreditRequest[];
}

/** What the server could read from a show's page; "" for anything unknown. */
export interface LiveShowPrefill {
	/** The final address, after redirects. */
	url: string;
	title: string;
	description: string;
	venue: string;
	posterUrl: string;
	/** RFC3339 date-times of the individual performances the page lists
	 *  (sorted ascending, may include past ones); [] when it gives none. */
	performances: string[];
	/** When the page only gives a date range without times, as "YYYY-MM-DD"
	 *  days, e.g. { start: "2027-04-07", end: "2027-04-09" }; null otherwise. */
	dateRange: { start: string; end: string } | null;
	/** The artists the page credits, one per person; [] when none. */
	credits: LiveCreditSuggestion[];
}

/** A person read from a page or a pasted list. Nothing links them to TMDB. */
export interface LiveCreditSuggestion {
	name: string;
	/** Default roles ("Performer", "Director"…) or free labels kept as
	 *  written ("Lumière"). */
	roles: string[];
	/** True when at least one role is a default role: technical and admin
	 *  people come unticked. */
	suggested: boolean;
}
