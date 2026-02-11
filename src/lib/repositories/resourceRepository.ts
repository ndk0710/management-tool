import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '@/lib/db/documentdb';
import type {
  Resource,
  ResourceWithProject,
  ResourceRole,
  WorkDays,
  CreateResourceInput,
  UpdateResourceInput,
} from '@/types';
import type { Phase, FocusArea } from '@/types';
import { calculateManMonths, mergeManMonths, removePhaseManMonths } from '@/lib/utils/manMonthCalculator';
import { getProjectById, updateProjectManMonths } from '@/lib/repositories/projectRepository';

const COLLECTION_NAME = 'resources';

// MongoDB document type with string _id
interface ResourceDocument {
  _id: string;
  assignee: string;
  role: ResourceRole;
  projectId: string;
  workDays: WorkDays;
  createdAt: string;
  updatedAt: string;
}

// Project document for join
interface ProjectDocument {
  _id: string;
  name: string;
  focusArea: FocusArea | null;
  phase: Phase | null;
  economicValueDetails: object | null;
  costScoreDetails: object | null;
}

export interface ResourceFilter {
  role?: ResourceRole;
  projectId?: string;
  assignee?: string;
  focusArea?: FocusArea;
  phase?: Phase;
}

export interface ResourceSort {
  field: keyof Resource | 'projectName' | 'focusArea' | 'phase';
  direction: 'asc' | 'desc';
}

export interface ResourceListOptions {
  filter?: ResourceFilter;
  sort?: ResourceSort;
  limit?: number;
  offset?: number;
}

export async function getResources(
  options: ResourceListOptions = {}
): Promise<ResourceWithProject[]> {
  const db = await getDatabase();
  const collection = db.collection<ResourceDocument>(COLLECTION_NAME);

  // Build filter query for resources
  const resourceQuery: Record<string, unknown> = {};
  if (options.filter) {
    if (options.filter.role) {
      resourceQuery.role = options.filter.role;
    }
    if (options.filter.projectId) {
      resourceQuery.projectId = options.filter.projectId;
    }
    if (options.filter.assignee) {
      resourceQuery.assignee = { $regex: options.filter.assignee, $options: 'i' };
    }
  }

  // Get all resources matching the filter
  const resources = await collection.find(resourceQuery).toArray();

  // Get unique project IDs
  const projectIds = [...new Set(resources.map((r) => r.projectId))];

  // Fetch projects
  const projectsCollection = db.collection<ProjectDocument>('projects');
  const projects = await projectsCollection
    .find({ _id: { $in: projectIds } })
    .toArray();

  // Create project lookup map
  const projectMap = new Map(projects.map((p) => [p._id, p]));

  // Join resources with projects
  let result: ResourceWithProject[] = resources.map((doc) => {
    const project = projectMap.get(doc.projectId);
    return {
      id: doc._id,
      assignee: doc.assignee,
      role: doc.role,
      projectId: doc.projectId,
      workDays: doc.workDays || {},
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
      projectName: project?.name || '',
      focusArea: project?.focusArea || undefined,
      phase: project?.phase || undefined,
    };
  });

  // Filter by project-related fields
  if (options.filter) {
    if (options.filter.focusArea) {
      result = result.filter((r) => r.focusArea === options.filter!.focusArea);
    }
    if (options.filter.phase) {
      result = result.filter((r) => r.phase === options.filter!.phase);
    }
  }

  // Sort
  if (options.sort) {
    const { field, direction } = options.sort;
    const multiplier = direction === 'asc' ? 1 : -1;
    result.sort((a, b) => {
      const aVal = a[field as keyof ResourceWithProject] || '';
      const bVal = b[field as keyof ResourceWithProject] || '';
      if (aVal < bVal) return -1 * multiplier;
      if (aVal > bVal) return 1 * multiplier;
      return 0;
    });
  } else {
    // Default sort by createdAt desc
    result.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  // Apply pagination
  if (options.offset) {
    result = result.slice(options.offset);
  }
  if (options.limit) {
    result = result.slice(0, options.limit);
  }

  return result;
}

export async function getResourceById(id: string): Promise<ResourceWithProject | null> {
  const db = await getDatabase();
  const collection = db.collection<ResourceDocument>(COLLECTION_NAME);

  const document = await collection.findOne({ _id: id } as { _id: string });

  if (!document) {
    return null;
  }

  // Fetch project info
  const projectsCollection = db.collection<ProjectDocument>('projects');
  const project = await projectsCollection.findOne({ _id: document.projectId } as { _id: string });

  return {
    id: document._id,
    assignee: document.assignee,
    role: document.role,
    projectId: document.projectId,
    workDays: document.workDays || {},
    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
    projectName: project?.name || '',
    focusArea: project?.focusArea || undefined,
    phase: project?.phase || undefined,
  };
}

export async function createResource(input: CreateResourceInput): Promise<Resource> {
  const db = await getDatabase();
  const collection = db.collection<ResourceDocument>(COLLECTION_NAME);

  const now = new Date().toISOString();
  const id = uuidv4();

  const document: ResourceDocument = {
    _id: id,
    assignee: input.assignee,
    role: input.role,
    projectId: input.projectId,
    workDays: input.workDays || {},
    createdAt: now,
    updatedAt: now,
  };

  await collection.insertOne(document as ResourceDocument & { _id: string });

  return {
    id,
    assignee: input.assignee,
    role: input.role,
    projectId: input.projectId,
    workDays: input.workDays || {},
    createdAt: now,
    updatedAt: now,
  };
}

export async function updateResource(
  id: string,
  input: UpdateResourceInput
): Promise<Resource | null> {
  const db = await getDatabase();
  const collection = db.collection<ResourceDocument>(COLLECTION_NAME);

  const now = new Date().toISOString();
  const updateFields: Partial<ResourceDocument> = {
    updatedAt: now,
  };

  if (input.assignee !== undefined) {
    updateFields.assignee = input.assignee;
  }
  if (input.role !== undefined) {
    updateFields.role = input.role;
  }
  if (input.projectId !== undefined) {
    updateFields.projectId = input.projectId;
  }
  if (input.workDays !== undefined) {
    updateFields.workDays = input.workDays;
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
    assignee: result.assignee,
    role: result.role,
    projectId: result.projectId,
    workDays: result.workDays || {},
    createdAt: result.createdAt,
    updatedAt: result.updatedAt,
  };
}

export async function updateWorkDays(
  id: string,
  month: string,
  days: number
): Promise<Resource | null> {
  const db = await getDatabase();
  const collection = db.collection<ResourceDocument>(COLLECTION_NAME);

  const now = new Date().toISOString();

  const result = await collection.findOneAndUpdate(
    { _id: id } as { _id: string },
    {
      $set: {
        [`workDays.${month}`]: days,
        updatedAt: now,
      },
    },
    { returnDocument: 'after' }
  );

  if (!result) {
    return null;
  }

  return {
    id: result._id,
    assignee: result.assignee,
    role: result.role,
    projectId: result.projectId,
    workDays: result.workDays || {},
    createdAt: result.createdAt,
    updatedAt: result.updatedAt,
  };
}

export async function deleteResource(id: string): Promise<boolean> {
  const db = await getDatabase();
  const collection = db.collection<ResourceDocument>(COLLECTION_NAME);

  const result = await collection.deleteOne({ _id: id } as { _id: string });

  return result.deletedCount === 1;
}

export async function countResources(filter?: ResourceFilter): Promise<number> {
  const db = await getDatabase();
  const collection = db.collection<ResourceDocument>(COLLECTION_NAME);

  const query: Record<string, unknown> = {};

  if (filter) {
    if (filter.role) {
      query.role = filter.role;
    }
    if (filter.projectId) {
      query.projectId = filter.projectId;
    }
    if (filter.assignee) {
      query.assignee = { $regex: filter.assignee, $options: 'i' };
    }
  }

  return collection.countDocuments(query);
}

// Get complete projects for resource creation dropdown
export async function getCompleteProjects(): Promise<{ id: string; name: string }[]> {
  const db = await getDatabase();
  const projectsCollection = db.collection<ProjectDocument>('projects');

  const projects = await projectsCollection
    .find({
      economicValueDetails: { $ne: null },
      costScoreDetails: { $ne: null },
    })
    .project({ _id: 1, name: 1 })
    .toArray();

  return projects.map((p) => ({
    id: p._id,
    name: p.name,
  }));
}

// Get resources by project ID (for man-month calculation)
export async function getResourcesByProjectId(projectId: string): Promise<Resource[]> {
  const db = await getDatabase();
  const collection = db.collection<ResourceDocument>(COLLECTION_NAME);

  const documents = await collection.find({ projectId }).toArray();

  return documents.map((doc) => ({
    id: doc._id,
    assignee: doc.assignee,
    role: doc.role,
    projectId: doc.projectId,
    workDays: doc.workDays || {},
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  }));
}

// Recalculate and update project's man-months based on its resources
export async function recalculateProjectManMonths(projectId: string): Promise<boolean> {
  // Get project to determine its phase
  const project = await getProjectById(projectId);
  if (!project) {
    console.error(`Project not found for man-month recalculation: ${projectId}`);
    return false;
  }

  // Get all resources for this project
  const resources = await getResourcesByProjectId(projectId);

  let newManMonths;
  if (resources.length === 0) {
    // No resources - remove man-months for this phase
    newManMonths = removePhaseManMonths(project.manMonths, project.phase);
  } else {
    // Calculate new man-months
    const calculatedManMonths = calculateManMonths(resources, project.phase);
    newManMonths = mergeManMonths(project.manMonths, calculatedManMonths);
  }

  // Update project
  return updateProjectManMonths(projectId, newManMonths);
}
