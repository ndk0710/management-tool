import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '@/lib/db/documentdb';
import type { ProjectFile, UploadFileInput, PresignedUrlResponse } from '@/types';
import { getUploadPresignedUrl, getDownloadPresignedUrl, deleteFromS3, generateS3Key } from '@/lib/s3';

const COLLECTION_NAME = 'files';

interface FileDocument {
  _id: string;
  projectId: string;
  fileName: string;
  fileSize: number;
  contentType: string;
  s3Key: string;
  uploadedBy: string;
  createdAt: string;
}

function documentToFile(doc: FileDocument): ProjectFile {
  return {
    id: doc._id,
    projectId: doc.projectId,
    fileName: doc.fileName,
    fileSize: doc.fileSize,
    contentType: doc.contentType,
    s3Key: doc.s3Key,
    uploadedBy: doc.uploadedBy,
    createdAt: doc.createdAt,
  };
}

/**
 * Get all files for a project
 */
export async function getFilesByProjectId(projectId: string): Promise<ProjectFile[]> {
  const db = await getDatabase();
  const collection = db.collection<FileDocument>(COLLECTION_NAME);

  const documents = await collection
    .find({ projectId })
    .sort({ createdAt: -1 })
    .toArray();

  return documents.map(documentToFile);
}

/**
 * Get a file by ID
 */
export async function getFileById(fileId: string): Promise<ProjectFile | null> {
  const db = await getDatabase();
  const collection = db.collection<FileDocument>(COLLECTION_NAME);

  const document = await collection.findOne({ _id: fileId });
  if (!document) return null;

  return documentToFile(document);
}

/**
 * Create a file upload request - returns presigned URL and creates file metadata
 */
export async function createFileUpload(
  projectId: string,
  input: UploadFileInput,
  uploadedBy: string
): Promise<PresignedUrlResponse> {
  const db = await getDatabase();
  const collection = db.collection<FileDocument>(COLLECTION_NAME);

  const fileId = uuidv4();
  const s3Key = generateS3Key(projectId, fileId, input.fileName);
  const now = new Date().toISOString();

  const document: FileDocument = {
    _id: fileId,
    projectId,
    fileName: input.fileName,
    fileSize: input.fileSize,
    contentType: input.contentType,
    s3Key,
    uploadedBy,
    createdAt: now,
  };

  await collection.insertOne(document);

  const uploadUrl = await getUploadPresignedUrl(s3Key, input.contentType);

  return {
    uploadUrl,
    fileId,
  };
}

/**
 * Get download URL for a file
 */
export async function getFileDownloadUrl(fileId: string): Promise<string | null> {
  const file = await getFileById(fileId);
  if (!file) return null;

  return getDownloadPresignedUrl(file.s3Key);
}

/**
 * Delete a file (both S3 object and metadata)
 */
export async function deleteFile(fileId: string): Promise<boolean> {
  const db = await getDatabase();
  const collection = db.collection<FileDocument>(COLLECTION_NAME);

  const file = await getFileById(fileId);
  if (!file) return false;

  // Delete from S3
  try {
    await deleteFromS3(file.s3Key);
  } catch (error) {
    console.error('Failed to delete file from S3:', error);
    // Continue to delete metadata even if S3 deletion fails
  }

  // Delete metadata
  const result = await collection.deleteOne({ _id: fileId });
  return result.deletedCount === 1;
}

/**
 * Delete all files for a project
 */
export async function deleteFilesByProjectId(projectId: string): Promise<number> {
  const files = await getFilesByProjectId(projectId);

  let deletedCount = 0;
  for (const file of files) {
    const success = await deleteFile(file.id);
    if (success) deletedCount++;
  }

  return deletedCount;
}
