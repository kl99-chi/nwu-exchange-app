'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut, Plus, ShoppingBag, User } from 'lucide-react';
import { useAuth } from '@/context/auth-context';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export function Header() {
  const { isAuthenticated, user, logout, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const getInitials = (name: string, surname: string) => {
    return `${name.charAt(0)}${surname.charAt(0)}`.toUpperCase();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card shadow-sm">
      <div className="container mx-auto flex h-16 items-center px-4">
        <Link href="/" className="flex items-center gap-2 mr-6">
          <ShoppingBag className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-headline font-bold text-primary">
            NWU Exchange
          </h1>
        </Link>

        <nav className="flex items-center gap-4 text-sm font-medium">
           <Link
            href="/"
            className={cn(
              'transition-colors hover:text-primary',
              pathname === '/' ? 'text-primary' : 'text-muted-foreground'
            )}
          >
            Browse
          </Link>
        </nav>

        <div className="flex flex-1 items-center justify-end gap-4">
          {!loading && (
            <>
              {isAuthenticated && user ? (
                <>
                  <Button onClick={() => router.push('/dashboard/add')}>
                    <Plus className="mr-2 h-4 w-4" />
                    Sell Item
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="secondary" size="icon" className="rounded-full">
                        <Avatar>
                          <AvatarFallback>{getInitials(user.name, user.surname)}</AvatarFallback>
                        </Avatar>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>My Account</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => router.push('/dashboard')}>
                        <User className="mr-2 h-4 w-4" />
                        <span>My Items</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => router.push('/profile')}>
                        <User className="mr-2 h-4 w-4" />
                        <span>Profile</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={logout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Log out</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    onClick={() => router.push('/login')}
                  >
                    Login
                  </Button>
                  <Button onClick={() => router.push('/register')}>
                    Register
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
}