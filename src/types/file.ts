export interface ProjectFile {
  id: string;
  projectId: string;
  fileName: string;
  fileSize: number;
  contentType: string;
  s3Key: string;
  uploadedBy: string;
  createdAt: string;
}

export interface UploadFileInput {
  fileName: string;
  contentType: string;
  fileSize: number;
}

export interface PresignedUrlResponse {
  uploadUrl: string;
  fileId: string;
}
