// Define interfaces for Challenge and Session types
interface Session {
	id: string;
	challengeId: string;
	userId: string;
	count: number | null;
	isVerified: boolean;
	createdAt: string;
}

interface Challenge {
	id: string;
	type: "INDIVIDUAL" | "GROUP";
	activity: string;
	frequency: "DAILY" | "WEEKLY" | "MONTHLY";
	sessionsPerFrequency: number;
	startDate: string;
	endDate: string;
	sessions: Session[];
}

/**
 * Checks if a user can add another session based on the challenge frequency rules
 * @param challenge The challenge object
 * @returns boolean indicating if user can add another session
 */
export function 	canAddSession(challenge: Challenge): boolean {
	if (!challenge) {
		return false;
	}

	// For daily frequency - only one session per day allowed
	if (challenge.frequency === "DAILY") {
		const todaySessions = getTodaySessions(challenge.sessions);
		return todaySessions.length === 0; // Can add session only if no sessions exist for today
	}
	// For weekly frequency - only one session per week allowed
	if (challenge.frequency === "WEEKLY") {
		const currentWeekSessions = getCurrentWeekSessions(challenge.sessions);
		return currentWeekSessions.length === 0; // Can add session only if no sessions exist for this week
	}
	// For monthly frequency (if needed in the future)
	if (challenge.frequency === "MONTHLY") {
		const currentMonthSessions = getCurrentMonthSessions(challenge.sessions);
		return currentMonthSessions.length === 0; // Can add session only if no sessions exist for this month
	}

	return false;
}

/**
 * Gets all sessions from today
 */
function getTodaySessions(sessions: Session[]): Session[] {
	const currentDate = new Date();

	return sessions.filter((session) => {
		const sessionDate = new Date(session.createdAt);
		return (
			sessionDate.getDate() === currentDate.getDate() &&
			sessionDate.getMonth() === currentDate.getMonth() &&
			sessionDate.getFullYear() === currentDate.getFullYear()
		);
	});
}

/**
 * Gets all sessions from the current week (Sunday to Saturday)
 */
function getCurrentWeekSessions(sessions: Session[]): Session[] {
	const currentDate = new Date();

	// Get first day of the week (Sunday)
	const firstDayOfWeek = new Date(currentDate);
	firstDayOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
	firstDayOfWeek.setHours(0, 0, 0, 0);

	// Get last day of the week (Saturday)
	const lastDayOfWeek = new Date(firstDayOfWeek);
	lastDayOfWeek.setDate(firstDayOfWeek.getDate() + 6);
	lastDayOfWeek.setHours(23, 59, 59, 999);

	return sessions.filter((session) => {
		const sessionDate = new Date(session.createdAt);
		return sessionDate >= firstDayOfWeek && sessionDate <= lastDayOfWeek;
	});
}

/**
 * Gets all sessions from the current month
 */
function getCurrentMonthSessions(sessions: Session[]): Session[] {
	const currentDate = new Date();

	return sessions.filter((session) => {
		const sessionDate = new Date(session.createdAt);
		return (
			sessionDate.getMonth() === currentDate.getMonth() &&
			sessionDate.getFullYear() === currentDate.getFullYear()
		);
	});
}

/**
 * Gets the remaining sessions a user can add in the current frequency period
 */
export function getRemainingSessionsInPeriod(challenge: Challenge): number {
	if (!challenge) return 0;

	if (challenge.frequency === "DAILY") {
		const todaySessions = getTodaySessions(challenge.sessions);
		return todaySessions.length === 0 ? 1 : 0; // Only 1 session per day allowed
	}
	if (challenge.frequency === "WEEKLY") {
		const weekSessions = getCurrentWeekSessions(challenge.sessions);
		return weekSessions.length === 0 ? 1 : 0; // Only 1 session per week allowed
	}
	if (challenge.frequency === "MONTHLY") {
		const monthSessions = getCurrentMonthSessions(challenge.sessions);
		return monthSessions.length === 0 ? 1 : 0; // Only 1 session per month allowed
	}

	return 0;
}

/**
 * Returns a user-friendly message about session limitations
 */
export function getSessionLimitMessage(challenge: Challenge): string {
	if (!challenge) return "";

	const remaining = getRemainingSessionsInPeriod(challenge);

	if (remaining <= 0) {
		if (challenge.frequency === "DAILY") {
			return "You've already added a session today";
		}
		if (challenge.frequency === "WEEKLY") {
			return "You've already added a session this week";
		}
		if (challenge.frequency === "MONTHLY") {
			return "You've already added a session this month";
		}
		return `You've reached your ${challenge.frequency.toLowerCase()} session limit`;
	}

	if (challenge.frequency === "DAILY") {
		return "You can add one session today";
	}
	if (challenge.frequency === "WEEKLY") {
		return "You can add one session this week";
	}
	if (challenge.frequency === "MONTHLY") {
		return "You can add one session this month";
	}

	return "You can add a session";
}
