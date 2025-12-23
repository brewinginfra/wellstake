// types.ts

// Enums
export enum ChallengeTypes {
	INDIVIDUAL = "INDIVIDUAL",
	GROUP = "GROUP",
}

export enum ChallengeActivity {
	RUNNING = "RUNNING",
	WALKING = "WALKING",
	WORKOUT = "WORKOUT",
}

export enum ChallengeFrequency {
	DAILY = "DAILY",
	WEEKLY = "WEEKLY",
}

export enum ChallengeStatus {
	PENDING = "PENDING",
	ACTIVE = "ACTIVE",
	COMPLETED = "COMPLETED",
	FAILED = "FAILED",
	CANCELLED = "CANCELLED",
}

export enum ParticipantStatus {
	PENDING = "PENDING",
	ACTIVE = "ACTIVE",
	COMPLETED = "COMPLETED",
	FAILED = "FAILED",
}

export enum FriendStatus {
	PENDING = "PENDING",
	ACCEPTED = "ACCEPTED",
	DECLINED = "DECLINED",
}

export enum DeductionType {
	MISSED_SESSION = "MISSED_SESSION",
}

export enum PayoutStatus {
	PENDING = "PENDING",
	PROCESSED = "PROCESSED",
	FAILED = "FAILED",
}

export enum TransactionType {
	DEPOSIT = "DEPOSIT",
	WITHDRAWAL = "WITHDRAWAL",
	CHALLENGE_STAKE = "CHALLENGE_STAKE",
	CHALLENGE_DEDUCTION = "CHALLENGE_DEDUCTION",
	CHALLENGE_PAYOUT = "CHALLENGE_PAYOUT",
	APY_REWARD = "APY_REWARD",
}

// Interfaces
export interface User {
	id: string;
	privyId: string;
	username: string;
	name: string;
	walletAddress: string;
	email: string;
	balance: number;
	isProfileComplete: boolean;
	createdAt: string; // ISO date string
	updatedAt: string; // ISO date string
	challenges?: Challenge[];
	participants?: Participant[];
	sessions?: Session[];
	friends?: Friend[];
	friendOf?: Friend[];
	payouts?: Payout[];
	transactions?: Transaction[];
}

export interface Challenge {
	id: string;
	creatorId?: string;
	type: ChallengeTypes;
	activity: ChallengeActivity;
	frequency: ChallengeFrequency;
	sessionDescription: string;
	totalSessions: number;
	stakeAmount: number;
	status: ChallengeStatus;
	groupPoolAmount: number;
	startDate: string; // ISO date string
	endDate: string; // ISO date string
	createdAt: string; // ISO date string
	updatedAt: string; // ISO date string
	creator?: User;
	participants?: Participant[];
	sessions?: Session[];
	deductions?: Deduction[];
	payouts?: Payout[];
}

export interface Participant {
	id: string;
	challengeId: string;
	userId: string;
	amountStaked: number;
	currentStake: number;
	sessionsCompleted: number;
	status: ParticipantStatus;
	joinedAt: string; // ISO date string
	challenge?: Challenge;
	user?: User;
}

export interface Session {
	id: string;
	challengeId: string;
	userId: string;
	count?: number;
	isVerified: boolean;
	createdAt: string; // ISO date string
	challenge?: Challenge;
	user?: User;
}

export interface Friend {
	id: string;
	userId: string;
	friendId: string;
	status: FriendStatus;
	createdAt: string; // ISO date string
	updatedAt: string; // ISO date string
	user?: User;
	friend?: User;
}

export interface Deduction {
	id: string;
	challengeId: string;
	userId: string;
	amount: string; // Decimal as string
	sessionDate: string; // ISO date string
	type: DeductionType;
	createdAt: string; // ISO date string
	challenge?: Challenge;
}

export interface Payout {
	id: string;
	challengeId: string;
	userId: string;
	amount: string; // Decimal as string
	totalAmount: string; // Decimal as string
	status: PayoutStatus;
	processedAt?: string; // ISO date string
	createdAt: string; // ISO date string
	challenge?: Challenge;
	user?: User;
}

export interface Transaction {
	id: string;
	userId: string;
	amount: string; // Decimal as string
	type: TransactionType;
	status: PayoutStatus;
	txId?: string;
	challengeId?: string;
	description: string;
	processedAt?: string; // ISO date string
	createdAt: string; // ISO date string
	updatedAt: string; // ISO date string
	user?: User;
}

// API Response Types
export interface ApiResponse<T> {
	data: T;
	success: boolean;
	message?: string;
}

// Request Types for creating/updating
export interface CreateChallengeInput {
	type: ChallengeTypes;
	activity: ChallengeActivity;
	frequency: ChallengeFrequency;
	sessionDescription: string;
	totalSessions: number;
	stakeAmount: number;
	startDate: string; // ISO date string
	endDate: string; // ISO date string
}

export interface UpdateUserInput {
	username?: string;
	name?: string;
	walletAddress?: string;
	email?: string;
}

export interface CreateSessionInput {
	challengeId: string;
	count?: number;
}

export interface FriendRequestInput {
	friendId: string;
}

export interface UpdateFriendStatusInput {
	friendId: string;
	status: FriendStatus;
}

export interface WithdrawalRequestInput {
	amount: number;
	walletAddress: string;
}

// Additional helper types
export interface ChallengeStats {
	totalParticipants: number;
	completedParticipants: number;
	totalStaked: number;
	poolAmount: number;
}

export interface UserStats {
	challengesCompleted: number;
	challengesActive: number;
	totalEarned: string;
	successRate: number;
}
