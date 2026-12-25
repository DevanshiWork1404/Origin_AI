# Server Functions API Reference

Origin AI uses TanStack Start server functions (`createServerFn`) inside the Nitro server runtime. Browsers call these RPC endpoints without holding API keys or direct database credentials.

## Overview of Endpoints

| Function              | Method | Auth Required | Description                                                            |
| --------------------- | ------ | ------------- | ---------------------------------------------------------------------- |
| `analyzeText`         | POST   | Optional      | Stream AI text analysis and record scan                                |
| `analyzeImage`        | POST   | Optional      | Validate, normalize, extract forensic metrics, and run vision analysis |
| `getScan`             | POST   | Optional      | Retrieve an existing scan by UUID                                      |
| `deleteScan`          | POST   | Optional      | Delete an owned scan and its linked private `file_assets` object       |
| `listScans`           | POST   | Optional      | Fetch recent scans owned by user or guest                              |
| `createAssetUpload`   | POST   | Optional      | Authorize private `origin-assets` upload with quota tracking           |
| `completeAssetUpload` | POST   | Optional      | Verify uploaded asset integrity and transition upload state            |
| `/api/cleanup-assets` | POST   | Admin Secret  | Scheduled HTTP worker removing expired assets after 7 days             |

---

### `analyzeText`

Analyzes a text submission for synthetic generation cues.

**Input Payload**:

```typescript
{
  text: string;        // 200 to 20,000 characters
  guestToken?: string; // Browser-generated UUID for anonymous sessions
}
```

---

### `analyzeImage`

Validates and normalizes an uploaded image (`FormData` binary upload or JSON base64 payload), stores the original bytes privately in `origin-assets`, computes deterministic structural/spectral/noise metrics, queries the multimodal gateway, and persists a structured report.

**Constraints**:

- Allowed formats: JPEG, PNG, WebP (`image/jpeg`, `image/png`, `image/webp`)
- Size ceiling: `10 MB` (`MAX_IMAGE_BYTES`)
- Decompression bound: `40 MP` and minimum `16x16` pixel dimensions
- Automatic quota rollback and storage cleanup when validation or upstream inference fails

---

### `getScan`

Fetches a persisted scan report and verifies ownership against `user_id` or `guest_token_hash`.

**Input Payload**:

```typescript
{
  id: string;          // Scan UUID
  guestToken?: string; // Required for unauthenticated guest scans
}
```

**Security Rules**:

- Returns not-found or forbidden responses when the scan does not exist or ownership verification fails.
- Never discloses raw database error codes or upstream stack traces to callers.

---

### `createAssetUpload` & `completeAssetUpload`

Creates a time-limited private upload record in `file_assets` with quota accounting, then verifies magic bytes and upload completion against the private `origin-assets` bucket.

---

### `POST /api/cleanup-assets`

Deletes expired `file_assets` rows and `origin-assets` storage objects older than 7 days. Requires `Authorization: Bearer <ASSET_CLEANUP_CRON_SECRET>`.
