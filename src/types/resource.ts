export type ResourceRole = 'engineer' | 'pm';

// 月別稼働日数（キー: YYYY/MM形式、値: 日数）
export type WorkDays = Record<string, number>;

export interface Resource {
  id: string;
  assignee: string;
  role: ResourceRole;
  projectId: string;
  workDays: WorkDays;
  createdAt: string;
  updatedAt: string;
}

// 案件情報を含むリソース（一覧表示用）
export interface ResourceWithProject extends Resource {
  projectName: string;
  focusArea?: string;
  phase?: string;
}

export interface CreateResourceInput {
  assignee: string;
  role: ResourceRole;
  projectId: string;
  workDays?: WorkDays;
}

export interface UpdateResourceInput {
  assignee?: string;
  role?: ResourceRole;
  projectId?: string;
  workDays?: WorkDays;
}

export interface UpdateWorkDaysInput {
  month: string; // YYYY/MM形式
  days: number;
}
