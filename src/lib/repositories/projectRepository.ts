import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '@/lib/db/documentdb';
import type {
  Project,
  CreateProjectInput,
  UpdateProjectInput,
  ProjectStatus,
  Organization,
  ReleaseTiming,
  TechTag,
  Phase,
  FocusArea,
  EconomicValueDetails,
  CostScoreDetails,
  ManMonths,
} from '@/types';

const COLLECTION_NAME = 'projects';

// MongoDB document type with string _id
interface ProjectDocument {
  _id: string;
  name: string;
  organization: Organization;
  status: ProjectStatus;
  phase: Phase;
  assignee: string;
  dueDate: string | null;
  releaseTiming: ReleaseTiming;
  techTags: TechTag | null;
  focusArea: FocusArea | null;
  economicValue: number;
  economicValueDetails: EconomicValueDetails | null;
  costScore: number | null;
  costScoreDetails: CostScoreDetails | null;
  manMonths: ManMonths | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectFilter {
  status?: ProjectStatus;
  organization?: Organization;
  phase?: Phase;
  assignee?: string;
  releaseTiming?: ReleaseTiming;
  techTags?: TechTag;
  focusArea?: FocusArea;
  onlyComplete?: boolean; // 経済価値算出とコスト算出が完了した案件のみ
}

export interface ProjectSort {
  field: keyof Project;
  direction: 'asc' | 'desc';
}

export interface ProjectListOptions {
  filter?: ProjectFilter;
  sort?: ProjectSort;
  limit?: number;
  offset?: number;
}

export async function getProjects(options: ProjectListOptions = {}): Promise<Project[]> {
  const db = await getDatabase();
  const collection = db.collection<ProjectDocument>(COLLECTION_NAME);

  const query: Record<string, unknown> = {};

  // Build filter query
  if (options.filter) {
    if (options.filter.status) {
      query.status = options.filter.status;
    }
    if (options.filter.organization) {
      query.organization = options.filter.organization;
    }
    if (options.filter.phase) {
      query.phase = options.filter.phase;
    }
    if (options.filter.assignee) {
      query.assignee = options.filter.assignee;
    }
    if (options.filter.releaseTiming) {
      query.releaseTiming = options.filter.releaseTiming;
    }
    if (options.filter.techTags) {
      query.techTags = options.filter.techTags;
    }
    if (options.filter.focusArea) {
      query.focusArea = options.filter.focusArea;
    }
    if (options.filter.onlyComplete) {
      // 経済価値算出とコスト算出が両方完了した案件のみ
      query.economicValueDetails = { $ne: null };
      query.costScoreDetails = { $ne: null };
    }
  }

  // Build sort options
  const sortOptions: Record<string, 1 | -1> = {};
  if (options.sort) {
    sortOptions[options.sort.field] = options.sort.direction === 'asc' ? 1 : -1;
  } else {
    sortOptions.createdAt = -1; // Default: newest first
  }

  let cursor = collection.find(query).sort(sortOptions);

  if (options.offset) {
    cursor = cursor.skip(options.offset);
  }
  if (options.limit) {
    cursor = cursor.limit(options.limit);
  }

  const documents = await cursor.toArray();

  return documents.map((doc) => ({
    id: String(doc._id),
    name: doc.name,
    organization: doc.organization,
    status: doc.status,
    phase: doc.phase,
    assignee: doc.assignee,
    dueDate: doc.dueDate || undefined,
    releaseTiming: doc.releaseTiming,
    techTags: doc.techTags || undefined,
    focusArea: doc.focusArea || undefined,
    economicValue: doc.economicValue,
    economicValueDetails: doc.economicValueDetails || undefined,
    costScore: doc.costScore || undefined,
    costScoreDetails: doc.costScoreDetails || undefined,
    manMonths: doc.manMonths || undefined,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  }));
}

export async function getProjectById(id: string): Promise<Project | null> {
  const db = await getDatabase();
  const collection = db.collection<ProjectDocument>(COLLECTION_NAME);

  const document = await collection.findOne({ _id: id } as { _id: string });

  if (!document) {
    return null;
  }

  return {
    id: document._id,
    name: document.name,
    organization: document.organization,
    status: document.status,
    phase: document.phase,
    assignee: document.assignee,
    dueDate: document.dueDate || undefined,
    releaseTiming: document.releaseTiming,
    techTags: document.techTags || undefined,
    focusArea: document.focusArea || undefined,
    economicValue: document.economicValue,
    economicValueDetails: document.economicValueDetails || undefined,
    costScore: document.costScore || undefined,
    costScoreDetails: document.costScoreDetails || undefined,
    manMonths: document.manMonths || undefined,
    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
  };
}

export async function createProject(input: CreateProjectInput): Promise<Project> {
  const db = await getDatabase();
  const collection = db.collection<ProjectDocument>(COLLECTION_NAME);

  const now = new Date().toISOString();
  const id = uuidv4();

  const document: ProjectDocument = {
    _id: id,
    name: input.name,
    organization: input.organization,
    status: input.status,
    phase: input.phase,
    assignee: input.assignee,
    dueDate: input.dueDate || null,
    releaseTiming: input.releaseTiming,
    techTags: input.techTags || null,
    focusArea: input.focusArea || null,
    economicValue: 0,
    economicValueDetails: null,
    costScore: null,
    costScoreDetails: null,
    manMonths: null,
    createdAt: now,
    updatedAt: now,
  };

  await collection.insertOne(document as ProjectDocument & { _id: string });

  return {
    id,
    name: input.name,
    organization: input.organization,
    status: input.status,
    phase: input.phase,
    assignee: input.assignee,
    dueDate: input.dueDate,
    releaseTiming: input.releaseTiming,
    techTags: input.techTags,
    focusArea: input.focusArea,
    economicValue: 0,
    createdAt: now,
    updatedAt: now,
  };
}

export async function updateProject(
  id: string,
  input: UpdateProjectInput
): Promise<Project | null> {
  const db = await getDatabase();
  const collection = db.collection<ProjectDocument>(COLLECTION_NAME);

  const now = new Date().toISOString();
  const updateFields: Partial<ProjectDocument> = {
    updatedAt: now,
  };

  if (input.name !== undefined) {
    updateFields.name = input.name;
  }
  if (input.organization !== undefined) {
    updateFields.organization = input.organization;
  }
  if (input.status !== undefined) {
    updateFields.status = input.status;
  }
  if (input.phase !== undefined) {
    updateFields.phase = input.phase;
  }
  if (input.assignee !== undefined) {
    updateFields.assignee = input.assignee;
  }
  if (input.dueDate !== undefined) {
    updateFields.dueDate = input.dueDate || null;
  }
  if (input.releaseTiming !== undefined) {
    updateFields.releaseTiming = input.releaseTiming;
  }
  if (input.techTags !== undefined) {
    updateFields.techTags = input.techTags || null;
  }
  if (input.focusArea !== undefined) {
    updateFields.focusArea = input.focusArea || null;
  }
  if (input.economicValue !== undefined) {
    updateFields.economicValue = input.economicValue;
  }
  if (input.economicValueDetails !== undefined) {
    updateFields.economicValueDetails = input.economicValueDetails || null;
  }
  if (input.costScore !== undefined) {
    updateFields.costScore = input.costScore || null;
  }
  if (input.costScoreDetails !== undefined) {
    updateFields.costScoreDetails = input.costScoreDetails || null;
  }
  if (input.manMonths !== undefined) {
    updateFields.manMonths = input.manMonths || null;
  }

  const result = await collection.findOneAndUpdate(
    { _id: id } as { _id: string },
    { $set: updateFields },
    { returnDocument: 'after' }
  );

  if (!result) {
    return null;
  }

  return {
    id: result._id,
    name: result.name,
    organization: result.organization,
    status: result.status,
    phase: result.phase,
    assignee: result.assignee,
    dueDate: result.dueDate || undefined,
    releaseTiming: result.releaseTiming,
    techTags: result.techTags || undefined,
    focusArea: result.focusArea || undefined,
    economicValue: result.economicValue,
    economicValueDetails: result.economicValueDetails || undefined,
    costScore: result.costScore || undefined,
    costScoreDetails: result.costScoreDetails || undefined,
    manMonths: result.manMonths || undefined,
    createdAt: result.createdAt,
    updatedAt: result.updatedAt,
  };
}

export async function updateProjectManMonths(
  id: string,
  manMonths: ManMonths | undefined
): Promise<boolean> {
  const db = await getDatabase();
  const collection = db.collection<ProjectDocument>(COLLECTION_NAME);

  const now = new Date().toISOString();
  const result = await collection.updateOne(
    { _id: id } as { _id: string },
    {
      $set: {
        manMonths: manMonths || null,
        updatedAt: now,
      },
    }
  );

  return result.modifiedCount === 1;
}

export async function deleteProject(id: string): Promise<boolean> {
  const db = await getDatabase();
  const collection = db.collection<ProjectDocument>(COLLECTION_NAME);

  const result = await collection.deleteOne({ _id: id } as { _id: string });

  return result.deletedCount === 1;
}

export async function countProjects(filter?: ProjectFilter): Promise<number> {
  const db = await getDatabase();
  const collection = db.collection<ProjectDocument>(COLLECTION_NAME);

  const query: Record<string, unknown> = {};

  if (filter) {
    if (filter.status) {
      query.status = filter.status;
    }
    if (filter.organization) {
      query.organization = filter.organization;
    }
    if (filter.phase) {
      query.phase = filter.phase;
    }
    if (filter.assignee) {
      query.assignee = filter.assignee;
    }
    if (filter.releaseTiming) {
      query.releaseTiming = filter.releaseTiming;
    }
    if (filter.techTags) {
      query.techTags = filter.techTags;
    }
    if (filter.focusArea) {
      query.focusArea = filter.focusArea;
    }
  }

  return collection.countDocuments(query);
}
