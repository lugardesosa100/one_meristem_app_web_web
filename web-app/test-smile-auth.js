const SIDCore = require("smile-identity-core");
const SIDSignature = SIDCore.Signature;
const SIDWebAPI = SIDCore.WebApi;
const { v4: uuid } = require("uuid");

// Load env from .env.local
require("dotenv").config({ path: ".env.local" });

const partnerId = process.env.SMILE_ID_PARTNER_ID;
const apiKey = process.env.SMILE_ID_API_KEY;

console.log("Partner ID:", partnerId);
console.log("API Key length:", apiKey?.length);

// Test with server=0 (test)
async function testSubmit(server) {
  console.log(`\n--- Testing with SID_SERVER=${server} ---`);
  try {
    const connection = new SIDWebAPI(partnerId, "https://example.com/callback", apiKey, server);
    const result = await connection.submit_job(
      {
        user_id: `user-${uuid()}`,
        job_id: `job-${uuid()}`,
        job_type: 4,
      },
      [{ image_type_id: 2, image: "" }], // dummy image to test auth
      {},
      { return_job_status: true }
    );
    console.log("Success:", JSON.stringify(result, null, 2));
  } catch (e) {
    const respData = e.response?.data;
    console.error(`Error (server=${server}):`, e.message);
    if (respData) console.error("Response:", JSON.stringify(respData));
  }
}

(async () => {
  await testSubmit(0); // test
  await testSubmit(1); // prod
})();
