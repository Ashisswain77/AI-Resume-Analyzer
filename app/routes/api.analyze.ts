import type { ActionFunctionArgs } from "react-router";
import { analyzeResume } from "../lib/analyze.server";

export function action({ request }: ActionFunctionArgs) {
  return analyzeResume(request);
}
