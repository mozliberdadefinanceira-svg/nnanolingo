import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
export const TEACHER_HISTORY_LIMIT = 30;
export async function readRecentTeacherHistory(supabase: SupabaseClient<Database>, userId: string, threadId: string) {
  const result = await supabase.from('teacher_nano_messages').select('role,content,created_at,id')
    .eq('user_id', userId).eq('thread_id', threadId)
    .order('created_at', { ascending: false }).order('id', { ascending: false }).limit(TEACHER_HISTORY_LIMIT);
  if (result.error) throw new Error('Não foi possível ler a conversa.');
  return (result.data ?? []).reverse().map(m => ({ role: m.role === 'user' ? 'user' as const : 'assistant' as const, content: m.content }));
}
