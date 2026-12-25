import { createServerFn } from "@tanstack/react-start";

const COLS =
  "id,title,verdict,ai_likelihood,confidence,created_at,model,input_text,result,user_id,guest_token_hash";

type Ref = { id: string; guestToken?: string | null };

async function loadOwned(data: Ref) {
  const s = await import("./scans.server");
  if (!s.isUuid(data.id)) return null;
  const userId = await s.optionalUserId();
  const db = await s.admin();
  const { data: row } = await db.from("scans").select(COLS).eq("id", data.id).maybeSingle();
  if (!row) return null;
  if (!(await s.ownsScan(row, userId, data.guestToken))) return null;
  return { row, db, userId };
}

/** A scan is readable only by its owning account or the guest session that created it. */
export const getScan = createServerFn({ method: "POST" })
  .inputValidator((d: Ref) => d)
  .handler(async ({ data }) => {
    const r = await loadOwned(data);
    if (!r) return null;
    const { user_id: _u, guest_token_hash: _g, ...safe } = r.row;
    return safe;
  });

export const deleteScan = createServerFn({ method: "POST" })
  .inputValidator((d: Ref) => d)
  .handler(async ({ data }) => {
    const r = await loadOwned(data);
    if (!r) throw new Error("Not found");

    // Clean up any private uploaded image asset owned by the same user/guest session.
    const storageMeta = (
      r.row.result as { storage?: { assetId?: unknown } | undefined } | null | undefined
    )?.storage;
    if (typeof storageMeta?.assetId === "string") {
      const { getOwnedAsset } = await import("./assets.server");
      const ownedAsset = await getOwnedAsset(storageMeta.assetId, r.userId, data.guestToken);
      if (ownedAsset) {
        await ownedAsset.db.storage
          .from(ownedAsset.row.storage_bucket)
          .remove([ownedAsset.row.storage_key])
          .catch(() => undefined);
        await ownedAsset.db
          .from("file_assets")
          .update({ upload_status: "deleted", failure_code: null, failure_message: null })
          .eq("id", ownedAsset.row.id);
      }
    }

    const { error } = await r.db.from("scans").delete().eq("id", data.id);
    if (error) throw new Error("Could not delete scan");
    return { ok: true };
  });

/** History for the current account, or for the current guest session. Metadata only. */
export const listScans = createServerFn({ method: "POST" })
  .inputValidator((d: { guestToken?: string | null }) => d)
  .handler(async ({ data }) => {
    const s = await import("./scans.server");
    const userId = await s.optionalUserId();
    const db = await s.admin();
    const q = db
      .from("scans")
      .select("id,title,verdict,ai_likelihood,confidence,created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    if (userId) {
      const { data: rows } = await q.eq("user_id", userId);
      return { mode: "account" as const, rows: rows ?? [] };
    }
    if (!s.isUuid(data.guestToken)) return { mode: "guest" as const, rows: [] };
    const { data: rows } = await q
      .is("user_id", null)
      .eq("guest_token_hash", await s.sha256(`guest:${data.guestToken}`));
    return { mode: "guest" as const, rows: rows ?? [] };
  });
