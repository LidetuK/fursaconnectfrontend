import { supabase } from '@/integrations/supabase/client';

export async function uploadExpertCertificationsToSupabase(files: File[]): Promise<string[]> {
  const urls: string[] = [];
  for (const file of files) {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const { data, error } = await supabase.storage
      .from('expert-certifications')
      .upload(fileName, file, { cacheControl: '3600', upsert: false });
    if (error) throw error;
    const { data: publicUrlData } = supabase.storage.from('expert-certifications').getPublicUrl(fileName);
    urls.push(publicUrlData.publicUrl);
  }
  return urls;
} 