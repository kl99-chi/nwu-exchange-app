import { AddItemForm } from "@/components/add-item-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AddItemPage() {
    return (
        <div className="max-w-2xl mx-auto">
             <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">List a New Item</CardTitle>
                    <CardDescription>Fill out the details below to put your item up for sale.</CardDescription>
                </CardHeader>
                <CardContent>
                    <AddItemForm />
                </CardContent>
            </Card>
        </div>
    );
}
