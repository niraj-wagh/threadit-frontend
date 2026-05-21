'use client';

import { useParams } from 'next/navigation';
import SubmitPostForm from '@/components/SubmitPostForm';

export default function CommunitySubmitPage() {
  const { slug } = useParams();
  return <SubmitPostForm defaultCommunity={slug} />;
}
