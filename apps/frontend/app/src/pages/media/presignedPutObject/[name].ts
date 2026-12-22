import { APIRoute } from "astro";
import { presignedPutObject } from "@kvads/gql/src";
import { getCookie } from "@utils/cookies";

export const GET: APIRoute = async ({
  params,
  props,
  request,
  redirect,
  cookies,
}) => {
  const objectName = params.name || "";
  const token =
    getCookie(request.headers.get("cookie"), "edgedb-auth-token") || "";
  const bucketName = process.env.MINIO_BUCKET_NAME || "bucket";
  try {
    const response = await presignedPutObject(
      { presignedPutObject: { bucketName, objectName } },
      { token },
    );
    const url = response?.url;
    return new Response(JSON.stringify({ url }), {
      status: 200,
    });
  } catch (error) {
    return new Response(JSON.stringify({}), {
      status: 400,
    });
  }
};
