import { statSync, openSync, readSync, closeSync, readFileSync } from "fs";
import path from "path";

async function sendChunks() {
  const filePath =
    "/home/joseph/Vidéos/Go Pointers： When & How To Use Them.mkv";
  const chunkSize = 10485760;
  const stats = statSync(filePath);
  const totalSize = stats.size;
  const totalChunks = 5;
  const chunkIndex = 1;
  const uploadId = "4de6354b-3d7c-4a87-9746-b29b945a1555";
  try {
    let fileBuffer;
    try {
      fileBuffer = readFileSync(filePath);
    } catch (err) {
      console.log("Erreur reading file: ", err);
    }

    for (let i = 0; i < totalChunks; i++) {
      const start = i * chunkSize;
      const end = Math.min(totalSize, start + chunkSize);
      const chunkBlob = new Blob([fileBuffer.subarray(start, end)]);

      const formData = new FormData();

      formData.append("chunk", chunkBlob);
      formData.append("uploadId", uploadId);
      formData.append("chunk_index", (i + 1).toString());

      const res = await fetch(
        `http://localhost:8080/api/upload/chunk/${uploadId}`,
        {
          method: "POST",
          body: formData,
          headers: {
            Cookie:
              "access_token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoiODllZGMyNzAtMTEwNC00NTk5LTk0MzItN2IwZDU5ODk5ZGVjIiwiZW1haWwiOiJmdXRpemluZ2Fqb3NlcGhAZ21haWwuY29tIiwicm9sZSI6ImFkbWluIiwicGhvbmVfbnVtYmVyIjpudWxsLCJzdWIiOiI4OWVkYzI3MC0xMTA0LTQ1OTktOTQzMi03YjBkNTk4OTlkZWMiLCJleHAiOjE3ODU4MTcwMTAsImlhdCI6MTc4NTczMDYxMH0.gZ--nz0s-yEEY8sATCpP12SiwlyMVg8DmXUqr2Mg3wE; Path=/; Domain=localhost; Max-Age=86400; HttpOnlyrefresh_token=05ddf01e-f24c-4556-a041-d826ea180b53; Path=/; Domain=localhost; Max-Age=604800000000000; HttpOnly",
            "access-control-allow-credentials": true,
          },
        },
      );

      const data = await res.json();
      console.log(`Chunk ${i + 1}/${totalChunks} envoyé: `, data);
    }
  } catch (err) {
    console.log("Erreur", err);
  }
}

sendChunks();
