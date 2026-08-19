import { Suspense } from 'react';
import CategoryView from '@/components/CategoryView';

export default function Page({ params }: { params: { catId: string } }) {
  return (
    <Suspense fallback={null}>
      <CategoryView catId={params.catId} />
    </Suspense>
  );
}
