import { ItemDetailView } from '@/components/item-detail-view';

export default function ItemDetailPage({ params }: { params: { id: string } }) {
  return <ItemDetailView itemId={params.id} />;
}
