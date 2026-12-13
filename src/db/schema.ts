import {
  pgTable,
  pgEnum,
  uuid,
  text,
  bigint,
  timestamp,
  index,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

// Re-exportăm tabelele Better Auth ca drizzle-kit și adapterul să le vadă dintr-un singur loc.
export * from "./auth-schema";

// Enum în Postgres: coloana acceptă DOAR aceste valori.
export const fileStatus = pgEnum("file_status", ["pending", "ready"]);

export const folders = pgTable(
  "folders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // Dacă user-ul e șters, i se șterg și folderele.
    ownerId: text("owner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    // NULL = folder în root. Referință către același tabel (arbore).
    parentId: uuid("parent_id").references((): AnyPgColumn => folders.id, {
      onDelete: "cascade",
    }),
    name: text("name").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("folders_owner_parent_idx").on(t.ownerId, t.parentId)],
);

export const files = pgTable(
  "files",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: text("owner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    // NULL = fișier în root.
    folderId: uuid("folder_id").references(() => folders.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    sizeBytes: bigint("size_bytes", { mode: "number" }).notNull(),
    mimeType: text("mime_type").notNull(),
    // Cheia obiectului în R2: `{userId}/{fileId}`.
    storageKey: text("storage_key").notNull().unique(),
    status: fileStatus("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("files_owner_folder_idx").on(t.ownerId, t.folderId)],
);