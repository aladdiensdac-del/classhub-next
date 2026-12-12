import { Suspense } from 'react';
import { ClassHubApp } from '@/presentation/components/ClassHubApp';

export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <ClassHubApp />
    </Suspense>
  );
}
