
'use client';

import React, { useEffect, useState, useActionState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { GripVertical, MoreHorizontal } from 'lucide-react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import type { Identifier } from 'dnd-core';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { ProductDialog } from '@/components/dashboard/product-dialog';
import type { Product } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { handleDeleteProduct, handleReorderProducts } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';

const deleteInitialState = {
  success: false,
  message: '',
};

const reorderInitialState = {
    success: false,
    message: '',
};

function DeleteConfirmationDialog({
  productId,
  open,
  onOpenChange,
}: {
  productId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();
  const [state, formAction, isPending] = useActionState(handleDeleteProduct, deleteInitialState);

  useEffect(() => {
    if (state.message === '') return;
    if (state.success) {
      toast({
        title: "Success",
        description: state.message,
      });
      onOpenChange(false);
    } else {
      toast({
        variant: 'destructive',
        title: "Error",
        description: state.message,
      });
    }
  }, [state, toast, onOpenChange]);
  
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <form action={formAction}>
          <input type="hidden" name="productId" value={productId} />
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your
              product and remove its data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              type="submit"
              disabled={isPending}
              className="bg-destructive hover:bg-destructive/90"
            >
              {isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

const ItemTypes = {
  PRODUCT: 'product',
}

interface DraggableRowProps {
  product: Product;
  index: number;
  moveRow: (dragIndex: number, hoverIndex: number) => void;
  onEdit: (product: Product) => void;
  onDelete: (productId: string) => void;
  onDrop: () => void;
}

function DraggableRow({ product, index, moveRow, onEdit, onDelete, onDrop }: DraggableRowProps) {
    const ref = useRef<HTMLTableRowElement>(null);
    const [{ handlerId }, drop] = useDrop<
      { index: number; id: string; type: string; },
      void,
      { handlerId: Identifier | null }
    >({
      accept: ItemTypes.PRODUCT,
      collect(monitor) {
        return {
          handlerId: monitor.getHandlerId(),
        }
      },
      hover(item: { index: number }, monitor) {
        if (!ref.current) {
          return;
        }
        const dragIndex = item.index;
        const hoverIndex = index;
  
        if (dragIndex === hoverIndex) {
          return;
        }
  
        const hoverBoundingRect = ref.current?.getBoundingClientRect();
        const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
        const clientOffset = monitor.getClientOffset();
        const hoverClientY = clientOffset!.y - hoverBoundingRect.top;
  
        if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
          return;
        }
        if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
          return;
        }
        moveRow(dragIndex, hoverIndex);
        item.index = hoverIndex;
      },
       drop: onDrop,
    })
  
    const [{ isDragging }, drag, preview] = useDrag({
      type: ItemTypes.PRODUCT,
      item: () => {
        return { id: product.id, index }
      },
      collect: (monitor: any) => ({
        isDragging: monitor.isDragging(),
      }),
    })
  
    const opacity = isDragging ? 0 : 1;
    preview(drop(ref));
  
    return (
      <TableRow ref={ref} style={{ opacity }} data-handler-id={handlerId} className={cn(isDragging && "bg-muted")}>
        <TableCell className="w-[50px]">
            <div ref={drag} className="cursor-move p-2">
                <GripVertical className="h-5 w-5 text-muted-foreground" />
            </div>
        </TableCell>
        <TableCell className="hidden w-[100px] sm:table-cell">
          <Image
            alt={product.name}
            className="aspect-square rounded-md object-cover"
            height="64"
            src={product.imageUrl}
            width="64"
            data-ai-hint="product image"
          />
        </TableCell>
        <TableCell className="font-medium">{product.name}</TableCell>
        <TableCell className="hidden md:table-cell">
          {product.clicks.toString()}
        </TableCell>
        <TableCell className="hidden md:table-cell">
          {product.conversions.toString()}
        </TableCell>
        <TableCell>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button aria-haspopup="true" size="icon" variant="ghost">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => onEdit(product)}>
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => onDelete(product.id)}
              >
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </TableCell>
      </TableRow>
    );
  }

export function ProductsClient({ products: initialProducts }: { products: Product[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | undefined>(undefined);
  const [productToDelete, setProductToDelete] = useState<string>('');
  const [reorderState, reorderAction, isReordering] = useActionState(handleReorderProducts, reorderInitialState);
  const originalOrder = useRef<Product[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    setProducts(initialProducts);
  }, [initialProducts]);

  useEffect(() => {
    if (reorderState.message === '') return;
    if (reorderState.success) {
        toast({ title: "Success", description: "Product order saved." });
    } else {
        toast({ variant: 'destructive', title: 'Error', description: reorderState.message });
        setProducts(initialProducts);
    }
  }, [reorderState, toast, initialProducts]);


  const moveRow = useCallback((dragIndex: number, hoverIndex: number) => {
    setProducts((currentProducts) => {
        if (originalOrder.current.length === 0) {
            originalOrder.current = [...currentProducts];
        }
        const newProducts = [...currentProducts];
        const [removed] = newProducts.splice(dragIndex, 1);
        newProducts.splice(hoverIndex, 0, removed);
        return newProducts;
      });
  }, []);

  const handleSaveOrder = () => {
    if (originalOrder.current.length > 0) {
        const originalIds = originalOrder.current.map(p => p.id);
        const newIds = products.map(p => p.id);

        if (JSON.stringify(originalIds) !== JSON.stringify(newIds)) {
            const formData = new FormData();
            formData.append('productIds', newIds.join(','));
            reorderAction(formData);
        }
        originalOrder.current = [];
    }
  };


  const handleEdit = (product: Product) => {
    setSelectedProduct(product);
    setDialogOpen(true);
  };

  const handleAdd = () => {
    setSelectedProduct(undefined);
    setDialogOpen(true);
  };

  const handleDeleteClick = (productId: string) => {
    setProductToDelete(productId);
    setDeleteDialogOpen(true);
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Products</CardTitle>
              <CardDescription>
                Manage your products and view their performance. Drag to reorder.
              </CardDescription>
            </div>
            <Button onClick={handleAdd}>Add Product</Button>
          </div>
        </CardHeader>
        <CardContent>
          <DndProvider backend={HTML5Backend}>
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead className="w-[50px]"><span className="sr-only">Drag</span></TableHead>
                    <TableHead className="hidden w-[100px] sm:table-cell">
                    <span className="sr-only">Image</span>
                    </TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead className="hidden md:table-cell">Clicks</TableHead>
                    <TableHead className="hidden md:table-cell">Conversions</TableHead>
                    <TableHead>
                    <span className="sr-only">Actions</span>
                    </TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {products.map((product, index) => (
                    <DraggableRow 
                        key={product.id}
                        index={index}
                        product={product}
                        moveRow={moveRow}
                        onEdit={handleEdit}
                        onDelete={handleDeleteClick}
                        onDrop={handleSaveOrder}
                    />
                ))}
                </TableBody>
            </Table>
          </DndProvider>
          {products.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <h2 className="text-2xl font-semibold">No products found</h2>
              <p className="mt-2">Click "Add Product" to get started.</p>
            </div>
          )}
        </CardContent>
      </Card>
      <ProductDialog
        product={selectedProduct}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
      {productToDelete && (
        <DeleteConfirmationDialog
          productId={productToDelete}
          open={deleteDialogOpen}
          onOpenChange={setDeleteDialogOpen}
        />
      )}
    </>
  );
}
