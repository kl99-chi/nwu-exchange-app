'use client';

import { useItems } from '@/context/items-context';
import { useAuth } from '@/context/auth-context';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Mail, Pencil, ArrowLeft, Loader2, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

export function ItemDetailView({ itemId }: { itemId: string }) {
  const { getItemById, setItemStatus, loading } = useItems();
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const item = getItemById(itemId);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="text-center py-24 space-y-4">
        <p className="text-muted-foreground">This item couldn't be found — it may have been removed.</p>
        <Button variant="outline" onClick={() => router.push('/')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Marketplace
        </Button>
      </div>
    );
  }

  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(item.price);

  const isOwner = user?.id === item.sellerId;
  const isSold = item.status === 'sold';

  const mailtoHref = `mailto:${item.sellerContact}?subject=${encodeURIComponent(
    `NWU Exchange: ${item.name}`
  )}&body=${encodeURIComponent(
    `Hi ${item.sellerName},\n\nI'm interested in your listing "${item.name}" (${formattedPrice}) on NWU Exchange. Is it still available?\n\n`
  )}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(item.sellerContact);
      setIsCopied(true);
      toast({ title: 'Email copied to clipboard' });
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Could not copy email',
        description: 'Please copy the address manually instead.',
      });
    }
  };

  const handleToggleStatus = async () => {
    setIsUpdatingStatus(true);
    try {
      await setItemStatus(item.id, isSold ? 'available' : 'sold');
      toast({
        title: isSold ? 'Item marked as available' : 'Item marked as sold',
        description: isSold
          ? 'Your listing is visible on the marketplace again.'
          : 'Your listing is now hidden from the marketplace browse page.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Could not update item',
        description: error instanceof Error ? error.message : 'Something went wrong.',
      });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Button variant="ghost" size="sm" onClick={() => router.back()}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="relative w-full aspect-square rounded-lg overflow-hidden border">
          <Image
            src={item.imageUrl}
            alt={item.name}
            fill
            className={`object-cover ${isSold ? 'opacity-50 grayscale' : ''}`}
          />
          {isSold && (
            <div className="absolute top-4 right-4">
              <Badge variant="destructive">SOLD</Badge>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <Badge variant="secondary">{item.category}</Badge>
            <h1 className="text-3xl font-headline font-bold mt-2">{item.name}</h1>
            <p className="text-2xl font-bold text-primary mt-1">{formattedPrice}</p>
          </div>

          <p className="text-muted-foreground whitespace-pre-wrap">{item.description}</p>

          {item.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {item.tags.map((tag) => (
                <Badge key={tag} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          <Card className="p-4">
            <p className="text-sm text-muted-foreground">Listed by</p>
            <p className="font-medium">{item.sellerName}</p>
          </Card>

          {isOwner ? (
            <div className="flex flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={() => router.push(`/dashboard/edit/${item.id}`)}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit Listing
              </Button>
              <Button
                variant={isSold ? 'default' : 'secondary'}
                onClick={handleToggleStatus}
                disabled={isUpdatingStatus}
              >
                {isUpdatingStatus && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSold ? 'Mark as Available' : 'Mark as Sold'}
              </Button>
            </div>
          ) : isSold ? (
            <p className="text-sm text-muted-foreground italic">
              This item has already been sold.
            </p>
          ) : (
            <Dialog>
              <DialogTrigger asChild>
                <Button size="lg">
                  <Mail className="mr-2 h-4 w-4" />
                  Contact Seller
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Contact {item.sellerName}</DialogTitle>
                  <DialogDescription>
                    Reach out about &quot;{item.name}&quot; ({formattedPrice}).
                  </DialogDescription>
                </DialogHeader>
                <div className="flex items-center justify-between gap-2 rounded-md border p-3 bg-secondary/50">
                  <span className="font-medium text-sm break-all">{item.sellerContact}</span>
                  <Button variant="outline" size="sm" onClick={handleCopyEmail}>
                    {isCopied ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <DialogFooter className="sm:justify-start">
                  <Button asChild variant="secondary">
                    <Link href={mailtoHref}>
                      <Mail className="mr-2 h-4 w-4" />
                      Open in Email App
                    </Link>
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>
    </div>
  );
}