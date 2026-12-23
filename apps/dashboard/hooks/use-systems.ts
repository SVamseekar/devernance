import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useSystems() {
  return useQuery({
    queryKey: ["systems"],
    queryFn: api.systems.list,
  });
}
