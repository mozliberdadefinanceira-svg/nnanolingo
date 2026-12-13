import { Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLessonAccess } from "@/lib/lesson-access-query";
import { UnreadBadge } from "@/components/AreaInbox";

export function AdminLink() {
  const { data } = useLessonAccess();
  if (data?.isAdmin !== true) return null;
  return <Button asChild variant="outline" className="mb-4 w-full border-primary text-primary"><Link to="/administracao"><ShieldCheck />Painel de administração<UnreadBadge area="admin" /></Link></Button>;
}
