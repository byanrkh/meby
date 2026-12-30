import { AwsClient } from "aws4fetch";

// Hanya dipakai di server. Secret tidak boleh sampai ke browser.
function r2() {
  return new AwsClient({
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    service: "s3",
    region: "auto",
  });
}

function objectUrl(path: string) {
  return new URL(
    `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${process.env.R2_BUCKET_NAME}/${path}`,
  );
}

export async function signUpload(path: string) {
  const url = objectUrl(path);
  url.searchParams.set("X-Amz-Expires", "600");

  const signed = await r2().sign(new Request(url, { method: "PUT" }), {
    aws: { signQuery: true },
  });

  return signed.url;
}

export async function deleteFiles(paths: string[]) {
  const client = r2();

  // Data di database sudah terhapus, jadi file yang gagal dihapus cukup dicatat.
  await Promise.all(
    paths.map(async (path) => {
      try {
        const response = await client.fetch(objectUrl(path), {
          method: "DELETE",
        });
        if (!response.ok) console.error("R2 delete failed", path);
      } catch (error) {
        console.error("R2 delete failed", path, error);
      }
    }),
  );
}
