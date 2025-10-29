import { Tables } from "@/integrations/supabase/types";

export interface User {
  id: string;
  email: string;
  fullName: string;
  phoneNumber: string;
  status: "active" | "inactive";
  role: "admin" | "technician";
  createdAt: Date;
  updatedAt: Date;
}

export type MainItem = Tables<"main_items"> & { sub_items: SubItem[] };

export type SubItem = Tables<"sub_items">;

export type Mosque = Tables<"mosques">;

export interface Issue extends Tables<"report_issues"> {
  notes?: string;
  main_items: MainItem;
  issue_items: (Tables<"issue_items"> & {
    sub_items: SubItem;
  })[];
  issue_photos: Tables<"issue_photos">[];
}

export interface Report extends Tables<"reports"> {
  mosques: Mosque;
  profiles?: {
    full_name: string;
    email: string;
  } | null;
  report_issues?: Issue[];
}
