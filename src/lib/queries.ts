import { queryOptions } from "@tanstack/react-query";
import { getHiddenTemplates } from "./gifts.functions";

export const hiddenTemplatesQuery = queryOptions({
  queryKey: ["hidden-templates"],
  queryFn: () => getHiddenTemplates(),
  staleTime: 60_000,
});
