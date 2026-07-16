import { EditItemForm } from "@/components/edit-item-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function EditItemPage({ params }: { params: { id: string } }) {
    return (
        <div className="max-w-2xl mx-auto">
             <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">Edit Item</CardTitle>
                    <CardDescription>Update the details of your item listing below.</CardDescription>
                </CardHeader>
                <CardContent>
                    <EditItemForm itemId={params.id} />
                </CardContent>
            </Card>
        </div>
    );
}
