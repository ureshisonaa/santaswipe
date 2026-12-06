import { z } from "zod";
import type { PublicProfile } from "./common";
import type { Wishlist } from "./groups";

export interface Exclusion {
  giverId: string;
  recipientId: string;
}

export const exclusionsSchema = z
  .object({
    items: z.array(z.object({ giverId: z.uuid(), recipientId: z.uuid() }).strict()).max(200),
  })
  .strict();

export const drawSchema = z.object({ confirmWarnings: z.boolean().default(false) }).strict();

export interface MyAssignment {
  outgoing: {
    recipient: PublicProfile;
    wishlist: Wishlist;
    chatHandle: string;
    boughtAt: string | null;
    revealedAt: string | null;
    publishedAt: string | null;
  };
  incoming: {
    chatHandle: string;
    receivedAt: string | null;
    /** null, пока Санта сам не раскрылся. */
    santa: PublicProfile | null;
  };
}

export interface Progress {
  boughtCount: number;
  receivedCount: number;
  totalCount: number;
}

export const revealSchema = z.object({ publishToGroup: z.boolean().default(false) }).strict();

export interface RevealPair {
  giver: PublicProfile;
  recipient: PublicProfile;
}
