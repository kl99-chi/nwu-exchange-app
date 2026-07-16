import type { Item } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import Image from 'next/image';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

interface ItemCardProps {
  item: Item;
}

export function ItemCard({ item }: ItemCardProps) {
  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(item.price);

  const isSold = item.status === 'sold';

  return (
    <Link href={`/items/${item.id}`}>
      <Card className="flex flex-col overflow-hidden transition-all hover:shadow-lg h-full">
        <CardHeader className="p-0">
          <div className="relative h-48 w-full">
            <Image
              src={item.imageUrl}
              alt={item.name}
              layout="fill"
              objectFit="cover"
              data-ai-hint="product photo"
              className={isSold ? 'opacity-50 grayscale' : undefined}
            />
            {isSold && (
              <div className="absolute top-3 right-3">
                <Badge variant="destructive">SOLD</Badge>
              </div>
            )}
          </div>
          <div className="p-6 pb-2">
            <CardTitle className="font-headline text-lg leading-tight truncate">
              {item.name}
            </CardTitle>
            <CardDescription className="pt-1">{item.category}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="flex-grow px-6 pb-4">
          <p className="text-sm text-muted-foreground line-clamp-3">
            {item.description}
          </p>
        </CardContent>
        <CardFooter className="px-6 pb-6">
          <p className="text-xl font-bold text-primary">{formattedPrice}</p>
        </CardFooter>
      </Card>
    </Link>
  );
}
