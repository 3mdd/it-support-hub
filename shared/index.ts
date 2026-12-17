/**
 * Shared Type Definitions, DTOs, and Constants
 * Shared between client (React 19) and server (Express 5 / Node 24)
 * Authoritative Baseline: docs/IT_Support_Hub_Project_Handoff_Updated.txt
 */

export const APP_NAME = 'IT Support Hub';
export const APP_BRAND = 'SupportHub';

// ---------------------------------------------------------------------
// USER ROLES & LOCALIZATION
// ---------------------------------------------------------------------

export const USER_ROLES = ['ADMIN', 'APPROVER', 'TECHNICIAN', 'READ_ONLY'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const APP_LANGUAGES = ['EN', 'AR'] as const;
export type AppLanguage = (typeof APP_LANGUAGES)[number];

// ---------------------------------------------------------------------
// MODULE 1: DATA COLLECTION
// ---------------------------------------------------------------------

export const RECORD_STATES = ['DRAFT', 'SAVED'] as const;
export type RecordState = (typeof RECORD_STATES)[number];

export const VERIFICATION_STATUSES = ['NOT_CHECKED', 'VERIFIED', 'FAILED'] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const STORAGE_TYPES = [
  'TECHNICIAN_PC',
  'SUPPORT_TEAM_PC',
  'SHARED_NETWORK',
  'EXTERNAL_STORAGE',
  'OTHER',
] as const;
export type StorageType = (typeof STORAGE_TYPES)[number];

// ---------------------------------------------------------------------
// MODULE 3: CHECKLISTS
// ---------------------------------------------------------------------

export const TEMPLATE_STATUSES = [
  'DRAFT',
  'PENDING_APPROVAL',
  'RETURNED_FOR_CHANGES',
  'PUBLISHED',
  'SUPERSEDED',
] as const;
export type TemplateStatus = (typeof TEMPLATE_STATUSES)[number];

export const EXECUTION_STATUSES = ['IN_PROGRESS', 'COMPLETED', 'STOPPED', 'CANCELLED'] as const;
export type ExecutionStatus = (typeof EXECUTION_STATUSES)[number];

export const EXECUTION_STEP_STATUSES = ['PENDING', 'COMPLETED', 'SKIPPED'] as const;
export type ExecutionStepStatus = (typeof EXECUTION_STEP_STATUSES)[number];

// ---------------------------------------------------------------------
// PLANNED MODULES (Technical Knowledge Center, Software, SQL Scripts)
// ---------------------------------------------------------------------

export const KNOWLEDGE_ENTRY_TYPES = ['GUIDE_ARTICLE', 'PROBLEM_SOLUTION'] as const;
export type KnowledgeEntryType = (typeof KNOWLEDGE_ENTRY_TYPES)[number];

export const KNOWLEDGE_STATUSES = ['DRAFT', 'PUBLISHED', 'ARCHIVED'] as const;
export type KnowledgeStatus = (typeof KNOWLEDGE_STATUSES)[number];

export const RISK_LEVELS = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const;
export type RiskLevel = (typeof RISK_LEVELS)[number];

export const COMMAND_TYPES = ['SQL', 'CMD'] as const;
export type CommandType = (typeof COMMAND_TYPES)[number];
