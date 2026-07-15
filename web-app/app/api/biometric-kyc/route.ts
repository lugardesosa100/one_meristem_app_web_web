import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const SIDCore = require("smile-identity-core");
const SIDWebAPI = SIDCore.WebApi;

const PARTNER_ID = process.env.SMILE_ID_PARTNER_ID;
const API_KEY = process.env.SMILE_ID_API_KEY;
const CALLBACK_URL = process.env.SMILE_ID_CALLBACK_URL;
// 0 = test/sandbox, 1 = production
const SID_SERVER = 0;

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { images, partner_params } = body;

  if (!images || !partner_params) {
    return NextResponse.json(
      {
        timestamp: new Date().toISOString(),
        status: "error",
        message: "Missing required fields: images, partner_params",
        data: null,
      },
      { status: 400 }
    );
  }

  try {
    console.log("SmileID config:", { PARTNER_ID, API_KEY_LENGTH: API_KEY?.length, CALLBACK_URL, SID_SERVER });

    const connection = new SIDWebAPI(
      PARTNER_ID,
      CALLBACK_URL,
      API_KEY,
      SID_SERVER,
    );

    const jobId = `job-${randomUUID()}`;
    const userId = `user-${randomUUID()}`;

    const partner_params_server = {
      user_id: userId,
      job_id: jobId,
      job_type: 4,
      libraryVersion: partner_params.libraryVersion,
    };

    const options = {
      return_job_status: true,
    };

    const result = await connection.submit_job(
      partner_params_server,
      images,
      {},
      options,
    );

    return NextResponse.json({
      timestamp: new Date().toISOString(),
      status: "success",
      message: "Biometric KYC submitted successfully",
      data: {
        jobId,
        result,
      },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    // Extract Axios response data if available
    const axiosData = (error as { response?: { data?: unknown } })?.response?.data;
    console.error("SmileID submission error:", errorMessage);
    if (axiosData) {
      console.error("SmileID response body:", JSON.stringify(axiosData, null, 2));
    }
    return NextResponse.json(
      {
        timestamp: new Date().toISOString(),
        status: "error",
        message: `SmileID verification failed: ${errorMessage}`,
        data: axiosData || null,
      },
      { status: 500 }
    );
  }
}
