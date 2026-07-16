export interface User {
  id: string;
  name: string;
  surname: string;
  studentNumber: string;
  contactInfo: string;
}

export interface Item {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  tags: string[];
  imageUrl: string;
  sellerId: string;
  sellerName: string;
  sellerContact: string;
  datePosted: string;
  status: 'available' | 'sold';
}