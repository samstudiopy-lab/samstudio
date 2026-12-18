import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

function getR2Configuration() {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY;
  const bucketName = process.env.CLOUDFLARE_R2_BUCKET_NAME;
  const publicBaseUrl = process.env.CLOUDFLARE_R2_PUBLIC_BASE_URL?.replace(/\/+$/, "");
  if (!accountId || !accessKeyId || !secretAccessKey || !bucketName || !publicBaseUrl) {
    throw new Error(
      "Cloudflare R2 is not configured. Set the CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_R2_* variables."
    );
  }
  let baseUrl: URL;
  try {
    baseUrl = new URL(publicBaseUrl);
  } catch {
    throw new Error("CLOUDFLARE_R2_PUBLIC_BASE_URL must be a valid HTTPS URL.");
  }
  if (baseUrl.protocol !== "https:") {
    throw new Error("CLOUDFLARE_R2_PUBLIC_BASE_URL must use HTTPS.");
  }
  return { accountId, accessKeyId, secretAccessKey, bucketName, publicBaseUrl };
}

let client: S3Client | undefined;

function getR2Client(): S3Client {
  if (client) return client;
  const config = getR2Configuration();
  client = new S3Client({
    region: "auto",
    endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey
    }
  });
  return client;
}

export async function createUploadUrl(
  objectKey: string,
  contentType: string,
  size: number
): Promise<{ uploadUrl: string; publicUrl: string }> {
  const config = getR2Configuration();
  const command = new PutObjectCommand({
    Bucket: config.bucketName,
    Key: objectKey,
    ContentType: contentType,
    ContentLength: size
  });
  const uploadUrl = await getSignedUrl(getR2Client(), command, {
    expiresIn: 300,
    signableHeaders: new Set(["content-type"])
  });
  return {
    uploadUrl,
    publicUrl: getPublicObjectUrl(config.publicBaseUrl, objectKey)
  };
}

function getPublicObjectUrl(publicBaseUrl: string, objectKey: string): string {
  return `${publicBaseUrl}/${objectKey.split("/").map(encodeURIComponent).join("/")}`;
}

export function isR2PublicUrlForObject(objectKey: string, publicUrl: string): boolean {
  const { publicBaseUrl } = getR2Configuration();
  return publicUrl === getPublicObjectUrl(publicBaseUrl, objectKey);
}

export async function deleteR2Object(objectKey: string): Promise<void> {
  const { bucketName } = getR2Configuration();
  await getR2Client().send(new DeleteObjectCommand({ Bucket: bucketName, Key: objectKey }));
}
