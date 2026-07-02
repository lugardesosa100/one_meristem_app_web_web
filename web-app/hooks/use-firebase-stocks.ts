import { useQuery } from "@tanstack/react-query";
import { ref, get } from "firebase/database";
import { signInAnonymously } from "firebase/auth";
import { database, auth } from "@/firebase-config";

export interface FirebaseStock {
  sk_id: string;
  sk_dc: string;
  ct_pr: string;
  lg_url: string;
  mk_id: string;
  df_pc: number;
  df_pr: number;
}

export function useFirebaseStocks(enabled: boolean) {
  return useQuery({
    queryKey: ["mrpsl-firebase-stocks"],
    enabled,
    staleTime: 60_000,
    queryFn: async (): Promise<FirebaseStock[]> => {
      if (!auth.currentUser) {
        await signInAnonymously(auth);
      }
      const snapshot = await get(ref(database, "xt_v1/securities/XNSA-EQTY"));
      if (!snapshot.exists()) return [];
      const data: Record<string, Omit<FirebaseStock, "sk_id">> = snapshot.val();
      return Object.entries(data).map(([sk_id, stock]) => ({ sk_id, ...stock }));
    },
  });
}
